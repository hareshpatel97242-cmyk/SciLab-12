import React, { useState, useEffect, useRef } from 'react';
import {
  Pipette,
  Droplet,
  RotateCcw,
  Plus,
  Trash2,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Play,
  Square,
  Calculator,
  RefreshCw,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TitrationObservation } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

export const TitrationLab: React.FC = () => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  // Titration Experiment State
  const [step, setStep] = useState<number>(1);
  const [isPipetting, setIsPipetting] = useState<boolean>(false);
  const [hasAcidInFlask, setHasAcidInFlask] = useState<boolean>(false);
  const [hasIndicatorInFlask, setHasIndicatorInFlask] = useState<boolean>(false);
  const [indicatorDropCount, setIndicatorDropCount] = useState<number>(0);
  const [isDroppingIndicator, setIsDroppingIndicator] = useState<boolean>(false);

  // Burette Flow State
  const [buretteReading, setBuretteReading] = useState<number>(0.0);
  const [flowRate, setFlowRate] = useState<'off' | 'slow' | 'fast'>('off');
  const [isSwirling, setIsSwirling] = useState<boolean>(false);
  const [showMeniscusZoom, setShowMeniscusZoom] = useState<boolean>(false);

  // Target Endpoint (around 10.0 ml for 0.1M HCl vs 0.1M NaOH)
  const [endpointVolume, setEndpointVolume] = useState<number>(10.0);

  // Observations
  const [trials, setTrials] = useState<TitrationObservation[]>(() => {
    try {
      const saved = localStorage.getItem('scilab12_titration_readings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [confirmClearTrials, setConfirmClearTrials] = useState<boolean>(false);

  // Theory Modal & Toast
  const [showTheoryModal, setShowTheoryModal] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const flowTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('scilab12_titration_readings', JSON.stringify(trials));
    } catch (e) {
      console.error(e);
    }
  }, [trials]);

  useEffect(() => {
    if (flowRate !== 'off') {
      const intervalMs = flowRate === 'slow' ? 400 : 150;
      const stepIncrement = flowRate === 'slow' ? 0.05 : 0.2;

      flowTimerRef.current = setInterval(() => {
        setBuretteReading((prev) => {
          if (prev >= 45.0) {
            setFlowRate('off');
            return prev;
          }
          return Number((prev + stepIncrement).toFixed(2));
        });
      }, intervalMs);
    } else if (flowTimerRef.current) {
      clearInterval(flowTimerRef.current);
    }

    return () => {
      if (flowTimerRef.current) clearInterval(flowTimerRef.current);
    };
  }, [flowRate]);

  // Color Calculation for Conical Flask
  const flaskColorState = (() => {
    if (!hasAcidInFlask) {
      return {
        fillColor: 'rgba(255, 255, 255, 0.25)',
        description: tr('ખાલી ફ્લાસ્ક (દ્રાવણ ઉમેરો)', 'Empty Flask (Add Solution)', 'खाली फ्लास्क (विलयन डालें)'),
        state: 'empty'
      };
    }
    if (!hasIndicatorInFlask) {
      return {
        fillColor: 'rgba(224, 242, 254, 0.45)',
        description: tr('10 ml HCl દ્રાવણ (રંગહીન)', '10 ml HCl Solution (Colorless)', '10 ml HCl विलयन (रंगहीन)'),
        state: 'acid_no_indicator'
      };
    }

    const diff = buretteReading - endpointVolume;

    if (diff < -0.4) {
      return {
        fillColor: 'rgba(240, 249, 255, 0.45)',
        description: tr(
          'એસિડિક માધ્યમ - સંપૂર્ણ રંગહીન (Colorless)',
          'Acidic Medium - Completely Colorless',
          'अम्लीय माध्यम - पूर्णतः रंगहीन'
        ),
        state: 'acidic'
      };
    } else if (diff >= -0.4 && diff < 0) {
      return {
        fillColor: isSwirling ? 'rgba(240, 249, 255, 0.5)' : 'rgba(251, 207, 232, 0.5)',
        description: tr(
          'અંતિમ બિંદુ નજીક છે! (ટીપાં પડતાં હળવો ગુલાબી રંગ ક્ષણિક દેખાય છે)',
          'Near End-Point! (Faint pink flashes appear momentarily on drops)',
          'अंतिम बिंदु के निकट! (बूंद गिरने पर हल्का गुलाबी रंग क्षणिक दिखता है)'
        ),
        state: 'near_endpoint'
      };
    } else if (diff >= 0 && diff <= 0.3) {
      return {
        fillColor: 'rgba(244, 114, 182, 0.75)',
        description: tr(
          '✨ તટસ્થીકરણ બિંદુ (End-Point)! આછો સ્થિર ગુલાબી રંગ.',
          '✨ Neutralization End-Point Reached! Permanent Light Pink.',
          '✨ उदासीनीकरण अंतिम बिंदु (End-Point)! स्थायी हल्का गुलाबी रंग।'
        ),
        state: 'perfect_endpoint'
      };
    } else {
      return {
        fillColor: 'rgba(219, 39, 119, 0.95)',
        description: tr(
          '⚠️ ઓવર-ટાઇટ્રેશન! વધુ પડતો NaOH ઉમેરાયો (ડાર્ક ગુલાબી).',
          '⚠️ Over-Titrated! Excess NaOH added (Deep Magenta).',
          '⚠️ ओवर-टाइट्रेशन! अतिरिक्त NaOH जुड़ गया (गहरा गुलाबी)।'
        ),
        state: 'over_titrated'
      };
    }
  })();

  useEffect(() => {
    if (flaskColorState.state === 'perfect_endpoint' && hasIndicatorInFlask) {
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
    }
  }, [flaskColorState.state, hasIndicatorInFlask]);

  const handlePipette = () => {
    if (hasAcidInFlask) return;
    setIsPipetting(true);
    setTimeout(() => {
      setHasAcidInFlask(true);
      setIsPipetting(false);
      setStep(2);
    }, 1200);
  };

  const handleAddIndicator = () => {
    if (!hasAcidInFlask) {
      setToastMsg({
        text: tr('પહેલા પીપેટ વડે એસિડ ઉમેરો!', 'Add acid using the pipette first!', 'पहले पिपेट से अम्ल डालें!'),
        isError: true
      });
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    setIsDroppingIndicator(true);
    setTimeout(() => {
      setIndicatorDropCount(prev => prev + 2);
      setHasIndicatorInFlask(true);
      setIsDroppingIndicator(false);
      setStep(3);
    }, 900);
  };

  const handleAddSingleDrop = () => {
    if (!hasAcidInFlask || !hasIndicatorInFlask) return;
    setBuretteReading(prev => Number((prev + 0.05).toFixed(2)));
  };

  const handleRecordTrial = () => {
    if (buretteReading === 0) {
      setToastMsg({
        text: tr(
          'કૃપા કરીને ટાઇટ્રેશન પૂર્ણ કરી બ્યુરેટ રીડિંગ મેળવો!',
          'Please perform the titration first to obtain a burette reading!',
          'कृपया पहले अनुमापन करके ब्यूरेट रीडिंग प्राप्त करें!'
        ),
        isError: true
      });
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }

    const newTrial: TitrationObservation = {
      id: `trial_${Date.now()}`,
      trialNo: trials.length + 1,
      initialReading: 0.0,
      finalReading: buretteReading,
      volumeUsed: buretteReading,
      isConcordant: false
    };

    setTrials(prev => [...prev, newTrial]);
    setToastMsg({
      text: tr(
        `ટ્રાયલ #${newTrial.trialNo} નું રીડિંગ સફળતાપૂર્વક નોંધાયું: ${buretteReading} ml`,
        `Trial #${newTrial.trialNo} reading recorded: ${buretteReading} ml`,
        `परीक्षण #${newTrial.trialNo} की रीडिंग सफलतापूर्वक दर्ज हुई: ${buretteReading} ml`
      ),
      isError: false
    });
    setTimeout(() => setToastMsg(null), 3000);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });

    handleResetForNextTrial();
  };

  const handleResetForNextTrial = () => {
    setFlowRate('off');
    setBuretteReading(0.0);
    setHasAcidInFlask(false);
    setHasIndicatorInFlask(false);
    setIndicatorDropCount(0);
    setStep(1);
    setEndpointVolume(Number((9.9 + Math.random() * 0.3).toFixed(1)));
  };

  const concordantReading = (() => {
    if (trials.length === 0) return 0;
    const vals = trials.map(t => t.volumeUsed);
    const last = vals[vals.length - 1];
    return Number(last.toFixed(1));
  })();

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-bounce border ${
            toastMsg.isError
              ? 'bg-rose-950 border-rose-600 text-rose-200'
              : 'bg-emerald-950 border-emerald-600 text-emerald-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Top Guide / Status Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-pink-950 border border-pink-700/60 flex items-center justify-center text-pink-400 font-bold shrink-0">
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base flex flex-wrap items-center gap-2">
              {tr('એસિડ-બેઇઝ અનુમાપન (Acid-Base Titration)', 'Acid-Base Volumetric Titration', 'अम्ल-क्षार अनुमापन (Acid-Base Titration)')}
              <span className="text-xs bg-pink-950 text-pink-300 px-2 py-0.5 rounded-full border border-pink-800">
                0.1 M HCl vs 0.1 M NaOH
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {tr(
                'સૂચક: ફેનોલ્ફથેલીન (Phenolphthalein) | રંગ પરિવર્તન: રંગહીન → આછો ગુલાબી',
                'Indicator: Phenolphthalein | Color Change: Colorless → Faint Permanent Pink',
                'सूचक: फिनोलफ्थेलिन (Phenolphthalein) | रंग परिवर्तन: रंगहीन → हल्का गुलाबी'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <a
            href="/titration_experiment_standalone.html"
            download="Titration_Simulation_Standalone.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs bg-emerald-950 hover:bg-emerald-900 text-emerald-300 font-bold px-3 py-2 rounded-xl border border-emerald-700/60 flex items-center gap-1.5 transition shadow"
            title={tr(
              'સ્વાયત્ત Single-File HTML ફાઇલ ડાઉનલોડ કરો',
              'Download Standalone Single-File HTML',
              'स्टैंडअलोन Single-File HTML फाइल डाउनलोड करें'
            )}
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            {tr('HTML ડાઉનલોડ', 'Download HTML', 'HTML डाउनलोड')}
          </a>
          <button
            onClick={() => setShowTheoryModal(true)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition shadow"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {tr('સિદ્ધાંત અને પદ્ધતિ', 'Theory & Procedure', 'सिद्धांत एवं विधि')}
          </button>
          <button
            onClick={handleResetForNextTrial}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {tr('નવો પ્રયોગ (Reset)', 'Reset Trial', 'रीसेट करें')}
          </button>
        </div>
      </div>

      {/* Main Interactive Lab Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Step-by-Step Interactive Tools */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 shadow-xl space-y-3">
            <h4 className="font-bold text-sm text-slate-200 border-b border-slate-800 pb-2">
              {tr('પ્રયોગના પગલાં (Step Guide)', 'Step-by-Step Procedure', 'प्रयोग के चरण (Step Guide)')}
            </h4>

            {/* Step 1: Pipette */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                step === 1
                  ? 'bg-sky-950/80 border-sky-600 ring-1 ring-sky-500/40'
                  : hasAcidInFlask
                  ? 'bg-slate-950/80 border-slate-800 opacity-80'
                  : 'bg-slate-950/40 border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
                  <Pipette className="w-3.5 h-3.5" />
                  {tr('પગલું ૧: એસિડ લો', 'Step 1: Pipette Acid', 'चरण 1: अम्ल लें')}
                </span>
                {hasAcidInFlask && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                {tr(
                  'પીપેટ વડે ચોક્કસ 10 ml 0.1M HCl એસિડ કોનિકલ ફ્લાસ્કમાં ઉમેરો.',
                  'Pipette exactly 10 ml of 0.1M HCl solution into the conical flask.',
                  'पिपेट से ठीक 10 ml 0.1M HCl अम्ल कोनिकल फ्लास्क में डालें।'
                )}
              </p>
              <button
                id="pipette-action-btn"
                onClick={handlePipette}
                disabled={hasAcidInFlask || isPipetting}
                className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  hasAcidInFlask
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-default'
                    : isPipetting
                    ? 'bg-sky-700 text-white animate-pulse'
                    : 'bg-sky-600 hover:bg-sky-500 text-white shadow-md'
                }`}
              >
                <Pipette className="w-3.5 h-3.5" />
                {hasAcidInFlask
                  ? tr('✓ 10 ml HCl ઉમેરાઈ ગયું', '✓ 10 ml HCl Added', '✓ 10 ml HCl डाला गया')
                  : isPipetting
                  ? tr('પીપેટિંગ ચાલુ છે...', 'Pipetting...', 'पिपेटिंग हो रही है...')
                  : tr('પીપેટ વડે 10 ml HCl ઉમેરો', 'Add 10 ml HCl via Pipette', 'पिपेट से 10 ml HCl डालें')}
              </button>
            </div>

            {/* Step 2: Indicator */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                step === 2
                  ? 'bg-pink-950/80 border-pink-600 ring-1 ring-pink-500/40'
                  : hasIndicatorInFlask
                  ? 'bg-slate-950/80 border-slate-800 opacity-80'
                  : 'bg-slate-950/40 border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-pink-400 flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5" />
                  {tr('પગલું ૨: સૂચક ઉમેરો', 'Step 2: Add Indicator', 'चरण 2: सूचक डालें')}
                </span>
                {hasIndicatorInFlask && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                {tr(
                  'ડ્રોપર વડે ૨-૩ ટીપાં ફેનોલ્ફથેલીન (Phenolphthalein) સૂચક ઉમેરો.',
                  'Add 2–3 drops of Phenolphthalein indicator using the dropper.',
                  'ड्रॉपर से 2–3 बूंद फिनोलफ्थेलिन (Phenolphthalein) सूचक डालें।'
                )}
              </p>
              <button
                id="indicator-action-btn"
                onClick={handleAddIndicator}
                disabled={!hasAcidInFlask || hasIndicatorInFlask || isDroppingIndicator}
                className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  hasIndicatorInFlask
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-default'
                    : isDroppingIndicator
                    ? 'bg-pink-700 text-white animate-pulse'
                    : 'bg-pink-600 hover:bg-pink-500 text-white shadow-md'
                }`}
              >
                <Droplet className="w-3.5 h-3.5" />
                {hasIndicatorInFlask
                  ? tr('✓ સૂચકના ટીપાં ઉમેરાયા', '✓ Indicator Drops Added', '✓ सूचक की बूंदें डाली गईं')
                  : isDroppingIndicator
                  ? tr('સૂચક ઉમેરાય છે...', 'Adding Indicator...', 'सूचक डाला जा रहा है...')
                  : tr('ફેનોલ્ફથેલીનના ૨-૩ ટીપાં ઉમેરો', 'Add 2–3 Drops Phenolphthalein', 'फिनोलफ्थेलिन की 2–3 बूंदें डालें')}
              </button>
            </div>

            {/* Step 3: Stopcock Burette Controls */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                step >= 3
                  ? 'bg-amber-950/60 border-amber-600/80 ring-1 ring-amber-500/30'
                  : 'bg-slate-950/40 border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {tr('પગલું ૩: બ્યુરેટ વાલ્વ નિયંત્રણ (NaOH)', 'Step 3: Burette Stopcock (NaOH)', 'चरण 3: ब्यूरेट वाल्व नियंत्रण (NaOH)')}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                {tr(
                  'વાલ્વ ખોલી બુંદ-બુંદ 0.1M NaOH ઉમેરો અને ફ્લાસ્ક હલાવતા રહો.',
                  'Open stopcock to add 0.1M NaOH drop-by-drop and swirl the flask.',
                  'वाल्व खोलकर बूंद-बूंद 0.1M NaOH डालें और फ्लास्क हिलाते रहें।'
                )}
              </p>

              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  id="single-drop-btn"
                  onClick={handleAddSingleDrop}
                  disabled={!hasAcidInFlask || !hasIndicatorInFlask}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 transition"
                >
                  {tr('+ ૧ ટીપું (0.05ml)', '+1 Drop (0.05ml)', '+1 बूंद (0.05ml)')}
                </button>
                <button
                  id="drip-flow-btn"
                  onClick={() => setFlowRate(prev => (prev === 'slow' ? 'off' : 'slow'))}
                  disabled={!hasAcidInFlask || !hasIndicatorInFlask}
                  className={`py-2 px-2 font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-1 ${
                    flowRate === 'slow'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-600/50'
                  }`}
                >
                  {flowRate === 'slow' ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {flowRate === 'slow'
                    ? tr('રોકો (Stop)', 'Stop Flow', 'रोकें (Stop)')
                    : tr('બુંદ-બુંદ પ્રવાહ', 'Slow Drip', 'बूंद-बूंद प्रवाह')}
                </button>
              </div>

              <button
                id="swirl-flask-btn"
                onClick={() => {
                  setIsSwirling(true);
                  setTimeout(() => setIsSwirling(false), 800);
                }}
                disabled={!hasAcidInFlask}
                className={`w-full py-2 px-3 rounded-xl font-bold text-xs border transition flex items-center justify-center gap-1.5 ${
                  isSwirling
                    ? 'bg-teal-600 text-white border-teal-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-teal-300 border-teal-700/40'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSwirling ? 'animate-spin' : ''}`} />
                {tr('ફ્લાસ્ક હલાવો (Swirl Flask)', 'Swirl Conical Flask', 'फ्लास्क हिलाएं (Swirl Flask)')}
              </button>
            </div>

            <button
              id="record-trial-btn"
              onClick={handleRecordTrial}
              disabled={buretteReading === 0}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition ${
                flaskColorState.state === 'perfect_endpoint'
                  ? 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white animate-bounce'
                  : buretteReading > 0
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              {tr(
                `અવલોકન કોઠામાં રીડિંગ નોંધો (${buretteReading.toFixed(2)} ml)`,
                `Record Reading in Table (${buretteReading.toFixed(2)} ml)`,
                `अवलोकन तालिका में रीडिंग दर्ज करें (${buretteReading.toFixed(2)} ml)`
              )}
            </button>
          </div>

          {/* Quick Info Box */}
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 shadow-xl text-xs space-y-2">
            <div className="flex justify-between items-center text-slate-300">
              <span>{tr('કોનિકલ ફ્લાસ્કમાં:', 'In Conical Flask:', 'कोनिकल फ्लास्क में:')}</span>
              <strong className="text-sky-400">
                {hasAcidInFlask ? '10 ml 0.1 M HCl' : tr('ખાલી', 'Empty', 'खाली')}
              </strong>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>{tr('સૂચક (Indicator):', 'Indicator:', 'सूचक (Indicator):')}</span>
              <strong className="text-pink-400">
                {hasIndicatorInFlask
                  ? tr(
                      `${indicatorDropCount} ટીપાં Phenolphthalein`,
                      `${indicatorDropCount} drops Phenolphthalein`,
                      `${indicatorDropCount} बूंदें Phenolphthalein`
                    )
                  : tr('નથી ઉમેર્યું', 'Not Added', 'नहीं डाला गया')}
              </strong>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>{tr('બ્યુરેટમાં દ્રાવણ:', 'Burette Solution:', 'ब्यूरेट में विलयन:')}</span>
              <strong className="text-amber-400">0.1 M NaOH</strong>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center font-bold gap-2">
              <span className="text-slate-200 shrink-0">{tr('વર્તમાન સ્થિતિ:', 'Current State:', 'वर्तमान स्थिति:')}</span>
              <span className="text-pink-300 text-right">{flaskColorState.description}</span>
            </div>
          </div>
        </div>

        {/* Center/Right: Realistic Titration Bench Apparatus */}
        <div className="lg:col-span-8 bg-slate-950 rounded-3xl border-2 border-slate-800 p-4 md:p-6 shadow-2xl relative overflow-hidden flex flex-col items-center justify-between min-h-[580px]">
          <div className="w-full flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-2 gap-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />
              <span className="font-bold text-sm text-slate-200">
                {tr('ટાઇટ્રેશન સ્ટેન્ડ અને બ્યુરેટ (Titration Bench)', 'Titration Stand & Burette Bench', 'टाइट्रेशन स्टैंड और ब्यूरेट बेंच')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-slate-900 px-3 py-1 rounded-xl border border-slate-700 flex items-center gap-2">
                <span className="text-xs text-slate-400">{tr('બ્યુરેટ રીડિંગ:', 'Burette Reading:', 'ब्यूरेट रीडिंग:')}</span>
                <span className="font-mono font-bold text-pink-400 text-sm">
                  {buretteReading.toFixed(2)} ml
                </span>
              </div>
              <button
                onClick={() => setShowMeniscusZoom(!showMeniscusZoom)}
                className={`text-xs px-2.5 py-1 rounded-xl border transition ${
                  showMeniscusZoom
                    ? 'bg-sky-600 text-white border-sky-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {tr('🔍 મેનિસ્કસ ઝૂમ', '🔍 Meniscus Zoom', '🔍 मेनिस्कस ज़ूम')}
              </button>
            </div>
          </div>

          {showMeniscusZoom && (
            <div className="absolute top-16 right-6 z-40 bg-slate-900/95 border-2 border-sky-500/80 rounded-2xl p-3 shadow-2xl backdrop-blur flex flex-col items-center">
              <span className="text-[11px] font-bold text-sky-300 mb-1">
                {tr('મેનિસ્કસ રીડિંગ (અંતર્ગોળ સપાટી)', 'Meniscus Reading (Lower Concave)', 'मेनिस्कस रीडिंग (अवतल सतह)')}
              </span>
              <svg width="120" height="90" viewBox="0 0 120 90" className="bg-slate-950 rounded-xl border border-slate-800">
                {Array.from({ length: 9 }).map((_, i) => (
                  <line
                    key={`m-${i}`}
                    x1="15"
                    y1={10 + i * 8}
                    x2={i % 2 === 0 ? '45' : '30'}
                    y2={10 + i * 8}
                    stroke="#94a3b8"
                    strokeWidth={i % 2 === 0 ? '1.5' : '1'}
                  />
                ))}
                <path
                  d="M 25 45 Q 60 55 95 45 L 95 90 L 25 90 Z"
                  fill="rgba(56, 189, 248, 0.45)"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />
                <line x1="10" y1="52" x2="110" y2="52" stroke="#ef4444" strokeWidth="1" strokeDasharray="3 2" />
              </svg>
              <span className="text-[10px] text-slate-400 mt-1">
                {tr('રીડિંગ', 'Reading', 'रीडिंग')} = {buretteReading.toFixed(2)} ml
              </span>
            </div>
          )}

          {/* Main SVG Laboratory Apparatus Illustration */}
          <div className="relative w-full flex items-center justify-center my-4">
            <svg viewBox="0 0 340 450" className="w-full max-w-[340px] h-auto drop-shadow-2xl select-none">
              <rect x="50" y="420" width="240" height="16" rx="4" fill="#334155" stroke="#475569" strokeWidth="1.5" />
              <rect x="90" y="30" width="10" height="390" rx="2" fill="#64748b" stroke="#475569" strokeWidth="1" />
              <rect x="95" y="80" width="55" height="8" rx="2" fill="#475569" />
              <rect x="95" y="240" width="55" height="8" rx="2" fill="#475569" />

              <rect x="125" y="410" width="130" height="10" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="190" y="418" fontSize="7" fill="#64748b" textAnchor="middle" fontWeight="bold">
                {tr('સફેદ ટાઇલ્સ (White Tile)', 'White Ceramic Tile', 'सफेद टाइल (White Tile)')}
              </text>

              <g transform="translate(180, 20)">
                <rect x="-10" y="0" width="20" height="260" rx="3" fill="rgba(255,255,255,0.08)" stroke="#94a3b8" strokeWidth="1.8" />
                <rect
                  x="-8.5"
                  y={10 + (buretteReading / 50) * 220}
                  width="17"
                  height={Math.max(0, 240 - (buretteReading / 50) * 220)}
                  rx="1"
                  fill="rgba(56, 189, 248, 0.4)"
                />
                {Array.from({ length: 26 }).map((_, i) => (
                  <line
                    key={`bt-${i}`}
                    x1="-9"
                    y1={15 + i * 9}
                    x2={i % 5 === 0 ? '4' : '-2'}
                    y2={15 + i * 9}
                    stroke="#cbd5e1"
                    strokeWidth={i % 5 === 0 ? '1.2' : '0.7'}
                  />
                ))}
                <path d="M -8 260 L -3 290 L 3 290 L 8 260 Z" fill="rgba(255,255,255,0.15)" stroke="#94a3b8" strokeWidth="1.5" />

                <g
                  onClick={() => setFlowRate(prev => (prev === 'off' ? 'slow' : 'off'))}
                  className="cursor-pointer hover:scale-110 transition origin-center"
                >
                  <circle cx="0" cy="272" r="7" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
                  <line
                    x1="0"
                    y1={flowRate !== 'off' ? '265' : '272'}
                    x2={flowRate !== 'off' ? '0' : '10'}
                    y2="279"
                    stroke="#78350f"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>

                {flowRate !== 'off' && (
                  <g className="animate-pulse">
                    <circle cx="0" cy="305" r="2.8" fill="#38bdf8" />
                    <circle cx="0" cy="325" r="2.5" fill="#38bdf8" />
                  </g>
                )}
              </g>

              <g transform="translate(190, 405)" className={isSwirling ? 'animate-bounce' : ''}>
                {hasAcidInFlask && (
                  <path
                    d="M -26 -28 Q 0 -30 26 -28 L 44 -5 L -44 -5 Z"
                    fill={flaskColorState.fillColor}
                    stroke={flaskColorState.state === 'perfect_endpoint' ? '#f472b6' : 'none'}
                    strokeWidth="1"
                    className="transition-all duration-300"
                  />
                )}
                <path
                  d="M -14 -72 L 14 -72 L 14 -58 L 48 -5 Q 50 0 45 0 L -45 0 Q -50 0 -48 -5 L -14 -58 Z"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <ellipse cx="0" cy="-72" rx="14" ry="3" fill="none" stroke="#e2e8f0" strokeWidth="2" />
                <line x1="-28" y1="-20" x2="-18" y2="-20" stroke="#94a3b8" strokeWidth="1" />
                <line x1="-34" y1="-12" x2="-22" y2="-12" stroke="#94a3b8" strokeWidth="1" />
                <text x="0" y="-12" fontSize="8" fill="#cbd5e1" textAnchor="middle" opacity="0.6">
                  250 ml
                </text>
              </g>

              {isPipetting && (
                <g className="animate-pulse" transform="translate(230, 260)">
                  <rect x="0" y="0" width="6" height="90" fill="rgba(255,255,255,0.4)" stroke="#38bdf8" strokeWidth="1.5" rx="2" />
                  <circle cx="3" cy="45" r="10" fill="rgba(56, 189, 248, 0.6)" />
                  <text x="18" y="48" fill="#38bdf8" fontSize="10" fontWeight="bold">
                    10 ml HCl
                  </text>
                </g>
              )}

              {isDroppingIndicator && (
                <g className="animate-bounce" transform="translate(235, 270)">
                  <rect x="0" y="0" width="6" height="50" fill="#f472b6" rx="2" />
                  <circle cx="3" cy="0" r="8" fill="#ec4899" />
                  <circle cx="3" cy="58" r="3" fill="#f472b6" />
                </g>
              )}
            </svg>
          </div>

          {/* Color State Banner */}
          <div className="w-full bg-slate-900/90 rounded-2xl border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="w-4 h-4 rounded-full border border-white/40 shadow shrink-0"
                style={{ backgroundColor: flaskColorState.fillColor }}
              />
              <span className="font-semibold text-slate-200">
                {tr('દ્રાવણનો રંગ:', 'Solution Color:', 'विलयन का रंग:')}{' '}
                <strong className="text-pink-300">{flaskColorState.description}</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              {tr('અપેક્ષિત કદ: ~10.0 ml NaOH', 'Expected Volume: ~10.0 ml NaOH', 'अपेक्षित आयतन: ~10.0 ml NaOH')}
            </span>
          </div>
        </div>
      </div>

      {/* Observation Table and Normality Calculation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-3 gap-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-pink-950 rounded-xl text-pink-400 border border-pink-800">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">
                    {tr('અવલોકન કોઠો (Observation Table)', 'Observation Table', 'अवलोकन तालिका (Observation Table)')}
                  </h4>
                  <span className="text-xs text-slate-400">
                    {tr('બ્યુરેટ રીડિંગ્સ અને વપરાયેલ NaOH નું કદ', 'Burette readings and volume of NaOH used', 'ब्यूरेट रीडिंग और प्रयुक्त NaOH का आयतन')}
                  </span>
                </div>
              </div>

              {trials.length > 0 && (
                confirmClearTrials ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-rose-300 font-semibold">
                      {tr('ખાતરી કરો?', 'Clear all?', 'पुष्टि करें?')}
                    </span>
                    <button
                      onClick={() => {
                        setTrials([]);
                        setConfirmClearTrials(false);
                      }}
                      className="text-xs text-white bg-rose-600 hover:bg-rose-500 px-2.5 py-1 rounded-lg font-bold"
                    >
                      {tr('હા', 'Yes', 'हाँ')}
                    </button>
                    <button
                      onClick={() => setConfirmClearTrials(false)}
                      className="text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg"
                    >
                      {tr('રદ કરો', 'Cancel', 'रद्द')}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmClearTrials(true)}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {tr('સાફ કરો', 'Clear', 'साफ करें')}
                  </button>
                )
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                    <th className="p-2.5 text-center">{tr('પ્રયોગ ક્રમ', 'Trial No.', 'प्रयोग क्रम')}</th>
                    <th className="p-2.5 text-center">{tr('પ્રારંભિક રીડિંગ (ml)', 'Initial Reading (ml)', 'प्रारंभिक रीडिंग (ml)')}</th>
                    <th className="p-2.5 text-center">{tr('અંતિમ રીડિંગ (ml)', 'Final Reading (ml)', 'अंतिम रीडिंग (ml)')}</th>
                    <th className="p-2.5 text-center font-bold text-pink-400">
                      {tr('વપરાયેલ NaOH V (ml)', 'Volume Used V (ml)', 'प्रयुक्त NaOH V (ml)')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {trials.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">
                        {tr(
                          'હજુ સુધી કોઈ ટ્રાયલ નોંધાયેલ નથી. એસિડ અને સૂચક ઉમેરી ટાઇટ્રેશન કરી રીડિંગ નોંધો.',
                          'No trials recorded yet. Add acid & indicator, titrate to end-point, and record your reading.',
                          'अभी तक कोई परीक्षण दर्ज नहीं है। अम्ल और सूचक डालकर अनुमापन करें और रीडिंग दर्ज करें।'
                        )}
                      </td>
                    </tr>
                  ) : (
                    trials.map((t, i) => (
                      <tr key={t.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-2.5 text-center font-mono font-bold text-slate-400">{i + 1}</td>
                        <td className="p-2.5 text-center font-mono text-slate-300">{t.initialReading.toFixed(1)}</td>
                        <td className="p-2.5 text-center font-mono text-amber-400 font-medium">{t.finalReading.toFixed(1)}</td>
                        <td className="p-2.5 text-center font-mono text-pink-400 font-bold">{t.volumeUsed.toFixed(1)} ml</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {tr('સુસંગત રીડિંગ (Concordant Reading):', 'Concordant Reading:', 'सुसंगत रीडिंग (Concordant Reading):')}
            </span>
            <span className="text-sm font-mono font-bold text-pink-400 bg-pink-950/60 px-3 py-1 rounded-xl border border-pink-800">
              V = {concordantReading > 0 ? `${concordantReading} ml` : '--'}
            </span>
          </div>
        </div>

        {/* Calculation Formula Card */}
        <div className="lg:col-span-5 bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-3">
              <div className="p-2 bg-amber-950 rounded-xl text-amber-400 border border-amber-800">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-200 text-base">
                  {tr('ગણતરી (Calculations)', 'Molarity Calculations', 'गणना (Calculations)')}
                </h4>
                <span className="text-xs text-slate-400">
                  {tr('અજ્ઞાત HCl ની સાંદ્રતા (M / N)', 'Concentration of Unknown HCl (M / N)', 'अज्ञात HCl की सांद्रता (M / N)')}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 font-mono text-center">
                <span className="text-amber-400 font-bold block mb-1">
                  {tr('તટસ્થીકરણ સૂત્ર:', 'Neutralization Formula:', 'उदासीनीकरण सूत्र:')}
                </span>
                <span className="text-sm text-pink-300 font-bold">M₁ · V₁ (HCl) = M₂ · V₂ (NaOH)</span>
              </div>

              <div className="space-y-1.5 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">{tr('V₁ (HCl નું કદ):', 'V₁ (Volume of HCl):', 'V₁ (HCl का आयतन):')}</span>
                  <span className="font-mono font-bold text-sky-400">10.0 ml</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{tr('M₂ (NaOH ની મોલારિટી):', 'M₂ (Molarity of NaOH):', 'M₂ (NaOH की मोलरता):')}</span>
                  <span className="font-mono font-bold text-amber-400">0.10 M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{tr('V₂ (વપરાયેલ NaOH):', 'V₂ (NaOH Used):', 'V₂ (प्रयुक्त NaOH):')}</span>
                  <span className="font-mono font-bold text-pink-400">{concordantReading.toFixed(1)} ml</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm text-emerald-400">
                  <span>{tr('M₁ (HCl ની મોલારિટી):', 'M₁ (Molarity of HCl):', 'M₁ (HCl की मोलरता):')}</span>
                  <span className="font-mono">
                    {concordantReading > 0 ? `${((0.10 * concordantReading) / 10.0).toFixed(3)} M` : '--'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-[11px] text-slate-400">
            {tr('✓ પરિણામ: આપેલા હાઇડ્રોક્લોરિક એસિડ (HCl) ના દ્રાવણની મોલારિટી = ', '✓ Result: The molarity of the given HCl solution is ', '✓ परिणाम: दिए गए हाइड्रोक्लोरिक अम्ल (HCl) विलयन की मोलरता = ')}
            <strong className="text-emerald-400">
              {concordantReading > 0 ? ((0.10 * concordantReading) / 10.0).toFixed(3) : '0.100'} M
            </strong>
            {language === 'gu' ? ' છે.' : language === 'hi' ? ' है।' : '.'}
          </div>
        </div>
      </div>

      {/* Theory & Procedure Modal */}
      {showTheoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-bold text-lg text-pink-400 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                {tr(
                  'કદમાપક પૃથક્કરણ: એસિડ-બેઇઝ અનુમાપન (Titration)',
                  'Volumetric Analysis: Acid-Base Titration',
                  'आयतनात्मक विश्लेषण: अम्ल-क्षार अनुमापन (Titration)'
                )}
              </h3>
              <button
                onClick={() => setShowTheoryModal(false)}
                className="text-slate-400 hover:text-white text-sm font-bold bg-slate-800 p-1.5 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૧. હેતુ (Aim):', '1. Aim:', '1. उद्देश्य (Aim):')}</h5>
                <p>
                  {tr(
                    '0.1 M સોડિયમ હાઇડ્રોક્સાઇડ (NaOH) ના પ્રમાણિત દ્રાવણનો ઉપયોગ કરીને આપેલા અજ્ઞાત હાઇડ્રોક્લોરિક એસિડ (HCl) ના દ્રાવણની મોલારિટી (M) અને સાંદ્રતા (g/L) નક્કી કરવી.',
                    'To determine the molarity (M) and strength (g/L) of a given unknown Hydrochloric Acid (HCl) solution by titrating it against standard 0.1 M Sodium Hydroxide (NaOH) solution.',
                    '0.1 M सोडियम हाइड्रॉक्साइड (NaOH) के मानक विलयन का उपयोग करके दिए गए अज्ञात हाइड्रोक्लोरिक अम्ल (HCl) विलयन की मोलरता (M) और सांद्रता (g/L) ज्ञात करना।'
                  )}
                </p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૨. રાસાયણિક પ્રક્રિયા (Chemical Reaction):', '2. Chemical Reaction:', '2. रासायनिक अभिक्रिया (Chemical Reaction):')}</h5>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-center text-pink-300 font-bold">
                  HCl + NaOH → NaCl + H₂O ({tr('તટસ્થીકરણ પ્રક્રિયા', 'Neutralization Reaction', 'उदासीनीकरण अभिक्रिया')})
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૩. સાધનો અને દ્રાવણો:', '3. Apparatus & Solutions:', '3. उपकरण एवं विलयन:')}</h5>
                <p className="text-xs text-slate-400">
                  {tr(
                    '- બ્યુરેટ (50 ml), પીપેટ (10 ml), કોનિકલ ફ્લાસ્ક (250 ml), બ્યુરેટ સ્ટેન્ડ, સફેદ ટાઇલ્સ.',
                    '- Burette (50 ml), Pipette (10 ml), Conical Flask (250 ml), Burette Stand, White Tile.',
                    '- ब्यूरेट (50 ml), पिपेट (10 ml), कोनिकल फ्लास्क (250 ml), ब्यूरेट स्टैंड, सफेद टाइल।'
                  )}
                  <br />
                  {tr(
                    '- 0.1 M NaOH દ્રાવણ, HCl દ્રાવણ, ફેનોલ્ફથેલીન સૂચક.',
                    '- 0.1 M NaOH solution, HCl solution, Phenolphthalein indicator.',
                    '- 0.1 M NaOH विलयन, HCl विलयन, फिनोलफ्थेलिन सूचक।'
                  )}
                </p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૪. રંગ પરિવર્તન (Color Transition at End-Point):', '4. Color Transition at End-Point:', '4. अंतिम बिंदु पर रंग परिवर्तन:')}</h5>
                <p className="text-xs text-slate-400">
                  {tr(
                    '- ફેનોલ્ફથેલીન એસિડિક માધ્યમમાં રંગહીન હોય છે.',
                    '- Phenolphthalein remains colorless in acidic medium.',
                    '- फिनोलफ्थेलिन अम्लीय माध्यम में रंगहीन रहता है।'
                  )}
                  <br />
                  {tr(
                    '- તટસ્થીકરણ પૂર્ણ થતાં જ NaOH નું એક વધારાનું ટીપું દ્રાવણને આલ્કલાઇન બનાવી કાયમી ',
                    '- Upon complete neutralization, one extra drop of NaOH turns the solution slightly alkaline, yielding a permanent ',
                    '- उदासीनीकरण पूर्ण होते ही NaOH की एक अतिरिक्त बूंद विलयन को क्षारीय बनाकर स्थायी '
                  )}
                  <strong className="text-pink-400">
                    {tr('આછો ગુલાબી (Light Pink)', 'Light Pink', 'हल्का गुलाबी (Light Pink)')}
                  </strong>
                  {tr(' રંગ આપે છે.', ' color.', ' रंग देती है।')}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-pink-600 hover:bg-pink-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                {tr('સમજાયું, પ્રેક્ટિકલ શરૂ કરો', 'Got it, Start Experiment', 'समझ आ गया, प्रयोग शुरू करें')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
