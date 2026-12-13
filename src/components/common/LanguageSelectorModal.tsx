/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Check, ArrowRight, Atom, FlaskConical, X } from 'lucide-react';
import { AppLanguage, useLanguage } from '../../context/LanguageContext';
import { unlockAudioPipeline } from '../../lib/speechAudio';

interface LanguageOption {
  code: AppLanguage;
  scriptGlyph: string;
  nativeTitle: string;
  englishSubtitle: string;
  description: string;
  ctaLabel: string;
  accentClasses: string;
  ringClasses: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'gu',
    scriptGlyph: 'અ',
    nativeTitle: 'ગુજરાતી',
    englishSubtitle: 'Gujarati Medium',
    description: 'ધોરણ ૧૨ સાયન્સના તમામ પ્રયોગો, અવલોકન કોઠા અને લાઈવ AI ગુરુ ગુજરાતીમાં જુઓ.',
    ctaLabel: 'ગુજરાતીમાં શરૂ કરો',
    accentClasses: 'from-sky-600 to-teal-600 border-sky-400/60',
    ringClasses: 'hover:border-sky-400 focus-visible:ring-sky-400',
  },
  {
    code: 'en',
    scriptGlyph: 'Aa',
    nativeTitle: 'English',
    englishSubtitle: 'English Medium',
    description: 'Explore all Class 12 Physics & Chemistry virtual labs, quizzes, and AI Tutor in English.',
    ctaLabel: 'Continue in English',
    accentClasses: 'from-indigo-600 to-blue-600 border-indigo-400/60',
    ringClasses: 'hover:border-indigo-400 focus-visible:ring-indigo-400',
  },
  {
    code: 'hi',
    scriptGlyph: 'अ',
    nativeTitle: 'हिन्दी',
    englishSubtitle: 'Hindi Medium',
    description: 'कक्षा 12 विज्ञान के सभी वर्चुअल प्रयोग, वाइवा और AI गुरु हिन्दी भाषा में देखें।',
    ctaLabel: 'हिन्दी में शुरू करें',
    accentClasses: 'from-amber-600 to-orange-600 border-amber-400/60',
    ringClasses: 'hover:border-amber-400 focus-visible:ring-amber-400',
  },
];

export const LanguageSelectorModal: React.FC = () => {
  const { language, isLanguageModalOpen, selectLanguageAndClose, closeLanguageModal } = useLanguage();

  useEffect(() => {
    if (!isLanguageModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLanguageModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLanguageModalOpen, closeLanguageModal]);

  const handleChoose = (lang: AppLanguage) => {
    try {
      unlockAudioPipeline();
    } catch {
      // Safe fallback
    }
    selectLanguageAndClose(lang);
  };

  return (
    <AnimatePresence>
      {isLanguageModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/95 backdrop-blur-xl overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="language-selector-title"
        >
          {/* Ambient Subtle Scientific Background Glow */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-32 left-1/4 w-96 h-96 bg-sky-600/15 rounded-full blur-3xl" />
            <div className="absolute -bottom-32 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 my-auto"
          >
            <button
              type="button"
              onClick={closeLanguageModal}
              aria-label="Close language selector"
              className="absolute top-4 right-4 p-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {/* Brand Header */}
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-sky-400 via-indigo-500 to-amber-400 p-0.5 shadow-xl shadow-sky-950/60 overflow-hidden">
                <img
                  src="/logo.png"
                  alt="SciLab 12"
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-medium">
                  <Atom className="w-3.5 h-3.5 text-sky-400" />
                  <span>SciLab 12</span>
                  <span aria-hidden="true">·</span>
                  <span>Class 12 Virtual Science Lab</span>
                  <span aria-hidden="true">·</span>
                  <FlaskConical className="w-3.5 h-3.5 text-pink-400" />
                </div>

                <h1
                  id="language-selector-title"
                  className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight text-balance pt-1"
                >
                  તમારી ભાષા પસંદ કરો · Select Your Language · अपनी भाषा चुनें
                </h1>

                <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto">
                  આ એપ કઈ ભાષામાં જોવી છે તે પસંદ કરો — Choose your preferred viewing language for Labs, AI Guru &amp; Voice
                </p>
              </div>
            </div>

            {/* 3 Language Selection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {LANGUAGE_OPTIONS.map((opt) => {
                const isSelected = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => handleChoose(opt.code)}
                    className={`group text-left rounded-2xl p-5 bg-slate-950/90 border transition-all duration-150 flex flex-col justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 ${
                      isSelected
                        ? 'border-sky-400 shadow-lg shadow-sky-950/50 bg-slate-900'
                        : `border-slate-800 hover:bg-slate-900/90 ${opt.ringClasses}`
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div
                          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${opt.accentClasses} border flex items-center justify-center text-white font-black text-xl shadow-md`}
                        >
                          {opt.scriptGlyph}
                        </div>
                        {isSelected && (
                          <span className="flex items-center gap-1 text-xs font-bold text-sky-300">
                            <Check className="w-4 h-4 text-sky-400" />
                            <span>Active</span>
                          </span>
                        )}
                      </div>

                      <div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-white group-hover:text-sky-300 transition-colors">
                          {opt.nativeTitle}
                        </h2>
                        <div className="text-xs text-slate-400 font-medium">
                          {opt.englishSubtitle}
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed">
                        {opt.description}
                      </p>
                    </div>

                    <div
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r ${opt.accentClasses} flex items-center justify-between shadow group-hover:brightness-110 transition whitespace-nowrap`}
                    >
                      <span>{opt.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quiet Footer Info */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span>તમે ઉપરના મેનૂમાંથી ગમે ત્યારે ભાષા બદલી શકો છો · Switch anytime from top bar</span>
              </div>
              <div className="text-amber-300 font-semibold">
                નિર્માતા: પટેલ હરેશ (Patel Haresh)
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
