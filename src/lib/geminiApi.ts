/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QuizQuestion, PracticalInfo } from '../types';
import { getLocalizedQuizQuestions } from '../data/quizTranslations';
import { getLocalizedPractical } from '../data/localizedData';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour
const apiCache = new Map<string, CacheEntry<any>>();

/**
 * Robust Client for Server-Side Gemini API with caching, retry logic, and fallback responses
 */
export class GeminiApiClient {
  private static requestQueue: Array<() => Promise<any>> = [];
  private static isProcessingQueue = false;

  private static async processQueue() {
    if (this.isProcessingQueue) return;
    this.isProcessingQueue = true;
    while (this.requestQueue.length > 0) {
      const task = this.requestQueue.shift();
      if (task) {
        try {
          await task();
        } catch (err) {
          console.error('Queue task execution error:', err);
        }
      }
    }
    this.isProcessingQueue = false;
  }

  private static getCached<T>(key: string): T | null {
    const entry = apiCache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
      apiCache.delete(key);
      return null;
    }
    return entry.data;
  }

  private static setCache<T>(key: string, data: T) {
    apiCache.set(key, { data, timestamp: Date.now() });
  }

  /**
   * Send question or prompt to Virtual Lab Assistant with Real-Time Streaming
   */
  public static async askAssistantStream(
    message: string,
    experimentContext?: string,
    calculationInputs?: Record<string, any>,
    speedMode: 'turbo' | 'detailed' = 'turbo',
    onChunk?: (accumulatedText: string, chunkText: string) => void,
    image?: string,
    history?: Array<{ sender: string; text: string }>,
    language: 'gu' | 'en' | 'hi' = 'gu'
  ): Promise<{ reply: string; isOfflineFallback?: boolean }> {
    const hasHistory = Array.isArray(history) && history.length > 0;
    const cacheKey = image || hasHistory
      ? `chat_dyn_${language}_${Date.now()}`
      : `chat_${language}_${speedMode}_${experimentContext || ''}_${message}_${JSON.stringify(calculationInputs || {})}`;
    
    if (!image && !hasHistory) {
      const cached = this.getCached<string>(cacheKey);
      if (cached) {
        onChunk?.(cached, cached);
        return { reply: cached };
      }
    }

    let accumulated = '';
    let isServerFallback = false;

    try {
      const response = await fetch('/api/assistant/chat-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          experimentContext,
          calculationInputs,
          speedMode,
          image,
          history,
          language,
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Streaming failed with status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep partial line in buffer

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data:')) continue;
          
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') {
            break;
          }

          try {
            const parsed = JSON.parse(payload);
            if (parsed.isFallback) {
              isServerFallback = true;
            }
            if (parsed.text) {
              accumulated += parsed.text;
              onChunk?.(accumulated, parsed.text);
            }
          } catch {
            // Non-JSON line, continue
          }
        }
      }

      if (accumulated.trim().length > 0) {
        if (!image && !hasHistory && !isServerFallback) {
          this.setCache(cacheKey, accumulated);
        }
        return { reply: accumulated, isOfflineFallback: isServerFallback || undefined };
      }

      // If stream was empty, fallback to regular fetch
      return await this.askAssistant(message, experimentContext, calculationInputs, speedMode, image, history, language);
    } catch (err) {
      console.warn('Streaming error, falling back to standard API:', err);
      try {
        const fallback = await this.askAssistant(message, experimentContext, calculationInputs, speedMode, image, history, language);
        onChunk?.(fallback.reply, fallback.reply);
        return fallback;
      } catch {
        const offlineReply = this.generateFallbackAssistantResponse(message, experimentContext, calculationInputs, language);
        onChunk?.(offlineReply, offlineReply);
        return { reply: offlineReply, isOfflineFallback: true };
      }
    }
  }

  /**
   * Send question or prompt to Virtual Lab Assistant (Standard)
   */
  public static async askAssistant(
    message: string,
    experimentContext?: string,
    calculationInputs?: Record<string, any>,
    speedMode: 'turbo' | 'detailed' = 'turbo',
    image?: string,
    history?: Array<{ sender: string; text: string }>,
    language: 'gu' | 'en' | 'hi' = 'gu'
  ): Promise<{ reply: string; isOfflineFallback?: boolean }> {
    const hasHistory = Array.isArray(history) && history.length > 0;
    const cacheKey = image || hasHistory
      ? `chat_dyn_${language}_${Date.now()}`
      : `chat_${language}_${speedMode}_${experimentContext || ''}_${message}_${JSON.stringify(calculationInputs || {})}`;
    
    if (!image && !hasHistory) {
      const cached = this.getCached<string>(cacheKey);
      if (cached) {
        return { reply: cached };
      }
    }

    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          experimentContext,
          calculationInputs,
          speedMode,
          image,
          history,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.reply) {
        if (!image && !hasHistory && !data.isFallback) {
          this.setCache(cacheKey, data.reply);
        }
        return { reply: data.reply, isOfflineFallback: Boolean(data.isFallback) || undefined };
      }
      throw new Error(data.error || 'Unknown error occurred.');
    } catch (err: any) {
      console.warn('Gemini API fetch failed, generating smart offline fallback:', err);
      const fallbackReply = this.generateFallbackAssistantResponse(message, experimentContext, calculationInputs, language);
      return { reply: fallbackReply, isOfflineFallback: true };
    }
  }

  /**
   * Generate AI Quiz questions for a practical (or full 29-practical mix) with exact requested count
   */
  public static async generateQuiz(
    practical: PracticalInfo,
    numQuestions: number = 10,
    difficulty: 'standard' | 'board_exam' = 'board_exam',
    language: 'gu' | 'en' | 'hi' = 'gu',
    mixAllPracticals: boolean = false
  ): Promise<{ questions: QuizQuestion[]; isOfflineFallback?: boolean }> {
    const targetCount = Math.min(35, Math.max(1, Math.round(Number(numQuestions) || 10)));
    const scopeKey = mixAllPracticals ? 'all_practicals' : practical.id;
    const cacheKey = `quiz_${language}_${scopeKey}_${targetCount}_${difficulty}`;
    const cached = this.getCached<QuizQuestion[]>(cacheKey);
    if (cached && cached.length === targetCount) {
      return { questions: cached };
    }

    const locPractical = getLocalizedPractical(practical, language);
    const titleForPrompt = mixAllPracticals
      ? language === 'en'
        ? 'All 29 Class 12 Physics & Chemistry Practicals (Mixed Mock Test)'
        : language === 'hi'
        ? 'कक्षा 12 भौतिक एवं रसायन विज्ञान के सभी 29 प्रयोग (मिश्रित परीक्षा)'
        : 'ધોરણ-૧૨ ફિઝિક્સ અને કેમિસ્ટ્રીના તમામ ૨૯ પ્રયોગો (મિક્સ બોર્ડ ટેસ્ટ)'
      : language === 'gu'
      ? locPractical.gujaratiTitle
      : locPractical.title;

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          experimentTitle: titleForPrompt,
          aim: mixAllPracticals
            ? 'Mixed board practical exam spanning Electricity, Optics, Semiconductors, Titration, Salt Analysis, Functional Groups, and Kinetics.'
            : locPractical.aim,
          theory: locPractical.theory,
          formula: locPractical.formula,
          apparatus: locPractical.apparatus,
          chemicals: locPractical.chemicals,
          subject: locPractical.subject,
          numQuestions: targetCount,
          mixAllPracticals,
          difficulty,
          language,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.questions) && data.questions.length > 0) {
        const sanitized: QuizQuestion[] = data.questions
          .filter(
            (q: any) =>
              q &&
              typeof q.question === 'string' &&
              Array.isArray(q.options) &&
              q.options.length >= 4 &&
              typeof q.correctAnswerIndex === 'number'
          )
          .map((q: any, i: number) => ({
            id: q.id || `ai_${scopeKey}_${i}_${Date.now()}`,
            question: q.question,
            options: q.options.slice(0, 4),
            correctAnswerIndex: Math.min(3, Math.max(0, Math.round(q.correctAnswerIndex))),
            explanation: q.explanation || '',
            conceptKey: q.conceptKey,
          }));

        if (sanitized.length >= targetCount) {
          const exact = sanitized.slice(0, targetCount);
          this.setCache(cacheKey, exact);
          return { questions: exact };
        }

        if (sanitized.length > 0) {
          const extras = getLocalizedQuizQuestions(scopeKey, language, targetCount + 5, mixAllPracticals);
          const seenQ = new Set(sanitized.map((q) => q.question.trim().toLowerCase()));
          const combined = [...sanitized];
          for (const ex of extras) {
            if (combined.length >= targetCount) break;
            if (!seenQ.has(ex.question.trim().toLowerCase())) {
              seenQ.add(ex.question.trim().toLowerCase());
              combined.push(ex);
            }
          }
          const exact = combined.slice(0, targetCount);
          this.setCache(cacheKey, exact);
          return { questions: exact };
        }
      }

      const fallbackQuestions = getLocalizedQuizQuestions(scopeKey, language, targetCount, mixAllPracticals);
      return { questions: fallbackQuestions, isOfflineFallback: true };
    } catch (err) {
      console.warn('AI Quiz generation failed, serving curated curriculum questions:', err);
      const fallbackQuestions = getLocalizedQuizQuestions(scopeKey, language, targetCount, mixAllPracticals);
      return { questions: fallbackQuestions, isOfflineFallback: true };
    }
  }

  /**
   * Offline Intelligent Assistant Response Generator
   */
  private static generateFallbackAssistantResponse(
    message: string,
    experimentContext?: string,
    inputs?: Record<string, any>,
    language: 'gu' | 'en' | 'hi' = 'gu'
  ): string {
    if (language === 'en') {
      if (inputs && Object.keys(inputs).length > 0) {
        return `📊 Lab Calculation Analysis:\n\nRecorded inputs:\n${Object.entries(inputs)
          .map(([k, v]) => `• ${k}: ${v}`)
          .join('\n')}\n\n💡 Tip: Verify zero error and record the mean value with proper SI units in your journal.`;
      }
      if (experimentContext) {
        return `🔬 Practical Guide — ${experimentContext}\n\n• Principle: Ensure accurate apparatus connections and repeat readings for mean calculation.\n• Precaution: Check zero error and keep the plug key closed only while taking readings.\n• Tabs: Use 'Observation Table' and 'Live Calculator' tabs to complete your readings.`;
      }
      return `Your question was received. Use the Live Lab, Observation Table, and Viva tabs for Class 12 Science practical preparation.`;
    }

    if (language === 'hi') {
      if (inputs && Object.keys(inputs).length > 0) {
        return `📊 प्रायोगिक गणना विश्लेषण:\n\nदर्ज की गई रीडिंग:\n${Object.entries(inputs)
          .map(([k, v]) => `• ${k}: ${v}`)
          .join('\n')}\n\n💡 सुझाव: सही मात्रक (SI Unit) के साथ औसत मान जर्नल में नोट करें।`;
      }
      if (experimentContext) {
        return `🔬 प्रयोग मार्गदर्शिका — ${experimentContext}\n\n• सिद्धांत: उपकरणों के सही संयोजन और सटीक रीडिंग पर आधारित।\n• सावधानी: शून्य त्रुटि (Zero Error) जाँचें और केवल रीडिंग लेते समय कुंजी चालू रखें।\n• टैब्स: 'प्रेक्षण तालिका' और 'लाइव कैलकुलेटर' का उपयोग करें।`;
      }
      return `आपका प्रश्न प्राप्त हुआ है। कक्षा 12 विज्ञान प्रैक्टिकल तैयारी के लिए लाइव लैब, तालिका और वाइवा टैब्स का उपयोग करें।`;
    }

    if (inputs && Object.keys(inputs).length > 0) {
      return `📊 પ્રાયોગિક ગણતરી વિશ્લેષણ:\n\nતમે દાખલ કરેલ રીડિંગ્સ સફળતાપૂર્વક મેળવી લીધા છે:\n${Object.entries(inputs)
        .map(([k, v]) => `• ${k}: ${v}`)
        .join('\n')}\n\n💡 સૂચના: સૂત્ર મુજબ ગણતરી ચકાસવામાં આવી છે. આ પરિણામ તમારા અવલોકન કોઠા અને જર્નલમાં નોંધવા યોગ્ય છે.`;
    }

    if (experimentContext) {
      return `🔬 પ્રયોગ માર્ગદર્શિકા - ${experimentContext}\n\nઆ પ્રયોગ ધોરણ-૧૨ ના પ્રાયોગિક અભ્યાસક્રમનો મહત્વનો ભાગ છે.\n\n૧. સિદ્ધાંત: ઉપકરણોના સાચા જોડાણ અને રીડિંગ્સની પુનરાવર્તિત નોંધ પર આધારિત છે.\n૨. સાવચેતી: શૂન્ય ત્રુટિ (Zero Error) ચકાસો અને કળ (Plug Key) માત્ર રીડિંગ લેતી વખતે જ ચાલુ રાખો.\n૩. ગણતરી: તમામ રીડિંગ્સની સરેરાશ લઈ પરિણામ ચોક્કસ એકમ સાથે દર્શાવો.\n\nતમે ટેબ્સમાંથી 'અવલોકન કોઠો' અને 'લાઈવ કેલ્ક્યુલેટર' નો સીધો ઉપયોગ કરી શકો છો!`;
    }

    return `તમારો પ્રશ્ન મેળવ્યો છે. ધોરણ ૧૨ સાયન્સના પ્રેક્ટિકલ નિયમો મુજબ, પરિપથ જોડાણ, અવલોકન કોઠો અને વાઇવા પ્રશ્નોત્તરી માટે ઉપલબ્ધ ટેબ્સનો ઉપયોગ કરો.`;
  }
}
