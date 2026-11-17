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
  MicOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { GSEB_PRACTICALS, CHEMISTRY_COLOR_TESTS } from '../../data/gsebPracticals';
import { ACADEMIC_TOPICS } from '../../data/academicTopics';
import { PracticalInfo, ChemistryColorTest, AssistantMessage, AcademicTopic } from '../../types';
import { PracticeQuizView } from '../quiz/PracticeQuizView';
import { UniversalLiveLab } from '../common/UniversalLiveLab';
import { SkeletonLoader } from '../common/SkeletonLoader';
import { GeminiApiClient } from '../../lib/geminiApi';
import { appStorage } from '../../lib/storage';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';
import { FormattedAiText, cleanAiTextForCopy } from '../common/FormattedAiText';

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
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'નમસ્તે વિદ્યાર્થી મિત્ર! હું તમારો GSEB ધોરણ-૧૨ સાયન્સ (Physics & Chemistry) નો આભાસી પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ છું.\n\nફોટામાં અને સિલેબસમાં દર્શાવેલા ભૌતિકવિજ્ઞાન વિભાગ-અ (Section-A) અને વિભાગ-બ (Section-B) ના તમામ પ્રયોગો તથા રસાયણવિજ્ઞાનના પ્રેક્ટિકલ્સનું સંપૂર્ણ જ્ઞાન અહીં ઉપલબ્ધ છે.\n\nતમે કોઈપણ પ્રયોગ પસંદ કરી શકો છો, તેના ૮ તબક્કાવાર સ્ટેપ્સ, નમૂના અવલોકન કોઠો, મૌખિક પ્રશ્નોત્તરી (Viva), લાઈવ કેલ્ક્યુલેટર અને રંગ પરિવર્તન કસોટીઓ જોઈ શકો છો!',
      timestamp: new Date().toLocaleTimeString('gu-IN', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [aiSpeedMode, setAiSpeedMode] = useState<'turbo' | 'detailed'>('turbo');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
  const [selectedColorTest, setSelectedColorTest] = useState<ChemistryColorTest>(CHEMISTRY_COLOR_TESTS[0]);
  const [isReactionMixed, setIsReactionMixed] = useState<boolean>(false);

  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Filter practicals by section and query
  const filteredPracticals = useMemo(() => {
    return GSEB_PRACTICALS.filter(p => {
      const matchesSection = 
        selectedSectionFilter === 'all' ||
        (selectedSectionFilter === 'section_a' && p.section === 'Section-A (વિભાગ-અ)') ||
        (selectedSectionFilter === 'section_b' && p.section === 'Section-B (વિભાગ-બ)') ||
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
  }, [selectedSectionFilter, searchQuery]);

  const currentPractical = useMemo(() => {
    return GSEB_PRACTICALS.find(p => p.id === selectedPracticalId) || GSEB_PRACTICALS[0];
  }, [selectedPracticalId]);

  useEffect(() => {
    if (activeSubTab === 'chat') {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeSubTab]);

  const [isChatListening, setIsChatListening] = useState<boolean>(false);
  const chatRecognitionRef = useRef<any>(null);

  // Audio Speech synthesis in Gujarati with multi-voice fallback and audible chime
  const handleSpeakText = (text: string) => {
    if (isSpeaking) {
      stopSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    speakTextAloud(text, {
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
      alert('તમારા બ્રાઉઝરમાં માઇક્રોફોન સ્પીચ સપોર્ટેડ નથી.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'gu-IN';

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
      timestamp: new Date().toLocaleTimeString('gu-IN', { hour: '2-digit', minute: '2-digit' })
    };

    const aiMsgId = `ai_${Date.now()}`;
    const initialAiMsg: AssistantMessage = {
      id: aiMsgId,
      sender: 'assistant',
      text: '', // Start empty for real-time streaming chunks
      timestamp: new Date().toLocaleTimeString('gu-IN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg, initialAiMsg]);
    if (!customPrompt) setUserInput('');
    setIsLoading(true);
    setIsStreaming(true);

    try {
      const data = await GeminiApiClient.askAssistantStream(
        textToSend,
        `${currentPractical.gujaratiTitle} (${currentPractical.title})`,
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
        }
      );

      // Ensure final response text is properly persisted in state
      setMessages(prev =>
        prev.map(m =>
          m.id === aiMsgId
            ? { ...m, text: m.text.trim() || data.reply || 'પ્રત્યુત્તર પૂર્ણ થયો છે.' }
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
                  'માફ કરશો, સર્વર સાથે સંપર્ક થઈ શક્યો નથી. કૃપા કરીને પ્રયોગ માર્ગદર્શિકા (Guide) ટેબમાં આપેલી સંપૂર્ણ સ્ટેપ-બાય-સ્ટેપ માહિતી અને કેલ્ક્યુલેટર જુઓ.'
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
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-slate-100 text-lg">
                આભાસી પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ (GSEB SciLab 12)
              </h2>
              <span className="text-xs bg-emerald-950 text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> ૨૫ પ્રયોગો ઉપલબ્ધ
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              ધોરણ-૧૨ ભૌતિકવિજ્ઞાન (વિભાગ-અ અને વિભાગ-બ) તથા રસાયણવિજ્ઞાનના તમામ પ્રેક્ટિકલ્સનું સંપૂર્ણ જ્ઞાન, સૂત્રો અને લાઈવ સિમ્યુલેશન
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
            🔬 લાઈવ લેબ (Live Lab)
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
            સ્ટેપ-બાય-સ્ટેપ (8 Steps)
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
            અવલોકન કોઠો (Readings)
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
            લાઈવ કેલ્ક્યુલેટર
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
            વાઇવા પ્રશ્નોત્તરી (Viva)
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
            પ્રેક્ટિસ ક્વિઝ (Quiz)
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
            રંગ કસોટીઓ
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
            AI ચર્ચા
          </button>

          {onOpenAiCodeModal && (
            <button
              onClick={onOpenAiCodeModal}
              className="px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-700/60 shadow"
              title="આખા AI નો બેકએન્ડ API કોડ અને PDF ડાઉનલોડ કરો"
            >
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              AI API કોડ (PDF)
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
              <Filter className="w-3 h-3 text-sky-400" /> વિભાગ ફિલ્ટર:
            </span>
            <button
              onClick={() => setSelectedSectionFilter('all')}
              className={`px-2.5 py-1 rounded-xl text-xs font-bold transition ${
                selectedSectionFilter === 'all'
                  ? 'bg-slate-800 text-white border border-slate-600 shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              બધા પ્રયોગો ({GSEB_PRACTICALS.length})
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
              ફિઝિક્સ વિભાગ-અ (Section-A)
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
              ફિઝિક્સ વિભાગ-બ (Section-B)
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
              રસાયણવિજ્ઞાન (Chemistry)
            </button>
          </div>

          {/* Search Box & Modal Trigger */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="ઝડપી શોધ (દા.ત. મીટર બ્રિજ)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            {onOpenSearchModal && (
              <button
                onClick={onOpenSearchModal}
                className="px-3 py-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow transition shrink-0"
                title="સંપૂર્ણ પ્રયોગ શોધક (Search All GSEB Practicals)"
              >
                <Search className="w-3.5 h-3.5" />
                <span>સર્ચ મેનૂ</span>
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
                    ? p.section === 'Section-B (વિભાગ-બ)'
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
              <span className="truncate max-w-[240px]">{p.gujaratiTitle}</span>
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
                    ? currentPractical.section === 'Section-B (વિભાગ-બ)'
                      ? 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                      : 'bg-sky-950 text-sky-300 border border-sky-700'
                    : 'bg-pink-950 text-pink-300 border border-pink-700'
                }`}>
                  {currentPractical.section || (currentPractical.subject === 'physics' ? 'ભૌતિકવિજ્ઞાન' : 'રસાયણવિજ્ઞાન')}
                </span>
                <span className="text-xs text-slate-400 font-mono">GSEB ધોરણ-૧૨ સાયન્સ</span>
              </div>
              <h3 className="text-xl font-extrabold text-slate-100 mt-1">
                {currentPractical.gujaratiTitle}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{currentPractical.title}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveSubTab('live_lab')}
                className="p-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-950/40"
                title="આ પ્રયોગની લાઈવ લેબ શરૂ કરો"
              >
                <Zap className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>લાઈવ લેબ (Live Lab)</span>
              </button>

              <button
                onClick={() => {
                  appStorage.toggleBookmark(currentPractical.id);
                  // Trigger state update
                  setCopiedId('bookmarked');
                  setTimeout(() => setCopiedId(null), 1500);
                }}
                className={`p-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                  appStorage.isBookmarked(currentPractical.id)
                    ? 'bg-amber-950/80 text-amber-300 border-amber-600 shadow-md shadow-amber-950/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title={appStorage.isBookmarked(currentPractical.id) ? 'બુકમાર્ક હટાવો' : 'બુકમાર્ક કરો'}
              >
                {appStorage.isBookmarked(currentPractical.id) ? (
                  <BookmarkCheck className="w-4 h-4 text-amber-400" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
                <span>{appStorage.isBookmarked(currentPractical.id) ? 'સેવ થયેલ' : 'સેવ કરો'}</span>
              </button>

              <button
                onClick={() => setActiveSubTab('quiz')}
                className="p-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-amber-950/30"
                title="આ પ્રયોગની પ્રેક્ટિસ ક્વિઝ આપો"
              >
                <Sparkles className="w-4 h-4" />
                <span>પ્રેક્ટિસ ક્વિઝ</span>
              </button>

              <button
                onClick={() => openCalculatorForPractical(currentPractical.id)}
                className="p-2.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
              >
                <Calculator className="w-4 h-4" />
                <span>કેલ્ક્યુલેટર</span>
              </button>

              <button
                onClick={() => handleSpeakText(`${currentPractical.gujaratiTitle}. હેતુ: ${currentPractical.aim}. સિદ્ધાંત: ${currentPractical.theory}`)}
                className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-1.5 ${
                  isSpeaking
                    ? 'bg-rose-950 text-rose-300 border-rose-800 animate-pulse'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
                title="ગુજરાતી અવાજમાં સાંભળો"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'વાચન રોકો' : 'સાંભળો'}</span>
              </button>

              <button
                onClick={() => handleCopy('practical_full', JSON.stringify(currentPractical, null, 2))}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                title="વિગતો કોપી કરો"
              >
                {copiedId === 'practical_full' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedId === 'practical_full' ? 'કોપી થઈ!' : 'કોપી'}</span>
              </button>
            </div>
          </div>

          {/* 8 Structured Practical Steps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            
            {/* Step 1 & 2: Title & Aim */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-sky-950 border border-sky-800 flex items-center justify-center text-xs">
                  ૧-૨
                </span>
                <span>પ્રયોગનું નામ અને હેતુ (Aim):</span>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-1.5">
                <strong className="text-slate-100 block font-semibold">{currentPractical.gujaratiTitle}</strong>
                <p>{currentPractical.aim}</p>
              </div>
            </div>

            {/* Step 3: Apparatus & Chemicals */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-xs">
                  ૩
                </span>
                <span>જરૂરી સાધનો અને રસાયણો (Apparatus & Chemicals):</span>
              </div>
              <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2">
                <div className="font-semibold text-slate-200">સાધનો (Apparatus):</div>
                <div className="flex flex-wrap gap-1.5">
                  {currentPractical.apparatus.map((item, idx) => (
                    <span key={idx} className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-700 text-[11px]">
                      • {item}
                    </span>
                  ))}
                </div>

                {currentPractical.chemicals && currentPractical.chemicals.length > 0 && (
                  <>
                    <div className="font-semibold text-pink-300 mt-2">રસાયણો (Chemicals):</div>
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
                  ૪
                </span>
                <span>સિદ્ધાંત અને સૂત્રો (Theory & Formulas):</span>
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
                  ૫
                </span>
                <span>સ્ટેપ-બાય-સ્ટેપ પ્રાયોગિક પદ્ધતિ (Step-by-step Procedure):</span>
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
                  ૬-૭
                </span>
                <span>અવલોકન કોઠો અને ગણતરી (Calculations):</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
                {currentPractical.calculationSample ? (
                  <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-slate-300 font-mono">
                    {currentPractical.calculationSample}
                  </div>
                ) : (
                  <p className="text-slate-300">
                    આ પ્રયોગ માટે લાઈવ રીડિંગ્સ દાખલ કરી આપમેળે ચોક્કસ પરિણામ મેળવવા માટે કેલ્ક્યુલેટર ખોલો:
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveSubTab('observation_table')}
                    className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold rounded-xl flex items-center justify-center gap-1.5 transition text-xs border border-slate-700"
                  >
                    <Table className="w-3.5 h-3.5" />
                    અવલોકન કોઠો જુઓ
                  </button>
                  <button
                    onClick={() => openCalculatorForPractical(currentPractical.id)}
                    className="flex-1 py-2 px-3 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition text-xs shadow-lg"
                  >
                    <Calculator className="w-3.5 h-3.5" />
                    લાઈવ કેલ્ક્યુલેટર
                  </button>
                </div>
              </div>
            </div>

            {/* Step 8: Precautions */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <span className="w-6 h-6 rounded-lg bg-rose-950 border border-rose-800 flex items-center justify-center text-xs">
                  ૮
                </span>
                <span>સાવચેતીઓ (Precautions):</span>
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
                પ્રાયોગિક અવલોકન કોઠો અને નમૂના રીડિંગ્સ (Observation Table)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentPractical.gujaratiTitle} — પ્રમાણભૂત GSEB જર્નલ ફોર્મેટ
              </p>
            </div>
            <button
              onClick={() => openCalculatorForPractical(currentPractical.id)}
              className="px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <Calculator className="w-3.5 h-3.5" />
              આ પ્રયોગનું લાઈવ કેલ્ક્યુલેટર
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
                  <span className="text-xs font-bold text-teal-400">પરિણામ અને સરેરાશ ગણતરી (Result):</span>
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
                આ પ્રયોગ માટે લાઈવ કેલ્ક્યુલેટર ટેબમાં સાધનોના રીડિંગ્સ દાખલ કરી સ્વચાલિત ગણતરી કરી શકો છો.
              </p>
              <button
                onClick={() => openCalculatorForPractical(currentPractical.id)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition"
              >
                <Calculator className="w-3.5 h-3.5" />
                કેલ્ક્યુલેટર ખોલો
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
                ઇન્ટરેક્ટિવ પ્રાયોગિક રીડિંગ કેલ્ક્યુલેટર (Live Lab Calculator)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                તમારા સાધનોના રીડિંગ્સ દાખલ કરો અને આપમેળે ચોક્કસ ગણતરી અને પરિણામ મેળવો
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
                ઓહ્મનો નિયમ
              </button>
              <button
                onClick={() => setCalcType('meter_bridge')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'meter_bridge' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                મીટર બ્રિજ
              </button>
              <button
                onClick={() => setCalcType('meter_bridge_series_parallel')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'meter_bridge_series_parallel' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                શ્રેણી/સમાંતર બ્રિજ
              </button>
              <button
                onClick={() => setCalcType('galvanometer_resistance')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'galvanometer_resistance' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                ગેલ્વેનોમીટર G & k
              </button>
              <button
                onClick={() => setCalcType('galvanometer_to_voltmeter')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'galvanometer_to_voltmeter' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                વોલ્ટમીટર રૂપાંતરણ
              </button>
              <button
                onClick={() => setCalcType('potentiometer_emf')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'potentiometer_emf' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                પોટેન્શિયોમીટર E1/E2
              </button>
              <button
                onClick={() => setCalcType('potentiometer_internal_res')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'potentiometer_internal_res' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                આંતરિક અવરોધ r
              </button>
              <button
                onClick={() => setCalcType('sonometer_frequency')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'sonometer_frequency' ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                સોનોમીટર f
              </button>
              <button
                onClick={() => setCalcType('prism_deviation')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'prism_deviation' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                પ્રિઝમ μ
              </button>
              <button
                onClick={() => setCalcType('convex_lens_focal_length')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'convex_lens_focal_length' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                લેન્સ/અરીસો f
              </button>
              <button
                onClick={() => setCalcType('glass_slab_refractive_index')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'glass_slab_refractive_index' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                કાચ સ્લેબ μ
              </button>
              <button
                onClick={() => setCalcType('pn_junction_diode')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'pn_junction_diode' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                ડાયોડ rd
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
                KMnO4 રેડોક્ષ
              </button>
              <button
                onClick={() => setCalcType('chemical_kinetics')}
                className={`px-2.5 py-1 rounded-xl font-bold transition ${
                  calcType === 'chemical_kinetics' ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                ગતિકી વેગ
              </button>
            </div>
          </div>

          {/* Calculator Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* Input Controls Container */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-4">
              <h4 className="font-bold text-sm text-slate-200 border-b border-slate-800 pb-2">
                સાધનોના રીડિંગ્સ / અવલોકનો દાખલ કરો:
              </h4>

              {/* 1. Ohm's Law */}
              {calcType === 'ohms' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">વોલ્ટમીટર રીડિંગ (વોલ્ટેજ V in Volts):</label>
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
                    <label className="block text-slate-300 mb-1">એમીટર રીડિંગ (પ્રવાહ I in Amperes):</label>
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
                    <label className="block text-slate-300 mb-1">તારની લંબાઈ (Wire Length L in cm):</label>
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
                    <label className="block text-slate-300 mb-1">રેઝિસ્ટન્સ બોક્સમાંથી કાઢેલ અવરોધ (R in Ω):</label>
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
                    <label className="block text-slate-300 mb-1">સંતુલન લંબાઈ (Balancing Length l in cm):</label>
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
                    <label className="block text-slate-300 mb-1">પ્રથમ અવરોધ R1 (Ω):</label>
                    <input
                      type="number"
                      value={mbR1}
                      onChange={(e) => setMbR1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">બીજો અવરોધ R2 (Ω):</label>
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
                    <label className="block text-slate-300 mb-1">હાઈ રેઝિસ્ટન્સ R (Ω):</label>
                    <input
                      type="number"
                      value={galvR}
                      onChange={(e) => setGalvR(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">શંટ અવરોધ S (Ω):</label>
                    <input
                      type="number"
                      value={galvS}
                      onChange={(e) => setGalvS(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">પૂર્ણ આવર્તન કાપા (θ in div):</label>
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
                    <label className="block text-slate-300 mb-1">ઇચ્છિત વોલ્ટેજ અવધિ V (Volt):</label>
                    <input
                      type="number"
                      value={gVoltV}
                      onChange={(e) => setGVoltV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">ગેલ્વેનોમીટર અવરોધ G (Ω):</label>
                    <input
                      type="number"
                      value={gVoltG}
                      onChange={(e) => setGVoltG(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">પૂર્ણ સ્કેલ પ્રવાહ Ig (Ampere):</label>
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
                    <label className="block text-slate-300 mb-1">લેક્લાન્સે કોષ (E1) માટે તટસ્થ લંબાઈ l₁ (cm):</label>
                    <input
                      type="number"
                      value={potL1}
                      onChange={(e) => setPotL1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">ડેનિયલ કોષ (E2) માટે તટસ્થ લંબાઈ l₂ (cm):</label>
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
                    <label className="block text-slate-300 mb-1">ખુલ્લા પરિપથની તટસ્થ લંબાઈ l₁ (cm):</label>
                    <input
                      type="number"
                      value={potIntL1}
                      onChange={(e) => setPotIntL1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">શંટ અવરોધ R જોડેલ લંબાઈ l₂ (cm):</label>
                    <input
                      type="number"
                      value={potIntL2}
                      onChange={(e) => setPotIntL2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">શંટ અવરોધ R (Ω):</label>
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
                    <label className="block text-slate-300 mb-1">લટકાવેલ દળ M (kg):</label>
                    <input
                      type="number"
                      step="0.1"
                      value={sonoMassKg}
                      onChange={(e) => setSonoMassKg(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">અનુનાદી લંબાઈ l (meter):</label>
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
                    <label className="block text-slate-300 mb-1">પ્રિઝમ કોણ (A in degrees):</label>
                    <input
                      type="number"
                      value={prismAngleA}
                      onChange={(e) => setPrismAngleA(parseFloat(e.target.value) || 60)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">લઘુત્તમ વિચલનકોણ (Dm in degrees):</label>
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
                    <label className="block text-slate-300 mb-1">વસ્તુ અંતર u (cm):</label>
                    <input
                      type="number"
                      value={lensU}
                      onChange={(e) => setLensU(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">પ્રતિબિંબ અંતર v (cm):</label>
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
                    <label className="block text-slate-300 mb-1">તળિયાના ક્રોસનું રીડિંગ R1 (cm):</label>
                    <input
                      type="number"
                      step="0.001"
                      value={slabR1}
                      onChange={(e) => setSlabR1(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">સ્લેબ મૂક્યા પછી આભાસી રીડિંગ R2 (cm):</label>
                    <input
                      type="number"
                      step="0.001"
                      value={slabR2}
                      onChange={(e) => setSlabR2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">સ્લેબની ઉપલી સપાટી રીડિંગ R3 (cm):</label>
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
                    <label className="block text-slate-300 mb-1">વોલ્ટેજ ફેરફાર ΔV (Volt):</label>
                    <input
                      type="number"
                      step="0.05"
                      value={diodeDeltaV}
                      onChange={(e) => setDiodeDeltaV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">પ્રવાહ ફેરફાર ΔI (milliampere - mA):</label>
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
                    <label className="block text-slate-300 mb-1">પ્રમાણિત NaOH મોલારિટી M₂ (M):</label>
                    <input
                      type="number"
                      step="0.01"
                      value={titrM2}
                      onChange={(e) => setTitrM2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">વપરાયેલ NaOH નું કદ V₂ (ml):</label>
                    <input
                      type="number"
                      step="0.1"
                      value={titrV2}
                      onChange={(e) => setTitrV2(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">અજ્ઞાત HCl નું કદ V₁ (ml):</label>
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
                    <label className="block text-slate-300 mb-1">મોહર ક્ષાર મોલારિટી M (M):</label>
                    <input
                      type="number"
                      step="0.01"
                      value={redoxMohrM}
                      onChange={(e) => setRedoxMohrM(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">મોહર ક્ષાર કદ V (ml):</label>
                    <input
                      type="number"
                      step="0.1"
                      value={redoxMohrV}
                      onChange={(e) => setRedoxMohrV(parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">KMnO₄ વપરાયેલ કદ (ml):</label>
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
                    <label className="block text-slate-300 mb-1">ક્રોસ અદ્રશ્ય થવાનો સમય t (Seconds):</label>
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
                  handleSendMessage(`મેં કેલ્ક્યુલેટરમાં રીડિંગ દાખલ કર્યું છે (${calcType}). શું તમે આની વિગતવાર ગણતરી અને ચકાસણી સમજાવી શકો?`);
                  setActiveSubTab('chat');
                }}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition border border-slate-700"
              >
                <Bot className="w-3.5 h-3.5" />
                આ રીડિંગ વિશે AI આસિસ્ટન્ટને પૂછો
              </button>
            </div>

            {/* Live Automated Calculation Display Container */}
            <div className="bg-slate-950 rounded-2xl border-2 border-indigo-500/30 p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  આપમેળે ગણતરી પરિણામ (Automated Result)
                </span>
                <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800 font-bold">
                  ૧૦૦% ચોક્કસ
                </span>
              </div>

              {/* 1. Ohm's Law Result */}
              {calcType === 'ohms' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">R = V / I</strong> | <strong className="text-sky-300 font-mono">r = R / L</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">R = {ohmsV.toFixed(2)} V / {ohmsI.toFixed(2)} A =</span>
                    <div className="text-3xl font-extrabold text-emerald-400">
                      {ohmsI > 0 ? (ohmsV / ohmsI).toFixed(3) : 0} Ω
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      એકમ લંબાઈ દીઠ અવરોધ r = {ohmsI > 0 ? ((ohmsV / ohmsI) / (ohmsWireLength || 100)).toFixed(4) : 0} Ω/cm
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    આપેલા અજ્ઞાત તારનો અવરોધ <strong className="text-emerald-400">{ohmsI > 0 ? (ohmsV / ohmsI).toFixed(3) : 0} Ω</strong> મળે છે.
                  </p>
                </div>
              )}

              {/* 2. Meter Bridge Result */}
              {calcType === 'meter_bridge' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">S = R · (100 - l) / l</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">S = {mbR.toFixed(1)} · (100 - {mbL.toFixed(1)}) / {mbL.toFixed(1)} =</span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {mbL > 0 && mbL < 100 ? (mbR * ((100 - mbL) / mbL)).toFixed(3) : 0} Ω
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    અજ્ઞાત અવરોધ તાર S = <strong className="text-sky-400">{mbL > 0 && mbL < 100 ? (mbR * ((100 - mbL) / mbL)).toFixed(3) : 0} Ω</strong> છે.
                  </p>
                </div>
              )}

              {/* 3. Series/Parallel Result */}
              {calcType === 'meter_bridge_series_parallel' && (
                <div className="space-y-3">
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono space-y-2 text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">શ્રેણી સમતુલ્ય Rs = R1 + R2:</span>
                      <strong className="text-sky-300 text-sm">{(mbR1 + mbR2).toFixed(2)} Ω</strong>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-400">સમાંતર સમતુલ્ય Rp = (R1·R2)/(R1+R2):</span>
                      <strong className="text-emerald-300 text-sm">{mbR1 + mbR2 > 0 ? ((mbR1 * mbR2) / (mbR1 + mbR2)).toFixed(3) : 0} Ω</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Galvanometer G & k Result */}
              {calcType === 'galvanometer_resistance' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">G = (R·S)/(R-S)</strong> | <strong className="text-sky-300 font-mono">k = E/((R+G)θ)</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono space-y-2 text-xs">
                    <div className="flex justify-between border-b border-slate-800 pb-2">
                      <span className="text-slate-400">ગેલ્વેનોમીટર અવરોધ G:</span>
                      <strong className="text-sky-400 text-base">{galvR > galvS ? ((galvR * galvS) / (galvR - galvS)).toFixed(2) : 0} Ω</strong>
                    </div>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-400">ફિગર ઓફ મેરીટ k:</span>
                      <strong className="text-amber-400 text-base">{galvTheta > 0 ? (galvE / ((galvR + ((galvR * galvS) / (galvR - galvS || 1))) * galvTheta)).toExponential(3) : 0} A/div</strong>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. Galvanometer to Voltmeter Result */}
              {calcType === 'galvanometer_to_voltmeter' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">Rs = (V / Ig) - G</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">જરૂરી શ્રેણી અવરોધ Rs =</span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {gVoltIg > 0 ? Math.max(0, (gVoltV / gVoltIg) - gVoltG).toFixed(1) : 0} Ω
                    </div>
                  </div>
                </div>
              )}

              {/* 7. Potentiometer EMF Result */}
              {calcType === 'potentiometer_emf' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">E₁ / E₂ = l₁ / l₂</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">E₁ / E₂ = {potL1} cm / {potL2} cm =</span>
                    <div className="text-3xl font-extrabold text-amber-400">
                      {potL2 > 0 ? (potL1 / potL2).toFixed(3) : 0}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    લેક્લાન્સે કોષ અને ડેનિયલ કોષના emf નો ગુણોત્તર <strong className="text-amber-400">{potL2 > 0 ? (potL1 / potL2).toFixed(3) : 0}</strong> છે.
                  </p>
                </div>
              )}

              {/* 8. Potentiometer Internal Resistance Result */}
              {calcType === 'potentiometer_internal_res' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">r = R · (l₁ - l₂) / l₂</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">આંતરિક અવરોધ r =</span>
                    <div className="text-3xl font-extrabold text-teal-400">
                      {potIntL2 > 0 ? Math.max(0, potIntR * ((potIntL1 - potIntL2) / potIntL2)).toFixed(3) : 0} Ω
                    </div>
                  </div>
                </div>
              )}

              {/* 9. Sonometer Result */}
              {calcType === 'sonometer_frequency' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">f = (1 / 4l) · √(T / m)</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">AC મેઈન્સ આવૃત્તિ f =</span>
                    <div className="text-3xl font-extrabold text-sky-400">
                      {sonoLengthM > 0 ? ((1 / (4 * sonoLengthM)) * Math.sqrt((sonoMassKg * 9.8) / sonoLinearDensity)).toFixed(1) : 0} Hz
                    </div>
                  </div>
                </div>
              )}

              {/* 10. Prism Deviation Result */}
              {calcType === 'prism_deviation' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-indigo-300 font-mono">μ = sin((A+Dm)/2) / sin(A/2)</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">μ = sin(({prismAngleA}+{prismDm})/2) / sin({prismAngleA}/2) =</span>
                    <div className="text-3xl font-extrabold text-indigo-400">
                      {(Math.sin(((prismAngleA + prismDm) * Math.PI) / 360) / Math.sin((prismAngleA * Math.PI) / 360)).toFixed(4)}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    કાચના પ્રિઝમના દ્રવ્યનો વક્રીભવનાંક <strong className="text-indigo-400">μ = {(Math.sin(((prismAngleA + prismDm) * Math.PI) / 360) / Math.sin((prismAngleA * Math.PI) / 360)).toFixed(4)}</strong> છે.
                  </p>
                </div>
              )}

              {/* 11. Lens Focal Length Result */}
              {calcType === 'convex_lens_focal_length' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-sky-300 font-mono">f = (u · v) / (u + v)</strong></div>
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
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-indigo-300 font-mono">μ = (R₃ - R₁) / (R₃ - R₂)</strong></div>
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
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-indigo-300 font-mono">rd = ΔV / ΔI</strong></div>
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
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-pink-300 font-mono">M₁ = (M₂ · V₂) / V₁</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">M₁ = ({titrM2} × {titrV2}) / {titrV1} =</span>
                    <div className="text-3xl font-extrabold text-pink-400">
                      {titrV1 > 0 ? ((titrM2 * titrV2) / titrV1).toFixed(4) : 0} M
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      સાંદ્રતા = {titrV1 > 0 ? (((titrM2 * titrV2) / titrV1) * 36.5).toFixed(2) : 0} g/L
                    </div>
                  </div>
                </div>
              )}

              {/* 20. Redox Result */}
              {calcType === 'redox_titration' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-pink-300 font-mono">M(KMnO4) = (M·V·2)/(10·V_KMnO4)</strong></div>
                  <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono space-y-1">
                    <span className="text-xs text-slate-400">KMnO₄ મોલારિટી =</span>
                    <div className="text-3xl font-extrabold text-pink-400">
                      {redoxKMnO4V > 0 ? ((redoxMohrM * redoxMohrV * 2) / (10 * redoxKMnO4V)).toFixed(4) : 0} M
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      KMnO₄ સાંદ્રતા = {redoxKMnO4V > 0 ? (((redoxMohrM * redoxMohrV * 2) / (10 * redoxKMnO4V)) * 158).toFixed(2) : 0} g/L
                    </div>
                  </div>
                </div>
              )}

              {/* 25. Chemical Kinetics Result */}
              {calcType === 'chemical_kinetics' && (
                <div className="space-y-3">
                  <div className="text-xs text-slate-400">સૂત્ર: <strong className="text-pink-300 font-mono">પ્રક્રિયા વેગ Rate ∝ 1 / t</strong></div>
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
              <h3 className="font-extrabold text-lg text-amber-400 flex items-center gap-2">
                <GraduationCap className="w-5 h-5" />
                પ્રેક્ટિકલ વાઇવા અને મૌખિક પ્રશ્નોત્તરી (Viva-Voce & FAQs)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {currentPractical.gujaratiTitle} — બોર્ડ પરીક્ષામાં પૂછાતા મહત્વપૂર્ણ પ્રશ્નો અને ઉત્તરો
              </p>
            </div>
            <button
              onClick={() => handleSendMessage(`આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે બોર્ડ પ્રેક્ટિકલ પરીક્ષામાં પૂછાઈ શકે તેવા વધુ ૫ વાઇવા પ્રશ્નો અને જવાબો આપો.`)}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <Bot className="w-3.5 h-3.5" />
              વધુ વાઇવા પ્રશ્નો પૂછો
            </button>
          </div>

          <div className="space-y-3">
            {currentPractical.vivaQuestions && currentPractical.vivaQuestions.length > 0 ? (
              currentPractical.vivaQuestions.map((viva, idx) => (
                <div key={idx} className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-amber-950 text-amber-300 border border-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      Q{idx + 1}
                    </span>
                    <h4 className="text-xs font-bold text-slate-100 leading-relaxed">
                      {viva.q}
                    </h4>
                  </div>
                  <div className="ml-8 bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <span className="text-emerald-400 font-bold mr-1.5">જવાબ:</span>
                    {viva.a}
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-slate-950 rounded-2xl border border-slate-800 p-8 text-center space-y-3">
                <GraduationCap className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">
                  આ પ્રયોગ માટે AI આસિસ્ટન્ટને પૂછીને ત્વરિત વાઇવા પ્રશ્નો મેળવી શકો છો.
                </p>
                <button
                  onClick={() => {
                    handleSendMessage(`આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે બોર્ડ પરીક્ષાના વાઇવા પ્રશ્નો અને જવાબો આપો.`);
                    setActiveSubTab('chat');
                  }}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs inline-flex items-center gap-1.5 transition"
                >
                  <Bot className="w-3.5 h-3.5" />
                  AI વાઇવા પ્રશ્નો મેળવો
                </button>
              </div>
            )}
          </div>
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
                રસાયણવિજ્ઞાન રંગ પરિવર્તન સિમ્યુલેટર (Color Reaction Simulator)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                રાસાયણિક પ્રક્રિયકો ઉમેરો અને થતો ચોક્કસ રંગ ફેરફાર અને અવક્ષેપ લાઈવ જુઓ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            
            {/* Color Reaction Selection */}
            <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-3">
              <h4 className="font-bold text-xs text-slate-300">રાસાયણિક કસોટી પસંદ કરો:</h4>
              <div className="space-y-2">
                {CHEMISTRY_COLOR_TESTS.map((test) => (
                  <button
                    key={test.id}
                    onClick={() => {
                      setSelectedColorTest(test);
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
                      <div className="text-[11px] text-slate-400 mt-0.5">{test.name}</div>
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
                  સ્થિતિ: {isReactionMixed ? selectedColorTest.finalColor : selectedColorTest.initialColor}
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
                  પ્રક્રિયક ઉમેરો (Mix)
                </button>
                <button
                  onClick={() => setIsReactionMixed(false)}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  રીસેટ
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
                  <h3 className="font-bold text-sm text-slate-100">AI પ્રેક્ટિકલ લેબ ગુરુ</h3>
                  <span className="flex items-center gap-1 text-[10px] bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 font-semibold px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    તરત જવાબ મોડ સક્રિય
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">GSEB ધોરણ-૧૨ ભૌતિક & રસાયણ વિજ્ઞાન ઇન્સ્ટન્ટ આસિસ્ટન્ટ</span>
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
                  title="ન્યૂનતમ વિલંબ સાથે સેકંડથી પણ ઓછા સમયમાં જવાબ"
                >
                  <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
                  સુપર ફાસ્ટ (ઇન્સ્ટન્ટ)
                </button>
                <button
                  onClick={() => setAiSpeedMode('detailed')}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition font-medium ${
                    aiSpeedMode === 'detailed'
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="સંપૂર્ણ વિગતવાર ૮-તબક્કાવાર સમજૂતી"
                >
                  <BookOpen className="w-3 h-3 text-sky-400" />
                  વિગતવાર
                </button>
              </div>

              <button
                onClick={() => setMessages([messages[0]])}
                className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 p-1.5 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700"
                title="ચેટ રીસેટ કરો"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                સાફ કરો
              </button>

              {onOpenAiCodeModal && (
                <button
                  onClick={onOpenAiCodeModal}
                  className="text-xs bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-cyan-700/60 transition shadow-sm font-semibold"
                  title="આખા AI નો બેકએન્ડ API કોડ અને PDF ડાઉનલોડ કરો"
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">AI API કોડ</span> PDF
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
                        <span>AI લાઈવ ટાઈપ કરી રહ્યું છે...</span>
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
                            GSEB AI
                          </span>
                        )}
                        <span>{msg.timestamp}</span>
                      </span>

                      {msg.sender === 'assistant' && msg.text.trim().length > 0 && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCopy(msg.id, msg.text)}
                            className="hover:text-slate-200 flex items-center gap-1 transition p-1 rounded hover:bg-slate-800"
                            title="જવાબ કોપી કરો"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                <span className="text-emerald-400">કોપી થયું!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 text-slate-400" />
                                <span>કોપી</span>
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
                            title={isSpeaking ? 'અવાજ બંધ કરો' : 'આ જવાબ અવાજમાં સાંભળો'}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="w-3 h-3 text-amber-400" />
                                <span>રોકો</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3 text-sky-400" />
                                <span>🔊 સાંભળો</span>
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
                <span>ત્વરિત ગણતરી અને ઉત્તર તૈયાર થઈ રહ્યો છે...</span>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Instant Quick Preset Questions */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span className="flex items-center gap-1 font-medium text-slate-300">
                <Sparkles className="w-3 h-3 text-amber-400" />
                તરત પ્રશ્ન પૂછવા ક્લિક કરો:
              </span>
              <span className="text-[10px] text-slate-500">પ્રયોગ: {currentPractical.gujaratiTitle}</span>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-thin">
              <button
                onClick={() => handleSendMessage(`આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે સાવચેતીઓ અને સામાન્ય ભૂલો શું છે?`)}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                ⚠️ સાવચેતીઓ અને ભૂલો
              </button>
              <button
                onClick={() => handleSendMessage(`આ પ્રયોગ (${currentPractical.gujaratiTitle}) નો આલેખ (Graph) અને તેનો ઢાળ (Slope) કેવી રીતે શોધવો?`)}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                📈 આલેખ અને ઢાળ પદ્ધતિ
              </button>
              <button
                onClick={() => handleSendMessage(`બોર્ડ પ્રેક્ટિકલ પરીક્ષામાં આ પ્રયોગ (${currentPractical.gujaratiTitle}) માટે મોસ્ટ આઈએમપી ૫ વાઇવા પ્રશ્નો અને જવાબો આપો.`)}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                🎓 વાઇવા મોસ્ટ IMP
              </button>
              <button
                onClick={() => handleSendMessage(`આ પ્રયોગ (${currentPractical.gujaratiTitle}) ના મુખ્ય સૂત્રો, લઘુત્તમ માપ શક્તિ (Least Count) અને એકમો સમજાવો.`)}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                📐 મુખ્ય સૂત્રો & એકમ
              </button>
              <button
                onClick={() => handleSendMessage(`આ પ્રયોગ (${currentPractical.gujaratiTitle}) નો નમૂના અવલોકન કોઠો અને ગણતરીની વિગત આપો.`)}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl shrink-0 transition flex items-center gap-1"
              >
                📊 અવલોકન કોઠો રીડિંગ્સ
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
              title={isChatListening ? 'માઇક્રોફોન બંધ કરો' : 'બોલીને પ્રશ્ન પૂછો (Voice Command)'}
            >
              {isChatListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-sky-400" />}
            </button>
            <input
              type="text"
              placeholder={isChatListening ? "હું સાંભળી રહ્યો છું, પ્રશ્ન બોલો..." : "તરત પ્રશ્ન પૂછો અથવા બોલવા માટે માઇક દબાવો..."}
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 min-w-0 w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-2xl px-4 py-3 text-xs text-slate-200 focus:outline-none shadow-inner transition placeholder:text-slate-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !userInput.trim()}
              className="px-4 py-3 bg-gradient-to-r from-amber-500 to-emerald-600 hover:from-amber-400 hover:to-emerald-500 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-2xl transition shadow-lg flex items-center gap-1.5 shrink-0 cursor-pointer"
              title="તરત જવાબ મેળવો"
            >
              <Zap className="w-4 h-4 fill-slate-950" />
              <span>પૂછો</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
