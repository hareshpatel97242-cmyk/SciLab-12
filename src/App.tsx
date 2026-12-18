/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Header } from './components/common/Header';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { VirtualLabAssistant } from './components/assistant/VirtualLabAssistant';
import { UniversalLiveLab } from './components/common/UniversalLiveLab';
import { StudentJournal } from './components/journal/StudentJournal';
import { OfflineExporterModal } from './components/export/OfflineExporterModal';
import { AICodePdfModal } from './components/export/AICodePdfModal';
import { HackathonPitchModal } from './components/export/HackathonPitchModal';
import { ExperimentSearchModal } from './components/search/ExperimentSearchModal';
import { LabSubject, ExperimentId, MainTab } from './types';
import { appStorage } from './lib/storage';
import { 
  Bot, 
  Sparkles, 
  Smartphone, 
  Atom, 
  FlaskConical, 
  BookMarked,
  Layers,
  HelpCircle,
  Database,
  Search,
  Mic,
  Trophy,
  Radio
} from 'lucide-react';
import { AiTutorMode } from './components/ai/AiTutorMode';
import { ExtraPracticalsLab } from './components/physics/ExtraPracticalsLab';
import { OfflineIndicator } from './components/common/PWAComponents';
import { PrivacyPolicyModal } from './components/common/PrivacyPolicyModal';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { LanguageSelectorModal } from './components/common/LanguageSelectorModal';
import { registerSciLabWebMcpTools } from './lib/webMcpBridge';
import { ClassroomHubModal } from './components/classroom/ClassroomHubModal';
import { AgentHubView } from './components/agentic/AgentHubView';
import { OpenAgenticChatWidget } from './components/agentic/OpenAgenticChatWidget';

const CHEMISTRY_EXP_IDS = new Set([
  'titration_acid_base',
  'redox_titration_mohr',
  'redox_titration_oxalic',
  'salt_analysis',
  'functional_group_test',
  'sol_preparation',
  'chemical_kinetics',
]);

function readInitialRouteState(): {
  tab: MainTab;
  subject: LabSubject;
  experiment: ExperimentId;
} {
  if (typeof window === 'undefined') {
    return { tab: 'assistant', subject: 'physics', experiment: 'ohms_law' };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const rawTab = params.get('tab');
    const rawExp = params.get('exp');
    const validTabs: MainTab[] = ['assistant', 'physics', 'chemistry', 'journal', 'ai_mode', 'extra_practicals', 'agentic'];
    const tab: MainTab = validTabs.includes(rawTab as MainTab) ? (rawTab as MainTab) : 'assistant';

    if (rawExp && CHEMISTRY_EXP_IDS.has(rawExp)) {
      return {
        tab: rawTab && validTabs.includes(rawTab as MainTab) ? tab : 'chemistry',
        subject: 'chemistry',
        experiment: rawExp as ExperimentId,
      };
    }

    if (tab === 'chemistry') {
      return {
        tab: 'chemistry',
        subject: 'chemistry',
        experiment: (rawExp as ExperimentId) || 'titration_acid_base',
      };
    }

    return {
      tab,
      subject: 'physics',
      experiment: (rawExp as ExperimentId) || 'ohms_law',
    };
  } catch {
    return { tab: 'assistant', subject: 'physics', experiment: 'ohms_law' };
  }
}

function AppContent() {
  const { t, language, selectLanguageAndClose } = useLanguage();
  const initialRoute = React.useMemo(() => readInitialRouteState(), []);
  const [activeTab, setActiveTab] = useState<MainTab>(initialRoute.tab);
  const [activeSubject, setActiveSubject] = useState<LabSubject>(initialRoute.subject);
  const [activeExperiment, setActiveExperiment] = useState<ExperimentId>(initialRoute.experiment);
  const [isExporterOpen, setIsExporterOpen] = useState<boolean>(false);
  const [isAiCodeModalOpen, setIsAiCodeModalOpen] = useState<boolean>(false);
  const [isHackathonModalOpen, setIsHackathonModalOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);
  const initialRoomParam = React.useMemo(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('room')?.trim().toUpperCase() || '';
  }, []);
  const [isClassroomHubOpen, setIsClassroomHubOpen] = useState<boolean>(() => Boolean(initialRoomParam));
  const [activePersona, setActivePersona] = useState<'student' | 'teacher'>(() => {
    if (typeof window === 'undefined') return 'student';
    return localStorage.getItem('scilab12_active_persona') === 'teacher' ? 'teacher' : 'student';
  });
  const handleSwitchPersona = (role: 'student' | 'teacher') => {
    setActivePersona(role);
    if (typeof window !== 'undefined') {
      localStorage.setItem('scilab12_active_persona', role);
      window.dispatchEvent(new CustomEvent('scilab:persona-changed', { detail: { role } }));
    }
    setIsClassroomHubOpen(true);
  };
  const [remoteMcpToast, setRemoteMcpToast] = useState<{ tool: string; argsPreview: string } | null>(null);

  // Selected practical in Assistant
  const [selectedPracticalId, setSelectedPracticalId] = useState<string>(initialRoute.experiment);
  const [assistantSubTab, setAssistantSubTab] = useState<'live_lab' | 'guide' | 'calc_simulator' | 'color_simulator' | 'observation_table' | 'viva' | 'quiz' | 'chat'>('guide');

  // Register live Open Agentic Web / WebMCP tools on navigator.modelContext
  useEffect(() => {
    registerSciLabWebMcpTools({
      language,
      switchLanguage: (lang) => selectLanguageAndClose(lang),
      openPracticalGuide: (practicalId, subTab = 'guide') => {
        setSelectedPracticalId(practicalId);
        setAssistantSubTab(subTab);
        setActiveTab('assistant');
      },
      openSimulator: (experimentId, subject = 'physics') => {
        setActiveSubject(subject);
        setActiveExperiment(experimentId);
        setActiveTab(subject);
      },
      openTab: (tab) => setActiveTab(tab),
      openSearch: () => setIsSearchOpen(true),
      saveVerifiedJournalNote: (practicalId, note) => appStorage.saveNote(practicalId, note),
    });
  }, [language, selectLanguageAndClose]);

  // Listen for live Remote MCP -> SSE WebMCP commands executed in this browser tab
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onRemoteMcp = (e: Event) => {
      const detail = (e as CustomEvent<{ tool?: string; args?: Record<string, any> }>).detail;
      if (!detail?.tool) return;
      setRemoteMcpToast({
        tool: detail.tool,
        argsPreview: JSON.stringify(detail.args || {}).slice(0, 72),
      });
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => setRemoteMcpToast(null), 4500);
    };
    window.addEventListener('scilab:remote-mcp-executed', onRemoteMcp);
    return () => {
      window.removeEventListener('scilab:remote-mcp-executed', onRemoteMcp);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Track initial practical view in storage
  useEffect(() => {
    appStorage.recordPracticalView(selectedPracticalId);
  }, [selectedPracticalId]);

  // Dynamically resolve canonical URL and og:url for SEO
  useEffect(() => {
    const isPreviewHost = window.location.hostname.startsWith('ais-');
    const origin = isPreviewHost
      ? 'https://scilab-12-368646961693.asia-southeast1.run.app'
      : window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonicalUrl;

    let ogUrlMeta = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlMeta) {
      ogUrlMeta = document.createElement('meta');
      ogUrlMeta.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlMeta);
    }
    ogUrlMeta.content = canonicalUrl;
  }, []);

  // Global keyboard shortcut (Ctrl+K, Cmd+K, or '/') to open Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If user presses Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
        return;
      }
      
      // If user presses '/' when not typing in an input/textarea
      if (
        e.key === '/' && 
        !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectPracticalFromSearch = (
    practicalId: string, 
    targetTab: MainTab, 
    subTab?: 'guide' | 'calc_simulator' | 'observation_table' | 'viva' | 'color_simulator' | 'quiz',
    interactiveExpId?: ExperimentId
  ) => {
    if (targetTab === 'assistant') {
      setSelectedPracticalId(practicalId);
      if (subTab) setAssistantSubTab(subTab);
      setActiveTab('assistant');
    } else if (targetTab === 'physics' || targetTab === 'chemistry') {
      setActiveTab(targetTab);
      setActiveSubject(targetTab);
      if (interactiveExpId) {
        setActiveExperiment(interactiveExpId);
      }
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-sky-500 selection:text-white font-sans overflow-x-hidden relative">
        {/* Background Ambient Glow FX */}
        <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-sky-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl" />
        </div>

        {/* Header Navigation */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeSubject={activeSubject}
          setActiveSubject={setActiveSubject}
          activeExperiment={activeExperiment}
          setActiveExperiment={setActiveExperiment}
          onOpenExporter={() => setIsExporterOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAiCodeModal={() => setIsAiCodeModalOpen(true)}
          onOpenHackathonModal={() => setIsHackathonModalOpen(true)}
          onOpenPrivacy={() => setIsPrivacyOpen(true)}
          activePersona={activePersona}
          onSwitchPersona={handleSwitchPersona}
        />

        {/* Remote MCP Live Browser Telemetry Toast */}
        {remoteMcpToast && (
          <div className="fixed top-16 right-4 z-50 max-w-sm bg-slate-900/95 backdrop-blur-md border border-cyan-500/60 rounded-2xl px-3.5 py-2.5 shadow-2xl flex items-center gap-2.5 text-xs">
            <Radio className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="font-extrabold text-cyan-300 truncate">
                {language === 'en'
                  ? `Remote MCP Executed: ${remoteMcpToast.tool}`
                  : language === 'hi'
                  ? `रिमोट MCP निष्पादित: ${remoteMcpToast.tool}`
                  : `રિમોટ MCP એક્ઝિક્યુટ: ${remoteMcpToast.tool}`}
              </div>
              <div className="text-[10px] font-mono text-slate-400 truncate">
                {remoteMcpToast.argsPreview}
              </div>
            </div>
          </div>
        )}

        {/* Main Content View with Smooth Framer Motion Tab Transitions */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 pt-3 sm:px-5 sm:pt-5 md:px-6 md:pt-6 pb-8">
          <OpenAgenticChatWidget
            bridge={{
              language,
              switchLanguage: (lang) => selectLanguageAndClose(lang),
              openPracticalGuide: (practicalId, subTab = 'guide') => {
                setSelectedPracticalId(practicalId);
                setAssistantSubTab(subTab);
                setActiveTab('assistant');
              },
              openSimulator: (experimentId, subject = 'physics') => {
                setActiveSubject(subject);
                setActiveExperiment(experimentId);
                setActiveTab(subject);
              },
              openTab: (tab) => setActiveTab(tab),
            }}
          />
          <div className="w-full">
              {activeTab === 'assistant' && (
                <VirtualLabAssistant 
                  selectedPracticalId={selectedPracticalId}
                  onSelectPracticalId={(id) => {
                    setSelectedPracticalId(id);
                    appStorage.recordPracticalView(id);
                  }}
                  initialSubTab={assistantSubTab}
                  onOpenSearchModal={() => setIsSearchOpen(true)}
                  onOpenAiCodeModal={() => setIsAiCodeModalOpen(true)}
                />
              )}

              {activeTab === 'physics' && (
                <UniversalLiveLab
                  practicalId={activeExperiment}
                  onBackToGuide={() => {
                    setSelectedPracticalId(activeExperiment);
                    setAssistantSubTab('guide');
                    setActiveTab('assistant');
                  }}
                  onOpenQuiz={() => {
                    setSelectedPracticalId(activeExperiment);
                    setAssistantSubTab('quiz');
                    setActiveTab('assistant');
                  }}
                />
              )}

              {activeTab === 'chemistry' && (
                <UniversalLiveLab
                  practicalId={activeExperiment}
                  onBackToGuide={() => {
                    setSelectedPracticalId(activeExperiment);
                    setAssistantSubTab('guide');
                    setActiveTab('assistant');
                  }}
                  onOpenQuiz={() => {
                    setSelectedPracticalId(activeExperiment);
                    setAssistantSubTab('quiz');
                    setActiveTab('assistant');
                  }}
                />
              )}

              {activeTab === 'extra_practicals' && (
                <ExtraPracticalsLab 
                  onNavigateToPractical={(practicalId) => {
                    setSelectedPracticalId(practicalId);
                    setActiveTab('assistant');
                  }}
                />
              )}

              {activeTab === 'ai_mode' && (
                <AiTutorMode 
                  onNavigateToPractical={(practicalId) => {
                    setSelectedPracticalId(practicalId);
                    setActiveTab('assistant');
                  }}
                />
              )}

              {activeTab === 'journal' && <StudentJournal />}

              {activeTab === 'agentic' && <AgentHubView />}
          </div>
        </main>

        {/* Experiment Search Modal */}
        <ExperimentSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          onSelectPractical={handleSelectPracticalFromSearch}
        />

        {/* Offline Exporter Modal */}
        <OfflineExporterModal
          isOpen={isExporterOpen}
          onClose={() => setIsExporterOpen(false)}
        />

        {/* AI Codebase & Full API Documentation PDF Modal */}
        <AICodePdfModal
          isOpen={isAiCodeModalOpen}
          onClose={() => setIsAiCodeModalOpen(false)}
        />

        {/* Hackathon Pitch Kit (4-Slide PPT, 1-2 Min Video Demo Script, Solo Innovator Guide) */}
        <HackathonPitchModal
          isOpen={isHackathonModalOpen}
          onClose={() => setIsHackathonModalOpen(false)}
          onNavigateToTab={(tab) => {
            if (tab === 'ai_mode') {
              setActiveTab('ai_mode');
            } else if (tab === 'physics') {
              setActiveSubject('physics');
              if (CHEMISTRY_EXP_IDS.has(activeExperiment)) {
                setActiveExperiment('ohms_law');
              }
              setActiveTab('physics');
            } else if (tab === 'chemistry') {
              setActiveSubject('chemistry');
              if (!CHEMISTRY_EXP_IDS.has(activeExperiment)) {
                setActiveExperiment('titration_acid_base');
              }
              setActiveTab('chemistry');
            } else if (tab === 'journal') {
              setActiveTab('journal');
            } else if (tab === 'extra_practicals') {
              setActiveTab('extra_practicals');
            }
          }}
        />

        {/* Privacy Policy Modal */}
        <PrivacyPolicyModal
          isOpen={isPrivacyOpen}
          onClose={() => setIsPrivacyOpen(false)}
        />

        {/* Classroom Live Sync & Teacher Dashboard Modal (auto-opens when ?room=CODE is shared) */}
        <ClassroomHubModal
          isOpen={isClassroomHubOpen}
          onClose={() => setIsClassroomHubOpen(false)}
          initialRoomCode={initialRoomParam}
          defaultRole={activePersona}
        />

        {/* Offline Connectivity Indicator */}
        <OfflineIndicator />

        {/* Floating Quick AI Voice Assistant Trigger */}
        {activeTab !== 'ai_mode' && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('ai_mode')}
            className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-40 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white p-3 sm:px-4 sm:py-2.5 rounded-full sm:rounded-2xl shadow-2xl shadow-orange-950/80 border border-amber-300/50 flex items-center gap-2 group cursor-pointer"
            title={t.floatingAiBtn}
          >
            <div className="relative">
              <Sparkles className="w-5 h-5 text-amber-100" />
              <Mic className="w-3 h-3 text-white absolute -top-1 -right-1 bg-rose-600 rounded-full" />
            </div>
            <span className="hidden sm:inline text-xs font-black tracking-wide">
              {t.floatingAiBtn}
            </span>
          </motion.button>
        )}

        {/* Mobile Sticky Quick Navigation Bar */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/90 z-30 px-1 py-2 grid grid-cols-7 gap-0.5 shadow-2xl">
          <button
            onClick={() => setActiveTab('ai_mode')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-black min-w-0 ${
              activeTab === 'ai_mode' ? 'text-amber-400' : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobileAi}</span>
          </button>
          <button
            onClick={() => setActiveTab('assistant')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-bold min-w-0 ${
              activeTab === 'assistant' ? 'text-teal-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobileAssistant}</span>
          </button>
          <button
            onClick={() => setActiveTab('extra_practicals')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-bold min-w-0 ${
              activeTab === 'extra_practicals' ? 'text-emerald-400' : 'text-emerald-400/80 hover:text-emerald-300'
            }`}
          >
            <Layers className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobileExtra}</span>
          </button>
          <button
            onClick={() => {
              setActiveSubject('physics');
              if (CHEMISTRY_EXP_IDS.has(activeExperiment)) {
                setActiveExperiment('ohms_law');
              }
              setActiveTab('physics');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-bold min-w-0 ${
              activeTab === 'physics' ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Atom className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobilePhysics}</span>
          </button>
          <button
            onClick={() => {
              setActiveSubject('chemistry');
              if (!CHEMISTRY_EXP_IDS.has(activeExperiment)) {
                setActiveExperiment('titration_acid_base');
              }
              setActiveTab('chemistry');
            }}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-bold min-w-0 ${
              activeTab === 'chemistry' ? 'text-pink-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FlaskConical className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobileChemistry}</span>
          </button>
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-bold min-w-0 ${
              activeTab === 'journal' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookMarked className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobileJournal}</span>
          </button>
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[9px] leading-tight font-bold min-w-0 text-slate-400 hover:text-slate-200"
          >
            <Search className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
            <span className="truncate max-w-full">{t.mobileSearch}</span>
          </button>
        </div>

        {/* Global Footer */}
        <footer className="mt-auto border-t border-slate-900 bg-slate-950/95 pt-4 sm:pt-5 px-4 text-center text-xs text-slate-500 pb-32 lg:pb-6 block">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-slate-400">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-teal-300">SciLab 12</span>
              <span className="hidden sm:inline">{t.footerDesc}</span>
              <span className="text-amber-300 font-bold bg-amber-950/70 border border-amber-800/60 px-2 py-0.5 rounded-lg text-[11px] ml-1 inline-flex items-center gap-1">
                {t.creatorFooter}
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-400 flex-wrap justify-center">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 transition"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{t.searchBtn} (Ctrl+K)</span>
              </button>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <Smartphone className="w-3.5 h-3.5" /> {t.footerResponsive}
              </span>
              <span>•</span>
              <span className="text-slate-400 font-medium">{t.footerMedium}</span>
              <span>•</span>
              <button
                onClick={() => setIsPrivacyOpen(true)}
                className="text-emerald-400 hover:text-emerald-300 font-bold underline underline-offset-2 transition cursor-pointer"
              >
                Privacy Policy
              </button>
            </div>
          </div>
        </footer>

        {/* Initial 3-Language Selector Modal */}
        <LanguageSelectorModal />
      </div>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
}
