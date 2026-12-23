/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Mic, 
  MicOff, 
  Send, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  RotateCcw, 
  Copy, 
  Check, 
  Zap, 
  BookOpen, 
  Power,
  ChevronDown,
  Camera,
  Image as ImageIcon,
  X,
  ExternalLink,
  HelpCircle,
  FileQuestion,
  AlertCircle,
  Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { GeminiApiClient } from '../../lib/geminiApi';
import { speakTextAloud, stopSpeech, isSpeakingAloud, unlockAudioPipeline } from '../../lib/speechAudio';
import { FormattedAiText, cleanAiTextForCopy } from '../common/FormattedAiText';
import { useLanguage, getChapterOptions, getQuickGreetings } from '../../context/LanguageContext';
import { AgentSwarmConsole } from '../agentic/AgentSwarmConsole';
import { PARTNER_APPS } from '../../data/partnerApps';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isVoiceInput?: boolean;
  image?: string;
}

interface AiTutorModeProps {
  onNavigateToPractical?: (practicalId: string) => void;
  className?: string;
}

export const AiTutorMode: React.FC<AiTutorModeProps> = ({
  onNavigateToPractical,
  className = ''
}) => {
  const { language, t } = useLanguage();
  const [showPartnerApps, setShowPartnerApps] = useState(false);
  const chapterOptions = getChapterOptions(language);
  const quickGreetings = getQuickGreetings(language);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'ai',
      text: t.aiWelcomeText,
      timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputText, setInputText] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [interimSpeech, setInterimSpeech] = useState<string>('');
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);
  const activeChapter = chapterOptions[activeChapterIndex] || chapterOptions[0];
  const [isChapterDropdownOpen, setIsChapterDropdownOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [autoVoiceResponse, setAutoVoiceResponse] = useState<boolean>(true);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSwarmOpen, setIsSwarmOpen] = useState<boolean>(false);
  const [tutorSpeechPitch] = useState<number>(0.88);
  const [tutorSpeechRate] = useState<number>(0.90);

  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  // Sync welcome greeting when user switches language before starting conversation
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            ...prev[0],
            text: t.aiWelcomeText,
            timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' }),
          },
        ];
      }
      return prev;
    });
  }, [language, t.aiWelcomeText, t.speechLocale]);

  // Auto-scroll chat when messages update
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimSpeech, isLoading, selectedImage]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  // Compress & read image to base64
  const processImageFile = (file: File) => {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMicNotice(
        language === 'en'
          ? 'Please select an image file only.'
          : language === 'hi'
          ? 'कृपया केवल फोटो (इमेज) फाइल चुनें।'
          : 'કૃપા કરીને ફક્ત ફોટો (ઈમેજ) ફાઇલ પસંદ કરો.'
      );
      setTimeout(() => setMicNotice(null), 4000);
      return;
    }

    setImageFileName(file.name);
    const reader = new FileReader();

    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) return;

      // Resize image via Canvas if larger than 1280px to ensure fast upload
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDimension = 1280;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setSelectedImage(compressed);
        } else {
          setSelectedImage(result);
        }

        // Auto prefill hint if input is empty
        if (!inputText.trim()) {
          setInputText(
            language === 'en'
              ? 'Please solve the question shown in this textbook photo step by step.'
              : language === 'hi'
              ? 'कृपया इस किताब के फोटो में दिए गए प्रश्न का पूरा हल समझाइए।'
              : 'કૃપા કરીને આ ચોપડીના ફોટામાં દર્શાવેલ પ્રશ્નનો સંપૂર્ણ ઉકેલ આપો.'
          );
        }
      };
      img.src = result;
    };

    reader.readAsDataURL(file);
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    // reset input value so re-selecting same photo triggers
    e.target.value = '';
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    e.target.value = '';
  };

  const handleRemoveSelectedImage = () => {
    setSelectedImage(null);
    setImageFileName(null);
  };

  // Voice Command: Start / Stop listening
  const toggleVoiceListening = () => {
    unlockAudioPipeline();
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = () => {
    stopSpeech();
    setCurrentlySpeakingId(null);
    setMicNotice(null);

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicNotice(
        language === 'en'
          ? 'Speech recognition is not supported in this browser. You can type your question or upload a photo.'
          : language === 'hi'
          ? 'आपके ब्राउज़र में माइक स्पीच समर्थित नहीं है। आप नीचे प्रश्न लिख सकते हैं या फोटो भेज सकते हैं।'
          : 'તમારા બ્રાઉઝરમાં માઇક્રોફોન સ્પીચ સપોર્ટેડ નથી. તમે નીચે પ્રશ્ન લખી શકો છો અથવા ફોટો પાડી શકો છો.'
      );
      setTimeout(() => setMicNotice(null), 5000);
      return;
    }

    try {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = t.speechLocale;

      recognition.onstart = () => {
        setIsListening(true);
        setInterimSpeech('');
      };

      recognition.onresult = (event: any) => {
        let currentInterim = '';
        let finalPhrase = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalPhrase += event.results[i][0].transcript;
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        if (currentInterim) {
          setInterimSpeech(currentInterim);
        }

        if (finalPhrase) {
          const fullQuery = (inputText ? inputText + ' ' : '') + finalPhrase;
          setInputText(fullQuery);
          setInterimSpeech('');
          setIsListening(false);
          // Automatically submit voice question
          handleSendQuery(fullQuery, true);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition warning:', event.error);
        setIsListening(false);
        setInterimSpeech('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setMicNotice(
            language === 'en'
              ? 'Microphone access is blocked. Allow Microphone permission in browser settings, or open the live SciLab 12 site directly in Chrome.'
              : language === 'hi'
              ? 'माइक्रोफ़ोन बंद है। ब्राउज़र सेटिंग्स में अनुमति दें, या लाइव SciLab 12 साइट को सीधे Chrome में खोलें।'
              : 'માઇક્રોફોન બંધ છે. બ્રાઉઝર સેટિંગ્સમાં મંજૂરી આપો, અથવા લાઇવ SciLab 12 સાઇટ સીધી Chrome માં ખોલો.'
          );
        } else if (event.error === 'no-speech') {
          setMicNotice(
            language === 'en'
              ? 'No speech was detected. Please tap the mic again and speak clearly.'
              : language === 'hi'
              ? 'कोई आवाज़ सुनाई नहीं दी। कृपया माइक फिर से दबाकर बोलें।'
              : 'કોઈ અવાજ પકડાયો નથી. કૃપા કરીને માઇક ફરી દબાવીને બોલો.'
          );
        }
        setTimeout(() => setMicNotice(null), 4000);
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimSpeech('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error('Error starting recognition:', e);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }
    setIsListening(false);
    setInterimSpeech('');
  };

  // Play spoken response in video-matched tutor voice
  const handleToggleSpeakMessage = (messageId: string, text: string) => {
    unlockAudioPipeline();

    if (currentlySpeakingId === messageId) {
      stopSpeech();
      setCurrentlySpeakingId(null);
      return;
    }

    setCurrentlySpeakingId(messageId);
    speakTextAloud(text, {
      language,
      pitch: tutorSpeechPitch,
      rate: tutorSpeechRate,
      onStart: () => setCurrentlySpeakingId(messageId),
      onEnd: () => setCurrentlySpeakingId(null),
      onError: () => setCurrentlySpeakingId(null),
    });
  };

  // Send query to AI
  const handleSendQuery = async (queryText?: string, fromVoice = false) => {
    unlockAudioPipeline();

    const textToSend = (queryText !== undefined ? queryText : inputText).trim();
    const imageToSend = selectedImage;

    if ((!textToSend && !imageToSend) || isLoading) return;

    // Reset inputs
    setInputText('');
    setSelectedImage(null);
    setImageFileName(null);
    setInterimSpeech('');
    stopSpeech();
    setCurrentlySpeakingId(null);

    const userMessage: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text:
        textToSend ||
        (language === 'en'
          ? 'Solve textbook photo doubt'
          : language === 'hi'
          ? 'किताब के फोटो का प्रश्न हल करें'
          : 'ચોપડી/ડાઉટનો ફોટો સોલ્વ કરો'),
      timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' }),
      isVoiceInput: fromVoice,
      image: imageToSend || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const aiMessageId = `msg_ai_${Date.now()}`;
    const placeholderAiMessage: ChatMessage = {
      id: aiMessageId,
      sender: 'ai',
      text: '',
      timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, placeholderAiMessage]);

    try {
      let fullAccumulated = '';
      const cleanQuestion =
        textToSend ||
        (language === 'en'
          ? 'Please solve and explain the science question or diagram shown in this photo.'
          : language === 'hi'
          ? 'कृपया इस फोटो में दिखाए गए विज्ञान के प्रश्न या चित्र को विस्तार से हल करें।'
          : 'કૃપા કરીને આ ફોટામાં દર્શાવેલ ચોપડીનો પ્રશ્ન અથવા ડાઉટ ઉકેલો.');
      const recentHistory = messages
        .filter(m => m.id !== 'welcome' && m.text.trim().length > 0)
        .slice(-6)
        .map(m => ({ sender: m.sender, text: m.text }));

      const response = await GeminiApiClient.askAssistantStream(
        cleanQuestion,
        activeChapter,
        undefined,
        imageToSend ? 'detailed' : 'turbo',
        (accumulated) => {
          fullAccumulated = accumulated;
          setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: accumulated } : m));
        },
        imageToSend || undefined,
        recentHistory,
        language
      );

      const finalText = fullAccumulated || response.reply;
      setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: finalText } : m));
      setIsLoading(false);

      // Auto speak aloud in tutor voice
      if (autoVoiceResponse && finalText) {
        setCurrentlySpeakingId(aiMessageId);
        speakTextAloud(finalText, {
          language,
          pitch: tutorSpeechPitch,
          rate: tutorSpeechRate,
          onStart: () => setCurrentlySpeakingId(aiMessageId),
          onEnd: () => setCurrentlySpeakingId(null),
          onError: () => setCurrentlySpeakingId(null),
        });
      }
    } catch {
      const fallbackText =
        language === 'en'
          ? 'There was a momentary delay reaching the server. Please ask your question again—I am right here to help.'
          : language === 'hi'
          ? 'उत्तर प्राप्त करने में क्षणिक कठिनाई हुई। कृपया अपना प्रश्न फिर से पूछें।'
          : 'નમસ્તે બેટા. પ્રશ્નનો જવાબ મેળવવામાં ક્ષણિક તકલીફ થઈ. કૃપા કરીને પ્રશ્ન ફરીથી પૂછો, હું મદદ કરવા અહીં જ છું.';
      setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: fallbackText } : m));
      setIsLoading(false);

      if (autoVoiceResponse) {
        setCurrentlySpeakingId(aiMessageId);
        speakTextAloud(fallbackText, {
          language,
          pitch: tutorSpeechPitch,
          rate: tutorSpeechRate,
          onStart: () => setCurrentlySpeakingId(aiMessageId),
          onEnd: () => setCurrentlySpeakingId(null),
          onError: () => setCurrentlySpeakingId(null),
        });
      }
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(cleanAiTextForCopy(text));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    stopSpeech();
    setCurrentlySpeakingId(null);
    setSelectedImage(null);
    setImageFileName(null);
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: t.aiWelcomeText,
        timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  // Determine current orb state: SPEAKING, LISTENING, or ONLINE
  const isSpeakingAny = currentlySpeakingId !== null || isSpeakingAloud();
  const orbState: 'SPEAKING' | 'LISTENING' | 'ONLINE' = isListening 
    ? 'LISTENING' 
    : isSpeakingAny 
    ? 'SPEAKING' 
    : 'ONLINE';

  return (
    <div className={`space-y-4 max-w-4xl mx-auto ${className}`}>
      
      {/* Hidden file inputs for Camera and Gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCameraChange}
        className="hidden"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleGalleryChange}
        className="hidden"
      />

      {/* Top Header Card (with Connected App Link & Live Badge) */}
      <div className="bg-slate-950/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          
          {/* Left Badge: (((•))) લાઈવ AI ગુરુ LIVE */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2 bg-gradient-to-r from-emerald-950 to-teal-950 border border-emerald-500/40 px-3.5 py-1.5 rounded-full shadow-lg shadow-emerald-950/60">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span className="text-xs sm:text-sm font-black text-emerald-300">
                {t.aiGuruBadge}
              </span>
              <span className="bg-emerald-500 text-slate-950 text-[10px] font-black px-1.5 py-0.2 rounded-md">
                LIVE
              </span>
            </div>

            {/* Connected Partner Apps Switcher (3 verified apps) */}
            <button
              type="button"
              onClick={() => setShowPartnerApps((prev) => !prev)}
              aria-expanded={showPartnerApps}
              className="flex items-center gap-1.5 bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/40 text-indigo-200 hover:text-white px-3 py-1.5 rounded-full text-xs font-bold transition shadow-sm cursor-pointer"
              title={t.partnerAppMobile}
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>{t.partnerAppBtn}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform ${showPartnerApps ? 'rotate-180' : ''}`}
              />
            </button>
          </div>

          {/* Right Badges & Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/80 px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm">
              <span>{t.aiCandidateLabel}</span>
              <span className="font-extrabold text-amber-200">Patel Haresh</span>
            </span>

            {/* Auto Spoken Voice Toggle */}
            <button
              onClick={() => {
                unlockAudioPipeline();
                setAutoVoiceResponse(!autoVoiceResponse);
                if (autoVoiceResponse) stopSpeech();
              }}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                autoVoiceResponse
                  ? 'bg-sky-950 text-sky-300 border-sky-600 shadow-sm'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title={t.aiVoiceOn}
            >
              {autoVoiceResponse ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                  <span>{t.aiVoiceOn}</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t.aiVoiceOff}</span>
                </>
              )}
            </button>

            {/* Live Agent Swarm Drawer Toggle */}
            <button
              onClick={() => setIsSwarmOpen((prev) => !prev)}
              className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border whitespace-nowrap shrink-0 cursor-pointer ${
                isSwarmOpen
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500 shadow-sm'
                  : 'bg-slate-900 hover:bg-slate-800 text-cyan-300 border-cyan-800/60'
              }`}
              title={
                language === 'en'
                  ? 'Open Autonomous Multi-Agent Swarm'
                  : language === 'hi'
                  ? 'ऑटोनॉमस मल्टी-एजेंट स्वार्म खोलें'
                  : 'ઓટોનોમસ મલ્ટી-એજન્ટ સ્વોર્મ ખોલો'
              }
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                {language === 'en'
                  ? 'Agent Swarm'
                  : language === 'hi'
                  ? 'एजेंट स्वार्म'
                  : 'એજન્ટ સ્વોર્મ'}
              </span>
            </button>

            {/* Clear Chat */}
            <button
              onClick={handleClearChat}
              className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-xl transition"
              title={
                language === 'en'
                  ? 'Restart conversation'
                  : language === 'hi'
                  ? 'वार्तालाप पुनः आरंभ करें'
                  : 'વાતચીત ફરીથી શરૂ કરો'
              }
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline 3-App Partner Grid (never clips inside overflow-hidden cards) */}
        {showPartnerApps && (
          <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PARTNER_APPS.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-col gap-0.5 rounded-xl border p-2.5 transition ${app.accentClass}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold truncate">{app.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
                </div>
                <span className="text-[11px] opacity-85 leading-snug">
                  {app.description[language]}
                </span>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Live 4-Agent STEM Swarm Console */}
      {isSwarmOpen && (
        <AgentSwarmConsole compact onNavigateAway={() => setIsSwarmOpen(false)} />
      )}

      {/* Mic Warning Toast if permissions need attention */}
      {micNotice && (
        <div className="bg-amber-950/90 border border-amber-600 text-amber-200 px-4 py-2.5 rounded-2xl text-xs flex items-center gap-2 shadow-lg animate-fade-in">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{micNotice}</span>
        </div>
      )}

      {/* Hero Visualizer: The Glowing Power Orb from the Video */}
      <div className="relative bg-gradient-to-b from-slate-950 via-[#060814] to-slate-950 border border-slate-800/90 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
        
        {/* Ambient Radial Halo FX */}
        <div className={`absolute w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
          orbState === 'LISTENING' 
            ? 'bg-cyan-500/25 scale-125' 
            : orbState === 'SPEAKING'
            ? 'bg-purple-600/30 scale-125'
            : 'bg-indigo-600/15 scale-100'
        }`} />

        {/* Central Orb Button with Concentric Glowing Rings */}
        <div className="relative my-3 flex items-center justify-center">
          {/* Outer Ring 1 */}
          <div className={`absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-cyan-500/20 transition-all duration-1000 ${
            orbState !== 'ONLINE' ? 'animate-ping opacity-30' : 'opacity-20'
          }`} />

          {/* Outer Ring 2 */}
          <div className={`absolute w-36 h-36 sm:w-44 sm:h-44 rounded-full border-2 transition-all duration-500 ${
            orbState === 'LISTENING'
              ? 'border-cyan-400/60 shadow-[0_0_30px_rgba(34,211,238,0.4)] animate-pulse'
              : orbState === 'SPEAKING'
              ? 'border-purple-400/60 shadow-[0_0_30px_rgba(168,85,247,0.4)] animate-pulse'
              : 'border-slate-800 shadow-[0_0_20px_rgba(15,23,42,0.6)]'
          }`} />

          {/* Inner Glowing Interactive Power/Mic Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleVoiceListening}
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-all duration-500 shadow-2xl z-10 cursor-pointer ${
              orbState === 'LISTENING'
                ? 'bg-gradient-to-b from-cyan-900 to-slate-950 border-2 border-cyan-400 text-cyan-300 shadow-cyan-500/50'
                : orbState === 'SPEAKING'
                ? 'bg-gradient-to-b from-purple-900 to-slate-950 border-2 border-purple-400 text-purple-300 shadow-purple-500/50'
                : 'bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-slate-700 text-cyan-400 hover:border-cyan-500/60 shadow-slate-950'
            }`}
            title={
              language === 'en'
                ? 'Tap to speak or stop'
                : language === 'hi'
                ? 'बोलने या रोकने के लिए यहाँ दबाएँ'
                : 'બોલવા અથવા રોકવા માટે અહીં દબાવો'
            }
          >
            {/* Center Icon */}
            {orbState === 'LISTENING' ? (
              <Mic className="w-9 h-9 sm:w-11 sm:h-11 animate-pulse" />
            ) : orbState === 'SPEAKING' ? (
              <Power className="w-9 h-9 sm:w-11 sm:h-11 animate-pulse text-purple-300" />
            ) : (
              <Power className="w-9 h-9 sm:w-11 sm:h-11 text-cyan-400" />
            )}

            {/* State Label: ONLINE / LISTENING / SPEAKING (Exactly like in video!) */}
            <span className={`text-[10px] sm:text-xs font-black tracking-widest mt-1 uppercase ${
              orbState === 'LISTENING'
                ? 'text-cyan-300 animate-pulse'
                : orbState === 'SPEAKING'
                ? 'text-purple-300 animate-pulse'
                : 'text-slate-400'
            }`}>
              {orbState}
            </span>
          </motion.button>
        </div>

        {/* Animated Sound Wave Equalizer (Exactly as in video) */}
        <div className="flex items-center justify-center gap-1.5 h-8 my-2">
          {[25, 60, 95, 45, 80, 100, 70, 90, 40, 75, 100, 50, 85, 30].map((h, idx) => {
            const isActive = orbState !== 'ONLINE';
            const heightPx = isActive ? (h * 0.28) : 4;
            return (
              <motion.span
                key={idx}
                animate={{ height: heightPx }}
                transition={{ duration: 0.18, repeat: isActive ? Infinity : 0, repeatType: 'reverse' }}
                className={`w-1 sm:w-1.5 rounded-full transition-colors ${
                  orbState === 'LISTENING'
                    ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]'
                    : orbState === 'SPEAKING'
                    ? 'bg-purple-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]'
                    : 'bg-slate-700/60'
                }`}
              />
            );
          })}
        </div>

        {/* Dynamic Status Text Pill from the Video */}
        <div className="mt-2 text-center">
          <p className="text-xs sm:text-sm font-bold text-slate-200 flex items-center justify-center gap-2">
            {orbState === 'LISTENING' && (
              <span className="text-cyan-400">{t.aiListeningText}</span>
            )}
            {orbState === 'SPEAKING' && (
              <span className="text-purple-300">{t.aiSpeakingText}</span>
            )}
            {orbState === 'ONLINE' && (
              <span className="text-slate-400">{t.aiOnlineText}</span>
            )}
          </p>

          {/* Active Chapter / Topic Pill Selector */}
          <div className="relative inline-block mt-2">
            <button
              onClick={() => setIsChapterDropdownOpen(!isChapterDropdownOpen)}
              className="bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t.aiActiveChapterLabel} <span className="text-cyan-300 font-extrabold">{activeChapter}</span></span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {/* Chapter Selection Dropdown */}
            {isChapterDropdownOpen && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-80 bg-slate-900 border border-slate-700 rounded-2xl p-2 shadow-2xl z-30 space-y-1 text-left text-xs">
                {chapterOptions.map((ch, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveChapterIndex(i);
                      setIsChapterDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2 rounded-xl transition ${
                      activeChapterIndex === i 
                        ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800' 
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Suggested Quick Questions & Photo Doubt Chip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
        <button
          onClick={() => cameraInputRef.current?.click()}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold shrink-0 transition flex items-center gap-1.5 shadow-md shadow-amber-950/40 hover:scale-105"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>{t.aiPhotoAskBtn}</span>
        </button>

        <span className="text-[11px] font-bold text-slate-400 shrink-0 flex items-center gap-1">
          <Zap className="w-3 h-3 text-amber-400" />
          {t.aiQuickAskLabel}
        </span>
        {quickGreetings.map((qg, idx) => (
          <button
            key={idx}
            onClick={() => handleSendQuery(qg.text, false)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-300 text-xs font-semibold shrink-0 transition flex items-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-3 h-3 text-cyan-400" />
            <span>{qg.label}</span>
          </button>
        ))}
      </div>

      {/* Conversational Chat Area: Showing Text and Speaking with AI Voice */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl p-3 sm:p-6 shadow-2xl flex flex-col h-[430px] sm:h-[420px] min-w-0 overflow-hidden">
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin min-w-0">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isSpeakingThis = currentlySpeakingId === msg.id;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-md">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 space-y-2 text-xs leading-relaxed ${
                  isUser 
                    ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-lg' 
                    : 'bg-slate-900 border border-slate-800 text-slate-200 shadow-md'
                }`}>
                  <div className="flex items-center justify-between gap-3 text-[10px] opacity-75 border-b border-white/10 pb-1 mb-1">
                    <span className="font-bold flex items-center gap-1">
                      {isUser ? (
                        <>
                          <span>{t.aiYourQuestion}</span>
                          {msg.isVoiceInput && <span className="bg-white/20 px-1.5 py-0.2 rounded font-mono">{t.aiVoiceTag}</span>}
                          {msg.image && <span className="bg-amber-400/30 text-amber-200 px-1.5 py-0.2 rounded font-mono">{t.aiPhotoTag}</span>}
                        </>
                      ) : (
                        <span className="text-cyan-300 font-bold">✨ {t.aiGuruBadge}</span>
                      )}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* Uploaded Image Thumbnail in Chat */}
                  {msg.image && (
                    <div className="rounded-xl overflow-hidden border border-white/20 my-2 max-w-[260px] bg-slate-950">
                      <img 
                        src={msg.image} 
                        alt="Uploaded Textbook Doubt" 
                        className="w-full max-h-48 object-contain"
                      />
                    </div>
                  )}

                  {/* Message Body */}
                  <div className="font-sans text-xs sm:text-[13px] leading-relaxed">
                    {msg.text ? (
                      isUser ? (
                        <div className="whitespace-pre-wrap">{msg.text}</div>
                      ) : (
                        <FormattedAiText text={msg.text} />
                      )
                    ) : (
                      <div className="flex items-center gap-2 text-cyan-400 py-1">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
                        <span>{t.aiThinkingText}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Bar for AI message: Speak aloud in tutor voice, copy */}
                  {!isUser && msg.text && (
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px]">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleSpeakMessage(msg.id, msg.text)}
                          className={`px-3 py-1 rounded-xl font-bold flex items-center gap-1.5 transition ${
                            isSpeakingThis
                              ? 'bg-purple-950 text-purple-300 border border-purple-600 animate-pulse shadow-md shadow-purple-950'
                              : 'bg-slate-950 hover:bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-slate-800'
                          }`}
                          title={isSpeakingThis ? t.aiStopAudioBtn : t.aiListenAloudBtn}
                        >
                          {isSpeakingThis ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5 text-purple-400" />
                              <span>{t.aiStopAudioBtn}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                              <span>{t.aiListenAloudBtn}</span>
                            </>
                          )}
                        </button>

                        {/* Speaking Wave Indicator */}
                        {isSpeakingThis && (
                          <div className="flex items-center gap-0.5 h-3">
                            <span className="w-1 h-2 bg-purple-400 animate-pulse rounded-full" />
                            <span className="w-1 h-3.5 bg-purple-400 animate-bounce rounded-full" />
                            <span className="w-1 h-2 bg-purple-400 animate-pulse rounded-full" />
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition"
                        title={copiedId === msg.id ? t.guideCopiedBtn : t.guideCopyBtn}
                      >
                        {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}

          <div ref={chatBottomRef} />
        </div>

        {/* Selected Image Preview Pill above Input Deck */}
        {selectedImage && (
          <div className="mt-2 p-2 bg-slate-900 border border-cyan-500/50 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-cyan-500/40 bg-slate-950 shrink-0">
                <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
              </div>
              <div className="text-xs">
                <p className="font-bold text-cyan-300 line-clamp-1">
                  {language === 'en'
                    ? 'Textbook / doubt photo attached'
                    : language === 'hi'
                    ? 'किताब / प्रश्न की फोटो संलग्न है'
                    : 'ચોપડી/ડાઉટનો ફોટો જોડાયેલ છે'}
                </p>
                <p className="text-[10px] text-slate-400">{imageFileName || 'image.jpg'}</p>
              </div>
            </div>
            <button
              onClick={handleRemoveSelectedImage}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
              title={language === 'en' ? 'Remove photo' : language === 'hi' ? 'फोटो हटाएँ' : 'ફોટો હટાવો'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Bottom Dual Input Area: BOTH Write option & Voice Speak option & Photo options */}
        <div className="pt-3 border-t border-slate-800 space-y-2 min-w-0">
          {/* Real-time Listening Preview Pill */}
          {isListening && (
            <div className="bg-cyan-950/80 border border-cyan-500 rounded-2xl p-3 text-xs text-cyan-200 animate-pulse flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center font-bold">
                  <Mic className="w-3.5 h-3.5 animate-pulse" />
                </div>
                <span>
                  {language === 'en' ? 'Listening:' : language === 'hi' ? 'मैं सुन रहा हूँ:' : 'હું સાંભળી રહ્યો છું:'}{' '}
                  <span className="font-bold text-white">
                    "{interimSpeech || (language === 'en' ? 'Speak your question...' : language === 'hi' ? 'अपना प्रश्न बोलें...' : 'પ્રશ્ન બોલો...')}"
                  </span>
                </span>
              </div>
              <button
                onClick={stopListening}
                className="px-2.5 py-1 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs"
              >
                {language === 'en' ? 'Stop' : language === 'hi' ? 'रुकें' : 'થોભો'}
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full min-w-0">
            {/* Voice & Photo Action Buttons */}
            <div className="flex items-center gap-2 shrink-0">
              {/* 1. Voice Command Button */}
              <button
                onClick={toggleVoiceListening}
                className={`px-3 py-2.5 sm:p-3 rounded-2xl text-white font-bold transition flex items-center justify-center gap-1.5 shrink-0 shadow-xl ${
                  isListening
                    ? 'bg-cyan-500 text-slate-950 animate-bounce shadow-cyan-950'
                    : 'bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-cyan-950/50 hover:scale-105 active:scale-95'
                }`}
                title={
                  isListening
                    ? language === 'en'
                      ? 'Stop microphone'
                      : language === 'hi'
                      ? 'माइक्रोफ़ोन बंद करें'
                      : 'માઇક્રોફોન બંધ કરો'
                    : language === 'en'
                    ? 'Ask by voice (Voice Command)'
                    : language === 'hi'
                    ? 'बोलकर पूछें (Voice Command)'
                    : 'બોલીને પૂછો (Voice Command)'
                }
              >
                {isListening ? (
                  <>
                    <MicOff className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950" />
                    <span className="text-xs font-black text-slate-950">{t.aiStopSpeakBtn}</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-white animate-pulse" />
                    <span className="text-xs font-black">{t.aiSpeakBtn}</span>
                  </>
                )}
              </button>

              {/* Camera Button */}
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="px-3 py-2.5 sm:p-3 bg-slate-900 hover:bg-slate-800 text-amber-400 hover:text-amber-300 border border-slate-800 hover:border-amber-500/50 rounded-2xl transition shrink-0 shadow-sm flex items-center gap-1.5 text-xs font-bold"
                title={t.aiPhotoAskBtn}
              >
                <Camera className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="sm:hidden">{t.aiPhotoBtnShort}</span>
              </button>

              {/* Gallery Button */}
              <button
                onClick={() => galleryInputRef.current?.click()}
                className="px-3 py-2.5 sm:p-3 bg-slate-900 hover:bg-slate-800 text-sky-400 hover:text-sky-300 border border-slate-800 hover:border-sky-500/50 rounded-2xl transition shrink-0 shadow-sm flex items-center gap-1.5 text-xs font-bold"
                title={t.aiGalleryBtnShort}
              >
                <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="sm:hidden">{t.aiGalleryBtnShort}</span>
              </button>
            </div>

            {/* 2. લખવાનો ઓપ્શન અને સેન્ડ બટન (Text Input Field + Send Button) */}
            <div className="flex items-center gap-2 flex-1 min-w-0 w-full">
              <input
                type="text"
                placeholder={selectedImage ? t.aiInputPhotoPlaceholder : t.aiInputPlaceholder}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendQuery()}
                className="flex-1 min-w-0 w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-2xl px-3.5 py-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none transition shadow-inner"
              />

              {/* Send Button (Always Visible on Mobile & Desktop) */}
              <button
                onClick={() => handleSendQuery()}
                disabled={isLoading || (!inputText.trim() && !selectedImage)}
                className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 disabled:opacity-55 text-white font-extrabold text-xs sm:text-sm rounded-2xl transition shadow-lg shadow-indigo-950/40 flex items-center gap-1.5 shrink-0 cursor-pointer"
                title={t.aiSendBtn}
              >
                <Send className="w-4 h-4" />
                <span>{t.aiSendBtn}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 flex-wrap gap-1">
            <span>
              {language === 'en'
                ? '💡 Features: 🎙️ Voice Input | ✍️ Type Question | 📷 Camera / Gallery Photo Doubt Solver'
                : language === 'hi'
                ? '💡 सुविधाएँ: 🎙️ बोलकर पूछें | ✍️ लिखकर पूछें | 📷 कैमरा/गैलरी फोटो प्रश्न समाधान'
                : '💡 સુવિધાઓ: 🎙️ માઇક બોલો | ✍️ લખાણ લખો | 📷 કેમેરા/ગેલેરી ફોટો ડાઉટ સોલ્વ.'}
            </span>
            <span className="text-cyan-400 font-semibold">
              {language === 'en'
                ? 'AI Tutor Voice Mode Active'
                : language === 'hi'
                ? 'AI गुरु आवाज़ मोड सक्रिय'
                : 'ગુરુજી અવાજ મોડ સક્રિય'}
            </span>
          </div>
        </div>
      </div>

    </div>
  );
};
