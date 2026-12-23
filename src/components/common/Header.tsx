/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Atom, 
  FlaskConical, 
  BookMarked, 
  FileCode2, 
  Sparkles, 
  Sliders, 
  Zap, 
  Bot,
  Search,
  Flame,
  CloudCheck,
  CheckCircle2,
  Database,
  Menu,
  X,
  Code2,
  ExternalLink,
  Layers,
  Trophy,
  ShieldCheck,
  Globe,
  LogIn,
  LogOut,
  Cloud,
  Cpu,
  GraduationCap,
  UserCheck,
  ChevronDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { LabSubject, ExperimentId, MainTab } from '../../types';
import { appStorage } from '../../lib/storage';
import { GSEB_PRACTICALS } from '../../data/gsebPracticals';
import { PARTNER_APPS } from '../../data/partnerApps';
import { PWAInstallButton } from './PWAComponents';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  activeTab: MainTab;
  setActiveTab: (tab: MainTab) => void;
  activeSubject: LabSubject;
  setActiveSubject: (subject: LabSubject) => void;
  activeExperiment: ExperimentId;
  setActiveExperiment: (exp: ExperimentId) => void;
  onOpenExporter: () => void;
  onOpenSearch: () => void;
  onOpenAiCodeModal?: () => void;
  onOpenHackathonModal?: () => void;
  onOpenPrivacy?: () => void;
  activePersona?: 'student' | 'teacher';
  onSwitchPersona?: (role: 'student' | 'teacher') => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeSubject,
  setActiveSubject,
  activeExperiment,
  setActiveExperiment,
  onOpenExporter,
  onOpenSearch,
  onOpenAiCodeModal,
  onOpenHackathonModal,
  onOpenPrivacy,
  activePersona = 'student',
  onSwitchPersona
}) => {
  const { language, t, openLanguageModal, getTitle } = useLanguage();
  const { user, authLoading, signInWithGoogle, signOutUser } = useAuth();
  const [streak, setStreak] = useState<number>(1);
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [isPartnerMenuOpen, setIsPartnerMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateStats = () => {
      const stats = appStorage.getStats();
      setStreak(stats.studyStreakDays || 1);
      setSyncedAt(appStorage.getLastSyncedAt());
    };

    updateStats();
    const unsubscribe = appStorage.subscribe(updateStats);
    return () => unsubscribe();
  }, []);

  const navItems: { id: MainTab; label: string; icon: React.ReactNode; color: string }[] = [
    {
      id: 'ai_mode',
      label: t.navAiMode,
      icon: <Sparkles className="w-4 h-4 text-amber-300" />,
      color: 'from-amber-500 via-orange-500 to-rose-600',
    },
    {
      id: 'assistant',
      label: t.navAssistant,
      icon: <Bot className="w-4 h-4" />,
      color: 'from-teal-500 to-emerald-500',
    },
    {
      id: 'extra_practicals',
      label: t.navExtraLab,
      icon: <Layers className="w-4 h-4 text-emerald-300" />,
      color: 'from-emerald-500 via-teal-500 to-cyan-600',
    },
    {
      id: 'physics',
      label: t.navPhysics,
      icon: <Atom className="w-4 h-4" />,
      color: 'from-sky-500 to-blue-600',
    },
    {
      id: 'chemistry',
      label: t.navChemistry,
      icon: <FlaskConical className="w-4 h-4" />,
      color: 'from-pink-500 to-rose-600',
    },
    {
      id: 'journal',
      label: t.navJournal,
      icon: <BookMarked className="w-4 h-4" />,
      color: 'from-indigo-500 to-purple-600',
    },
    {
      id: 'agentic',
      label: language === 'en' ? 'Agent Hub' : language === 'hi' ? 'एजेंट हब' : 'એજન્ટ હબ',
      icon: <Cpu className="w-4 h-4 text-cyan-300" />,
      color: 'from-cyan-600 to-sky-600',
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 shadow-2xl px-2 sm:px-4 py-2.5 transition-all">
      <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-1.5 sm:gap-2.5 min-w-0">
        
        {/* Brand & Title */}
        <div className="flex items-center gap-2 min-w-0 shrink-0">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveTab('assistant')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-amber-400 p-0.5 shadow-lg shadow-sky-950/60 flex items-center justify-center overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-200">
              <img
                src="/logo.png"
                alt="SciLab 12 Logo"
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <h1 className="font-black text-base sm:text-lg text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-teal-300 to-pink-400 tracking-tight">
                  SciLab 12
                </h1>
                <span className="hidden 2xl:inline-flex text-[10px] font-extrabold bg-sky-950/90 text-sky-300 border border-sky-800/80 px-2 py-0.5 rounded-full shadow-inner whitespace-nowrap">
                  {t.boardClassBadge}
                </span>
                <span className="hidden 2xl:inline-flex text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/70 px-2 py-0.5 rounded-full items-center gap-1 whitespace-nowrap">
                  {t.creatorPrefix}
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium hidden md:block truncate max-w-[240px]">
                {t.appSubtitle}
              </p>
            </div>
          </motion.div>
        </div>

        {/* Spacer between brand and right actions */}
        <div className="hidden lg:block flex-1" />

        {/* Desktop Primary Navigation moved below row 1 so all 7 tabs remain fully visible without clipping */}

        {/* Header Right Actions */}
        <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
          {/* Language Switcher Button */}
          <button
            type="button"
            onClick={openLanguageModal}
            className="flex items-center gap-1 bg-sky-950/80 hover:bg-sky-900 border border-sky-500/60 hover:border-sky-400 text-sky-200 px-2 py-1.5 rounded-xl text-[11px] font-extrabold shadow-sm transition cursor-pointer whitespace-nowrap"
            title={t.languageSwitchBtn}
          >
            <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="sm:hidden">{t.langShort}</span>
            <span className="hidden sm:inline">{t.langNative}</span>
          </button>

          {/* Labelled Two-Role Judge Persona Switch (Student Requester <-> Teacher Approver) */}
          {onSwitchPersona && (
            <div
              role="group"
              aria-label="Persona Switch"
              data-testid="persona-switch"
              className="hidden md:flex items-center bg-slate-900/95 border border-slate-700/80 rounded-xl p-0.5 text-[10px] font-extrabold shrink-0"
              title={
                language === 'en'
                  ? 'Switch Role: Student (Requester) vs Teacher / Examiner (Approver)'
                  : language === 'hi'
                  ? 'भूमिका बदलें: छात्र (Requester) बनाम शिक्षक (Approver)'
                  : 'ભૂમિકા બદલો: વિદ્યાર્થી (Requester) અને શિક્ષક (Approver)'
              }
            >
              <button
                type="button"
                onClick={() => onSwitchPersona('student')}
                className={`px-2 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                  activePersona === 'student'
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3 h-3 shrink-0" />
                <span>{language === 'gu' ? 'વિદ્યાર્થી' : language === 'hi' ? 'छात्र' : 'Student'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSwitchPersona('teacher')}
                className={`px-2 py-1 rounded-lg flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                  activePersona === 'teacher'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <UserCheck className="w-3 h-3 shrink-0" />
                <span>{language === 'gu' ? 'શિક્ષક' : language === 'hi' ? 'शिक्षक' : 'Teacher'}</span>
              </button>
            </div>
          )}

          {/* Hackathon Pitch Kit & Agentic Web Button — Always Visible */}
          {onOpenHackathonModal && (
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onOpenHackathonModal}
              className="flex items-center gap-1 bg-gradient-to-r from-amber-950 via-yellow-950 to-amber-900 hover:from-amber-900 hover:to-yellow-800 text-amber-300 border border-amber-500/60 hover:border-amber-400 font-extrabold px-2 py-1.5 rounded-xl text-[11px] transition shadow-md shadow-amber-950/50 cursor-pointer whitespace-nowrap"
              title={t.hackathonKitMobile}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{t.hackathonKitBtn}</span>
            </motion.button>
          )}

          {/* Study Streak Badge (shown in drawer below 2xl so header never overflows on mobile or scaled laptops) */}
          <div 
            title={`${streak} ${t.streakUnit}`}
            className="hidden 2xl:flex items-center gap-1 bg-amber-950/60 border border-amber-800/60 text-amber-300 px-2 py-1 rounded-xl text-[11px] font-extrabold shadow-sm whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{streak} {t.streakUnit}</span>
          </div>

          {/* Search Trigger Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            id="global-search-btn"
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 bg-slate-900/90 hover:bg-slate-800 border border-sky-500/40 hover:border-sky-400 text-slate-200 px-2 py-1.5 rounded-xl text-xs font-bold shadow-md shadow-sky-950/40 transition group whitespace-nowrap"
            title={`${t.searchBtn} (Ctrl+K)`}
          >
            <Search className="w-3.5 h-3.5 text-sky-400 group-hover:rotate-12 transition-transform shrink-0" />
            <span className="text-sky-300 hidden 2xl:inline">{t.searchBtn}</span>
          </motion.button>

          {/* Firebase Google Sign-In / Cloud Sync */}
          {user ? (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signOutUser()}
              className="hidden sm:flex items-center gap-1 bg-emerald-950/80 hover:bg-emerald-900/90 border border-emerald-500/60 text-emerald-200 px-2 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              title={
                language === 'en'
                  ? `Signed in as ${user.displayName || user.email} — Click to Sign Out`
                  : language === 'hi'
                  ? `${user.displayName || user.email} से लॉग इन — साइन आउट करें`
                  : `${user.displayName || user.email} તરીકે સાઇન ઇન — સાઇન આઉટ`
              }
            >
              <Cloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="hidden xl:inline max-w-[78px] truncate">{user.displayName?.split(' ')[0] || 'Cloud'}</span>
              <LogOut className="w-3 h-3 text-emerald-400/80 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={() => void signInWithGoogle()}
              className="hidden sm:flex items-center gap-1 bg-slate-900/90 hover:bg-slate-800 border border-indigo-500/50 hover:border-indigo-400 text-indigo-200 px-2 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              title={
                language === 'en'
                  ? 'Google Sign-In for Cloud Firestore Sync'
                  : language === 'hi'
                  ? 'क्लाउड सिंक के लिए Google साइन-इन'
                  : 'ક્લાઉડ સિંક માટે Google સાઇન-ઇન'
              }
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span className="hidden xl:inline">{language === 'en' ? 'Sign In' : language === 'hi' ? 'साइन इन' : 'સાઇન ઇન'}</span>
            </button>
          )}

          {/* Secondary Utility Links (shown inline only on ultra-wide 2xl screens, always available inside menu drawer below 2xl) */}
          <div className="hidden 2xl:flex items-center gap-1.5">
            <a
              href="/physics_master_lab.html"
              target="_blank"
              rel="noopener noreferrer"
              className="flex text-xs bg-gradient-to-r from-sky-950 via-indigo-950 to-purple-950 hover:from-sky-900 hover:to-indigo-900 text-sky-200 border border-sky-500/60 font-bold px-2.5 py-1.5 rounded-xl items-center gap-1.5 transition shadow-lg shadow-sky-950/50 whitespace-nowrap"
              title={t.masterLabMobile}
            >
              <span className="text-amber-400">⚡</span>
              <span>{t.masterLabBtn}</span>
            </a>

            <PWAInstallButton compact />

            <button
              onClick={onOpenExporter}
              className="flex text-xs bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 font-bold px-2.5 py-1.5 rounded-xl items-center gap-1.5 transition shadow whitespace-nowrap"
              title={`${t.offlineHtmlBtn} HTML`}
            >
              <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.offlineHtmlBtn}</span>
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setIsPartnerMenuOpen((prev) => !prev)}
                aria-expanded={isPartnerMenuOpen}
                className="flex text-xs bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-700/60 font-bold px-2.5 py-1.5 rounded-xl items-center gap-1.5 transition shadow whitespace-nowrap cursor-pointer"
                title={t.partnerAppMobile}
              >
                <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t.partnerAppBtn}</span>
                <ChevronDown className={`w-3 h-3 transition-transform ${isPartnerMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {isPartnerMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-950/95 border border-slate-700/80 shadow-2xl p-2 z-50 space-y-1.5 backdrop-blur-xl">
                  {PARTNER_APPS.map((app) => (
                    <a
                      key={app.id}
                      href={app.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsPartnerMenuOpen(false)}
                      className={`block rounded-xl border p-2.5 transition ${app.accentClass}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold">{app.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
                      </div>
                      <p className="text-[10px] opacity-85 mt-0.5 leading-snug">
                        {app.description[language]}
                      </p>
                    </a>
                  ))}
                </div>
              )}
            </div>

            {onOpenAiCodeModal && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenAiCodeModal}
                className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-950 to-sky-950 hover:from-cyan-900 hover:to-sky-900 text-cyan-300 border border-cyan-500/50 hover:border-cyan-400 font-bold px-2.5 py-1.5 rounded-xl text-xs transition shadow-md shadow-cyan-950/40 cursor-pointer whitespace-nowrap"
                title={t.aiCodeMobile}
              >
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>PDF</span>
              </motion.button>
            )}

            {onOpenPrivacy && (
              <button
                onClick={onOpenPrivacy}
                className="flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-emerald-700/50 font-bold px-2.5 py-1.5 rounded-xl text-xs transition cursor-pointer whitespace-nowrap"
                title="Privacy Policy"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Privacy</span>
              </button>
            )}
          </div>

          {/* Menu Drawer Toggle (for Mobile + Tablet + Standard Desktop < 2xl) */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
            className="2xl:hidden p-1.5 bg-slate-900 border border-slate-700 hover:border-slate-500 rounded-xl text-slate-200 hover:text-white transition"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Primary Navigation Row — full width with safe flex-wrap so no button ever clips */}
      <div className="hidden lg:flex max-w-[1440px] w-full mx-auto mt-2 pt-2 border-t border-slate-800/60 justify-center">
        <nav className="flex flex-wrap items-center justify-center gap-1 bg-slate-900/90 border border-slate-800/90 p-1 rounded-2xl shadow-inner backdrop-blur-md">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => {
                  const chemIds = new Set([
                    'titration_acid_base',
                    'redox_titration_mohr',
                    'redox_titration_oxalic',
                    'salt_analysis',
                    'functional_group_test',
                    'sol_preparation',
                    'chemical_kinetics',
                  ]);
                  if (item.id === 'physics') {
                    setActiveSubject('physics');
                    if (chemIds.has(activeExperiment)) {
                      setActiveExperiment('ohms_law');
                    }
                  }
                  if (item.id === 'chemistry') {
                    setActiveSubject('chemistry');
                    if (!chemIds.has(activeExperiment)) {
                      setActiveExperiment('titration_acid_base');
                    }
                  }
                  setActiveTab(item.id);
                }}
                className={`relative px-2.5 xl:px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 z-10 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? `text-white bg-gradient-to-r ${item.color} shadow-lg shadow-sky-950/40`
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <span className={isActive ? 'text-white shrink-0' : 'text-slate-400 shrink-0'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Responsive Tools & Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="2xl:hidden max-w-7xl mx-auto mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2"
        >
          <div className="lg:hidden col-span-2 grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    const chemIds = new Set([
                      'titration_acid_base',
                      'redox_titration_mohr',
                      'redox_titration_oxalic',
                      'salt_analysis',
                      'functional_group_test',
                      'sol_preparation',
                      'chemical_kinetics',
                    ]);
                    if (item.id === 'physics') {
                      setActiveSubject('physics');
                      if (chemIds.has(activeExperiment)) {
                        setActiveExperiment('ohms_law');
                      }
                    }
                    if (item.id === 'chemistry') {
                      setActiveSubject('chemistry');
                      if (!chemIds.has(activeExperiment)) {
                        setActiveExperiment('titration_acid_base');
                      }
                    }
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition ${
                    isActive 
                      ? 'bg-slate-800 border-sky-500/60 text-white shadow-md' 
                      : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className={`p-1 rounded-lg ${isActive ? 'bg-sky-500/20 text-sky-400' : 'text-slate-500'}`}>
                    {item.icon}
                  </div>
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              openLanguageModal();
              setIsMobileMenuOpen(false);
            }}
            className="col-span-2 p-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 border bg-sky-950/70 border-sky-500/60 text-sky-200 transition cursor-pointer"
          >
            <Globe className="w-4 h-4 text-sky-400" />
            <span>{t.languageSwitchBtn}: {t.langNative}</span>
          </button>

          <button
            type="button"
            disabled={authLoading}
            onClick={() => {
              if (user) {
                void signOutUser();
              } else {
                void signInWithGoogle();
              }
              setIsMobileMenuOpen(false);
            }}
            className={`col-span-2 p-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 border transition cursor-pointer ${
              user
                ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-200'
                : 'bg-indigo-950/70 border-indigo-500/60 text-indigo-200'
            }`}
          >
            {user ? <Cloud className="w-4 h-4 text-emerald-400" /> : <LogIn className="w-4 h-4 text-indigo-400" />}
            <span>
              {user
                ? `${user.displayName || user.email} — ${language === 'en' ? 'Sign Out' : language === 'hi' ? 'साइन आउट' : 'સાઇન આઉટ'}`
                : language === 'en'
                ? 'Google Sign-In (Cloud Sync)'
                : language === 'hi'
                ? 'Google साइन-इन (क्लाउड सिंक)'
                : 'Google સાઇન-ઇન (ક્લાઉડ સિંક)'}
            </span>
          </button>

          <a
            href="/physics_master_lab.html"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileMenuOpen(false)}
            className="col-span-2 sm:col-span-1 p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border bg-gradient-to-r from-sky-950/80 to-purple-950/80 border-sky-600/60 text-sky-200 transition shadow"
          >
            <span className="text-amber-400">⚡</span>
            <span>{t.masterLabMobile}</span>
          </a>

          <div className="col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
            {PARTNER_APPS.map((app) => (
              <a
                key={app.id}
                href={app.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`p-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 border transition ${app.accentClass}`}
              >
                <span className="truncate">{app.shortName}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
              </a>
            ))}
          </div>

          {onOpenHackathonModal && (
            <button
              onClick={() => {
                onOpenHackathonModal();
                setIsMobileMenuOpen(false);
              }}
              className="col-span-2 p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border bg-gradient-to-r from-amber-950/90 to-yellow-950/90 border-amber-500/70 text-amber-200 transition shadow"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>{t.hackathonKitMobile}</span>
            </button>
          )}

          {onOpenAiCodeModal && (
            <button
              onClick={() => {
                onOpenAiCodeModal();
                setIsMobileMenuOpen(false);
              }}
              className="col-span-2 sm:col-span-1 p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border bg-cyan-950/60 border-cyan-700/60 text-cyan-300 transition"
            >
              <Code2 className="w-4 h-4 text-cyan-400" />
              <span>{t.aiCodeMobile}</span>
            </button>
          )}

          <button
            onClick={() => {
              onOpenExporter();
              setIsMobileMenuOpen(false);
            }}
            className="col-span-2 sm:col-span-1 p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border bg-emerald-950/60 border-emerald-700/60 text-emerald-300 transition"
          >
            <FileCode2 className="w-4 h-4 text-emerald-400" />
            <span>{t.offlineHtmlBtn} HTML</span>
          </button>

          <div className="col-span-2 grid grid-cols-2 gap-2">
            <PWAInstallButton fullWidth />
            {onOpenPrivacy && (
              <button
                onClick={() => {
                  onOpenPrivacy();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full p-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border bg-emerald-950/60 border-emerald-700/60 text-emerald-300 transition"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Privacy Policy</span>
              </button>
            )}
          </div>

          <div className="col-span-2 text-center pt-2.5 pb-1 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <span>SciLab 12 •</span>
            <span className="text-amber-300 font-bold bg-amber-950/70 border border-amber-800/60 px-2 py-0.5 rounded-md text-[10px]">
              {t.creatorPrefix}
            </span>
          </div>
        </motion.div>
      )}

      {/* Sub-Experiment Fast Switcher Bar for Physics / Chemistry */}
      {(activeTab === 'physics' || activeTab === 'chemistry') && (
        <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-start gap-2 overflow-x-auto text-xs pb-0.5 scrollbar-none">
          <span className="text-[11px] text-slate-400 font-semibold shrink-0 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            {t.liveLabSelect}
          </span>

          {/* Quick Select Dropdown for all practicals in this subject */}
          <select
            value={activeExperiment}
            onChange={(e) => setActiveExperiment(e.target.value as ExperimentId)}
            className="bg-slate-900 border border-slate-700 text-sky-300 rounded-xl px-2.5 py-1 text-xs font-bold focus:outline-none focus:border-sky-500 max-w-[280px] sm:max-w-xs truncate shrink-0"
          >
            {GSEB_PRACTICALS.filter(p => p.subject === activeSubject).map(p => (
              <option key={p.id} value={p.id} className="bg-slate-950 text-slate-100">
                {getTitle(p)}
              </option>
            ))}
          </select>

          {/* Popular fast chips */}
          {activeSubject === 'physics' ? (
            <>
              <button
                onClick={() => setActiveExperiment('ohms_law')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'ohms_law'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? "Ohm's Law" : language === 'hi' ? 'ओम का नियम' : 'ઓહ્મનો નિયમ'}
              </button>
              <button
                onClick={() => setActiveExperiment('meter_bridge')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'meter_bridge'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'Meter Bridge' : language === 'hi' ? 'मीटर ब्रिज' : 'મીટર બ્રિજ'}
              </button>
              <button
                onClick={() => setActiveExperiment('potentiometer_emf')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'potentiometer_emf'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'Potentiometer' : language === 'hi' ? 'विभवमापी' : 'પોટેન્શિયોમીટર'}
              </button>
              <button
                onClick={() => setActiveExperiment('prism_deviation')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'prism_deviation'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'Prism Deviation' : language === 'hi' ? 'प्रिज्म विचलन' : 'પ્રિઝમ વિચલન'}
              </button>
              <button
                onClick={() => setActiveExperiment('pn_junction_diode')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'pn_junction_diode'
                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'p-n Diode' : language === 'hi' ? 'p-n डायोड' : 'p-n ડાયોડ'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveExperiment('titration_acid_base')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'titration_acid_base'
                    ? 'bg-pink-500/20 text-pink-300 border border-pink-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'Acid-Base Titration' : language === 'hi' ? 'अम्ल-क्षार अनुमापन' : 'એસિડ-બેઇઝ ટાઇટ્રેશન'}
              </button>
              <button
                onClick={() => setActiveExperiment('redox_titration_mohr')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'redox_titration_mohr'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? "KMnO₄ (Mohr's Salt)" : language === 'hi' ? 'KMnO₄ (मोहर लवण)' : 'KMnO₄ (મોહર ક્ષાર)'}
              </button>
              <button
                onClick={() => setActiveExperiment('redox_titration_oxalic')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'redox_titration_oxalic'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'KMnO₄ (Oxalic Acid)' : language === 'hi' ? 'KMnO₄ (ऑक्सैलिक अम्ल)' : 'KMnO₄ (ઓક્ઝેલિક એસિડ)'}
              </button>
              <button
                onClick={() => setActiveExperiment('salt_analysis')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'salt_analysis'
                    ? 'bg-pink-500/20 text-pink-300 border border-pink-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'Salt Analysis' : language === 'hi' ? 'लवण विश्लेषण' : 'ક્ષાર વિશ્લેષણ (Salt)'}
              </button>
              <button
                onClick={() => setActiveExperiment('chemical_kinetics')}
                className={`px-3 py-1 rounded-xl font-bold shrink-0 transition flex items-center gap-1.5 ${
                  activeExperiment === 'chemical_kinetics'
                    ? 'bg-pink-500/20 text-pink-300 border border-pink-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-900/40 border border-transparent'
                }`}
              >
                {language === 'en' ? 'Chemical Kinetics' : language === 'hi' ? 'रासायनिक बलगतिकी' : 'રાસાયણિક ગતિકી'}
              </button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
