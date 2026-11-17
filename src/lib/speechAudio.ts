/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Robust Cross-Platform Speech Synthesis and Web Audio Engine
 * Fixes silent button clicks, missing Gujarati voices, Chrome garbage collection bugs,
 * and audio suspension issues across Desktop, Android, iOS, and Linux.
 */

// Global voice cache & active utterance tracking to prevent garbage collection
let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let keepAliveTimer: any = null;
let audioCtx: (AudioContext | null) = null;

// Audio listeners for UI updates
type AudioStateListener = (isSpeaking: boolean, text: string | null) => void;
const listeners = new Set<AudioStateListener>();

function notifyListeners(isSpeaking: boolean, text: string | null = null) {
  listeners.forEach(fn => {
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

/**
 * Initializes voice list and unlocks AudioContext upon user gesture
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

// Auto init on import in browser
if (typeof window !== 'undefined') {
  initSpeechEngine();
}

/**
 * Unlocks Web Audio context and audio pipeline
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
        audioCtx.resume();
      }
    }
  } catch (e) {
    console.warn('AudioContext unlock notice:', e);
  }

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.resume();
    } catch {}
  }
}

/**
 * Plays a pleasant soft chime to confirm button activation and warm up audio
 */
export function playChimeFeedback(frequency = 587.33, durationMs = 120) {
  if (typeof window === 'undefined') return;
  try {
    unlockAudioPipeline();
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.5, audioCtx.currentTime + durationMs / 1000);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + durationMs / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + durationMs / 1000);
  } catch (e) {
    // Non-blocking
  }
}

/**
 * Cleans markdown, formatting, code blocks, and replaces scientific abbreviations
 * with readable Gujarati words so speech sounds smooth and natural.
 */
export function cleanTextForSpeech(raw: string): string {
  if (!raw) return '';

  let text = raw
    // Strip markdown code blocks & inline code
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    // Strip LaTeX math markers and common commands
    .replace(/\$/g, '')
    .replace(/\\\[|\\\]|\\\(|\\\)/g, ' ')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '$1 ભાગ્યા $2')
    .replace(/\\Delta/g, ' ડેલ્ટા ')
    .replace(/\\Phi|\\phi/g, ' ફાઈ ')
    .replace(/\\nu/g, ' ન્યુ ')
    .replace(/\\lambda/g, ' લેમ્ડા ')
    .replace(/\\times|\\cdot/g, ' ગુણ્યા ')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\[,;:!]/g, ' ')
    // Strip markdown headers & bold/italic symbols
    .replace(/#{1,6}\s*/g, '')
    .replace(/[*_~`]+/g, '')
    // Strip URLs and markdown links
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    // Common scientific formulas and symbols to Gujarati pronunciation
    .replace(/\bV\b/g, ' વોલ્ટ ')
    .replace(/\bI\b/g, ' પ્રવાહ આઈ ')
    .replace(/\bR\b/g, ' અવરોધ આર ')
    .replace(/Ω|ohm|ohms/gi, ' ઓહ્મ ')
    .replace(/µA|uA/g, ' માઇક્રો એમ્પીયર ')
    .replace(/mA/g, ' મિલી એમ્પીયર ')
    .replace(/\bA\b/g, ' એમ્પીયર ')
    .replace(/cm/g, ' સેન્ટીમીટર ')
    .replace(/mm/g, ' મિલીમીટર ')
    .replace(/ml/g, ' મિલીલીટર ')
    .replace(/°C/g, ' ડિગ્રી સેલ્સિયસ ')
    .replace(/HCl/g, ' હાઈડ્રોક્લોરિક એસિડ ')
    .replace(/NaOH/g, ' સોડિયમ હાઈડ્રોક્સાઈડ ')
    .replace(/KMnO4/g, ' પોટેશિયમ પરમેંગેનેટ ')
    .replace(/H2SO4/g, ' સલ્ફ્યુરિક એસિડ ')
    .replace(/HNO3/g, ' નાઈટ્રિક એસિડ ')
    .replace(/NH4\+/g, ' એમોનિયમ આયન ')
    .replace(/Fe\+?2\+?|Fe\+?3\+?/g, ' આયર્ન ')
    .replace(/Cu\+?2\+?/g, ' કોપર ')
    // Remove unwanted symbols
    .replace(/[{}[\]()<>=+*/\\|^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

/**
 * Finds the most suitable voice available on the device,
 * prioritizing the warm, calm Indian tutor voice heard in the video.
 */
function getBestVoice(): { voice: SpeechSynthesisVoice | null; langCode: string } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: null, langCode: 'gu-IN' };
  }

  let voices = cachedVoices;
  if (voices.length === 0) {
    voices = window.speechSynthesis.getVoices();
    cachedVoices = voices;
  }

  // 1. Try Native Gujarati Voice - prefer male if available
  const guMale = voices.find(v => 
    (v.lang.toLowerCase().includes('gu') || v.name.toLowerCase().includes('gujarati')) &&
    (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('man') || v.name.toLowerCase().includes('hemant') || v.name.toLowerCase().includes('madhur'))
  );
  if (guMale) return { voice: guMale, langCode: guMale.lang || 'gu-IN' };

  const guVoice = voices.find(v => 
    v.lang.toLowerCase().includes('gu') || 
    v.name.toLowerCase().includes('gujarati')
  );
  if (guVoice) {
    return { voice: guVoice, langCode: guVoice.lang || 'gu-IN' };
  }

  // 2. Try Hindi Voice - prefer natural male tutor voice (Hemant, Madhur, Google Hindi Male)
  // Devanagari phonetics accurately pronounce Gujarati with the natural tutor cadence in the video
  const hiMale = voices.find(v => 
    (v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi')) &&
    (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('hemant') || v.name.toLowerCase().includes('madhur') || v.name.toLowerCase().includes('google'))
  );
  if (hiMale) return { voice: hiMale, langCode: hiMale.lang || 'hi-IN' };

  const hiVoice = voices.find(v => 
    v.lang.toLowerCase().includes('hi') || 
    v.name.toLowerCase().includes('hindi')
  );
  if (hiVoice) {
    return { voice: hiVoice, langCode: hiVoice.lang || 'hi-IN' };
  }

  // 3. Try Indian English Male Voice
  const inMale = voices.find(v => 
    (v.lang.toLowerCase().includes('in') || v.name.toLowerCase().includes('india')) &&
    (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('prabhat') || v.name.toLowerCase().includes('ravi'))
  );
  if (inMale) return { voice: inMale, langCode: inMale.lang || 'en-IN' };

  const inVoice = voices.find(v => 
    v.lang.toLowerCase().includes('in') || 
    v.name.toLowerCase().includes('india')
  );
  if (inVoice) {
    return { voice: inVoice, langCode: inVoice.lang || 'en-IN' };
  }

  // 4. Fallback to default system voice
  const defaultVoice = voices.find(v => v.default) || voices[0] || null;
  return { voice: defaultVoice, langCode: defaultVoice?.lang || 'en-US' };
}

export interface SpeakOptions {
  rate?: number; // 0.8 to 1.3
  pitch?: number; // 0.85 to 1.1
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
  playChime?: boolean;
}

/**
 * Plays speech aloud with multi-layer fallback, sentence chunking,
 * Chrome keep-alive, and audio un-suspension.
 * Defaults to the calm, natural tutor pitch (0.88) and rate (0.90) from the video.
 */
export function speakTextAloud(text: string, options: SpeakOptions = {}): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported on this device.');
    options.onError?.('Speech synthesis not supported');
    return false;
  }

  // Always stop previous speech before starting
  stopSpeech();

  // Play auditory feedback chime so user knows button click succeeded
  if (options.playChime !== false) {
    playChimeFeedback(660, 100);
  }

  unlockAudioPipeline();

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    options.onEnd?.();
    return false;
  }

  const { voice, langCode } = getBestVoice();

  // Split long texts into manageable sentences to prevent Chrome 15-second cutoff
  const sentences = cleaned.match(/[^.!?।\n]+[.!?।\n]*/g) || [cleaned];
  let currentIndex = 0;

  const speakNextChunk = () => {
    if (currentIndex >= sentences.length) {
      activeUtterance = null;
      if (keepAliveTimer) clearInterval(keepAliveTimer);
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
    // Tutor settings from video: pitch ~0.88 (warm male voice) and rate ~0.90 (steady teacher pacing)
    utterance.rate = options.rate || 0.90;
    utterance.pitch = options.pitch || 0.88;
    utterance.lang = langCode;

    if (voice) {
      utterance.voice = voice;
    }

    utterance.onstart = () => {
      if (currentIndex === 0) {
        notifyListeners(true, text);
        options.onStart?.();
      }
    };

    utterance.onend = () => {
      currentIndex++;
      speakNextChunk();
    };

    utterance.onerror = (e) => {
      console.warn('SpeechSynthesis chunk warning:', e);
      // Attempt next chunk or fallback without crashing
      currentIndex++;
      if (currentIndex < sentences.length) {
        speakNextChunk();
      } else {
        activeUtterance = null;
        if (keepAliveTimer) clearInterval(keepAliveTimer);
        notifyListeners(false, null);
        options.onError?.(e);
      }
    };

    activeUtterance = utterance;

    // Chrome keep-alive hack: periodically pause and resume to prevent engine freeze
    if (!keepAliveTimer) {
      keepAliveTimer = setInterval(() => {
        if (window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        } else {
          clearInterval(keepAliveTimer);
          keepAliveTimer = null;
        }
      }, 10000);
    }

    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech speak error:', err);
      options.onError?.(err);
      notifyListeners(false, null);
    }
  };

  speakNextChunk();
  return true;
}

/**
 * Stops any ongoing speech immediately
 */
export function stopSpeech() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    if (keepAliveTimer) {
      clearInterval(keepAliveTimer);
      keepAliveTimer = null;
    }
    window.speechSynthesis.cancel();
    activeUtterance = null;
    notifyListeners(false, null);
  } catch (e) {
    console.error('Error stopping speech:', e);
  }
}

/**
 * Checks if speech is currently active
 */
export function isSpeakingAloud(): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  return window.speechSynthesis.speaking || activeUtterance !== null;
}
