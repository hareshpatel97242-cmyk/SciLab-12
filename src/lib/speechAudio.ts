/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Clean, Melodic Cross-Platform Speech Audio Engine
 * Primary: Server-side studio-quality WAV TTS (/api/tts using gemini-3.8-flash-lite-tts,
 *          works reliably on all Android, iOS, and Desktop browsers even when gu-IN voice pack is missing).
 * Fallback: Hardened browser SpeechSynthesis (fixes Chromium cancel+speak drop bug & uses natural pitch).
 */

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let keepAliveTimer: ReturnType<typeof setInterval> | null = null;
let fallbackStartTimer: ReturnType<typeof setTimeout> | null = null;
let audioCtx: AudioContext | null = null;

// Shared HTMLAudioElement unlocked synchronously on user gesture for reliable mobile playback
let sharedAudio: HTMLAudioElement | null = null;
let activeTtsAbort: AbortController | null = null;
let activeSessionId = 0;
let isCurrentlyPlaying = false;

// Tiny silent WAV (44 bytes + 1 sample) to unlock mobile HTMLAudioElement inside click handler
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

// Client-side cache of synthesized WAV blob URLs for instant replay
const ttsBlobCache = new Map<string, string>();
const MAX_CLIENT_TTS_CACHE = 25;

type AudioStateListener = (isSpeaking: boolean, text: string | null) => void;
const listeners = new Set<AudioStateListener>();

function notifyListeners(isSpeaking: boolean, text: string | null = null) {
  isCurrentlyPlaying = isSpeaking;
  listeners.forEach((fn) => {
    try {
      fn(isSpeaking, text);
    } catch (e) {
      console.error('Audio listener error:', e);
    }
  });
}

export function subscribeAudioState(listener: AudioStateListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSharedAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
    sharedAudio.setAttribute('playsinline', 'true');
  }
  return sharedAudio;
}

/**
 * Initializes voice list on browser load
 */
export function initSpeechEngine() {
  if (typeof window === 'undefined') return;

  const loadVoices = () => {
    if ('speechSynthesis' in window) {
      cachedVoices = window.speechSynthesis.getVoices();
    }
  };

  loadVoices();
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

if (typeof window !== 'undefined') {
  initSpeechEngine();
}

/**
 * Unlocks Web Audio context and HTMLAudioElement inside a user gesture
 * so async WAV playback after fetch('/api/tts') is never blocked on Android/iOS.
 */
export function unlockAudioPipeline() {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      if (!audioCtx) {
        audioCtx = new AudioContextClass();
      }
      if (audioCtx.state === 'suspended') {
        void audioCtx.resume();
      }
    }
  } catch {
    // Non-blocking
  }

  try {
    const audio = getSharedAudio();
    if (audio && !audio.dataset.unlocked) {
      audio.src = SILENT_WAV_DATA_URI;
      audio.volume = 0.01;
      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 1;
            audio.dataset.unlocked = '1';
          })
          .catch(() => {
            audio.volume = 1;
          });
      } else {
        audio.volume = 1;
      }
    }
  } catch {
    // Non-blocking
  }

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.resume();
    } catch {
      // Non-blocking
    }
  }
}

/**
 * Subtle optional confirmation chime
 */
export function playChimeFeedback(frequency = 587.33, durationMs = 90) {
  if (typeof window === 'undefined') return;
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.25, audioCtx.currentTime + durationMs / 1000);

    gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + durationMs / 1000);
  } catch {
    // Non-blocking
  }
}

/**
 * Cleans markdown, formatting, emojis, LaTeX, and replaces scientific symbols
 * with natural spoken words in Gujarati, Hindi, or English.
 */
export function cleanTextForSpeech(raw: string, language: 'gu' | 'en' | 'hi' = 'gu'): string {
  if (!raw) return '';

  const isEn = language === 'en';
  const isHi = language === 'hi';

  return raw
    // Strip markdown code blocks & inline code
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    // Strip LaTeX math markers and common commands
    .replace(/\$/g, '')
    .replace(/\\\[|\\\]|\\\(|\\\)/g, ' ')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, isEn ? '$1 divided by $2' : isHi ? '$1 बटा $2' : '$1 ભાગ્યા $2')
    .replace(/\\Delta|Δ/g, isEn ? ' delta ' : isHi ? ' डेल्टा ' : ' ડેલ્ટા ')
    .replace(/\\Phi|\\phi|φ/g, isEn ? ' phi ' : isHi ? ' फाई ' : ' ફાઈ ')
    .replace(/\\nu|ν/g, isEn ? ' nu ' : isHi ? ' न्यू ' : ' ન્યુ ')
    .replace(/\\lambda|λ/g, isEn ? ' lambda ' : isHi ? ' लैम्ब्डा ' : ' લેમ્ડા ')
    .replace(/\\times|\\cdot|×/g, isEn ? ' times ' : isHi ? ' गुणा ' : ' ગુણ્યા ')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\[,;:!]/g, ' ')
    // Strip markdown headers, bullets & emphasis
    .replace(/#{1,6}\s*/g, '')
    .replace(/[*_~`•]+/g, ' ')
    // Strip URLs and markdown links
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    // Strip common UI emojis so TTS doesn't read emoji names aloud
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, ' ')
    // Common scientific symbols & formulas
    .replace(/Ω|ohm|ohms/gi, isEn ? ' ohms ' : isHi ? ' ओम ' : ' ઓહ્મ ')
    .replace(/µA|uA/g, isEn ? ' microamperes ' : isHi ? ' माइक्रो एम्पियर ' : ' માઇક્રો એમ્પીયર ')
    .replace(/mA/g, isEn ? ' milliamperes ' : isHi ? ' मिली एम्पियर ' : ' મિલી એમ્પીયર ')
    .replace(/°C/g, isEn ? ' degree Celsius ' : isHi ? ' डिग्री सेल्सियस ' : ' ડિગ્રી સેલ્સિયસ ')
    .replace(/KMnO₄|KMnO4/g, isEn ? ' potassium permanganate ' : isHi ? ' पोटेशियम परमैंगनेट ' : ' પોટેશિયમ પરમેંગેનેટ ')
    .replace(/H₂SO₄|H2SO4/g, isEn ? ' sulfuric acid ' : isHi ? ' सल्फ्यूरिक अम्ल ' : ' સલ્ફ્યુરિક એસિડ ')
    .replace(/HNO₃|HNO3/g, isEn ? ' nitric acid ' : isHi ? ' नाइट्रिक अम्ल ' : ' નાઈટ્રિક એસિડ ')
    .replace(/HCl/g, isEn ? ' hydrochloric acid ' : isHi ? ' हाइड्रोक्लोरिक अम्ल ' : ' હાઈડ્રોક્લોરિક એસિડ ')
    .replace(/NaOH/g, isEn ? ' sodium hydroxide ' : isHi ? ' सोडियम हाइड्रॉक्साइड ' : ' સોડિયમ હાઈડ્રોક્સાઈડ ')
    .replace(/[{}[\]<>\\|^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Picks the clearest natural browser fallback voice for Gujarati, Hindi, or English.
 */
function getBestVoice(language: 'gu' | 'en' | 'hi' = 'gu'): {
  voice: SpeechSynthesisVoice | null;
  langCode: string;
} {
  const defaultCode = language === 'en' ? 'en-IN' : language === 'hi' ? 'hi-IN' : 'gu-IN';
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: null, langCode: defaultCode };
  }

  let voices = cachedVoices;
  if (voices.length === 0) {
    voices = window.speechSynthesis.getVoices();
    cachedVoices = voices;
  }

  const pickMatch = (predicate: (v: SpeechSynthesisVoice) => boolean) => voices.find(predicate) || null;

  if (language === 'gu') {
    const guPreferred =
      pickMatch(
        (v) =>
          (v.lang.toLowerCase().includes('gu') || v.name.toLowerCase().includes('gujarati')) &&
          /google|natural|neural|online|dhwani|female/i.test(v.name)
      ) ||
      pickMatch((v) => v.lang.toLowerCase().includes('gu') || v.name.toLowerCase().includes('gujarati'));
    if (guPreferred) return { voice: guPreferred, langCode: guPreferred.lang || 'gu-IN' };
  }

  if (language === 'hi') {
    const hiPreferred =
      pickMatch(
        (v) =>
          (v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi')) &&
          /google|natural|neural|swara|online|female/i.test(v.name)
      ) ||
      pickMatch((v) => v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi'));
    if (hiPreferred) return { voice: hiPreferred, langCode: hiPreferred.lang || 'hi-IN' };
  }

  if (language === 'en') {
    const enPreferred =
      pickMatch(
        (v) =>
          v.lang.toLowerCase().includes('en-in') &&
          /google|natural|neural|neerja|heera|female/i.test(v.name)
      ) ||
      pickMatch((v) => v.lang.toLowerCase().includes('en-in')) ||
      pickMatch((v) => v.lang.toLowerCase().startsWith('en'));
    if (enPreferred) return { voice: enPreferred, langCode: enPreferred.lang || 'en-IN' };
  }

  const hiFallback = pickMatch((v) => v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi'));
  if (hiFallback) return { voice: hiFallback, langCode: hiFallback.lang || 'hi-IN' };

  const inFallback = pickMatch((v) => v.lang.toLowerCase().includes('in') || v.name.toLowerCase().includes('india'));
  if (inFallback) return { voice: inFallback, langCode: inFallback.lang || 'en-IN' };

  const defaultVoice = voices.find((v) => v.default) || voices[0] || null;
  return { voice: defaultVoice, langCode: defaultVoice?.lang || 'en-IN' };
}

export interface SpeakOptions {
  language?: 'gu' | 'en' | 'hi';
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  playChime?: boolean;
}

/**
 * Fallback browser SpeechSynthesis with Android/Chrome silent-drop bug fixed
 */
function speakWithBrowserFallback(
  text: string,
  cleaned: string,
  sessionId: number,
  options: SpeakOptions
) {
  if (sessionId !== activeSessionId) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    notifyListeners(false, null);
    options.onError?.('Speech synthesis not supported');
    return;
  }

  const lang = options.language || 'gu';
  const { voice, langCode } = getBestVoice(lang);
  const sentences = cleaned.match(/[^.!?।\n]+[.!?।\n]*/g) || [cleaned];
  let currentIndex = 0;

  const speakNextChunk = () => {
    if (sessionId !== activeSessionId) return;
    if (currentIndex >= sentences.length) {
      activeUtterance = null;
      if (keepAliveTimer) {
        clearInterval(keepAliveTimer);
        keepAliveTimer = null;
      }
      notifyListeners(false, null);
      options.onEnd?.();
      return;
    }

    const chunk = sentences[currentIndex].trim();
    if (!chunk) {
      currentIndex++;
      speakNextChunk();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunk);
    // Natural, clear, melodic tone (avoid artificially low muffled pitch)
    utterance.rate = options.rate ?? 0.96;
    utterance.pitch = options.pitch ?? 1.0;
    utterance.volume = 1.0;
    utterance.lang = langCode;

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (sessionId !== activeSessionId) return;
      if (currentIndex === 0) {
        notifyListeners(true, text);
        options.onStart?.();
      }
    };

    utterance.onend = () => {
      if (sessionId !== activeSessionId) return;
      currentIndex++;
      speakNextChunk();
    };

    utterance.onerror = (e) => {
      if (sessionId !== activeSessionId) return;
      console.warn('Browser TTS chunk warning:', e);
      currentIndex++;
      if (currentIndex < sentences.length) {
        speakNextChunk();
      } else {
        activeUtterance = null;
        if (keepAliveTimer) {
          clearInterval(keepAliveTimer);
          keepAliveTimer = null;
        }
        notifyListeners(false, null);
        options.onError?.(e);
      }
    };

    activeUtterance = utterance;

    if (!keepAliveTimer) {
      keepAliveTimer = setInterval(() => {
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        } else if (keepAliveTimer) {
          clearInterval(keepAliveTimer);
          keepAliveTimer = null;
        }
      }, 10000);
    }

    try {
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech speak error:', err);
      notifyListeners(false, null);
      options.onError?.(err);
    }
  };

  // Delay 60ms after cancel() to prevent Chrome/Android from dropping the utterance silently
  fallbackStartTimer = setTimeout(speakNextChunk, 60);
}

/**
 * Plays clean, melodic speech aloud across every device (Android, iOS, Desktop).
 * Uses studio-quality /api/tts WAV audio first, with automatic fallback to browser SpeechSynthesis.
 */
export function speakTextAloud(text: string, options: SpeakOptions = {}): boolean {
  if (typeof window === 'undefined') return false;

  stopSpeech();
  unlockAudioPipeline();

  const sessionId = ++activeSessionId;
  const lang = options.language || 'gu';
  const cleaned = cleanTextForSpeech(text, lang).slice(0, 2000);

  if (!cleaned) {
    options.onEnd?.();
    return false;
  }

  if (options.playChime) {
    playChimeFeedback(660, 80);
  }

  // Immediately show active state so user knows the tap registered
  notifyListeners(true, text);
  options.onStart?.();

  const cacheKey = `${lang}:${cleaned}`;
  const playWavUrl = async (url: string) => {
    const audio = getSharedAudio();
    if (!audio || sessionId !== activeSessionId) return false;

    return new Promise<boolean>((resolve) => {
      const cleanup = () => {
        audio.onended = null;
        audio.onerror = null;
      };

      audio.onended = () => {
        cleanup();
        if (sessionId === activeSessionId) {
          notifyListeners(false, null);
          options.onEnd?.();
        }
        resolve(true);
      };

      audio.onerror = () => {
        cleanup();
        resolve(false);
      };

      audio.src = url;
      audio.volume = 1;
      audio.currentTime = 0;

      const p = audio.play();
      if (p) {
        p.catch(() => {
          cleanup();
          resolve(false);
        });
      }
    });
  };

  void (async () => {
    // 1. Instant replay from cache
    const cachedUrl = ttsBlobCache.get(cacheKey);
    if (cachedUrl) {
      const ok = await playWavUrl(cachedUrl);
      if (ok || sessionId !== activeSessionId) return;
    }

    // 2. Fetch studio-quality WAV from server (/api/tts -> gemini-3.8-flash-lite-tts)
    const controller = new AbortController();
    activeTtsAbort = controller;

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned, language: lang }),
        signal: controller.signal,
      });

      if (sessionId !== activeSessionId) return;

      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('audio')) {
          const blob = await response.blob();
          if (sessionId !== activeSessionId) return;
          const url = URL.createObjectURL(blob);

          if (ttsBlobCache.size >= MAX_CLIENT_TTS_CACHE) {
            const oldestKey = ttsBlobCache.keys().next().value;
            if (oldestKey) {
              const oldUrl = ttsBlobCache.get(oldestKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
              ttsBlobCache.delete(oldestKey);
            }
          }
          ttsBlobCache.set(cacheKey, url);

          const ok = await playWavUrl(url);
          if (ok || sessionId !== activeSessionId) return;
        }
      }
    } catch (err: any) {
      if (err?.name === 'AbortError' || sessionId !== activeSessionId) return;
      console.warn('Server TTS unavailable, switching to device voice:', err?.message || err);
    } finally {
      if (activeTtsAbort === controller) {
        activeTtsAbort = null;
      }
    }

    // 3. Seamless fallback to hardened browser SpeechSynthesis
    speakWithBrowserFallback(text, cleaned, sessionId, options);
  })();

  return true;
}

/**
 * Stops any ongoing server WAV or browser speech immediately
 */
export function stopSpeech() {
  activeSessionId++;

  if (activeTtsAbort) {
    try {
      activeTtsAbort.abort();
    } catch {
      // Non-blocking
    }
    activeTtsAbort = null;
  }

  if (fallbackStartTimer) {
    clearTimeout(fallbackStartTimer);
    fallbackStartTimer = null;
  }

  if (keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }

  if (sharedAudio) {
    try {
      sharedAudio.onended = null;
      sharedAudio.onerror = null;
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch {
      // Non-blocking
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Non-blocking
    }
  }

  activeUtterance = null;
  notifyListeners(false, null);
}

/**
 * Checks if speech is currently active
 */
export function isSpeakingAloud(): boolean {
  if (isCurrentlyPlaying) return true;
  if (sharedAudio && !sharedAudio.paused && !sharedAudio.ended) return true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return window.speechSynthesis.speaking || activeUtterance !== null;
  }
  return false;
}
