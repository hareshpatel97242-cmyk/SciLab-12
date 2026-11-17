import React, { useState, useEffect, useRef } from 'react';
import { 
  Pipette, 
  Droplet, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  Square,
  Calculator,
  RefreshCw,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TitrationObservation } from '../../types';

export const TitrationLab: React.FC = () => {
  // Titration Experiment State
  const [step, setStep] = useState<number>(1); // 1: Pipette, 2: Indicator, 3: Titrate, 4: End-point reached
  const [isPipetting, setIsPipetting] = useState<boolean>(false);
  const [hasAcidInFlask, setHasAcidInFlask] = useState<boolean>(false);
  const [hasIndicatorInFlask, setHasIndicatorInFlask] = useState<boolean>(false);
  const [indicatorDropCount, setIndicatorDropCount] = useState<number>(0);
  const [isDroppingIndicator, setIsDroppingIndicator] = useState<boolean>(false);
  
  // Burette Flow State
  const [buretteReading, setBuretteReading] = useState<number>(0.0); // 0 to 50 ml
  const [flowRate, setFlowRate] = useState<'off' | 'slow' | 'fast'>('off'); // stopcock state
  const [isSwirling, setIsSwirling] = useState<boolean>(false);
  const [showMeniscusZoom, setShowMeniscusZoom] = useState<boolean>(false);
  
  // Target Endpoint (around 10.0 ml for 0.1M HCl vs 0.1M NaOH with small realistic variance)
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

  // Theory Modal
  const [showTheoryModal, setShowTheoryModal] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  // Auto Flow Interval Ref
  const flowTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Save observations to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('scilab12_titration_readings', JSON.stringify(trials));
    } catch (e) {
      console.error(e);
    }
  }, [trials]);

  // Burette Drip & Color dynamics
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
          const nextVal = Number((prev + stepIncrement).toFixed(2));
          return nextVal;
        });
      }, intervalMs);
    } else {
      if (flowTimerRef.current) clearInterval(flowTimerRef.current);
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
        description: 'ખાલી ફ્લાસ્ક (દ્રાવણ ઉમેરો)',
        state: 'empty'
      };
    }
    if (!hasIndicatorInFlask) {
      return {
        fillColor: 'rgba(224, 242, 254, 0.45)',
        description: '10 ml HCl દ્રાવણ (રંગહીન)',
        state: 'acid_no_indicator'
      };
    }

    // With indicator:
    const diff = buretteReading - endpointVolume;

    if (diff < -0.4) {
      // Acidic (Colorless)
      return {
        fillColor: 'rgba(240, 249, 255, 0.45)',
        description: 'એસિડિક માધ્યમ - સંપૂર્ણ રંગહીન (Colorless)',
        state: 'acidic'
      };
    } else if (diff >= -0.4 && diff < 0) {
      // Near endpoint (transient pink flashes when drops hit)
      return {
        fillColor: isSwirling ? 'rgba(240, 249, 255, 0.5)' : 'rgba(251, 207, 232, 0.5)',
        description: 'અંતિમ બિંદુ નજીક છે! (ટીપાં પડતાં હળવો ગુલાબી રંગ ક્ષણિક દેખાય છે)',
        state: 'near_endpoint'
      };
    } else if (diff >= 0 && diff <= 0.3) {
      // Precise Endpoint (Crisp, Permanent Light Pink)
      return {
        fillColor: 'rgba(244, 114, 182, 0.75)', // Soft beautiful pink
        description: '✨ તટસ્થીકરણ બિંદુ (End-Point)! આછો સ્થિર ગુલાબી રંગ.',
        state: 'perfect_endpoint'
      };
    } else {
      // Over-titrated (Dark magenta / deep pink)
      return {
        fillColor: 'rgba(219, 39, 119, 0.95)', // Deep Magenta
        description: '⚠️ ઓવર-ટાઇટ્રેશન! વધુ પડતો NaOH ઉમેરાયો (ડાર્ક ગુલાબી).',
        state: 'over_titrated'
      };
    }
  })();

  // Trigger celebration on reaching perfect endpoint
  useEffect(() => {
    if (flaskColorState.state === 'perfect_endpoint' && hasIndicatorInFlask) {
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
    }
  }, [flaskColorState.state, hasIndicatorInFlask]);

  // Step 1: Pipette Action
  const handlePipette = () => {
    if (hasAcidInFlask) return;
    setIsPipetting(true);
    setTimeout(() => {
      setHasAcidInFlask(true);
      setIsPipetting(false);
      setStep(2);
    }, 1200);
  };

  // Step 2: Add Indicator Dropper
  const handleAddIndicator = () => {
    if (!hasAcidInFlask) {
      setToastMsg({ text: 'પહેલા પીપેટ વડે એસિડ ઉમેરો!', isError: true });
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

  // Add Single Drop
  const handleAddSingleDrop = () => {
    if (!hasAcidInFlask || !hasIndicatorInFlask) return;
    setBuretteReading(prev => Number((prev + 0.05).toFixed(2)));
  };

  // Record Trial Observation
  const handleRecordTrial = () => {
    if (buretteReading === 0) {
      setToastMsg({ text: 'કૃપા કરીને ટાઇટ્રેશન પૂર્ણ કરી બ્યુરેટ રીડિંગ મેળવો!', isError: true });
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
    setToastMsg({ text: `ટ્રાયલ #${newTrial.trialNo} નું રીડિંગ સફળતાપૂર્વક નોંધાયું: ${buretteReading} ml`, isError: false });
    setTimeout(() => setToastMsg(null), 3000);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });

    // Reset for next trial
    handleResetForNextTrial();
  };

  const handleResetForNextTrial = () => {
    setFlowRate('off');
    setBuretteReading(0.0);
    setHasAcidInFlask(false);
    setHasIndicatorInFlask(false);
    setIndicatorDropCount(0);
    setStep(1);
    // Slight realistic variation for next trial endpoint
    setEndpointVolume(Number((9.9 + Math.random() * 0.3).toFixed(1)));
  };

  // Concordant Reading (સુસંગત રીડિંગ)
  const concordantReading = (() => {
    if (trials.length === 0) return 0;
    // Find most frequent reading or mean of last trials
    const vals = trials.map(t => t.volumeUsed);
    const last = vals[vals.length - 1];
    return Number(last.toFixed(1));
  })();

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-bounce border ${
          toastMsg.isError 
            ? 'bg-rose-950 border-rose-600 text-rose-200' 
            : 'bg-emerald-950 border-emerald-600 text-emerald-200'
        }`}>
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
            <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
              એસિડ-બેઇઝ અનુમાપન (Acid-Base Titration)
              <span className="text-xs bg-pink-950 text-pink-300 px-2 py-0.5 rounded-full border border-pink-800">
                0.1 M HCl vs 0.1 M NaOH
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              સૂચક: ફેનોલ્ફથેલીન (Phenolphthalein) | રંગ પરિવર્તન: રંગહીન → આછો ગુલાબી
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <a
            href="/titration_experiment_standalone.html"
            download="Titration_Simulation_Standalone_GSEB.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs bg-emerald-950 hover:bg-emerald-900 text-emerald-300 font-bold px-3 py-2 rounded-xl border border-emerald-700/60 flex items-center gap-1.5 transition shadow"
            title="સ્વાયત્ત Single-File HTML ફાઇલ ડાઉનલોડ કરો"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            HTML ડાઉનલોડ
          </a>
          <button
            onClick={() => setShowTheoryModal(true)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition shadow"
          >
            <BookOpen className="w-3.5 h-3.5" />
            સિદ્ધાંત અને પદ્ધતિ
          </button>
          <button
            onClick={handleResetForNextTrial}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            નવો પ્રયોગ (Reset)
          </button>
        </div>
      </div>

      {/* Main Interactive Lab Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Step-by-Step Interactive Tools (4 Cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Step Progress Tracker */}
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 shadow-xl space-y-3">
            <h4 className="font-bold text-sm text-slate-200 border-b border-slate-800 pb-2">
              પ્રયોગના પગલાં (Step Guide)
            </h4>

            {/* Step 1: Pipette */}
            <div className={`p-3 rounded-2xl border transition-all ${
              step === 1 
                ? 'bg-sky-950/80 border-sky-600 ring-1 ring-sky-500/40' 
                : hasAcidInFlask 
                ? 'bg-slate-950/80 border-slate-800 opacity-80' 
                : 'bg-slate-950/40 border-slate-800/40 opacity-50'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
                  <Pipette className="w-3.5 h-3.5" />
                  પગલું ૧: એસિડ લો
                </span>
                {hasAcidInFlask && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                પીપેટ વડે ચોક્કસ 10 ml 0.1M HCl એસિડ કોનિકલ ફ્લાસ્કમાં ઉમેરો.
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
                {hasAcidInFlask ? '✓ 10 ml HCl ઉમેરાઈ ગયું' : isPipetting ? 'પીપેટિંગ ચાલુ છે...' : 'પીપેટ વડે 10 ml HCl ઉમેરો'}
              </button>
            </div>

            {/* Step 2: Indicator */}
            <div className={`p-3 rounded-2xl border transition-all ${
              step === 2 
                ? 'bg-pink-950/80 border-pink-600 ring-1 ring-pink-500/40' 
                : hasIndicatorInFlask 
                ? 'bg-slate-950/80 border-slate-800 opacity-80' 
                : 'bg-slate-950/40 border-slate-800/40 opacity-50'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-pink-400 flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5" />
                  પગલું ૨: સૂચક ઉમેરો
                </span>
                {hasIndicatorInFlask && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                ડ્રોપર વડે ૨-૩ ટીપાં ફેનોલ્ફથેલીન (Phenolphthalein) સૂચક ઉમેરો.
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
                {hasIndicatorInFlask ? '✓ સૂચકના ટીપાં ઉમેરાયા' : isDroppingIndicator ? 'સૂચક ઉમેરાય છે...' : 'ફેનોલ્ફથેલીનના ૨-૩ ટીપાં ઉમેરો'}
              </button>
            </div>

            {/* Step 3: Stopcock Burette Controls */}
            <div className={`p-3 rounded-2xl border transition-all ${
              step >= 3 
                ? 'bg-amber-950/60 border-amber-600/80 ring-1 ring-amber-500/30' 
                : 'bg-slate-950/40 border-slate-800/40 opacity-50'
            }`}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  પગલું ૩: બ્યુરેટ વાલ્વ નિયંત્રણ (NaOH)
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                વાલ્વ ખોલી બુંદ-બુંદ 0.1M NaOH ઉમેરો અને ફ્લાસ્ક હલાવતા રહો.
              </p>

              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  id="single-drop-btn"
                  onClick={handleAddSingleDrop}
                  disabled={!hasAcidInFlask || !hasIndicatorInFlask}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 transition"
                >
                  + ૧ ટીપું (0.05ml)
                </button>
                <button
                  id="drip-flow-btn"
                  onClick={() => setFlowRate(prev => prev === 'slow' ? 'off' : 'slow')}
                  disabled={!hasAcidInFlask || !hasIndicatorInFlask}
                  className={`py-2 px-2 font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-1 ${
                    flowRate === 'slow' 
                      ? 'bg-amber-500 text-slate-950' 
                      : 'bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-600/50'
                  }`}
                >
                  {flowRate === 'slow' ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {flowRate === 'slow' ? 'રોકો (Stop)' : 'બુંદ-બુંદ પ્રવાહ'}
                </button>
              </div>

              {/* Swirl Flask Button */}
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
                ફ્લાસ્ક હલાવો (Swirl Flask)
              </button>
            </div>

            {/* Record reading button */}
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
              અવલોકન કોઠામાં રીડિંગ નોંધો ({buretteReading.toFixed(2)} ml)
            </button>

          </div>

          {/* Quick Info Box */}
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 shadow-xl text-xs space-y-2">
            <div className="flex justify-between items-center text-slate-300">
              <span>કોનિકલ ફ્લાસ્કમાં:</span>
              <strong className="text-sky-400">{hasAcidInFlask ? '10 ml 0.1 M HCl' : 'ખાલી'}</strong>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>સૂચક (Indicator):</span>
              <strong className="text-pink-400">{hasIndicatorInFlask ? `${indicatorDropCount} ટીપાં Phenolphthalein` : 'નથી ઉમેર્યું'}</strong>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>બ્યુરેટમાં દ્રાવણ:</span>
              <strong className="text-amber-400">0.1 M NaOH</strong>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center font-bold">
              <span className="text-slate-200">વર્તમાન સ્થિતિ:</span>
              <span className="text-pink-300">{flaskColorState.description}</span>
            </div>
          </div>

        </div>

        {/* Center/Right: Realistic Titration Bench Apparatus (8 Cols) */}
        <div className="lg:col-span-8 bg-slate-950 rounded-3xl border-2 border-slate-800 p-4 md:p-6 shadow-2xl relative overflow-hidden flex flex-col items-center justify-between min-h-[580px]">
          
          {/* Top Stage Header */}
          <div className="w-full flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />
              <span className="font-bold text-sm text-slate-200">
                ટાઇટ્રેશન સ્ટેન્ડ અને બ્યુરેટ (Titration Bench)
              </span>
            </div>

            {/* Burette Reading Digital Display & Zoom Toggle */}
            <div className="flex items-center gap-2">
              <div className="bg-slate-900 px-3 py-1 rounded-xl border border-slate-700 flex items-center gap-2">
                <span className="text-xs text-slate-400">બ્યુરેટ રીડિંગ:</span>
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
                🔍 મેનિસ્કસ ઝૂમ
              </button>
            </div>
          </div>

          {/* Meniscus Zoom Magnifier Popup if toggled */}
          {showMeniscusZoom && (
            <div className="absolute top-16 right-6 z-40 bg-slate-900/95 border-2 border-sky-500/80 rounded-2xl p-3 shadow-2xl backdrop-blur flex flex-col items-center">
              <span className="text-[11px] font-bold text-sky-300 mb-1">
                મેનિસ્કસ રીડિંગ (અંતર્ગોળ સપાટી)
              </span>
              <svg width="120" height="90" viewBox="0 0 120 90" className="bg-slate-950 rounded-xl border border-slate-800">
                {/* Scale markings */}
                {Array.from({ length: 9 }).map((_, i) => (
                  <line
                    key={`m-${i}`}
                    x1="15"
                    y1={10 + i * 8}
                    x2={i % 2 === 0 ? "45" : "30"}
                    y2={10 + i * 8}
                    stroke="#94a3b8"
                    strokeWidth={i % 2 === 0 ? "1.5" : "1"}
                  />
                ))}
                {/* Curved Meniscus of liquid */}
                <path
                  d="M 25 45 Q 60 55 95 45 L 95 90 L 25 90 Z"
                  fill="rgba(56, 189, 248, 0.45)"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />
                {/* Eye level line */}
                <line x1="10" y1="52" x2="110" y2="52" stroke="#ef4444" strokeWidth="1" strokeDasharray="3 2" />
              </svg>
              <span className="text-[10px] text-slate-400 mt-1">
                રીડિંગ = {buretteReading.toFixed(2)} ml
              </span>
            </div>
          )}

          {/* Main SVG Laboratory Apparatus Illustration */}
          <div className="relative w-full flex items-center justify-center my-4">
            <svg 
              viewBox="0 0 340 450" 
              className="w-full max-w-[340px] h-auto drop-shadow-2xl select-none"
            >
              {/* Stand Base */}
              <rect x="50" y="420" width="240" height="16" rx="4" fill="#334155" stroke="#475569" strokeWidth="1.5" />
              
              {/* Stand Vertical Rod */}
              <rect x="90" y="30" width="10" height="390" rx="2" fill="#64748b" stroke="#475569" strokeWidth="1" />
              
              {/* Clamp Holders */}
              <rect x="95" y="80" width="55" height="8" rx="2" fill="#475569" />
              <rect x="95" y="240" width="55" height="8" rx="2" fill="#475569" />

              {/* White Ceramic Tile on base for clear contrast */}
              <rect x="125" y="410" width="130" height="10" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="190" y="418" fontSize="7" fill="#64748b" textAnchor="middle" fontWeight="bold">
                સફેદ ટાઇલ્સ (White Tile)
              </text>

              {/* BURETTE (50 ml Glass Tube) */}
              <g transform="translate(180, 20)">
                {/* Outer Glass tube */}
                <rect x="-10" y="0" width="20" height="260" rx="3" fill="rgba(255,255,255,0.08)" stroke="#94a3b8" strokeWidth="1.8" />
                
                {/* Liquid Level in Burette (drops as volume increases) */}
                {/* max volume 50ml maps to height 220px */}
                <rect 
                  x="-8.5" 
                  y={10 + (buretteReading / 50) * 220} 
                  width="17" 
                  height={Math.max(0, 240 - (buretteReading / 50) * 220)} 
                  rx="1" 
                  fill="rgba(56, 189, 248, 0.4)" 
                />

                {/* Milliliter Tick Lines on Burette */}
                {Array.from({ length: 26 }).map((_, i) => (
                  <line
                    key={`bt-${i}`}
                    x1="-9"
                    y1={15 + i * 9}
                    x2={i % 5 === 0 ? "4" : "-2"}
                    y2={15 + i * 9}
                    stroke="#cbd5e1"
                    strokeWidth={i % 5 === 0 ? "1.2" : "0.7"}
                  />
                ))}

                {/* Burette Tip Nozzle */}
                <path d="M -8 260 L -3 290 L 3 290 L 8 260 Z" fill="rgba(255,255,255,0.15)" stroke="#94a3b8" strokeWidth="1.5" />

                {/* Stopcock Valve (Tap to rotate) */}
                <g 
                  onClick={() => setFlowRate(prev => prev === 'off' ? 'slow' : 'off')}
                  className="cursor-pointer hover:scale-110 transition origin-center"
                >
                  <circle cx="0" cy="272" r="7" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
                  <line 
                    x1="0" 
                    y1={flowRate !== 'off' ? "265" : "272"} 
                    x2={flowRate !== 'off' ? "0" : "10"} 
                    y2="279" 
                    stroke="#78350f" 
                    strokeWidth="3.5" 
                    strokeLinecap="round" 
                  />
                </g>

                {/* Falling Drops Animation */}
                {flowRate !== 'off' && (
                  <g className="animate-pulse">
                    <circle cx="0" cy="305" r="2.8" fill="#38bdf8" />
                    <circle cx="0" cy="325" r="2.5" fill="#38bdf8" />
                  </g>
                )}
              </g>

              {/* CONICAL FLASK (250 ml Erlenmeyer Flask) */}
              <g 
                transform="translate(190, 405)"
                className={isSwirling ? 'animate-bounce' : ''}
              >
                {/* Liquid inside conical flask */}
                {hasAcidInFlask && (
                  <path
                    d="M -26 -28 Q 0 -30 26 -28 L 44 -5 L -44 -5 Z"
                    fill={flaskColorState.fillColor}
                    stroke={flaskColorState.state === 'perfect_endpoint' ? '#f472b6' : 'none'}
                    strokeWidth="1"
                    className="transition-all duration-300"
                  />
                )}

                {/* Glass Outline of Flask */}
                <path
                  d="M -14 -72 L 14 -72 L 14 -58 L 48 -5 Q 50 0 45 0 L -45 0 Q -50 0 -48 -5 L -14 -58 Z"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Flask Lip Rim */}
                <ellipse cx="0" cy="-72" rx="14" ry="3" fill="none" stroke="#e2e8f0" strokeWidth="2" />
                
                {/* Volume mark lines on flask */}
                <line x1="-28" y1="-20" x2="-18" y2="-20" stroke="#94a3b8" strokeWidth="1" />
                <line x1="-34" y1="-12" x2="-22" y2="-12" stroke="#94a3b8" strokeWidth="1" />
                <text x="0" y="-12" fontSize="8" fill="#cbd5e1" textAnchor="middle" opacity="0.6">
                  250 ml
                </text>
              </g>

              {/* Acid Pipette Animation if active */}
              {isPipetting && (
                <g className="animate-pulse" transform="translate(230, 260)">
                  <rect x="0" y="0" width="6" height="90" fill="rgba(255,255,255,0.4)" stroke="#38bdf8" strokeWidth="1.5" rx="2" />
                  <circle cx="3" cy="45" r="10" fill="rgba(56, 189, 248, 0.6)" />
                  <text x="18" y="48" fill="#38bdf8" fontSize="10" fontWeight="bold">
                    10 ml HCl
                  </text>
                </g>
              )}

              {/* Indicator Dropper Animation if active */}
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
          <div className="w-full bg-slate-900/90 rounded-2xl border border-slate-800 p-3 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span 
                className="w-4 h-4 rounded-full border border-white/40 shadow shrink-0"
                style={{ backgroundColor: flaskColorState.fillColor }}
              />
              <span className="font-semibold text-slate-200">
                દ્રાવણનો રંગ: <strong className="text-pink-300">{flaskColorState.description}</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              અપેક્ષિત કદ: ~10.0 ml NaOH
            </span>
          </div>

        </div>

      </div>

      {/* Observation Table and Normality Calculation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Titration Observation Table (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-pink-950 rounded-xl text-pink-400 border border-pink-800">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">અવલોકન કોઠો (Observation Table)</h4>
                  <span className="text-xs text-slate-400">બ્યુરેટ રીડિંગ્સ અને વપરાયેલ NaOH નું કદ</span>
                </div>
              </div>

              {trials.length > 0 && (
                <button
                  onClick={() => {
                    if (confirm('બધા અવલોકનો સાફ કરવા છે?')) setTrials([]);
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-900"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  સાફ કરો
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                    <th className="p-2.5 text-center">પ્રયોગ ક્રમ</th>
                    <th className="p-2.5 text-center">પ્રારંભિક રીડિંગ (ml)</th>
                    <th className="p-2.5 text-center">અંતિમ રીડિંગ (ml)</th>
                    <th className="p-2.5 text-center font-bold text-pink-400">વપરાયેલ NaOH V (ml)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {trials.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">
                        હજુ સુધી કોઈ ટ્રાયલ નોંધાયેલ નથી. એસિડ અને સૂચક ઉમેરી ટાઇટ્રેશન કરી રીડિંગ નોંધો.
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

          {/* Concordant Reading Banner */}
          <div className="mt-4 p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">સુસંગત રીડિંગ (Concordant Reading):</span>
            <span className="text-sm font-mono font-bold text-pink-400 bg-pink-950/60 px-3 py-1 rounded-xl border border-pink-800">
              V = {concordantReading > 0 ? `${concordantReading} ml` : '--'}
            </span>
          </div>
        </div>

        {/* Calculation Formula Card (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-3">
              <div className="p-2 bg-amber-950 rounded-xl text-amber-400 border border-amber-800">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-200 text-base">ગણતરી (Calculations)</h4>
                <span className="text-xs text-slate-400">અજ્ઞાત HCl ની સાંદ્રતા (M / N)</span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 font-mono text-center">
                <span className="text-amber-400 font-bold block mb-1">તટસ્થીકરણ સૂત્ર:</span>
                <span className="text-sm text-pink-300 font-bold">M₁ · V₁ (HCl) = M₂ · V₂ (NaOH)</span>
              </div>

              <div className="space-y-1.5 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">V₁ (HCl નું કદ):</span>
                  <span className="font-mono font-bold text-sky-400">10.0 ml</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">M₂ (NaOH ની મોલારિટી):</span>
                  <span className="font-mono font-bold text-amber-400">0.10 M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">V₂ (વપરાયેલ NaOH):</span>
                  <span className="font-mono font-bold text-pink-400">{concordantReading.toFixed(1)} ml</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm text-emerald-400">
                  <span>M₁ (HCl ની મોલારિટી):</span>
                  <span className="font-mono">
                    {concordantReading > 0 ? `${((0.10 * concordantReading) / 10.0).toFixed(3)} M` : '--'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-[11px] text-slate-400">
            ✓ પરિણામ: આપેલા હાઇડ્રોક્લોરિક એસિડ (HCl) ના દ્રાવણની મોલારિટી = <strong className="text-emerald-400">{concordantReading > 0 ? ((0.10 * concordantReading) / 10.0).toFixed(3) : '0.100'} M</strong> છે.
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
                કદમાપક પૃથક્કરણ: એસિડ-બેઇઝ અનુમાપન (Titration)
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
                <h5 className="font-bold text-sky-400 mb-1">૧. હેતુ (Aim):</h5>
                <p>0.1 M સોડિયમ હાઇડ્રોક્સાઇડ (NaOH) ના પ્રમાણિત દ્રાવણનો ઉપયોગ કરીને આપેલા અજ્ઞાત હાઇડ્રોક્લોરિક એસિડ (HCl) ના દ્રાવણની મોલારિટી (M) અને સાંદ્રતા (g/L) નક્કી કરવી.</p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૨. રાસાયણિક પ્રક્રિયા (Chemical Reaction):</h5>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-center text-pink-300 font-bold">
                  HCl + NaOH → NaCl + H₂O (તટસ્થીકરણ પ્રક્રિયા)
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૩. સાધનો અને દ્રાવણો:</h5>
                <p className="text-xs text-slate-400">
                  - બ્યુરેટ (50 ml), પીપેટ (10 ml), કોનિકલ ફ્લાસ્ક (250 ml), બ્યુરેટ સ્ટેન્ડ, સફેદ ટાઇલ્સ.<br />
                  - 0.1 M NaOH દ્રાવણ, HCl દ્રાવણ, ફેનોલ્ફથેલીન સૂચક.
                </p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૪. રંગ પરિવર્તન (Color Transition at End-Point):</h5>
                <p className="text-xs text-slate-400">
                  - ફેનોલ્ફથેલીન એસિડિક માધ્યમમાં રંગહીન હોય છે.<br />
                  - તટસ્થીકરણ પૂર્ણ થતાં જ NaOH નું એક વધારાનું ટીપું દ્રાવણને આલ્કલાઇન બનાવી કાયમી <strong className="text-pink-400">આછો ગુલાબી (Light Pink)</strong> રંગ આપે છે.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-pink-600 hover:bg-pink-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                સમજાયું, પ્રેક્ટિકલ શરૂ કરો
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
