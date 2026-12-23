/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Zap, 
  Sliders, 
  Table, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Sparkles, 
  HelpCircle,
  BookOpen,
  Maximize2,
  Minimize2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { GSEB_PRACTICALS } from '../../data/gsebPracticals';
import { OhmsLawLab } from '../physics/OhmsLawLab';
import { MeterBridgeLab } from '../physics/MeterBridgeLab';
import { TitrationLab } from '../chemistry/TitrationLab';
import { ExtraPracticalsLab } from '../physics/ExtraPracticalsLab';
import { OpticsAndPrismBench } from '../labs/OpticsAndPrismBench';
import { ElectricityAndSoundBench } from '../labs/ElectricityAndSoundBench';
import { ChemistryInteractiveBench } from '../labs/ChemistryInteractiveBench';
import { useLanguage } from '../../context/LanguageContext';
import { getLocalizedPractical } from '../../data/localizedData';
import { QuickKeyNotesCard } from './QuickKeyNotesCard';

interface UniversalLiveLabProps {
  practicalId: string;
  onBackToGuide?: () => void;
  onOpenQuiz?: () => void;
}

export const UniversalLiveLab: React.FC<UniversalLiveLabProps> = ({
  practicalId,
  onBackToGuide,
  onOpenQuiz,
}) => {
  const { t, language, getTitle, getSection } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const practical = useMemo(() => {
    const found = GSEB_PRACTICALS.find((p) => p.id === practicalId) || GSEB_PRACTICALS[0];
    return getLocalizedPractical(found, language);
  }, [practicalId, language]);

  // General Simulation State
  const [isPowerOn, setIsPowerOn] = useState<boolean>(true);
  const [isSmartboardStage, setIsSmartboardStage] = useState<boolean>(false);
  const [recordedReadings, setRecordedReadings] = useState<Record<string, number | string>[]>([]);
  const [activeTab, setActiveTab] = useState<'sim' | 'readings' | 'viva'>('sim');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // If specific dedicated full labs exist, render them directly
  if (practicalId === 'ohms_law') {
    return <OhmsLawLab />;
  }
  if (practicalId === 'meter_bridge') {
    return <MeterBridgeLab />;
  }
  if (practicalId === 'titration_acid_base' || practicalId === 'redox_titration_mohr' || practicalId === 'redox_titration_oxalic') {
    return <TitrationLab practicalId={practicalId} />;
  }
  if (
    practicalId === 'p12_dual_nature' ||
    practicalId === 'p12_atoms' ||
    practicalId === 'p12_nuclei' ||
    practicalId === 'p12_semiconductors'
  ) {
    const chapterMap = {
      p12_dual_nature: 'dual_nature',
      p12_atoms: 'atoms',
      p12_nuclei: 'nuclei',
      p12_semiconductors: 'semiconductors',
    } as const;
    return <ExtraPracticalsLab initialChapter={chapterMap[practicalId]} />;
  }

  const handleRecordReading = (reading: Record<string, number | string>) => {
    setRecordedReadings((prev) => [
      ...prev,
      { [tr('ક્રમ', 'Sr.', 'क्र.')]: prev.length + 1, ...reading, [tr('સમય', 'Time', 'समय')]: new Date().toLocaleTimeString(t.speechLocale) }
    ]);
    setFeedbackMsg(tr('અવલોકન કોઠામાં સફળતાપૂર્વક નોંધાઈ ગયું!', 'Observation recorded successfully!', 'अवलोकन तालिका में दर्ज हो गया!'));
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
    setTimeout(() => setFeedbackMsg(null), 2500);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-6 text-slate-100">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
              practical.subject === 'physics'
                ? 'bg-sky-950 text-sky-300 border border-sky-700'
                : 'bg-pink-950 text-pink-300 border border-pink-700'
            }`}>
              {getSection(practical)}
            </span>
            <span className="text-xs text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> {t.ullSimBadge}
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 mt-1">
            {getTitle(practical)}
          </h2>
          {language === 'gu' && (
            <p className="text-xs text-slate-400 mt-0.5">{practical.title}</p>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {onBackToGuide && (
            <button
              onClick={onBackToGuide}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.ullGuideBtn}</span>
            </button>
          )}

          {onOpenQuiz && (
            <button
              onClick={onOpenQuiz}
              className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-amber-950/40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.ullQuizBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsSmartboardStage(!isSmartboardStage)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
              isSmartboardStage
                ? 'bg-sky-600 text-white border-sky-400 shadow-md shadow-sky-950/50'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
          >
            {isSmartboardStage ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isSmartboardStage ? tr('સામાન્ય વ્યૂ', 'Standard View', 'सामान्य दृश्य') : tr('સ્માર્ટબોર્ડ મોટો સ્ટેજ', 'Smartboard Full Stage', 'स्मार्टबोर्ड बड़ा स्टेज')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPowerOn(!isPowerOn)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
              isPowerOn
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700 shadow-md shadow-emerald-950/50'
                : 'bg-rose-950 text-rose-300 border-rose-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{isPowerOn ? t.ullPowerOn : t.ullPowerOff}</span>
          </button>
        </div>
      </div>

      {/* Sub navigation in Live Lab */}
      <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800 w-fit">
        <button
          onClick={() => setActiveTab('sim')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
            activeTab === 'sim'
              ? 'bg-sky-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{t.ullTabSim}</span>
        </button>

        <button
          onClick={() => setActiveTab('readings')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
            activeTab === 'readings'
              ? 'bg-teal-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Table className="w-3.5 h-3.5" />
          <span>{t.ullTabReadings} ({recordedReadings.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('viva')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
            activeTab === 'viva'
              ? 'bg-amber-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{t.ullTabViva}</span>
        </button>
      </div>

      {feedbackMsg && (
        <div className="bg-emerald-950/80 border border-emerald-700 text-emerald-300 p-3 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. SIMULATION STAGE (AUTHENTIC INTERACTIVE ENGINE)        */}
      {/* ======================================================== */}
      {activeTab === 'sim' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left / Main Interactive Simulation Canvas Stage */}
          <div className={`${isSmartboardStage ? 'lg:col-span-12' : 'lg:col-span-8'} bg-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-5`}>
            {/* Optics, Prism & Traveling Microscope Benches */}
            {(practical.id === 'prism_deviation' ||
              practical.id.includes('lens') ||
              practical.id.includes('mirror') ||
              practical.id === 'glass_slab_refractive_index' ||
              practical.id === 'liquid_refractive_index') && (
              <OpticsAndPrismBench
                practicalId={practical.id}
                onRecordReading={handleRecordReading}
              />
            )}

            {/* Electricity, Potentiometer, Galvanometer, Sonometer & Diodes */}
            {(practical.id === 'potentiometer_emf' ||
              practical.id === 'potentiometer_internal_res' ||
              practical.id === 'meter_bridge_series_parallel' ||
              practical.id === 'galvanometer_resistance' ||
              practical.id === 'galvanometer_to_voltmeter' ||
              practical.id === 'galvanometer_to_ammeter' ||
              practical.id === 'sonometer_frequency' ||
              practical.id === 'pn_junction_diode' ||
              practical.id === 'zener_diode') && (
              <ElectricityAndSoundBench
                practicalId={practical.id}
                isPowerOn={isPowerOn}
                onRecordReading={handleRecordReading}
              />
            )}

            {/* Chemistry Interactive Workbenches */}
            {(practical.id === 'salt_analysis' ||
              practical.id === 'functional_group_test' ||
              practical.id === 'sol_preparation' ||
              practical.id === 'chemical_kinetics') && (
              <ChemistryInteractiveBench
                practicalId={practical.id}
                onRecordReading={handleRecordReading}
              />
            )}
          </div>

          {/* Right Column: Live Formula, Theory & Instant Precautions */}
          {!isSmartboardStage && (
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                  <Info className="w-4 h-4" />
                  <span>{tr('સૂત્ર અને ગણતરી સિદ્ધાંત:', 'Formula & Scientific Principle:', 'सूत्र और सिद्धांत:')}</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs font-mono text-amber-300 break-words leading-relaxed">
                  {practical.formula}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {practical.theory.slice(0, 220)}...
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{tr('મહત્વની પ્રાયોગિક સાવચેતીઓ:', 'Key Lab Precautions:', 'प्रमुख सावधानियाँ:')}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {practical.precautions.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <QuickKeyNotesCard
                practicalId={practical.id}
                formula={practical.formula}
                precautions={practical.precautions}
                compact
              />
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 2. RECORDED OBSERVATIONS TABLE VIEW                      */}
      {/* ======================================================== */}
      {activeTab === 'readings' && (
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Table className="w-4 h-4 text-teal-400" />
              <span>{tr('પ્રાયોગિક અવલોકન કોઠો (Recorded Observation Table)', 'Recorded Observation Table', 'प्रायोगिक अवलोकन तालिका')}</span>
            </h3>
            {recordedReadings.length > 0 && (
              <button
                onClick={() => setRecordedReadings([])}
                className="px-3 py-1 bg-rose-950 text-rose-300 hover:bg-rose-900 border border-rose-800 rounded-xl text-xs font-bold transition"
              >
                {tr('બધા રીડિંગ્સ સાફ કરો', 'Clear All Readings', 'सभी रीडिंग साफ़ करें')}
              </button>
            )}
          </div>

          {recordedReadings.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-300 border-b border-slate-800">
                    {Object.keys(recordedReadings[0]).map((key) => (
                      <th key={key} className="p-3 font-bold">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 text-slate-300">
                  {recordedReadings.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/60 transition">
                      {Object.values(row).map((val, cIdx) => (
                        <td key={cIdx} className="p-3 font-mono tabular-nums">{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center space-y-2">
              <Table className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">
                {tr('હજુ સુધી કોઈ રીડિંગ નોંધાયું નથી.', 'No readings recorded yet.', 'अभी तक कोई रीडिंग दर्ज नहीं की गई है।')}
              </p>
              <button
                onClick={() => setActiveTab('sim')}
                className="px-4 py-1.5 bg-sky-600 text-white rounded-xl text-xs font-bold shadow"
              >
                {tr('સિમ્યુલેટરમાંથી રીડિંગ નોંધો', 'Record Reading from Simulator', 'सिम्युलेटर से रीडिंग दर्ज करें')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. VIVA QUESTIONS TAB                                    */}
      {/* ======================================================== */}
      {activeTab === 'viva' && (
        <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-3">
            <HelpCircle className="w-4 h-4 text-amber-400" />
            <span>{tr('મૌખિક પરીક્ષા પ્રશ્નોત્તરી (Viva Voce Questions):', 'Viva Voce Questions:', 'मौखिक परीक्षा प्रश्नोत्तरी (Viva):')}</span>
          </h3>

          <div className="space-y-3">
            {practical.vivaQuestions && practical.vivaQuestions.length > 0 ? (
              practical.vivaQuestions.map((viva, idx) => (
                <div key={idx} className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="font-bold text-xs text-amber-300 flex items-start gap-2">
                    <span>{tr(`પ્રશ્ન ${idx + 1}:`, `Q${idx + 1}:`, `प्रश्न ${idx + 1}:`)}</span>
                    <span>{viva.q}</span>
                  </div>
                  <div className="text-xs text-slate-300 pl-4 border-l-2 border-teal-500">
                    <span className="font-bold text-teal-400">{tr('જવાબ: ', 'Answer: ', 'उत्तर: ')}</span>
                    {viva.a}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">
                {tr('આ પ્રયોગ માટે પ્રમાણભૂત વાઇવા પ્રશ્નો ઉપલબ્ધ છે.', 'Standard Viva questions are available for this practical.', 'इस प्रयोग के लिए मानक वाइवा प्रश्न उपलब्ध हैं।')}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
