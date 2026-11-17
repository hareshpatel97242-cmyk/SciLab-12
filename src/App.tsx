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
  Trophy
} from 'lucide-react';
import { AiTutorMode } from './components/ai/AiTutorMode';
import { ExtraPracticalsLab } from './components/physics/ExtraPracticalsLab';
import { OfflineIndicator } from './components/common/PWAComponents';
import { PrivacyPolicyModal } from './components/common/PrivacyPolicyModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('assistant');
  const [activeSubject, setActiveSubject] = useState<LabSubject>('physics');
  const [activeExperiment, setActiveExperiment] = useState<ExperimentId>('ohms_law');
  const [isExporterOpen, setIsExporterOpen] = useState<boolean>(false);
  const [isAiCodeModalOpen, setIsAiCodeModalOpen] = useState<boolean>(false);
  const [isHackathonModalOpen, setIsHackathonModalOpen] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState<boolean>(false);

  // Selected practical in Assistant
  const [selectedPracticalId, setSelectedPracticalId] = useState<string>('ohms_law');
  const [assistantSubTab, setAssistantSubTab] = useState<'guide' | 'calc_simulator' | 'color_simulator' | 'observation_table' | 'viva' | 'quiz' | 'chat'>('guide');

  // Track initial practical view in storage
  useEffect(() => {
    appStorage.recordPracticalView(selectedPracticalId);
  }, [selectedPracticalId]);

  // Dynamically resolve canonical URL and og:url for SEO
  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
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
        />

        {/* Main Content View with Smooth Framer Motion Tab Transitions */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-5 md:p-6 pb-20 md:pb-8">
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
              setActiveTab('physics');
            } else if (tab === 'chemistry') {
              setActiveSubject('chemistry');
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
            title="AI મોડ: બોલીને પ્રશ્ન પૂછો અને અવાજમાં જવાબ મેળવો"
          >
            <div className="relative">
              <Sparkles className="w-5 h-5 text-amber-100" />
              <Mic className="w-3 h-3 text-white absolute -top-1 -right-1 bg-rose-600 rounded-full" />
            </div>
            <span className="hidden sm:inline text-xs font-black tracking-wide">
              ✨ AI પ્રશ્ન પૂછો / બોલો
            </span>
          </motion.button>
        )}

        {/* Mobile Sticky Quick Navigation Bar */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800/90 z-30 px-2 py-2 flex items-center justify-around shadow-2xl">
          <button
            onClick={() => setActiveTab('ai_mode')}
            className={`flex flex-col items-center gap-1 text-[10px] font-black ${
              activeTab === 'ai_mode' ? 'text-amber-400' : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            <Sparkles className="w-5 h-5 animate-pulse" />
            <span>AI મોડ</span>
          </button>
          <button
            onClick={() => setActiveTab('assistant')}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'assistant' ? 'text-teal-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Bot className="w-5 h-5" />
            <span>આસિસ્ટન્ટ</span>
          </button>
          <button
            onClick={() => {
              setActiveSubject('physics');
              setActiveTab('physics');
            }}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'physics' ? 'text-sky-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Atom className="w-5 h-5" />
            <span>ભૌતિક</span>
          </button>
          <button
            onClick={() => {
              setActiveSubject('chemistry');
              setActiveTab('chemistry');
            }}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'chemistry' ? 'text-pink-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <FlaskConical className="w-5 h-5" />
            <span>રસાયણ</span>
          </button>
          <button
            onClick={() => setActiveTab('journal')}
            className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
              activeTab === 'journal' ? 'text-indigo-400' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookMarked className="w-5 h-5" />
            <span>જર્નલ</span>
          </button>
          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex flex-col items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-200"
          >
            <Search className="w-5 h-5" />
            <span>શોધો</span>
          </button>
        </div>

        {/* Global Footer */}
        <footer className="mt-auto border-t border-slate-900 bg-slate-950/90 py-3 sm:py-4 px-4 text-center text-xs text-slate-500 pb-24 lg:pb-4 block">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-slate-400">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-teal-300">SciLab 12</span>
              <span className="hidden sm:inline">— GSEB ધોરણ ૧૨ સાયન્સ વર્ચ્યુઅલ પ્રેક્ટિકલ લેબ સિમ્યુલેટર</span>
              <span className="text-amber-300 font-bold bg-amber-950/70 border border-amber-800/60 px-2 py-0.5 rounded-lg text-[11px] ml-1 inline-flex items-center gap-1">
                ✨ બનાવનાર: પટેલ જીગર (Patel Jigar)
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <button
                onClick={() => setIsSearchOpen(true)}
                className="text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 transition"
              >
                <Search className="w-3.5 h-3.5" />
                <span>પ્રયોગ શોધો (Ctrl+K)</span>
              </button>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                <Smartphone className="w-3.5 h-3.5" /> ૧૦૦% મોબાઇલ રિસ્પોન્સિવ
              </span>
              <span>•</span>
              <span className="text-slate-400 font-medium">સંપૂર્ણ ગુજરાતી માધ્યમ</span>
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
      </div>
    </ErrorBoundary>
  );
}
