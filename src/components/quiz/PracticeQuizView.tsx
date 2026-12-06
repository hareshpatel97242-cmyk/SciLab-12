/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Award,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Volume2,
  VolumeX,
  BrainCircuit,
  Clock,
  Save,
  Atom,
  FlaskConical,
  AlertCircle,
  Lightbulb,
  Check,
  MessageSquareQuote,
  Layers,
  Shuffle,
  SlidersHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { PracticalInfo, QuizQuestion, QuizResult } from '../../types';
import { getLocalizedQuizQuestions } from '../../data/quizTranslations';
import { getLocalizedPracticals } from '../../data/localizedData';
import { GeminiApiClient } from '../../lib/geminiApi';
import { appStorage } from '../../lib/storage';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { useLanguage } from '../../context/LanguageContext';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';

interface PracticeQuizViewProps {
  practical: PracticalInfo;
  onSelectPractical?: (practicalId: string) => void;
  onAskInAssistant?: (prompt: string) => void;
  onSaveToJournal?: (result: QuizResult) => void;
}

export const PracticeQuizView: React.FC<PracticeQuizViewProps> = ({
  practical,
  onSelectPractical,
  onAskInAssistant,
  onSaveToJournal
}) => {
  const { language, t, getTitle, getSection } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const allPracticals = useMemo(() => getLocalizedPracticals(language), [language]);
  const physicsPracticals = useMemo(
    () => allPracticals.filter((p) => p.subject === 'physics'),
    [allPracticals]
  );
  const chemistryPracticals = useMemo(
    () => allPracticals.filter((p) => p.subject === 'chemistry'),
    [allPracticals]
  );

  // Scope & Custom Count State
  const [quizScope, setQuizScope] = useState<'single' | 'all'>('single');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [customCountInput, setCustomCountInput] = useState<string>('10');
  const [shuffleTick, setShuffleTick] = useState<number>(0);

  // Questions State
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    getLocalizedQuizQuestions(practical.id, language, 10, false)
  );
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [mode, setMode] = useState<'study' | 'exam'>('study');
  const [timeElapsed, setTimeElapsed] = useState<number>(0);
  const [timerActive, setTimerActive] = useState<boolean>(true);

  // AI Generation State
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDifficulty, setAiDifficulty] = useState<'standard' | 'board_exam'>('board_exam');

  // TTS Voice
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const buildCurriculumSet = (
    targetPracticalId: string,
    scope: 'single' | 'all',
    count: number,
    seed: number
  ): QuizQuestion[] => {
    const isMix = scope === 'all';
    const raw = getLocalizedQuizQuestions(
      isMix ? 'all_practicals' : targetPracticalId,
      language,
      seed > 0 ? Math.min(35, count + 8) : count,
      isMix
    );
    if (seed <= 0 || raw.length <= 1) {
      return raw.slice(0, count);
    }
    const copy = [...raw];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (seed * 31 + i * 17) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  };

  // Reload curriculum questions whenever practical, language, scope, questionCount, or shuffleTick changes
  useEffect(() => {
    setQuestions(buildCurriculumSet(practical.id, quizScope, questionCount, shuffleTick));
    setCurrentIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setTimeElapsed(0);
    setTimerActive(true);
    setAiError(null);
    setSavedSuccess(false);
  }, [practical.id, language, quizScope, questionCount, shuffleTick]);

  // Timer Effect
  useEffect(() => {
    let interval: any;
    if (timerActive && !isSubmitted) {
      interval = setInterval(() => {
        setTimeElapsed((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, isSubmitted]);

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted && mode === 'exam') return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex
    }));
  };

  // Keyboard navigation (1, 2, 3, 4 for options, arrows for nav)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSubmitted) return;
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'select' || activeTag === 'textarea') return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const optIndex = parseInt(e.key, 10) - 1;
        handleSelectOption(optIndex);
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((prev) => prev - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, isSubmitted, questions.length, selectedAnswers]);

  const safeIndex = Math.min(currentIndex, Math.max(0, questions.length - 1));
  const currentQ = questions[safeIndex] || questions[0];

  const handlePresetCount = (cnt: number) => {
    const clamped = Math.min(35, Math.max(1, cnt));
    setQuestionCount(clamped);
    setCustomCountInput(String(clamped));
  };

  const handleCustomCountChange = (val: string) => {
    setCustomCountInput(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 35) {
      setQuestionCount(parsed);
    }
  };

  const handleApplyCustomCount = () => {
    const parsed = parseInt(customCountInput, 10);
    const clamped = Number.isNaN(parsed) ? 10 : Math.min(35, Math.max(1, parsed));
    setCustomCountInput(String(clamped));
    setQuestionCount(clamped);
  };

  const handlePracticalSelectorChange = (value: string) => {
    if (value === 'all_practicals') {
      setQuizScope('all');
    } else {
      setQuizScope('single');
      onSelectPractical?.(value);
    }
  };

  const calculateScore = () => {
    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswerIndex) {
        correctCount++;
      }
    });
    return {
      score: correctCount,
      total: questions.length,
      percentage: Math.round((correctCount / (questions.length || 1)) * 100)
    };
  };

  const handleFinishExam = () => {
    setIsSubmitted(true);
    setTimerActive(false);
    const result = calculateScore();
    if (result.percentage >= 70) {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    }
  };

  const handleRetakeQuiz = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setCurrentIndex(0);
    setTimeElapsed(0);
    setTimerActive(true);
    setSavedSuccess(false);
  };

  // Generate Exact N AI Questions via GeminiApiClient
  const handleGenerateAIQuiz = async () => {
    try {
      setIsGeneratingAI(true);
      setAiError(null);

      const isMix = quizScope === 'all';
      const data = await GeminiApiClient.generateQuiz(
        practical,
        questionCount,
        aiDifficulty,
        language,
        isMix
      );
      if (data.questions && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setSelectedAnswers({});
        setIsSubmitted(false);
        setCurrentIndex(0);
        setTimeElapsed(0);
        setTimerActive(true);
        setSavedSuccess(false);
        if (data.isOfflineFallback) {
          setAiError(
            tr(
              `સર્વર વ્યસ્ત હોવાથી અભ્યાસક્રમ આધારિત બરાબર ${data.questions.length} પ્રમાણભૂત પ્રશ્નો લોડ કરવામાં આવ્યા છે.`,
              `Loaded ${data.questions.length} standard curriculum questions due to high server traffic.`,
              `अधिक ट्रैफिक के कारण पाठ्यक्रम आधारित ठीक ${data.questions.length} मानक प्रश्न लोड किए गए हैं।`
            )
          );
        }
        confetti({ particleCount: 35, spread: 50, origin: { y: 0.7 } });
      } else {
        throw new Error('Valid questions not received.');
      }
    } catch (err: any) {
      console.error(err);
      setAiError(
        err.message ||
          tr(
            'AI પ્રશ્નો જનરેટ કરવામાં તકલીફ થઈ. અભ્યાસક્રમના મૂળભૂત પ્રશ્નો ઉપલબ્ધ છે.',
            'Could not generate AI questions right now. Standard curriculum questions are loaded.',
            'AI प्रश्न बनाने में कठिनाई हुई। मानक पाठ्यक्रम प्रश्न उपलब्ध हैं।'
          )
      );
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Multi-language TTS
  const handleSpeakText = (text: string) => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    speakTextAloud(text, {
      language,
      rate: 0.94,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false)
    });
  };

  const handleSaveResult = () => {
    const { score, total, percentage } = calculateScore();
    const isMix = quizScope === 'all';
    const resultObj: QuizResult = {
      id: `quiz_${Date.now()}`,
      practicalId: isMix ? 'all_practicals' : practical.id,
      practicalTitle: isMix
        ? tr('તમામ ૨૯ પ્રયોગો મિક્સ ટેસ્ટ', 'All 29 Practicals Mix Test', 'सभी 29 प्रयोग मिश्रित परीक्षा')
        : getTitle(practical),
      subject: practical.subject,
      totalQuestions: total,
      score,
      percentage,
      date: new Date().toLocaleDateString(t.speechLocale),
      answers: selectedAnswers
    };

    appStorage.saveQuizResult(resultObj);
    setSavedSuccess(true);
    if (onSaveToJournal) {
      onSaveToJournal(resultObj);
    }
  };

  const scoreData = calculateScore();
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const displayQuizTitle =
    quizScope === 'all'
      ? tr(
          'તમામ ૨૯ પ્રયોગો — ફિઝિક્સ & કેમિસ્ટ્રી મિક્સ મોક ટેસ્ટ',
          'All 29 Practicals — Physics & Chemistry Mixed Mock Test',
          'सभी 29 प्रयोग — भौतिक एवं रसायन विज्ञान मिश्रित परीक्षा'
        )
      : getTitle(practical);

  return (
    <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-5">
      {/* Top Banner & Control Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                quizScope === 'all'
                  ? 'bg-amber-950 text-amber-300 border border-amber-700'
                  : practical.subject === 'physics'
                  ? practical.section.includes('Section-B') ||
                    practical.section.includes('B') ||
                    practical.section.includes('બ') ||
                    practical.section.includes('ब')
                    ? 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                    : 'bg-sky-950 text-sky-300 border border-sky-700'
                  : 'bg-pink-950 text-pink-300 border border-pink-700'
              }`}
            >
              {quizScope === 'all' ? (
                <Layers className="w-3 h-3 inline mr-1" />
              ) : practical.subject === 'physics' ? (
                <Atom className="w-3 h-3 inline mr-1" />
              ) : (
                <FlaskConical className="w-3 h-3 inline mr-1" />
              )}
              {quizScope === 'all'
                ? tr('બધા ૨૯ પ્રયોગો', 'All 29 Labs Mix', 'सभी 29 प्रयोग')
                : getSection(practical)}
            </span>
            <span className="text-xs text-amber-400 font-mono flex items-center gap-1 font-bold">
              <Sparkles className="w-3 h-3" /> {t.quizBadge} • {questions.length}{' '}
              {tr('પ્રશ્નો', 'Qs', 'प्रश्न')}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-100 mt-1">
            {displayQuizTitle}
          </h3>
          <p className="text-xs text-slate-400">{t.quizSub}</p>
        </div>

        {/* Action Controls & AI Generator Trigger */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          {/* Mode Switcher */}
          <div className="bg-slate-950 p-1 rounded-2xl border border-slate-800 flex items-center gap-1 text-xs">
            <button
              onClick={() => {
                setMode('study');
                setIsSubmitted(false);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                mode === 'study'
                  ? 'bg-sky-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{t.quizStudyMode}</span>
            </button>
            <button
              onClick={() => {
                setMode('exam');
              }}
              className={`px-3 py-1.5 rounded-xl font-bold transition flex items-center gap-1.5 ${
                mode === 'exam'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>{t.quizExamMode}</span>
            </button>
          </div>

          {/* AI Generate Exact N Questions Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGenerateAIQuiz}
            disabled={isGeneratingAI}
            className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 disabled:opacity-50 text-white font-bold text-xs rounded-2xl shadow-lg shadow-amber-950/40 transition flex items-center gap-1.5 cursor-pointer"
            title={t.quizNewAi}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isGeneratingAI ? 'animate-spin' : ''}`} />
            <span>
              {isGeneratingAI
                ? t.quizGenerating
                : tr(
                    `✨ AI દ્વારા ${questionCount} નવા પ્રશ્નો`,
                    `✨ AI Generate ${questionCount} Qs`,
                    `✨ AI से ${questionCount} प्रश्न बनाएँ`
                  )}
            </span>
          </motion.button>

          {/* Timer Badge */}
          <div className="px-3 py-2 bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs rounded-2xl flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{formatTime(timeElapsed)}</span>
          </div>
        </div>
      </div>

      {/* NEW: Practical Switcher + Custom Question Count Controls (1–35) */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-end">
        {/* Practical Selector */}
        <div className="xl:col-span-5 space-y-1.5">
          <label className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            {tr(
              'કયા પ્રયોગની પ્રેક્ટિસ કરવી છે? (પ્રયોગ બદલો / મિક્સ)',
              'Choose Practical Scope (Single Experiment or All 29 Mix)',
              'प्रयोग चुनें (एकल प्रयोग या सभी 29 का मिश्रण)'
            )}
          </label>
          <select
            value={quizScope === 'all' ? 'all_practicals' : practical.id}
            onChange={(e) => handlePracticalSelectorChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 focus:border-sky-500 rounded-xl px-3 py-2 text-xs font-semibold text-slate-100 focus:outline-none"
          >
            <option value="all_practicals">
              {tr(
                '🔀 તમામ ૨૯ પ્રયોગો મિક્સ ટેસ્ટ (All 29 Physics + Chemistry)',
                '🔀 All 29 Practicals Mix (Physics + Chemistry)',
                '🔀 सभी 29 प्रयोग मिश्रित परीक्षा (भौतिक + रसायन)'
              )}
            </option>
            <optgroup label={tr('ભૌતિકવિજ્ઞાન — Physics (૨૨ પ્રયોગો)', 'Physics (22 Practicals)', 'भौतिक विज्ञान (22 प्रयोग)')}>
              {physicsPracticals.map((p, idx) => (
                <option key={p.id} value={p.id}>
                  P{idx + 1}. {getTitle(p)}
                </option>
              ))}
            </optgroup>
            <optgroup label={tr('રસાયણવિજ્ઞાન — Chemistry (૭ પ્રયોગો)', 'Chemistry (7 Practicals)', 'रसायन विज्ञान (7 प्रयोग)')}>
              {chemistryPracticals.map((p, idx) => (
                <option key={p.id} value={p.id}>
                  C{idx + 1}. {getTitle(p)}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        {/* Question Count Presets + Exact Numeric Input */}
        <div className="xl:col-span-5 space-y-1.5">
          <label className="text-[11px] font-bold text-slate-400 flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
            {tr(
              'પ્રશ્નોની સંખ્યા પસંદ કરો અથવા લખો (૧ થી ૩૫):',
              'Select or Type Number of Questions (1 – 35):',
              'प्रश्नों की संख्या चुनें या लिखें (1 से 35):'
            )}
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {[5, 10, 15, 20, 25, 30].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handlePresetCount(cnt)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  questionCount === cnt
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {cnt}
              </button>
            ))}

            <div className="flex items-center gap-1 ml-auto sm:ml-1">
              <input
                type="number"
                min={1}
                max={35}
                value={customCountInput}
                onChange={(e) => handleCustomCountChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleApplyCustomCount();
                }}
                aria-label={tr('પ્રશ્નોની સંખ્યા', 'Custom Question Count', 'प्रश्नों की संख्या')}
                className="w-16 bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-2.5 py-1.5 text-xs font-bold text-center text-amber-300 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyCustomCount}
                className="px-2.5 py-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] rounded-xl transition cursor-pointer"
              >
                {tr('લાગુ કરો', 'Apply', 'लागू करें')}
              </button>
            </div>
          </div>
        </div>

        {/* Difficulty + Shuffle Controls */}
        <div className="xl:col-span-2 flex items-center gap-1.5">
          <select
            value={aiDifficulty}
            onChange={(e) => setAiDifficulty(e.target.value as 'standard' | 'board_exam')}
            aria-label={tr('પ્રશ્ન સ્તર', 'Difficulty Level', 'कठिनाई स्तर')}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-[11px] font-bold text-slate-200 focus:outline-none"
          >
            <option value="board_exam">{tr('બોર્ડ Viva સ્તર', 'Board Exam', 'बोर्ड स्तर')}</option>
            <option value="standard">{tr('બેઝિક સ્તર', 'Standard', 'मानक स्तर')}</option>
          </select>
          <button
            type="button"
            onClick={() => setShuffleTick((prev) => prev + 1)}
            title={tr('પ્રશ્નોનો ક્રમ બદલો / નવો સેટ', 'Shuffle Question Set', 'प्रश्न क्रम बदलें')}
            className="px-2.5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-emerald-400 rounded-xl text-xs font-bold flex items-center gap-1 transition cursor-pointer shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* AI Error Alert if any */}
      {aiError && (
        <div className="bg-amber-950/60 border border-amber-800 text-amber-300 px-4 py-3 rounded-2xl text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{aiError}</span>
          </div>
          <button onClick={() => setAiError(null)} className="text-amber-400 font-bold hover:underline">
            {tr('ઠીક છે', 'OK', 'ठीक है')}
          </button>
        </div>
      )}

      {/* Dynamic Loading Skeleton during AI Generation */}
      {isGeneratingAI ? (
        <SkeletonLoader variant="quiz" />
      ) : !isSubmitted ? (
        /* ======================================================== */
        /* 1. ACTIVE QUIZ INTERFACE (STUDY OR EXAM MODE)            */
        /* ======================================================== */
        <div className="space-y-6">
          {/* Progress and Question Number Bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-sky-950 border border-sky-800 text-sky-400 font-extrabold text-xs flex items-center justify-center">
                {safeIndex + 1}
              </span>
              <span className="text-xs font-bold text-slate-300">
                {t.quizQuestionLabel} {safeIndex + 1} / {questions.length}
              </span>
              {currentQ?.conceptKey && (
                <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-[10px] font-bold text-amber-300">
                  {currentQ.conceptKey}
                </span>
              )}
            </div>

            {/* Read Question Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  currentQ &&
                  handleSpeakText(
                    `${currentQ.question}. (A) ${currentQ.options[0]}. (B) ${currentQ.options[1]}. (C) ${currentQ.options[2]}. (D) ${currentQ.options[3]}`
                  )
                }
                className={`p-2 rounded-xl border text-xs font-bold transition flex items-center gap-1 ${
                  isSpeaking
                    ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
                title={t.quizReadBtn}
              >
                {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">{isSpeaking ? t.quizStopReadBtn : t.quizReadBtn}</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-950 rounded-full h-2 border border-slate-800 overflow-hidden">
            <div
              className="bg-gradient-to-r from-sky-500 via-indigo-500 to-emerald-500 h-full transition-all duration-300"
              style={{ width: `${(Object.keys(selectedAnswers).length / (questions.length || 1)) * 100}%` }}
            />
          </div>

          {/* Main Question Box */}
          {currentQ && (
            <AnimatePresence mode="wait">
              <motion.div
                key={`${quizScope}_${questionCount}_${safeIndex}`}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
                className="bg-slate-950 rounded-3xl border border-slate-800 p-5 sm:p-7 space-y-5 shadow-xl"
              >
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-6 h-6 text-sky-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed">
                      {currentQ.question}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {tr(
                        'કીબોર્ડથી ૧, ૨, ૩, ૪ દબાવીને પણ વિકલ્પ પસંદ કરી શકાય છે.',
                        'Tip: Press keys 1, 2, 3, or 4 on your keyboard to select an option.',
                        'सुझाव: आप कीबोर्ड से 1, 2, 3, 4 दबाकर भी विकल्प चुन सकते हैं।'
                      )}
                    </p>
                  </div>
                </div>

                {/* 4 Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {currentQ.options.map((option, optIdx) => {
                    const isSelected = selectedAnswers[safeIndex] === optIdx;
                    const isCorrect = currentQ.correctAnswerIndex === optIdx;
                    const hasAnswered = selectedAnswers[safeIndex] !== undefined;

                    let optionStyles =
                      'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700';
                    let badgeStyles = 'bg-slate-800 border-slate-700 text-slate-400';

                    if (mode === 'study' && hasAnswered) {
                      if (isCorrect) {
                        optionStyles =
                          'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-950/30';
                        badgeStyles = 'bg-emerald-600 text-white border-emerald-400';
                      } else if (isSelected && !isCorrect) {
                        optionStyles =
                          'bg-rose-950/80 border-rose-500 text-rose-200 shadow-lg shadow-rose-950/30';
                        badgeStyles = 'bg-rose-600 text-white border-rose-400';
                      }
                    } else if (isSelected) {
                      optionStyles =
                        'bg-sky-950 border-sky-500 text-sky-200 shadow-lg shadow-sky-950/30 ring-1 ring-sky-500';
                      badgeStyles = 'bg-sky-600 text-white border-sky-400';
                    }

                    const optionLetters =
                      language === 'gu' ? ['(A) ૧.', '(B) ૨.', '(C) ૩.', '(D) ૪.'] : ['A.', 'B.', 'C.', 'D.'];

                    return (
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        key={optIdx}
                        onClick={() => handleSelectOption(optIdx)}
                        className={`w-full text-left p-4 rounded-2xl border font-medium text-xs sm:text-sm transition-all duration-200 flex items-start gap-3 ${optionStyles}`}
                      >
                        <span className={`px-2 py-0.5 rounded-lg border text-xs font-bold shrink-0 ${badgeStyles}`}>
                          {optionLetters[optIdx]}
                        </span>
                        <span className="flex-1 leading-relaxed">{option}</span>
                        {mode === 'study' && hasAnswered && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        {mode === 'study' && hasAnswered && isSelected && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Study Mode: Instant Detailed Scientific Explanation */}
                {mode === 'study' && selectedAnswers[safeIndex] !== undefined && (
                  <div
                    className={`p-4 sm:p-5 rounded-2xl border text-xs leading-relaxed space-y-2 transition-all ${
                      selectedAnswers[safeIndex] === currentQ.correctAnswerIndex
                        ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-200'
                        : 'bg-indigo-950/40 border-indigo-800/80 text-indigo-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <Lightbulb className="w-4 h-4 text-amber-400" />
                        <span>{t.quizExplanationHeading}</span>
                      </div>
                      <button
                        onClick={() => handleSpeakText(currentQ.explanation)}
                        className="text-[11px] underline opacity-80 hover:opacity-100 flex items-center gap-1"
                      >
                        <Volume2 className="w-3 h-3" /> {t.quizReadBtn}
                      </button>
                    </div>
                    <p className="text-slate-200">{currentQ.explanation}</p>
                    {onAskInAssistant && (
                      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-end">
                        <button
                          onClick={() =>
                            onAskInAssistant(
                              language === 'en'
                                ? `Explain this MCQ and scientific concept in detail in English: "${currentQ.question}"`
                                : language === 'hi'
                                ? `कृपया इस प्रश्न और इसकी वैज्ञानिक व्याख्या को हिन्दी में विस्तार से समझाइए: "${currentQ.question}"`
                                : `મને આ પ્રશ્ન અને સમજૂતી વધુ વિગતવાર સમજાવો: "${currentQ.question}"`
                            )
                          }
                          className="text-sky-400 hover:text-sky-300 text-[11px] font-bold flex items-center gap-1"
                        >
                          <MessageSquareQuote className="w-3.5 h-3.5" /> {t.quizAskAiBtn}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Bottom Navigation & Question Grid */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            {/* Quick Navigation Numbers */}
            <div className="flex flex-wrap items-center gap-1.5 max-w-full">
              {questions.map((_, qIdx) => {
                const isCurrent = safeIndex === qIdx;
                const isAnswered = selectedAnswers[qIdx] !== undefined;
                const isCorrect = selectedAnswers[qIdx] === questions[qIdx].correctAnswerIndex;

                let btnStyle = 'bg-slate-950 border-slate-800 text-slate-400';
                if (isCurrent) {
                  btnStyle = 'bg-sky-600 text-white border-sky-400 shadow';
                } else if (mode === 'study' && isAnswered) {
                  btnStyle = isCorrect
                    ? 'bg-emerald-950 border-emerald-700 text-emerald-300'
                    : 'bg-rose-950 border-rose-700 text-rose-300';
                } else if (isAnswered) {
                  btnStyle = 'bg-indigo-950 border-indigo-700 text-indigo-300';
                }

                return (
                  <button
                    key={qIdx}
                    onClick={() => setCurrentIndex(qIdx)}
                    className={`w-8 h-8 rounded-xl border text-xs font-bold transition flex items-center justify-center shrink-0 ${btnStyle}`}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>

            {/* Prev / Next / Submit Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                disabled={safeIndex === 0}
                className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 disabled:opacity-30 border border-slate-800 text-slate-300 font-bold text-xs rounded-2xl transition flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{t.quizPrevBtn}</span>
              </button>

              {safeIndex < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-sky-950/40 transition flex items-center gap-1"
                >
                  <span>{t.quizNextBtn}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={handleFinishExam}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-emerald-950/40 transition flex items-center gap-1.5"
                >
                  <Award className="w-4 h-4" />
                  <span>{mode === 'exam' ? t.quizSubmitBtn : t.quizViewResultBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ======================================================== */
        /* 2. QUIZ RESULT & SCORECARD VIEW                          */
        /* ======================================================== */
        <div className="space-y-6">
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 sm:p-8 text-center space-y-4 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="inline-flex p-3 rounded-2xl bg-amber-950/60 border border-amber-700/80 text-amber-400 mb-1">
              <Award className="w-8 h-8" />
            </div>

            <h4 className="text-xl sm:text-2xl font-extrabold text-slate-100">
              {scoreData.percentage >= 80
                ? tr(
                    '🌟 ઉત્કૃષ્ટ પરિણામ! બોર્ડ પ્રેક્ટિકલ રેડી!',
                    '🌟 Excellent Score! Board Practical Ready!',
                    '🌟 उत्कृष्ट परिणाम! बोर्ड प्रैक्टिकल तैयार!'
                  )
                : scoreData.percentage >= 60
                ? tr(
                    '👍 સરસ પ્રયાસ! થોડું વધુ પુનરાવર્તન કરો.',
                    '👍 Good Attempt! Review a bit more.',
                    '👍 अच्छा प्रयास! थोड़ा और अभ्यास करें।'
                  )
                : tr(
                    '📚 વૈચારિક પુનરાવર્તન જરૂરી છે.',
                    '📚 Conceptual revision needed.',
                    '📚 वैचारिक पुनरावृत्ति आवश्यक है।'
                  )}
            </h4>

            <div className="flex flex-wrap items-center justify-center gap-6 py-2">
              <div className="bg-slate-900 border border-slate-800 px-5 py-3 rounded-2xl">
                <span className="text-xs text-slate-400 block font-medium">
                  {tr('મેળવેલ ગુણ', 'Score', 'प्राप्त अंक')}
                </span>
                <strong className="text-2xl font-black text-sky-400 font-mono">
                  {scoreData.score} / {scoreData.total}
                </strong>
              </div>

              <div className="bg-slate-900 border border-slate-800 px-5 py-3 rounded-2xl">
                <span className="text-xs text-slate-400 block font-medium">
                  {tr('ટકાવારી', 'Percentage', 'प्रतिशत')}
                </span>
                <strong
                  className={`text-2xl font-black font-mono ${
                    scoreData.percentage >= 80
                      ? 'text-emerald-400'
                      : scoreData.percentage >= 50
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }`}
                >
                  {scoreData.percentage}%
                </strong>
              </div>

              <div className="bg-slate-900 border border-slate-800 px-5 py-3 rounded-2xl">
                <span className="text-xs text-slate-400 block font-medium">
                  {tr('લાગેલ સમય', 'Time Taken', 'लगा समय')}
                </span>
                <strong className="text-2xl font-black text-indigo-400 font-mono">
                  {formatTime(timeElapsed)}
                </strong>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                onClick={handleRetakeQuiz}
                className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold rounded-2xl transition flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.quizRetakeBtn}</span>
              </button>

              <button
                onClick={handleGenerateAIQuiz}
                disabled={isGeneratingAI}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-bold rounded-2xl shadow-lg shadow-amber-950/40 transition flex items-center gap-1.5"
              >
                <Sparkles className={`w-4 h-4 ${isGeneratingAI ? 'animate-spin' : ''}`} />
                <span>
                  {tr(
                    `✨ AI દ્વારા ${questionCount} નવા પ્રશ્નો`,
                    `✨ AI Generate ${questionCount} Qs`,
                    `✨ AI से ${questionCount} प्रश्न बनाएँ`
                  )}
                </span>
              </button>

              <button
                onClick={handleSaveResult}
                disabled={savedSuccess}
                className={`px-4 py-2.5 text-xs font-bold rounded-2xl border transition flex items-center gap-1.5 ${
                  savedSuccess
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-950/40'
                }`}
              >
                {savedSuccess ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                <span>{savedSuccess ? t.quizSavedScoreBtn : t.quizSaveScoreBtn}</span>
              </button>
            </div>
          </div>

          {/* Detailed Question Review List */}
          <div className="space-y-4">
            <h5 className="font-bold text-sm text-slate-200 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-sky-400" />
              <span>
                {tr(
                  'પ્રશ્નવાર સંપૂર્ણ પૃથક્કરણ અને સમજૂતી (Question Review):',
                  'Detailed Question-by-Question Review:',
                  'प्रश्नवार विस्तृत समीक्षा और व्याख्या:'
                )}
              </span>
            </h5>

            <div className="space-y-3">
              {questions.map((q, idx) => {
                const userChoice = selectedAnswers[idx];
                const isCorrect = userChoice === q.correctAnswerIndex;
                const wasAnswered = userChoice !== undefined;

                return (
                  <div
                    key={q.id || idx}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
                      isCorrect ? 'bg-slate-950/80 border-emerald-900/60' : 'bg-slate-950/80 border-rose-900/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            isCorrect
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : 'bg-rose-950 text-rose-400 border border-rose-800'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <h6 className="font-bold text-xs sm:text-sm text-slate-100">{q.question}</h6>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 border ${
                          isCorrect
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                            : 'bg-rose-950 text-rose-300 border-rose-700'
                        }`}
                      >
                        {isCorrect
                          ? tr('સાચો જવાબ', 'Correct', 'सही उत्तर')
                          : wasAnswered
                          ? tr('ખોટો જવાબ', 'Incorrect', 'गलत उत्तर')
                          : tr('છોડેલ', 'Skipped', 'छोड़ा गया')}
                      </span>
                    </div>

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {q.options.map((opt, oIdx) => {
                        const isRightOpt = q.correctAnswerIndex === oIdx;
                        const isChosen = userChoice === oIdx;

                        let style = 'bg-slate-900/60 border-slate-800 text-slate-400';
                        if (isRightOpt) {
                          style = 'bg-emerald-950/80 border-emerald-600 text-emerald-200 font-bold';
                        } else if (isChosen && !isRightOpt) {
                          style = 'bg-rose-950/80 border-rose-600 text-rose-200 line-through';
                        }

                        return (
                          <div
                            key={oIdx}
                            className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${style}`}
                          >
                            <span>{opt}</span>
                            {isRightOpt && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                            {isChosen && !isRightOpt && <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>

                    {/* Scientific Explanation */}
                    <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                      <strong className="text-amber-400 block font-semibold mb-1">
                        {tr('💡 વૈચારિક સમજૂતી:', '💡 Concept Explanation:', '💡 अवधारणा व्याख्या:')}
                      </strong>
                      <p>{q.explanation}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
