import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  BookOpen, 
  Calculator, 
  FlaskConical, 
  Atom, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw,
  Volume2,
  VolumeX,
  Copy,
  Check,
  HelpCircle,
  Wand2,
  ChevronRight,
  TestTubes,
  Search,
  Table,
  HelpCircle as VivaIcon,
  Filter,
  GraduationCap,
  Target,
  Bookmark,
  BookmarkCheck,
  Zap,
  Code2,
  Mic,
  MicOff,
  Eye,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { GSEB_PRACTICALS } from '../../data/gsebPracticals';
import { getLocalizedPracticals, getLocalizedColorTests } from '../../data/localizedData';
import { AssistantMessage } from '../../types';
import { PracticeQuizView } from '../quiz/PracticeQuizView';
import { UniversalLiveLab } from '../common/UniversalLiveLab';
import { GeminiApiClient } from '../../lib/geminiApi';
import { appStorage } from '../../lib/storage';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';
import { FormattedAiText, cleanAiTextForCopy } from '../common/FormattedAiText';
import { useLanguage } from '../../context/LanguageContext';
import { LiveVivaInterviewPanel } from './LiveVivaInterviewPanel';
import { QuickKeyNotesCard } from '../common/QuickKeyNotesCard';

const SECTION_A_IDS = new Set(
  GSEB_PRACTICALS.filter((p) => p.section === 'Section-A (વિભાગ-અ)').map((p) => p.id)
);
const SECTION_B_IDS = new Set(
  GSEB_PRACTICALS.filter((p) => p.section === 'Section-B (વિભાગ-બ)').map((p) => p.id)
);

interface VirtualLabAssistantProps {
  selectedPracticalId?: string;
  onSelectPracticalId?: (id: string) => void;
  initialSubTab?: 'live_lab' | 'guide' | 'calc_simulator' | 'color_simulator' | 'observation_table' | 'viva' | 'quiz' | 'chat';
  onOpenSearchModal?: () => void;
  onOpenAiCodeModal?: () => void;
}

export const VirtualLabAssistant: React.FC<VirtualLabAssistantProps> = ({
  selectedPracticalId: propPracticalId,
  onSelectPracticalId: propOnSelectPracticalId,
  initialSubTab: propInitialSubTab,
  onOpenSearchModal,
  onOpenAiCodeModal
}) => {
  const { language, t, getTitle, getSection } = useLanguage();
  const [selectedSectionFilter, setSelectedSectionFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPracticalId, setSelectedPracticalId] = useState<string>(propPracticalId || 'ohms_law');
  const [activeSubTab, setActiveSubTab] = useState<'live_lab' | 'guide' | 'calc_simulator' | 'color_simulator' | 'observation_table' | 'viva' | 'quiz' | 'chat'>(propInitialSubTab || 'guide');

  // Sync when propPracticalId or propInitialSubTab changes
  useEffect(() => {
    if (propPracticalId) {
      setSelectedPracticalId(propPracticalId);
      if (propInitialSubTab === 'calc_simulator') {
        openCalculatorForPractical(propPracticalId);
      }
    }
  }, [propPracticalId]);

  useEffect(() => {
    if (propInitialSubTab) {
      setActiveSubTab(propInitialSubTab);
    }
  }, [propInitialSubTab]);
  
  // Chat & AI State
  const [messages, setMessages] = useState<AssistantMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: t.vlaWelcome,
      timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            ...prev[0],
            text: t.vlaWelcome,
            timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
          }
        ];
      }
      return prev;
    });
  }, [language, t.vlaWelcome, t.speechLocale]);

  const [userInput, setUserInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [aiSpeedMode, setAiSpeedMode] = useState<'turbo' | 'detailed'>('turbo');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [vivaSubMode, setVivaSubMode] = useState<'bank' | 'interview'>('bank');
  const [vivaSelfTestMode, setVivaSelfTestMode] = useState<boolean>(false);
  const [revealedVivaIndices, setRevealedVivaIndices] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setRevealedVivaIndices({});
  }, [selectedPracticalId]);

  // Physics & Chemistry Live Calculator States
  const [calcType, setCalcType] = useState<string>('ohms');
  
  // 1. Ohm's Law
  const [ohmsV, setOhmsV] = useState<number>(2.4);
  const [ohmsI, setOhmsI] = useState<number>(0.6);
  const [ohmsWireLength, setOhmsWireLength] = useState<number>(100);

  // 2. Meter Bridge
  const [mbR, setMbR] = useState<number>(4.0);
  const [mbL, setMbL] = useState<number>(50.0);

  // 3. Meter Bridge Series/Parallel
  const [mbR1, setMbR1] = useState<number>(3.0);
  const [mbR2, setMbR2] = useState<number>(6.0);

  // 4. Galvanometer Resistance (Half Deflection)
  const [galvR, setGalvR] = useState<number>(4000);
  const [galvS, setGalvS] = useState<number>(100);
  const [galvTheta, setGalvTheta] = useState<number>(30);
  const [galvE, setGalvE] = useState<number>(2.0);

  // 5. Galvanometer to Voltmeter
  const [gVoltV, setGVoltV] = useState<number>(3.0);
  const [gVoltG, setGVoltG] = useState<number>(100);
  const [gVoltIg, setGVoltIg] = useState<number>(0.0006); // 0.6 mA

  // 6. Galvanometer to Ammeter
  const [gAmmI, setGAmmI] = useState<number>(1.5);
  const [gAmmG, setGAmmG] = useState<number>(100);
  const [gAmmIg, setGAmmIg] = useState<number>(0.0006);

  // 7. Potentiometer EMF
  const [potL1, setPotL1] = useState<number>(67.0);
  const [potL2, setPotL2] = useState<number>(50.0);

  // 8. Potentiometer Internal Resistance
  const [potIntL1, setPotIntL1] = useState<number>(75.0);
  const [potIntL2, setPotIntL2] = useState<number>(55.0);
  const [potIntR, setPotIntR] = useState<number>(5.0);

  // 9. Sonometer
  const [sonoMassKg, setSonoMassKg] = useState<number>(1.0);
  const [sonoLengthM, setSonoLengthM] = useState<number>(0.25);
  const [sonoLinearDensity, setSonoLinearDensity] = useState<number>(0.0016); // kg/m

  // 10. Prism Deviation
  const [prismAngleA, setPrismAngleA] = useState<number>(60.0);
  const [prismDm, setPrismDm] = useState<number>(38.0);

  // 11. Convex Lens
  const [lensU, setLensU] = useState<number>(30.0);
  const [lensV, setLensV] = useState<number>(30.0);

  // 12. Concave Mirror
  const [mirrorU, setMirrorU] = useState<number>(40.0);
  const [mirrorV, setMirrorV] = useState<number>(40.0);

  // 15. Glass Slab
  const [slabR1, setSlabR1] = useState<number>(5.234);
  const [slabR2, setSlabR2] = useState<number>(6.321);
  const [slabR3, setSlabR3] = useState<number>(8.495);

  // 17. Diode Dynamic Resistance
  const [diodeDeltaV, setDiodeDeltaV] = useState<number>(0.1);
  const [diodeDeltaImA, setDiodeDeltaImA] = useState<number>(16.0);

  // 19. Titration
  const [titrM2, setTitrM2] = useState<number>(0.1);
  const [titrV2, setTitrV2] = useState<number>(10.0);
  const [titrV1, setTitrV1] = useState<number>(10.0);

  // 20. Redox KMnO4 Titration
  const [redoxMohrM, setRedoxMohrM] = useState<number>(0.05);
  const [redoxMohrV, setRedoxMohrV] = useState<number>(10.0);
  const [redoxKMnO4V, setRedoxKMnO4V] = useState<number>(10.0);

  // 25. Chemical Kinetics
  const [kineticsTimeSec, setKineticsTimeSec] = useState<number>(25.0);

  // Chemistry Color Simulator State
  const localizedPracticals = useMemo(() => getLocalizedPracticals(language), [language]);
  const localizedColorTests = useMemo(() => getLocalizedColorTests(language), [language]);
  const [selectedColorTestId, setSelectedColorTestId] = useState<string>(localizedColorTests[0]?.id || '');
  const selectedColorTest = useMemo(
    () => localizedColorTests.find((test) => test.id === selectedColorTestId) || localizedColorTests[0],
    [localizedColorTests, selectedColorTestId]
  );
  const [isReactionMixed, setIsReactionMixed] = useState<boolean>(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Filter practicals by section and query
  const filteredPracticals = useMemo(() => {
    return localizedPracticals.filter(p => {
      const matchesSection = 
        selectedSectionFilter === 'all' ||
        (selectedSectionFilter === 'section_a' && SECTION_A_IDS.has(p.id)) ||
        (selectedSectionFilter === 'section_b' && SECTION_B_IDS.has(p.id)) ||
        (selectedSectionFilter === 'chemistry' && p.subject === 'chemistry');
      
      const query = searchQuery.trim().toLowerCase();
      const matchesQuery = !query || 
        p.title.toLowerCase().includes(query) ||
        p.gujaratiTitle.toLowerCase().includes(query) ||
        p.aim.toLowerCase().includes(query) ||
        p.formula.toLowerCase().includes(query) ||
        p.theory.toLowerCase().includes(query) ||
        p.apparatus.some(a => a.toLowerCase().includes(query)) ||
        (p.chemicals && p.chemicals.some(c => c.toLowerCase().includes(query)));

      return matchesSection && matchesQuery;
    });
  }, [localizedPracticals, selectedSectionFilter, searchQuery]);

  const currentPractical = useMemo(() => {
    return localizedPracticals.find(p => p.id === selectedPracticalId) || localizedPracticals[0];
  }, [localizedPracticals, selectedPracticalId]);

  useEffect(() => {
    if (activeSubTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeSubTab]);

  const [isChatListening, setIsChatListening] = useState<boolean>(false);
  const chatRecognitionRef = useRef<any>(null);

  // Audio Speech synthesis in active language
  const handleSpeakText = (text: string) => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    speakTextAloud(text, {
      language,
      rate: 0.95,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  // Toggle voice recognition in chat input
  const handleToggleChatVoice = () => {
    if (isChatListening) {
      if (chatRecognitionRef.current) {
        try { chatRecognitionRef.current.stop(); } catch {}
      }
      setIsChatListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = t.speechLocale;

      recognition.onstart = () => {
        setIsChatListening(true);
      };

      recognition.onresult = (e: any) => {
        let finalPhrase = '';
        for (let i = e.resultIndex; i < e.results.length; ++i) {
          if (e.results[i].isFinal) {
            finalPhrase += e.results[i][0].transcript;
          }
        }
        if (finalPhrase) {
          setUserInput(prev => (prev ? prev + ' ' : '') + finalPhrase);
          setIsChatListening(false);
        }
      };

      recognition.onerror = () => setIsChatListening(false);
      recognition.onend = () => setIsChatListening(false);

      chatRecognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsChatListening(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(cleanAiTextForCopy(text));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Send message to AI Assistant with real-time streaming for instant response
  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || userInput;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: AssistantMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
    };

    const aiMsgId = `ai_${Date.now()}`;
    const initialAiMsg: AssistantMessage = {
      id: aiMsgId,
      sender: 'assistant',
      text: '',
      timestamp: new Date().toLocaleTimeString(t.speechLocale, { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg, initialAiMsg]);
    if (!customPrompt) setUserInput('');
    setIsLoading(true);
    setIsStreaming(true);

    try {
      const data = await GeminiApiClient.askAssistantStream(
        textToSend,
        `${getTitle(currentPractical)} (${currentPractical.title})`,
        {
          calcType,
          ohmsV,
          ohmsI,
          mbR,
          mbL,
          potL1,
          potL2,
          titrM2,
          titrV2,
          titrV1
        },
        aiSpeedMode,
        (accumulatedText) => {
          setMessages(prev =>
            prev.map(m => (m.id === aiMsgId ? { ...m, text: accumulatedText } : m))
          );
        },
        undefined,
        undefined,
        language
      );

      setMessages(prev =>
        prev.map(m =>
          m.id === aiMsgId
            ? {
                ...m,
                text:
                  m.text.trim() ||
                  data.reply ||
                  (language === 'en' ? 'Response complete.' : language === 'hi' ? 'उत्तर पूर्ण हुआ।' : 'પ્રત્યુત્તર પૂર્ણ થયો છે.')
              }
            : m
        )
      );
    } catch (err: any) {
      console.error('AI chat error:', err);
      setMessages(prev =>
        prev.map(m =>
          m.id === aiMsgId
            ? {
                ...m,
                text:
                  m.text.trim() ||
                  (language === 'en'
                    ? 'Could not reach the server right now. Please check the Step-by-Step Guide or Calculator tab.'
                    : language === 'hi'
                    ? 'सर्वर से संपर्क नहीं हो सका। कृपया गाइड या कैलकुलेटर टैब देखें।'
                    : 'માફ કરશો, સર્વર સાથે સંપર્ક થઈ શક્યો નથી. કૃપા કરીને પ્રયોગ માર્ગદર્શિકા (Guide) ટેબમાં આપેલી સંપૂર્ણ સ્ટેપ-બાય-સ્ટેપ માહિતી અને કેલ્ક્યુલેટર જુઓ.')
              }
            : m
        )
      );
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  // Match practical ID with calculator type
  const openCalculatorForPractical = (practicalId: string) => {
    setActiveSubTab('calc_simulator');
    if (practicalId === 'ohms_law') setCalcType('ohms');
    else if (practicalId === 'meter_bridge') setCalcType('meter_bridge');
    else if (practicalId === 'meter_bridge_series_parallel') setCalcType('meter_bridge_series_parallel');
    else if (practicalId === 'galvanometer_resistance') setCalcType('galvanometer_resistance');
    else if (practicalId === 'galvanometer_to_voltmeter') setCalcType('galvanometer_to_voltmeter');
    else if (practicalId === 'galvanometer_to_ammeter') setCalcType('galvanometer_to_ammeter');
    else if (practicalId === 'potentiometer_emf') setCalcType('potentiometer_emf');
    else if (practicalId === 'potentiometer_internal_res') setCalcType('potentiometer_internal_res');
    else if (practicalId === 'sonometer_frequency') setCalcType('sonometer_frequency');
    else if (practicalId === 'prism_deviation') setCalcType('prism_deviation');
    else if (practicalId === 'convex_lens_focal_length') setCalcType('convex_lens_focal_length');
    else if (practicalId === 'concave_mirror_focal_length') setCalcType('concave_mirror_focal_length');
    else if (practicalId === 'glass_slab_refractive_index') setCalcType('glass_slab_refractive_index');
    else if (practicalId === 'pn_junction_diode') setCalcType('pn_junction_diode');
    else if (practicalId === 'redox_titration_mohr' || practicalId === 'redox_titration_oxalic') setCalcType('redox_titration');
    else if (practicalId === 'chemical_kinetics') setCalcType('chemical_kinetics');
    else setCalcType('titration');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-amber-400 p-0.5 shadow-xl shadow-sky-950/60 shrink-0 flex items-center justify-center overflow-hidden">
            <img 
              src="/logo.png" 
              alt="SciLab 12 Emblem" 
              className="w-full h-full object-cover rounded-full" 
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-extrabold text-slate-100 text-lg">
                {t.vlaBannerTitle}
              </h2>
              <span className="text-xs bg-emerald-950 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {t.vlaBannerCount}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {t.vlaBannerDesc}
            </p>
          </div>
        </div>

        {/* Quick Nav Sub-Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setActiveSubTab('live_lab')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'live_lab'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-950/50'
                : 'text-emerald-400 hover:text-emerald-300 hover:bg-emerald-950/40'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            {t.subTabLiveLab}
          </button>

          <button
            onClick={() => setActiveSubTab('guide')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'guide'
                ? 'bg-sky-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {t.subTabGuide}
          </button>

          <button
            onClick={() => setActiveSubTab('observation_table')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'observation_table'
                ? 'bg-teal-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Table className="w-3.5 h-3.5" />
            {t.subTabTable}
          </button>

          <button
            onClick={() => setActiveSubTab('calc_simulator')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'calc_simulator'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            {t.subTabCalc}
          </button>

          <button
            onClick={() => setActiveSubTab('viva')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'viva'
                ? 'bg-amber-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <VivaIcon className="w-3.5 h-3.5" />
            {t.subTabViva}
          </button>

          <button
            onClick={() => setActiveSubTab('quiz')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'quiz'
                ? 'bg-amber-500 text-slate-950 font-extrabold shadow-lg shadow-amber-950/40'
                : 'text-amber-400 hover:text-amber-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t.subTabQuiz}
          </button>

          <button
            onClick={() => setActiveSubTab('color_simulator')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'color_simulator'
                ? 'bg-pink-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TestTubes className="w-3.5 h-3.5" />
            {t.subTabColor}
          </button>

          <button
            onClick={() => setActiveSubTab('chat')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 ${
              activeSubTab === 'chat'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-3.5 h-3.5" />
            {t.subTabChat}
          </button>

          {onOpenAiCodeModal && (
            <button
              onClick={onOpenAiCodeModal}
              className="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 shadow"
              title={t.aiCodeMobile}
            >
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              {t.aiCodeBtn} (PDF)
            </button>
          )}
        </div>
      </div>

      {/* Practical Selection & Filter Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          
          {/* Section Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-300 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-sky-400" /> {t.filterLabel}
            </span>
            <button
              onClick={() => setSelectedSectionFilter('all')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition ${
                selectedSectionFilter === 'all'
                  ? 'bg-slate-800 text-white border border-slate-600 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.filterAll} ({GSEB_PRACTICALS.length})
            </button>
            <button
              onClick={() => setSelectedSectionFilter('section_a')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                selectedSectionFilter === 'section_a'
                  ? 'bg-sky-950 text-sky-300 border border-sky-600 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Atom className="w-3 h-3 text-sky-400" />
              {t.filterSecA}
            </button>
            <button
              onClick={() => setSelectedSectionFilter('section_b')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                selectedSectionFilter === 'section_b'
                  ? 'bg-indigo-950 text-indigo-300 border border-indigo-600 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Atom className="w-3 h-3 text-indigo-400" />
              {t.filterSecB}
            </button>
            <button
              onClick={() => setSelectedSectionFilter('chemistry')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                selectedSectionFilter === 'chemistry'
                  ? 'bg-pink-950 text-pink-300 border border-pink-600 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FlaskConical className="w-3 h-3 text-pink-400" />
              {t.filterChem}
            </button>
          </div>

          {/* Search Box & Modal Trigger */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={t.quickSearchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            {onOpenSearchModal && (
              <button
                onClick={onOpenSearchModal}
                className="px-3 py-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition shrink-0"
                title={t.searchBtn}
              >
                <Search className="w-3.5 h-3.5" />
                <span>{t.searchMenuBtn}</span>
              </button>
            )}
          </div>
        </div>

        {/* Experiment Horizontal Carousel / Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1.5 text-xs scrollbar-thin">
          {filteredPracticals.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                setSelectedPracticalId(p.id);
                if (propOnSelectPracticalId) propOnSelectPracticalId(p.id);
              }}
              className={`px-3 py-2 rounded-2xl font-bold shrink-0 transition flex items-center gap-2 border ${
                selectedPracticalId === p.id
                  ? p.subject === 'physics'
                    ? SECTION_B_IDS.has(p.id)
                      ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-900/40'
                      : 'bg-sky-600 text-white border-sky-400 shadow-lg shadow-sky-900/40'
                    : 'bg-pink-600 text-white border-pink-400 shadow-lg shadow-pink-900/40'
                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {p.subject === 'physics' ? (
                <Atom className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              ) : (
                <FlaskConical className="w-3.5 h-3.5 text-pink-300 shrink-0" />
              )}
              <span className="truncate max-w-[240px]">{getTitle(p)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ======================================================== */}
      {/* 0. UNIVERSAL INTERACTIVE LIVE LAB SIMULATION VIEW        */}
      {/* ======================================================== */}
      {activeSubTab === 'live_lab' && (
        <UniversalLiveLab
          practicalId={currentPractical.id}
          onBackToGuide={() => setActiveSubTab('guide')}
          onOpenQuiz={() => setActiveSubTab('quiz')}
        />
      )}

      {/* ======================================================== */}
      {/* 1. STEP-BY-STEP 8-PHASE COMPLETE PRACTICAL GUIDE VIEW    */}
      {/* ======================================================== */}
      {activeSubTab === 'guide' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          {/* Header of Selected Practical */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  currentPractical.subject === 'physics'
                    ? SECTION_B_IDS.has(currentPractical.id)
                      ? 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                      : 'bg-sky-950 text-sky-300 border border-sky-700'
                    : 'bg-pink-950 text-pink-300 border border-pink-700'
                }`}>
                  {getSection(currentPractical)}
                </span>
                <span className="text-xs text-slate-400 font-mono">{t.boardClassBadge}</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-100 mt-1">
                {getTitle(currentPractical)}
              </h3>
              {language === 'gu' && (
                <p className="text-xs text-slate-400 mt-0.5">{currentPractical.title}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveSubTab('live_lab')}
                className="p-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-950/40 cursor-pointer"
                title={t.subTabLiveLab}
              >
                <Zap className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>{t.subTabLiveLab}</span>
              </button>

              <button
                onClick={() => {
                  appStorage.toggleBookmark(currentPractical.id);
                  setCopiedId('bookmarked');
                  setTimeout(() => setCopiedId(null), 1500);
                }}
                className={`p-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                  appStorage.isBookmarked(currentPractical.id)
                    ? 'bg-amber-950/80 text-amber-300 border-amber-600 shadow-md shadow-amber-950/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title={appStorage.isBookmarked(currentPractical.id) ? t.guideBookmarkSaved : t.guideBookmarkSave}
              >
                {appStorage.isBookmarked(currentPractical.id) ? (
                  <BookmarkCheck className="w-4 h-4 text-amber-400" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
                <span>{appStorage.isBookmarked(currentPractical.id) ? t.guideBookmarkSaved : t.guideBookmarkSave}</span>
              </button>

              <button
                onClick={() => setActiveSubTab('quiz')}
                className="p-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-amber-950/30 cursor-pointer"
                title={t.guideQuizBtn}
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.guideQuizBtn}</span>
              </button>

              <button
                onClick={() => openCalculatorForPractical(currentPractical.id)}
                className="p-2.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
              >
                <Calculator className="w-4 h-4" />
                <span>{t.guideCalcBtn}</span>
              </button>

              <button
                onClick={() => handleSpeakText(`${getTitle(currentPractical)}. ${currentPractical.aim}. ${currentPractical.theory}`)}
                className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSpeaking
                    ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
                title={t.guideListenBtn}
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? t.guideStopListenBtn : t.guideListenBtn}</span>
              </button>

              <button
                onClick={() => handleCopy('practical_full', JSON.stringify(currentPractical, null, 2))}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                title={t.guideCopyBtn}
              >
                {copiedId === 'practical_full' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === 'practical_full' ? t.guideCopiedBtn : t.guideCopyBtn}</span>
              </button>
            </div>
          </div>

          {/* Teacher-requested Quick Key Notes (Confusion Buster) */}
          <QuickKeyNotesCard
            practicalId={currentPractical.id}
            formula={currentPractical.formula}
            precautions={currentPractical.precautions}
            compact
          />

          {t.translateExplainBtn && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-indigo-950/40 border border-indigo-700/50 rounded-2xl p-3.5">
              <p className="text-xs text-slate-300">
                {language === 'en'
                  ? 'Need this entire practical (Aim, Apparatus, Theory, Formula, Procedure & Viva) explained clearly in English?'
                  : 'क्या आप इस पूरे प्रयोग (उद्देश्य, उपकरण, सिद्धांत, सूत्र, विधि और वाइवा) को हिन्दी में विस्तार से समझना चाहते हैं?'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('chat');
                  handleSendMessage(
                    language === 'en'
                      ? `Explain the complete practical "${currentPractical.title}" in English: 1. Aim, 2. Apparatus & Chemicals, 3. Theory & Formula, 4. Step-by-step Procedure, 5. Key Precautions, and 6. Top 3 Viva Questions & Answers.`
                      : `इस पूरे प्रयोग "${getTitle(currentPractical)} (${currentPractical.title})" को सरल हिन्दी में विस्तार से समझाइए: 1. उद्देश्य, 2. आवश्यक उपकरण, 3. सिद्धांत और सूत्र, 4. प्रयोग विधि के मुख्य चरण, 5. सावधानियाँ और 6. 3 महत्वपूर्ण वाइवा प्रश्न और उत्तर।`
                  );
                }}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 shadow transition cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{t.translateExplainBtn}</span>
              </button>
            </div>
          )}

          {/* 8 Structured Practical Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Step 1 & 2: Title & Aim */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-sky-950 border border-sky-800 flex items-center justify-center text-xs">
                  {language === 'gu' ? '૧-૨' : '1-2'}
                </span>
                <span>{t.step12Title}</span>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-1.5">
                <strong className="text-slate-100 block font-semibold">{getTitle(currentPractical)}</strong>
                <p>{currentPractical.aim}</p>
              </div>
            </div>

            {/* Step 3: Apparatus & Chemicals */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-xs">
                  3
                </span>
                <span>{t.step3Title}</span>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2">
                <div className="font-semibold text-slate-200">{t.apparatusHeading}</div>
                <div className="flex flex-wrap gap-1.5">
                  {currentPractical.apparatus.map((item, idx) => (
                    <span key={idx} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-700 text-[11px]">
                      • {item}
                    </span>
                  ))}
                </div>

                {currentPractical.chemicals && currentPractical.chemicals.length > 0 && (
                  <>
                    <div className="font-semibold text-pink-300 mt-2">{t.chemicalsHeading}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {currentPractical.chemicals.map((chem, idx) => (
                        <span key={idx} className="bg-pink-950/60 text-pink-300 px-2 py-0.5 rounded-lg border border-pink-800 text-[11px]">
                          🧪 {chem}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Step 4: Theory & Formulas */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3 md:col-span-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-amber-950 border border-amber-800 flex items-center justify-center text-xs">
                  4
                </span>
                <span>{t.step4Title}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3 text-xs text-slate-300 leading-relaxed">
                <p>{currentPractical.theory}</p>
                <div className="bg-slate-950 p-3 rounded-xl border border-amber-500/30 text-amber-300 font-mono font-bold text-center text-sm shadow-inner">
                  {currentPractical.formula}
                </div>
              </div>
            </div>

            {/* Step 5: Step-by-step Procedure */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3 md:col-span-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-emerald-950 border border-emerald-800 flex items-center justify-center text-xs">
                  5
                </span>
                <span>{t.step5Title}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-200">
                {currentPractical.procedure.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 py-1">
                    <span className="w-5 h-5 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <p className="leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 6 & 7: Observation & Calculation Quick Links */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-teal-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-teal-950 border border-teal-800 flex items-center justify-center text-xs">
                  6-7
                </span>
                <span>{t.step67Title}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                {currentPractical.calculationSample ? (
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-300 font-mono">
                    {currentPractical.calculationSample}
                  </div>
                ) : (
                  <p className="text-slate-300">
                    {t.step67CalcFallback}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveSubTab('observation_table')}
                    className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold rounded-xl flex items-center justify-center gap-1.5 transition text-xs border border-slate-700"
                  >
                    <Table className="w-3.5 h-3.5" />
                    {t.viewObsTableBtn}
                  </button>
                  <button
                    onClick={() => openCalculatorForPractical(currentPractical.id)}
                    className="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition text-xs shadow-lg"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    {t.liveCalcBtn}
                  </button>
                </div>
              </div>
            </div>

            {/* Step 8: Precautions */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-rose-950 border border-rose-800 flex items-center justify-center text-xs">
                  8
                </span>
                <span>{t.step8Title}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-2 text-xs text-slate-300">
                {currentPractical.precautions.map((prec, idx) => (
                  <div key={idx} className="flex items-start gap-2 py-0.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                    <span>{prec}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. OBSERVATION TABLE & SAMPLE READINGS VIEW              */}
      {/* ======================================================== */}
      {activeSubTab === 'observation_table' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-extrabold text-lg text-teal-400 flex items-center gap-2">
                <Table className="w-5 h-5" />
                {t.obsTableTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {getTitle(currentPractical)} — {t.obsTableSub}
              </p>
            </div>
            <button
              onClick={() => openCalculatorForPractical(currentPractical.id)}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <Calculator className="w-3.5 h-3.5" />
              {t.liveCalcBtn}
            </button>
          </div>

          {currentPractical.observationTableHeaders && currentPractical.sampleReadings ? (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-300 font-bold border-b border-slate-800">
                    <tr>
                      {currentPractical.observationTableHeaders.map((header, idx) => (
                        <th key={idx} className="p-3.5 font-semibold text-slate-200">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 bg-slate-900/80 font-mono">
                    {currentPractical.sampleReadings.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-800/60 transition">
                        {currentPractical.observationTableHeaders!.map((header, cIdx) => (
                          <td key={cIdx} className="p-3.5 text-slate-300">
                            {row[header] !== undefined ? String(row[header]) : '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {currentPractical.calculationSample && (
                <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-2">
                  <span className="text-xs font-bold text-teal-400">{t.obsResultHeading}</span>
                  <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs font-mono text-emerald-300">
                    {currentPractical.calculationSample}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-8 text-center space-y-3">
              <Table className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">
                {t.step67CalcFallback}
              </p>
              <button
                onClick={() => openCalculatorForPractical(currentPractical.id)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition"
              >
                <Calculator className="w-3.5 h-3.5" />
                {t.liveCalcBtn}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. COMPREHENSIVE LIVE LAB CALCULATOR SIMULATOR           */}
      {/* ======================================================== */}
      {activeSubTab === 'calc_simulator' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-extrabold text-lg text-indigo-400 flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                {t.calcMainTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {t.calcMainSub}
              </p>
            </div>

            {/* Select Calculation type */}
            <div className="flex flex-wrap gap-1.5 text-xs max-w-xl">
              <button
                onClick={() => setCalcType('ohms')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'ohms' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? "Ohm's Law" : language === 'hi' ? 'ओम का नियम' : 'ઓહ્મનો નિયમ'}
              </button>
              <button
                onClick={() => setCalcType('meter_bridge')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'meter_bridge' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Meter Bridge' : language === 'hi' ? 'मीटर ब्रिज' : 'મીટર બ્રિજ'}
              </button>
              <button
                onClick={() => setCalcType('meter_bridge_series_parallel')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'meter_bridge_series_parallel' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Series / Parallel' : language === 'hi' ? 'श्रेणी / समांतर ब्रिज' : 'શ્રેણી/સમાંતર બ્રિજ'}
              </button>
              <button
                onClick={() => setCalcType('galvanometer_resistance')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'galvanometer_resistance' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Galvanometer G & k' : language === 'hi' ? 'गैल्वेनोमीटर G & k' : 'ગેલ્વેનોમીટર G & k'}
              </button>
              <button
                onClick={() => setCalcType('galvanometer_to_voltmeter')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'galvanometer_to_voltmeter' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Voltmeter Conversion' : language === 'hi' ? 'वोल्टमीटर रूपांतरण' : 'વોલ્ટમીટર રૂપાંતરણ'}
              </button>
              <button
                onClick={() => setCalcType('potentiometer_emf')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'potentiometer_emf' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Potentiometer E1/E2' : language === 'hi' ? 'पोटेंशियोमीटर E1/E2' : 'પોટેન્શિયોમીટર E1/E2'}
              </button>
              <button
                onClick={() => setCalcType('potentiometer_internal_res')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'potentiometer_internal_res' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Internal Resistance r' : language === 'hi' ? 'आंतरिक प्रतिरोध r' : 'આંતરિક અવરોધ r'}
              </button>
              <button
                onClick={() => setCalcType('sonometer_frequency')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'sonometer_frequency' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Sonometer f' : language === 'hi' ? 'सोनोमीटर f' : 'સોનોમીટર f'}
              </button>
              <button
                onClick={() => setCalcType('prism_deviation')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'prism_deviation' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Prism μ' : language === 'hi' ? 'प्रिज्म μ' : 'પ્રિઝમ μ'}
              </button>
              <button
                onClick={() => setCalcType('convex_lens_focal_length')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'convex_lens_focal_length' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Lens / Mirror f' : language === 'hi' ? 'लेंस / दर्पण f' : 'લેન્સ/અરીસો f'}
              </button>
              <button
                onClick={() => setCalcType('glass_slab_refractive_index')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'glass_slab_refractive_index' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Glass Slab μ' : language === 'hi' ? 'कांच स्लैब μ' : 'કાચ સ્લેબ μ'}
              </button>
              <button
                onClick={() => setCalcType('pn_junction_diode')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'pn_junction_diode' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Diode rd' : language === 'hi' ? 'डायोड rd' : 'ડાયોડ rd'}
              </button>
              <button
                onClick={() => setCalcType('titration')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'titration' ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                HCl vs NaOH
              </button>
              <button
                onClick={() => setCalcType('redox_titration')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'redox_titration' ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'KMnO4 Redox' : language === 'hi' ? 'KMnO4 रेडॉक्स' : 'KMnO4 રેડોક્ષ'}
              </button>
              <button
                onClick={() => setCalcType('chemical_kinetics')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'chemical_kinetics' ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {language === 'en' ? 'Reaction Rate' : language === 'hi' ? 'अभिक्रिया वेग' : 'ગતિકી વેગ'}
              </button>
            </div>
          </div>

          {/* Calculator Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Input Controls Container */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-4">
              <h4 className="font-bold text-sm text-slate-200 border-b border-slate-800 pb-2">
                {language === 'en'
                  ? 'Enter Apparatus Readings / Observations:'
                  : language === 'hi'
                  ? 'उपकरण के रीडिंग / प्रेक्षण दर्ज करें:'
                  : 'સાધનોના રીડિંગ્સ / અવલોકનો દાખલ કરો:'}
              </h4>

              {/* 1. Ohm's Law */}
              {calcType === 'ohms' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en'
                        ? 'Voltmeter Reading (Voltage V in Volts):'
                        : language === 'hi'
                        ? 'वोल्टमीटर रीडिंग (वोल्टेज V, वोल्ट में):'
                        : 'વોલ્ટમીટર રીડિંગ (વોલ્ટેજ V in Volts):'}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0.1"
                        max="10.0"
                        step="0.1"
                        value={ohmsV}
                        onChange={(e) => setOhmsV(parseFloat(e.target.value))}
                        className="flex-1 accent-sky-400"
                      />
                      <span className="w-16 font-mono font-bold text-sky-400 bg-slate-900 px-2 py-1 rounded text-center">
                        {ohmsV.toFixed(1)} V
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en'
                        ? 'Ammeter Reading (Current I in Amperes):'
                        : language === 'hi'
                        ? 'अमीटर रीडिंग (विद्युत धारा I, एम्पियर में):'
                        : 'એમીટર રીડિંગ (પ્રવાહ I in Amperes):'}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0.05"
                        max="2.0"
                        step="0.05"
                        value={ohmsI}
                        onChange={(e) => setOhmsI(parseFloat(e.target.value))}
                        className="flex-1 accent-sky-400"
                      />
                      <span className="w-16 font-mono font-bold text-amber-400 bg-slate-900 px-2 py-1 rounded text-center">
                        {ohmsI.toFixed(2)} A
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en'
                        ? 'Wire Length (L in cm):'
                        : language === 'hi'
                        ? 'तार की लंबाई (L, सेमी में):'
                        : 'તારની લંબાઈ (Wire Length L in cm):'}
                    </label>
                    <input
                      type="number"
                      value={ohmsWireLength}
                      onChange={(e) => setOhmsWireLength(parseFloat(e.target.value) || 100)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 2. Meter Bridge */}
              {calcType === 'meter_bridge' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en'
                        ? 'Known Resistance from Box (R in Ω):'
                        : language === 'hi'
                        ? 'प्रतिरोध बॉक्स से ज्ञात प्रतिरोध (R, Ω में):'
                        : 'રેઝિસ્ટન્સ બોક્સમાંથી કાઢેલ અવરોધ (R in Ω):'}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="1"
                        max="50"
                        step="0.5"
                        value={mbR}
                        onChange={(e) => setMbR(parseFloat(e.target.value))}
                        className="flex-1 accent-sky-400"
                      />
                      <span className="w-16 font-mono font-bold text-sky-400 bg-slate-900 px-2 py-1 rounded text-center">
                        {mbR.toFixed(1)} Ω
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en'
                        ? 'Balancing Length (l in cm):'
                        : language === 'hi'
                        ? 'संतुलन लंबाई (l, सेमी में):'
                        : 'સંતુલન લંબાઈ (Balancing Length l in cm):'}
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="5"
                        max="95"
                        step="0.1"
                        value={mbL}
                        onChange={(e) => setMbL(parseFloat(e.target.value))}
                        className="flex-1 accent-sky-400"
                      />
                      <span className="w-16 font-mono font-bold text-amber-400 bg-slate-900 px-2 py-1 rounded text-center">
                        {mbL.toFixed(1)} cm
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Meter Bridge Series/Parallel */}
              {calcType === 'meter_bridge_series_parallel' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'First Resistance R1 (Ω):' : language === 'hi' ? 'प्रथम प्रतिरोध R1 (Ω):' : 'પ્રથમ અવરોધ R1 (Ω):'}
                    </label>
                    <input
                      type="number"
                      value={mbR1}
                      onChange={(e) => setMbR1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Second Resistance R2 (Ω):' : language === 'hi' ? 'दूसरा प्रतिरोध R2 (Ω):' : 'બીજો અવરોધ R2 (Ω):'}
                    </label>
                    <input
                      type="number"
                      value={mbR2}
                      onChange={(e) => setMbR2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 4. Galvanometer Resistance G & k */}
              {calcType === 'galvanometer_resistance' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'High Resistance R (Ω):' : language === 'hi' ? 'उच्च प्रतिरोध R (Ω):' : 'હાઈ રેઝિસ્ટન્સ R (Ω):'}
                    </label>
                    <input
                      type="number"
                      value={galvR}
                      onChange={(e) => setGalvR(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Shunt Resistance S (Ω):' : language === 'hi' ? 'शंट प्रतिरोध S (Ω):' : 'શંટ અવરોધ S (Ω):'}
                    </label>
                    <input
                      type="number"
                      value={galvS}
                      onChange={(e) => setGalvS(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Deflection Divisions (θ in div):' : language === 'hi' ? 'विक्षेप भाग (θ, div में):' : 'પૂર્ણ આવર્તન કાપા (θ in div):'}
                    </label>
                    <input
                      type="number"
                      value={galvTheta}
                      onChange={(e) => setGalvTheta(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 5. Galvanometer to Voltmeter */}
              {calcType === 'galvanometer_to_voltmeter' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Desired Voltage Range V (Volt):' : language === 'hi' ? 'वांछित वोल्टेज परास V (Volt):' : 'ઇચ્છિત વોલ્ટેજ અવધિ V (Volt):'}
                    </label>
                    <input
                      type="number"
                      value={gVoltV}
                      onChange={(e) => setGVoltV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Galvanometer Resistance G (Ω):' : language === 'hi' ? 'गैल्वेनोमीटर प्रतिरोध G (Ω):' : 'ગેલ્વેનોમીટર અવરોધ G (Ω):'}
                    </label>
                    <input
                      type="number"
                      value={gVoltG}
                      onChange={(e) => setGVoltG(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Full Scale Current Ig (Ampere):' : language === 'hi' ? 'पूर्ण स्केल धारा Ig (Ampere):' : 'પૂર્ણ સ્કેલ પ્રવાહ Ig (Ampere):'}
                    </label>
                    <input
                      type="number"
                      step="0.0001"
                      value={gVoltIg}
                      onChange={(e) => setGVoltIg(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* 7. Potentiometer EMF */}
              {calcType === 'potentiometer_emf' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Balancing Length for Leclanche Cell (l₁ in cm):' : language === 'hi' ? 'लेक्लांशी सेल (E1) के लिए संतुलन लंबाई l₁ (cm):' : 'લેક્લાન્સે કોષ (E1) માટે તટસ્થ લંબાઈ l₁ (cm):'}
                    </label>
                    <input
                      type="number"
                      value={potL1}
                      onChange={(e) => setPotL1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Balancing Length for Daniell Cell (l₂ in cm):' : language === 'hi' ? 'डेनियल सेल (E2) के लिए संतुलन लंबाई l₂ (cm):' : 'ડેનિયલ કોષ (E2) માટે તટસ્થ લંબાઈ l₂ (cm):'}
                    </label>
                    <input
                      type="number"
                      value={potL2}
                      onChange={(e) => setPotL2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 8. Potentiometer Internal Resistance */}
              {calcType === 'potentiometer_internal_res' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Open Circuit Balancing Length l₁ (cm):' : language === 'hi' ? 'खुले परिपथ की संतुलन लंबाई l₁ (cm):' : 'ખુલ્લા પરિપથની તટસ્થ લંબાઈ l₁ (cm):'}
                    </label>
                    <input
                      type="number"
                      value={potIntL1}
                      onChange={(e) => setPotIntL1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Shunt Connected Balancing Length l₂ (cm):' : language === 'hi' ? 'शंट प्रतिरोध R जुड़े परिपथ की लंबाई l₂ (cm):' : 'શંટ અવરોધ R જોડેલ લંબાઈ l₂ (cm):'}
                    </label>
                    <input
                      type="number"
                      value={potIntL2}
                      onChange={(e) => setPotIntL2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Shunt Resistance R (Ω):' : language === 'hi' ? 'शंट प्रतिरोध R (Ω):' : 'શંટ અવરોધ R (Ω):'}
                    </label>
                    <input
                      type="number"
                      value={potIntR}
                      onChange={(e) => setPotIntR(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 9. Sonometer */}
              {calcType === 'sonometer_frequency' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Suspended Mass M (kg):' : language === 'hi' ? 'लटकाया गया द्रव्यमान M (kg):' : 'લટકાવેલ દળ M (kg):'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={sonoMassKg}
                      onChange={(e) => setSonoMassKg(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Resonating Length l (meter):' : language === 'hi' ? 'अनुनादी लंबाई l (meter):' : 'અનુનાદી લંબાઈ l (meter):'}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={sonoLengthM}
                      onChange={(e) => setSonoLengthM(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 10. Prism Deviation */}
              {calcType === 'prism_deviation' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Angle of Prism (A in degrees):' : language === 'hi' ? 'प्रिज्म कोण (A, डिग्री में):' : 'પ્રિઝમ કોણ (A in degrees):'}
                    </label>
                    <input
                      type="number"
                      value={prismAngleA}
                      onChange={(e) => setPrismAngleA(parseFloat(e.target.value) || 60)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Angle of Minimum Deviation (Dm in degrees):' : language === 'hi' ? 'न्यूनतम विचलन कोण (Dm, डिग्री में):' : 'લઘુત્તમ વિચલનકોણ (Dm in degrees):'}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={prismDm}
                      onChange={(e) => setPrismDm(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 11. Convex Lens / Mirror */}
              {calcType === 'convex_lens_focal_length' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Object Distance u (cm):' : language === 'hi' ? 'वस्तु दूरी u (cm):' : 'વસ્તુ અંતર u (cm):'}
                    </label>
                    <input
                      type="number"
                      value={lensU}
                      onChange={(e) => setLensU(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Image Distance v (cm):' : language === 'hi' ? 'प्रतिबिंब दूरी v (cm):' : 'પ્રતિબિંબ અંતર v (cm):'}
                    </label>
                    <input
                      type="number"
                      value={lensV}
                      onChange={(e) => setLensV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 15. Glass Slab */}
              {calcType === 'glass_slab_refractive_index' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Bottom Cross Mark Reading R1 (cm):' : language === 'hi' ? 'नीचे के क्रॉस निशान का पाठ्यांक R1 (cm):' : 'તળિયાના ક્રોસનું રીડિંગ R1 (cm):'}
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={slabR1}
                      onChange={(e) => setSlabR1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Apparent Reading with Glass Slab R2 (cm):' : language === 'hi' ? 'स्लैब रखने के बाद आभासी पाठ्यांक R2 (cm):' : 'સ્લેબ મૂક્યા પછી આભાસી રીડિંગ R2 (cm):'}
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={slabR2}
                      onChange={(e) => setSlabR2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Top Surface Lycopodium Reading R3 (cm):' : language === 'hi' ? 'स्लैब की ऊपरी सतह का पाठ्यांक R3 (cm):' : 'સ્લેબની ઉપલી સપાટી રીડિંગ R3 (cm):'}
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      value={slabR3}
                      onChange={(e) => setSlabR3(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* 17. Diode Dynamic Resistance */}
              {calcType === 'pn_junction_diode' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Voltage Change ΔV (Volt):' : language === 'hi' ? 'वोल्टेज परिवर्तन ΔV (Volt):' : 'વોલ્ટેજ ફેરફાર ΔV (Volt):'}
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={diodeDeltaV}
                      onChange={(e) => setDiodeDeltaV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Current Change ΔI (milliampere - mA):' : language === 'hi' ? 'धारा परिवर्तन ΔI (मिलीएम्पियर - mA):' : 'પ્રવાહ ફેરફાર ΔI (milliampere - mA):'}
                    </label>
                    <input
                      type="number"
                      step="1"
                      value={diodeDeltaImA}
                      onChange={(e) => setDiodeDeltaImA(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 19. Titration */}
              {calcType === 'titration' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Standard NaOH Molarity M₂ (M):' : language === 'hi' ? 'मानक NaOH मोलरता M₂ (M):' : 'પ્રમાણિત NaOH મોલારિટી M₂ (M):'}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={titrM2}
                      onChange={(e) => setTitrM2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Volume of NaOH Used V₂ (ml):' : language === 'hi' ? 'प्रयुक्त NaOH का आयतन V₂ (ml):' : 'વપરાયેલ NaOH નું કદ V₂ (ml):'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={titrV2}
                      onChange={(e) => setTitrV2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Unknown HCl Pipette Volume V₁ (ml):' : language === 'hi' ? 'अज्ञात HCl का आयतन V₁ (ml):' : 'અજ્ઞાત HCl નું કદ V₁ (ml):'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={titrV1}
                      onChange={(e) => setTitrV1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 20. Redox Titration */}
              {calcType === 'redox_titration' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? "Mohr's Salt Molarity M (M):" : language === 'hi' ? 'मोहर लवण मोलरता M (M):' : 'મોહર ક્ષાર મોલારિટી M (M):'}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={redoxMohrM}
                      onChange={(e) => setRedoxMohrM(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? "Mohr's Salt Volume V (ml):" : language === 'hi' ? 'मोहर लवण आयतन V (ml):' : 'મોહર ક્ષાર કદ V (ml):'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={redoxMohrV}
                      onChange={(e) => setRedoxMohrV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'KMnO₄ Burette Volume Used (ml):' : language === 'hi' ? 'प्रयुक्त KMnO₄ का आयतन (ml):' : 'KMnO₄ વપરાયેલ કદ (ml):'}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={redoxKMnO4V}
                      onChange={(e) => setRedoxKMnO4V(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                </div>
              )}

              {/* 25. Chemical Kinetics */}
              {calcType === 'chemical_kinetics' && (
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">
                      {language === 'en' ? 'Time for Cross Mark to Disappear t (Seconds):' : language === 'hi' ? 'क्रॉस निशान अदृश्य होने का समय t (Seconds):' : 'ક્રોસ અદ્રશ્ય થવાનો સમય t (Seconds):'}
                    </label>
                    <input
                      type="number"
                      value={kineticsTimeSec}
                      onChange={(e) => setKineticsTimeSec(parseFloat(e.target.value) || 1)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  confetti({ particleCount: 30, spread: 45, origin: { y: 0.8 } });
                  handleSendMessage(
                    language === 'en'
                      ? `I entered experimental readings in the calculator (${calcType}). Can you explain the detailed step-by-step calculation and verify the result?`
                      : language === 'hi'
                      ? `मैंने कैलकुलेटर में प्रयोग के रीडिंग दर्ज किए हैं (${calcType})। कृपया इसकी विस्तृत चरणबद्ध गणना और सत्यापन समझाइए।`
                      : `મેં કેલ્ક્યુલેટરમાં રીડિંગ દાખલ કર્યું છે (${calcType}). શું તમે આની વિગતવાર ગણતરી અને ચકાસણી સમજાવી શકો?`
                  );
                  setActiveSubTab('chat');
                }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition border border-slate-700"
              >
                <Bot className="w-3.5 h-3.5" />
                {language === 'en'
                  ? 'Ask AI Assistant About This Reading'
                  : language === 'hi'
                  ? 'इस रीडिंग के बारे में AI सहायक से पूछें'
                  : 'આ રીડિંગ વિશે AI આસિસ્ટન્ટને પૂછો'}
              </button>
            </div>

            {/* Live Automated Calculation Display Container */}
            <div className="bg-slate-950 rounded-2xl border-2 border-indigo-500/30 p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {language === 'en'
                    ? 'Automated Calculation Result'
                    : language === 'hi'
                    ? 'स्वचालित गणना परिणाम (Automated Result)'
                    : 'આપમેળે ગણતરી પરિણામ (Automated Result)'}
                </span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800 font-bold">
                  {language === 'en' ? '100% Accurate' : language === 'hi' ? '100% सटीक' : '૧૦૦% ચોક્કસ'}
                </span>
              </div>

              {/* 1. Ohm's Law Result */}
              {calcType === 'ohms' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">R = V / I</strong> | <strong className="text-sky-300 font-mono">r = R / L</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">R = {ohmsV.toFixed(2)} V / {ohmsI.toFixed(2)} A =</span>
                    <div className="text-3xl font-extrabold text-emerald-400">
                      {ohmsI > 0 ? (ohmsV / ohmsI).toFixed(3) : 0} Ω
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {language === 'en'
                        ? 'Resistance per unit length r ='
                        : language === 'hi'
                        ? 'प्रति इकाई लंबाई प्रतिरोध r ='
                        : 'એકમ લંબાઈ દીઠ અવરોધ r ='}{' '}
                      {ohmsI > 0 ? ((ohmsV / ohmsI) / (ohmsWireLength || 100)).toFixed(4) : 0} Ω/cm
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {language === 'en' ? (
                      <>The resistance of the given unknown wire is <strong className="text-emerald-400">{ohmsI > 0 ? (ohmsV / ohmsI).toFixed(3) : 0} Ω</strong>.</>
                    ) : language === 'hi' ? (
                      <>दिए गए अज्ञात तार का प्रतिरोध <strong className="text-emerald-400">{ohmsI > 0 ? (ohmsV / ohmsI).toFixed(3) : 0} Ω</strong> प्राप्त होता है।</>
                    ) : (
                      <>આપેલા અજ્ઞાત તારનો અવરોધ <strong className="text-emerald-400">{ohmsI > 0 ? (ohmsV / ohmsI).toFixed(3) : 0} Ω</strong> મળે છે.</>
                    )}
                  </p>
                </div>
              )}

              {/* 2. Meter Bridge Result */}
              {calcType === 'meter_bridge' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">S = R · (100 - l) / l</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">S = {mbR.toFixed(1)} · (100 - {mbL.toFixed(1)}) / {mbL.toFixed(1)} =</span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {mbL > 0 && mbL < 100 ? (mbR * ((100 - mbL) / mbL)).toFixed(3) : 0} Ω
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {language === 'en' ? (
                      <>Unknown resistance wire S = <strong className="text-sky-400">{mbL > 0 && mbL < 100 ? (mbR * ((100 - mbL) / mbL)).toFixed(3) : 0} Ω</strong>.</>
                    ) : language === 'hi' ? (
                      <>अज्ञात प्रतिरोध तार S = <strong className="text-sky-400">{mbL > 0 && mbL < 100 ? (mbR * ((100 - mbL) / mbL)).toFixed(3) : 0} Ω</strong> है।</>
                    ) : (
                      <>અજ્ઞાત અવરોધ તાર S = <strong className="text-sky-400">{mbL > 0 && mbL < 100 ? (mbR * ((100 - mbL) / mbL)).toFixed(3) : 0} Ω</strong> છે.</>
                    )}
                  </p>
                </div>
              )}

              {/* 3. Series/Parallel Result */}
              {calcType === 'meter_bridge_series_parallel' && (
                <div className="space-y-3">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono space-y-2 text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">
                        {language === 'en' ? 'Series Equivalent Rs = R1 + R2:' : language === 'hi' ? 'श्रेणी तुल्य Rs = R1 + R2:' : 'શ્રેણી સમતુલ્ય Rs = R1 + R2:'}
                      </span>
                      <strong className="text-sky-300 text-sm">{(mbR1 + mbR2).toFixed(2)} Ω</strong>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-400">
                        {language === 'en' ? 'Parallel Equivalent Rp = (R1·R2)/(R1+R2):' : language === 'hi' ? 'समांतर तुल्य Rp = (R1·R2)/(R1+R2):' : 'સમાંતર સમતુલ્ય Rp = (R1·R2)/(R1+R2):'}
                      </span>
                      <strong className="text-emerald-300 text-sm">{mbR1 + mbR2 > 0 ? ((mbR1 * mbR2) / (mbR1 + mbR2)).toFixed(3) : 0} Ω</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Galvanometer G & k Result */}
              {calcType === 'galvanometer_resistance' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">G = (R·S)/(R-S)</strong> | <strong className="text-sky-300 font-mono">k = E/((R+G)θ)</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono space-y-2 text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">
                        {language === 'en' ? 'Galvanometer Resistance G:' : language === 'hi' ? 'गैल्वेनोमीटर प्रतिरोध G:' : 'ગેલ્વેનોમીટર અવરોધ G:'}
                      </span>
                      <strong className="text-sky-400 text-base">{galvR > galvS ? ((galvR * galvS) / (galvR - galvS)).toFixed(2) : 0} Ω</strong>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-400">
                        {language === 'en' ? 'Figure of Merit k:' : language === 'hi' ? 'फिगर ऑफ मेरिट k:' : 'ફિગર ઓફ મેરીટ k:'}
                      </span>
                      <strong className="text-amber-400 text-base">{galvTheta > 0 ? (galvE / ((galvR + ((galvR * galvS) / (galvR - galvS || 1))) * galvTheta)).toExponential(3) : 0} A/div</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. Galvanometer to Voltmeter Result */}
              {calcType === 'galvanometer_to_voltmeter' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">Rs = (V / Ig) - G</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">
                      {language === 'en' ? 'Required Series Resistance Rs =' : language === 'hi' ? 'आवश्यक श्रेणी प्रतिरोध Rs =' : 'જરૂરી શ્રેણી અવરોધ Rs ='}
                    </span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {gVoltIg > 0 ? Math.max(0, (gVoltV / gVoltIg) - gVoltG).toFixed(1) : 0} Ω
                    </div>
                  </div>
                </div>
              )}

              {/* 7. Potentiometer EMF Result */}
              {calcType === 'potentiometer_emf' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">E₁ / E₂ = l₁ / l₂</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">E₁ / E₂ = {potL1} cm / {potL2} cm =</span>
                    <div className="text-3xl font-extrabold text-amber-400">
                      {potL2 > 0 ? (potL1 / potL2).toFixed(3) : 0}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {language === 'en' ? (
                      <>The EMF ratio of the Leclanche cell to the Daniell cell is <strong className="text-amber-400">{potL2 > 0 ? (potL1 / potL2).toFixed(3) : 0}</strong>.</>
                    ) : language === 'hi' ? (
                      <>लेक्लांशी सेल और डेनियल सेल के विद्युत वाहक बल (EMF) का अनुपात <strong className="text-amber-400">{potL2 > 0 ? (potL1 / potL2).toFixed(3) : 0}</strong> है।</>
                    ) : (
                      <>લેક્લાન્સે કોષ અને ડેનિયલ કોષના emf નો ગુણોત્તર <strong className="text-amber-400">{potL2 > 0 ? (potL1 / potL2).toFixed(3) : 0}</strong> છે.</>
                    )}
                  </p>
                </div>
              )}

              {/* 8. Potentiometer Internal Resistance Result */}
              {calcType === 'potentiometer_internal_res' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">r = R · (l₁ - l₂) / l₂</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">
                      {language === 'en' ? 'Internal Resistance r =' : language === 'hi' ? 'आंतरिक प्रतिरोध r =' : 'આંતરિક અવરોધ r ='}
                    </span>
                    <div className="text-3xl font-extrabold text-teal-400">
                      {potIntL2 > 0 ? Math.max(0, potIntR * ((potIntL1 - potIntL2) / potIntL2)).toFixed(3) : 0} Ω
                    </div>
                  </div>
                </div>
              )}

              {/* 9. Sonometer Result */}
              {calcType === 'sonometer_frequency' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">f = (1 / 4l) · √(T / m)</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">
                      {language === 'en' ? 'AC Mains Frequency f =' : language === 'hi' ? 'AC मेन्स आवृत्ति f =' : 'AC મેઈન્સ આવૃત્તિ f ='}
                    </span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {sonoLengthM > 0 ? ((1 / (4 * sonoLengthM)) * Math.sqrt((sonoMassKg * 9.8) / sonoLinearDensity)).toFixed(1) : 0} Hz
                    </div>
                  </div>
                </div>
              )}

              {/* 10. Prism Deviation Result */}
              {calcType === 'prism_deviation' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-indigo-300 font-mono">μ = sin((A+Dm)/2) / sin(A/2)</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">μ = sin(({prismAngleA}+{prismDm})/2) / sin({prismAngleA}/2) =</span>
                    <div className="text-3xl font-extrabold text-indigo-400">
                      {(Math.sin(((prismAngleA + prismDm) * Math.PI) / 360) / Math.sin((prismAngleA * Math.PI) / 360)).toFixed(4)}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {language === 'en' ? (
                      <>The refractive index of the glass prism material is <strong className="text-indigo-400">μ = {(Math.sin(((prismAngleA + prismDm) * Math.PI) / 360) / Math.sin((prismAngleA * Math.PI) / 360)).toFixed(4)}</strong>.</>
                    ) : language === 'hi' ? (
                      <>कांच के प्रिज्म के पदार्थ का अपवर्तनांक <strong className="text-indigo-400">μ = {(Math.sin(((prismAngleA + prismDm) * Math.PI) / 360) / Math.sin((prismAngleA * Math.PI) / 360)).toFixed(4)}</strong> है।</>
                    ) : (
                      <>કાચના પ્રિઝમના દ્રવ્યનો વક્રીભવનાંક <strong className="text-indigo-400">μ = {(Math.sin(((prismAngleA + prismDm) * Math.PI) / 360) / Math.sin((prismAngleA * Math.PI) / 360)).toFixed(4)}</strong> છે.</>
                    )}
                  </p>
                </div>
              )}

              {/* 11. Lens Focal Length Result */}
              {calcType === 'convex_lens_focal_length' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-sky-300 font-mono">f = (u · v) / (u + v)</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">f = ({lensU} × {lensV}) / ({lensU} + {lensV}) =</span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {lensU + lensV > 0 ? ((lensU * lensV) / (lensU + lensV)).toFixed(2) : 0} cm
                    </div>
                  </div>
                </div>
              )}

              {/* 15. Glass Slab Result */}
              {calcType === 'glass_slab_refractive_index' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-indigo-300 font-mono">μ = (R₃ - R₁) / (R₃ - R₂)</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">μ = ({slabR3} - {slabR1}) / ({slabR3} - {slabR2}) =</span>
                    <div className="text-3xl font-extrabold text-indigo-400">
                      {slabR3 - slabR2 !== 0 ? ((slabR3 - slabR1) / (slabR3 - slabR2)).toFixed(3) : 0}
                    </div>
                  </div>
                </div>
              )}

              {/* 17. Diode Dynamic Resistance Result */}
              {calcType === 'pn_junction_diode' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-indigo-300 font-mono">rd = ΔV / ΔI</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">rd = {diodeDeltaV} V / ({diodeDeltaImA} × 10⁻³ A) =</span>
                    <div className="text-3xl font-extrabold text-indigo-400">
                      {diodeDeltaImA > 0 ? (diodeDeltaV / (diodeDeltaImA * 0.001)).toFixed(2) : 0} Ω
                    </div>
                  </div>
                </div>
              )}

              {/* 19. Titration Result */}
              {calcType === 'titration' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-pink-300 font-mono">M₁ = (M₂ · V₂) / V₁</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">M₁ = ({titrM2} × {titrV2}) / {titrV1} =</span>
                    <div className="text-3xl font-extrabold text-pink-400">
                      {titrV1 > 0 ? ((titrM2 * titrV2) / titrV1).toFixed(4) : 0} M
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {language === 'en' ? 'Strength =' : language === 'hi' ? 'सांद्रता =' : 'સાંદ્રતા ='}{' '}
                      {titrV1 > 0 ? (((titrM2 * titrV2) / titrV1) * 36.5).toFixed(2) : 0} g/L
                    </div>
                  </div>
                </div>
              )}

              {/* 20. Redox Result */}
              {calcType === 'redox_titration' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-pink-300 font-mono">M(KMnO4) = (M·V·2)/(10·V_KMnO4)</strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">
                      {language === 'en' ? 'KMnO₄ Molarity =' : language === 'hi' ? 'KMnO₄ मोलरता =' : 'KMnO₄ મોલારિટી ='}
                    </span>
                    <div className="text-3xl font-extrabold text-pink-400">
                      {redoxKMnO4V > 0 ? ((redoxMohrM * redoxMohrV * 2) / (10 * redoxKMnO4V)).toFixed(4) : 0} M
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {language === 'en' ? 'KMnO₄ Strength =' : language === 'hi' ? 'KMnO₄ सांद्रता =' : 'KMnO₄ સાંદ્રતા ='}{' '}
                      {redoxKMnO4V > 0 ? (((redoxMohrM * redoxMohrV * 2) / (10 * redoxKMnO4V)) * 158).toFixed(2) : 0} g/L
                    </div>
                  </div>
                </div>
              )}

              {/* 25. Chemical Kinetics Result */}
              {calcType === 'chemical_kinetics' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">
                    {language === 'en' ? 'Formula:' : language === 'hi' ? 'सूत्र:' : 'સૂત્ર:'}{' '}
                    <strong className="text-pink-300 font-mono">
                      {language === 'en' ? 'Reaction Rate ∝ 1 / t' : language === 'hi' ? 'अभिक्रिया वेग Rate ∝ 1 / t' : 'પ્રક્રિયા વેગ Rate ∝ 1 / t'}
                    </strong>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">1 / {kineticsTimeSec} sec =</span>
                    <div className="text-3xl font-extrabold text-pink-400">
                      {kineticsTimeSec > 0 ? (1 / kineticsTimeSec).toFixed(4) : 0} s⁻¹
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. VIVA-VOCE QUESTIONS & ANSWERS (મૌખિક પ્રશ્નોત્તરી)     */}
      {/* ======================================================== */}
      {activeSubTab === 'viva' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-lg text-amber-400 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  {t.subTabViva}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-950/90 border border-amber-700/80 text-amber-300 text-[11px] font-extrabold font-mono">
                  {currentPractical.vivaQuestions?.length || 0}{' '}
                  {language === 'en' ? 'Board Q&As' : language === 'hi' ? 'बोर्ड प्रश्न-उत्तर' : 'બોર્ડ પ્રશ્નો'}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {getTitle(currentPractical)} — {t.boardClassBadge}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setVivaSubMode('bank')}
                  className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                    vivaSubMode === 'bank' ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {language === 'en' ? '📚 Q&A Bank' : language === 'hi' ? '📚 प्रश्न बैंक' : '📚 પ્રશ્ન બેંક'}
                </button>
                <button
                  type="button"
                  onClick={() => setVivaSubMode('interview')}
                  className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                    vivaSubMode === 'interview' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {language === 'en' ? '🎙️ Live Viva Exam' : language === 'hi' ? '🎙️ लाइव वाइवा टेस्ट' : '🎙️ લાઈવ વાઇવા ઇન્ટરવ્યૂ'}
                </button>
              </div>
              {vivaSubMode === 'bank' && (
                <button
                  onClick={() => {
                    setVivaSelfTestMode((prev) => !prev);
                    setRevealedVivaIndices({});
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition cursor-pointer ${
                    vivaSelfTestMode
                      ? 'bg-sky-600 text-white border-sky-400 shadow'
                      : 'bg-slate-950 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {vivaSelfTestMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>
                    {language === 'en'
                      ? vivaSelfTestMode
                        ? 'Show All Answers'
                        : 'Self-Test (Hide Answers)'
                      : language === 'hi'
                      ? vivaSelfTestMode
                        ? 'सभी उत्तर दिखाएँ'
                        : 'स्व-परीक्षण (उत्तर छिपाएँ)'
                      : vivaSelfTestMode
                      ? 'બધા જવાબો બતાવો'
                      : 'સ્વ-પરીક્ષણ (જવાબ છુપાવો)'}
                  </span>
                </button>
              )}
              <button
                onClick={() => {
                  setActiveSubTab('chat');
                  handleSendMessage(
                    language === 'en'
                      ? `Provide 5 most important board exam Viva-Voce questions and concise answers for "${currentPractical.title}" in English.`
                      : language === 'hi'
                      ? `बोर्ड प्रैक्टिकल परीक्षा के लिए "${getTitle(currentPractical)}" के 5 सबसे महत्वपूर्ण वाइवा प्रश्न और उत्तर हिन्दी में बताइए।`
                      : `આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે બોર્ડ પ્રેક્ટિકલ પરીક્ષામાં પૂછાઈ શકે તેવા વધુ ૫ વાઇવા પ્રશ્નો અને જવાબો આપો.`
                  );
                }}
                className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                {t.quizAskAiBtn}
              </button>
            </div>
          </div>

          {vivaSubMode === 'interview' ? (
            <LiveVivaInterviewPanel practical={currentPractical} onSpeakText={handleSpeakText} />
          ) : (
            <div className="space-y-3">
            {currentPractical.vivaQuestions && currentPractical.vivaQuestions.length > 0 ? (
              currentPractical.vivaQuestions.map((viva, idx) => {
                const isAnswerVisible = !vivaSelfTestMode || Boolean(revealedVivaIndices[idx]);
                return (
                  <div key={idx} className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-2.5">
                        <span className="w-7 h-6 rounded-lg bg-amber-950 text-amber-300 border border-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                          Q{idx + 1}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-slate-100 leading-relaxed">
                          {viva.q}
                        </h4>
                      </div>
                      <button
                        onClick={() =>
                          handleSpeakText(isAnswerVisible ? `${viva.q}. ${viva.a}` : viva.q)
                        }
                        title={t.guideListenBtn}
                        className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sky-400 shrink-0 transition"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {isAnswerVisible ? (
                      <div className="ml-9 bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                        <span className="text-emerald-400 font-bold mr-1.5">Ans:</span>
                        {viva.a}
                      </div>
                    ) : (
                      <div className="ml-9">
                        <button
                          onClick={() =>
                            setRevealedVivaIndices((prev) => ({ ...prev, [idx]: true }))
                          }
                          className="px-3 py-1.5 bg-sky-950/70 hover:bg-sky-900/80 border border-sky-700/70 text-sky-300 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>
                            {language === 'en'
                              ? 'Reveal Answer'
                              : language === 'hi'
                              ? 'उत्तर देखें'
                              : 'જવાબ જુઓ'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-8 text-center space-y-3">
                <GraduationCap className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  {t.vlaChatSub}
                </p>
                <button
                  onClick={() => {
                    handleSendMessage(
                      language === 'en'
                        ? `Give board exam Viva questions and answers for "${currentPractical.title}" in English.`
                        : language === 'hi'
                        ? `"${getTitle(currentPractical)}" के लिए बोर्ड परीक्षा के वाइवा प्रश्न और उत्तर हिन्दी में दें।`
                        : `આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે બોર્ડ પરીક્ષાના વાઇવા પ્રશ્નો અને જવાબો આપો.`
                    );
                    setActiveSubTab('chat');
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition"
                >
                  <Bot className="w-3.5 h-3.5" />
                  {t.quizAskAiBtn}
                </button>
              </div>
            )}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 5. CHEMISTRY COLOR SIMULATOR                             */}
      {/* ======================================================== */}
      {activeSubTab === 'color_simulator' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-extrabold text-lg text-pink-400 flex items-center gap-2">
                <TestTubes className="w-5 h-5" />
                {language === 'en'
                  ? 'Chemistry Color Reaction Simulator'
                  : language === 'hi'
                  ? 'रसायन विज्ञान रंग परिवर्तन सिम्युलेटर (Color Reaction Simulator)'
                  : 'રસાયણવિજ્ઞાન રંગ પરિવર્તન સિમ્યુલેટર (Color Reaction Simulator)'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {language === 'en'
                  ? 'Add chemical reagents and observe exact live color transitions and precipitate formation'
                  : language === 'hi'
                  ? 'रासायनिक अभिकर्मक मिलाएँ और सटीक रंग परिवर्तन तथा अवक्षेप बनते हुए लाइव देखें'
                  : 'રાસાયણિક પ્રક્રિયકો ઉમેરો અને થતો ચોક્કસ રંગ ફેરફાર અને અવક્ષેપ લાઈવ જુઓ'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            
            {/* Color Reaction Selection */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <h4 className="font-bold text-xs text-slate-300">
                {language === 'en'
                  ? 'Select a Chemical Test:'
                  : language === 'hi'
                  ? 'रासायनिक परीक्षण चुनें:'
                  : 'રાસાયણિક કસોટી પસંદ કરો:'}
              </h4>
              <div className="space-y-2">
                {localizedColorTests.map((test) => (
                  <button
                    key={test.id}
                    onClick={() => {
                      setSelectedColorTestId(test.id);
                      setIsReactionMixed(false);
                    }}
                    className={`w-full text-left p-3 rounded-xl text-xs font-semibold transition border flex items-center justify-between ${
                      selectedColorTest.id === test.id
                        ? 'bg-pink-950/60 text-pink-200 border-pink-700 shadow'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <div>
                      <div className="font-bold">{test.gujaratiName}</div>
                      {language === 'gu' && (
                        <div className="text-[11px] text-slate-400 mt-0.5">{test.name}</div>
                      )}
                    </div>
                    <div 
                      className="w-4 h-4 rounded-full border border-white/20 shrink-0" 
                      style={{ backgroundColor: test.colorHex }} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Test Tube Reaction Animation Stage */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 flex flex-col items-center justify-center space-y-5">
              
              <div className="relative w-24 h-48 border-4 border-slate-600 rounded-b-3xl bg-slate-900/60 overflow-hidden shadow-2xl flex flex-col justify-end p-1.5">
                <div 
                  className="w-full rounded-b-2xl transition-all duration-700 ease-out relative"
                  style={{
                    height: isReactionMixed ? '65%' : '35%',
                    backgroundColor: isReactionMixed ? selectedColorTest.colorHex : '#94a3b8'
                  }}
                >
                  <div className="absolute inset-0 bg-white/10 animate-pulse" />
                </div>
              </div>

              <div className="text-center space-y-1">
                <div className="text-xs font-bold text-slate-200">
                  {language === 'en' ? 'State:' : language === 'hi' ? 'स्थिति:' : 'સ્થિતિ:'}{' '}
                  {isReactionMixed ? selectedColorTest.finalColor : selectedColorTest.initialColor}
                </div>
                <div className="text-[11px] text-slate-400 max-w-xs">
                  {selectedColorTest.resultDescription}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setIsReactionMixed(true);
                    confetti({ particleCount: 25, spread: 40 });
                  }}
                  className="px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg transition"
                >
                  <TestTubes className="w-3.5 h-3.5" />
                  {language === 'en'
                    ? 'Add Reagent (Mix)'
                    : language === 'hi'
                    ? 'अभिकर्मक मिलाएँ (Mix)'
                    : 'પ્રક્રિયક ઉમેરો (Mix)'}
                </button>
                <button
                  onClick={() => setIsReactionMixed(false)}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {language === 'en' ? 'Reset' : language === 'hi' ? 'रीसेट' : 'રીસેટ'}
                </button>
              </div>

              {isReactionMixed && (
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center font-mono text-[11px] text-pink-300 max-w-sm">
                  {selectedColorTest.equation}
                </div>
              )}

            </div>

          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 6. PRACTICE QUIZ VIEW (AI & GSEB CONCEPTUAL MCQS)       */}
      {/* ======================================================== */}
      {activeSubTab === 'quiz' && (
        <PracticeQuizView
          practical={currentPractical}
          onSelectPractical={(id) => {
            setSelectedPracticalId(id);
            if (propOnSelectPracticalId) propOnSelectPracticalId(id);
            appStorage.recordPracticalView(id);
          }}
          onAskInAssistant={(prompt) => {
            setActiveSubTab('chat');
            handleSendMessage(prompt);
          }}
        />
      )}

      {/* ======================================================== */}
      {/* 7. AI INTERACTIVE CHAT VIEW                              */}
      {/* ======================================================== */}
      {activeSubTab === 'chat' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-sky-400 via-indigo-500 to-amber-400 shadow-md flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src="/logo.png"
                  alt="SciLab 12"
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-100">{t.vlaChatTitle}</h3>
                  <span className="flex items-center gap-1 text-[10px] bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 font-semibold px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {t.vlaChatStatus}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">{t.vlaChatSub}</span>
              </div>
            </div>

            {/* Speed / Mode Switcher */}
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-950 p-0.5 rounded-xl border border-slate-800 text-[11px]">
                <button
                  onClick={() => setAiSpeedMode('turbo')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition font-medium ${
                    aiSpeedMode === 'turbo'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
                  {t.vlaSpeedTurbo}
                </button>
                <button
                  onClick={() => setAiSpeedMode('detailed')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition font-medium ${
                    aiSpeedMode === 'detailed'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <BookOpen className="w-3 h-3 text-sky-400" />
                  {t.vlaSpeedDetailed}
                </button>
              </div>

              <button
                onClick={() => setMessages([messages[0]])}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 p-1.5 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700"
                title={t.vlaChatClear}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.vlaChatClear}
              </button>

              {onOpenAiCodeModal && (
                <button
                  onClick={onOpenAiCodeModal}
                  className="text-xs bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-cyan-700/60 transition shadow-sm font-semibold"
                  title={t.aiCodeMobile}
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">{t.aiCodeBtn}</span> PDF
                </button>
              )}
            </div>
          </div>

          {/* Messages Feed */}
          <div className="h-[420px] overflow-y-auto space-y-3.5 pr-2">
            {messages.map((msg, idx) => {
              const isLastMessage = idx === messages.length - 1;
              const isCurrentlyStreaming = isLastMessage && isStreaming && msg.sender === 'assistant';

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'assistant' && (
                    <div className="w-8 h-8 rounded-full p-0.5 bg-gradient-to-tr from-sky-400 to-indigo-500 shadow-sm flex items-center justify-center shrink-0 mt-1 overflow-hidden">
                      <img
                        src="/logo.png"
                        alt="SciLab 12"
                        className="w-full h-full object-cover rounded-full"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  <div
                    className={`max-w-2xl rounded-2xl p-4 text-xs leading-relaxed space-y-2.5 shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-sky-600 text-white rounded-br-none'
                        : 'bg-slate-950/90 border border-slate-800/90 text-slate-200 rounded-bl-none'
                    }`}
                  >
                    {msg.sender === 'assistant' && !msg.text.trim() && isCurrentlyStreaming ? (
                      <div className="flex items-center gap-2 py-1 text-amber-400 font-medium">
                        <Zap className="w-4 h-4 animate-bounce fill-amber-400" />
                        <span>{t.aiThinkingText}</span>
                      </div>
                    ) : (
                      <div className="break-words space-y-2">
                        {msg.sender === 'user' ? (
                          <div className="whitespace-pre-line">{msg.text}</div>
                        ) : (
                          <FormattedAiText text={msg.text} />
                        )}
                        {isCurrentlyStreaming && (
                          <span className="inline-block w-2 h-3.5 bg-amber-400 ml-1 animate-pulse align-middle" />
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400 border-t border-slate-800/50">
                      <span className="flex items-center gap-1">
                        {msg.sender === 'assistant' && (
                          <span className="text-emerald-400 font-semibold flex items-center gap-0.5">
                            <Zap className="w-2.5 h-2.5" />
                            SciLab AI
                          </span>
                        )}
                        <span>{msg.timestamp}</span>
                      </span>

                      {msg.sender === 'assistant' && msg.text.trim().length > 0 && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(msg.id, msg.text)}
                            className="hover:text-slate-200 flex items-center gap-1 transition p-1 rounded hover:bg-slate-800"
                            title={t.guideCopyBtn}
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">{t.guideCopiedBtn}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-slate-400" />
                                <span>{t.guideCopyBtn}</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleSpeakText(msg.text)}
                            className={`flex items-center gap-1.5 transition px-2 py-0.5 rounded-lg border ${
                              isSpeaking 
                                ? 'bg-amber-950/80 text-amber-300 border-amber-600 animate-pulse font-bold' 
                                : 'bg-slate-900 hover:bg-slate-800 text-sky-400 border-slate-800 hover:text-sky-300 font-medium'
                            }`}
                            title={isSpeaking ? t.guideStopListenBtn : t.guideListenBtn}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="w-3 h-3 text-amber-400" />
                                <span>{t.guideStopListenBtn}</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3 text-sky-400" />
                                <span>🔊 {t.guideListenBtn}</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isLoading && !messages.some(m => m.sender === 'assistant' && !m.text) && (
              <div className="flex gap-2 items-center text-xs text-amber-300 bg-slate-950/80 p-3 rounded-2xl w-fit border border-amber-500/30">
                <Zap className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span>{t.aiThinkingText}</span>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Instant Quick Preset Questions */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span className="flex items-center gap-1 font-medium text-slate-300">
                <Sparkles className="w-3 h-3 text-amber-400" />
                {t.vlaChatQuickLabel}
              </span>
              <span className="text-[10px] text-slate-500">{getTitle(currentPractical)}</span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-thin">
              <button
                onClick={() =>
                  handleSendMessage(
                    language === 'en'
                      ? `What are the key precautions and common mistakes for "${currentPractical.title}"?`
                      : language === 'hi'
                      ? `इस प्रयोग (${getTitle(currentPractical)}) के लिए मुख्य सावधानियाँ और सामान्य गलतियाँ क्या हैं?`
                      : `આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે સાવચેતીઓ અને સામાન્ય ભૂલો શું છે?`
                  )
                }
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                {language === 'en' ? '⚠️ Precautions & Errors' : language === 'hi' ? '⚠️ सावधानियाँ व गलतियाँ' : '⚠️ સાવચેતીઓ અને ભૂલો'}
              </button>
              <button
                onClick={() =>
                  handleSendMessage(
                    language === 'en'
                      ? `How do we plot the graph and calculate its slope for "${currentPractical.title}"?`
                      : language === 'hi'
                      ? `इस प्रयोग (${getTitle(currentPractical)}) का ग्राफ और ढाल (Slope) कैसे निकालते हैं?`
                      : `આ પ્રયોગ (${currentPractical.gujaratiTitle}) નો આલેખ (Graph) અને તેનો ઢાળ (Slope) કેવી રીતે શોધવો?`
                  )
                }
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                {language === 'en' ? '📈 Graph & Slope' : language === 'hi' ? '📈 ग्राफ और ढाल' : '📈 આલેખ અને ઢાળ પદ્ધતિ'}
              </button>
              <button
                onClick={() =>
                  handleSendMessage(
                    language === 'en'
                      ? `Give top 5 board exam Viva-Voce questions & answers for "${currentPractical.title}".`
                      : language === 'hi'
                      ? `बोर्ड परीक्षा के लिए "${getTitle(currentPractical)}" के 5 सबसे महत्वपूर्ण वाइवा प्रश्न और उत्तर दें।`
                      : `બોર્ડ પ્રેક્ટિકલ પરીક્ષામાં આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે મોસ્ટ આઈએમપી ૫ વાઇવા પ્રશ્નો અને જવાબો આપો.`
                  )
                }
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                {language === 'en' ? '🎓 Top 5 Viva Q&A' : language === 'hi' ? '🎓 वाइवा IMP प्रश्न' : '🎓 વાઇવા મોસ્ટ IMP'}
              </button>
              <button
                onClick={() =>
                  handleSendMessage(
                    language === 'en'
                      ? `Explain key formulas, least count, and SI units for "${currentPractical.title}".`
                      : language === 'hi'
                      ? `"${getTitle(currentPractical)}" के मुख्य सूत्र, अल्पतमांक (Least Count) और मात्रक समझाइए।`
                      : `આ પ્રયોગ (${currentPractical.gujaratiTitle}) ના મુખ્ય સૂત્રો, લઘુત્તમ માપ શક્તિ (Least Count) અને એકમો સમજાવો.`
                  )
                }
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                {language === 'en' ? '📐 Formulas & Units' : language === 'hi' ? '📐 सूत्र व मात्रक' : '📐 મુખ્ય સૂત્રો & એકમ'}
              </button>
              <button
                onClick={() =>
                  handleSendMessage(
                    language === 'en'
                      ? `Show a sample observation table and calculation for "${currentPractical.title}".`
                      : language === 'hi'
                      ? `"${getTitle(currentPractical)}" की नमूना प्रेक्षण तालिका और गणना दिखाइए।`
                      : `આ પ્રયોગ (${currentPractical.gujaratiTitle}) નો નમૂના અવલોકન કોઠો અને ગણતરીની વિગત આપો.`
                  )
                }
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                {language === 'en' ? '📊 Sample Readings' : language === 'hi' ? '📊 प्रेक्षण तालिका' : '📊 અવલોકન કોઠો રીડિંગ્સ'}
              </button>
            </div>
          </div>

          {/* Input Box */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleChatVoice}
              className={`p-3 rounded-2xl text-white font-bold transition flex items-center justify-center shrink-0 shadow-md ${
                isChatListening
                  ? 'bg-rose-600 animate-bounce shadow-rose-950/60'
                  : 'bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 border border-slate-700'
              }`}
              title={isChatListening ? t.aiStopSpeakBtn : t.aiSpeakBtn}
            >
              {isChatListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-sky-400" />}
            </button>
            <input
              type="text"
              placeholder={isChatListening ? t.vlaChatListening : t.vlaChatPlaceholder}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 min-w-0 w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-2xl px-4 py-3 text-xs text-slate-200 focus:outline-none shadow-inner transition placeholder:text-slate-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !userInput.trim()}
              className="px-4 py-3 bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-2xl transition shadow-lg flex items-center gap-1.5 shrink-0 cursor-pointer"
              title={t.vlaChatAskBtn}
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>{t.vlaChatAskBtn}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
