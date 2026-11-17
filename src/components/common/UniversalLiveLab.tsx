/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Zap, 
  Sliders, 
  Play, 
  RotateCcw, 
  Plus, 
  Table, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Sparkles, 
  FlaskConical, 
  Eye, 
  Flame, 
  Activity, 
  HelpCircle,
  TrendingUp,
  Download,
  BookOpen,
  ArrowRight,
  TestTube,
  Layers,
  Thermometer,
  Disc,
  Radio,
  RefreshCw,
  Clock,
  Atom,
  Binary
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { GSEB_PRACTICALS } from '../../data/gsebPracticals';
import { PracticalInfo } from '../../types';
import { appStorage } from '../../lib/storage';
import { OhmsLawLab } from '../physics/OhmsLawLab';
import { MeterBridgeLab } from '../physics/MeterBridgeLab';
import { TitrationLab } from '../chemistry/TitrationLab';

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
  // If specific dedicated full labs exist, render them directly
  if (practicalId === 'ohms_law') {
    return <OhmsLawLab />;
  }
  if (practicalId === 'meter_bridge') {
    return <MeterBridgeLab />;
  }
  if (practicalId === 'titration_acid_base' || practicalId === 'redox_titration_mohr' || practicalId === 'redox_titration_oxalic') {
    return <TitrationLab />;
  }

  const practical = useMemo(() => {
    return GSEB_PRACTICALS.find((p) => p.id === practicalId) || GSEB_PRACTICALS[0];
  }, [practicalId]);

  // General Simulation State
  const [isPowerOn, setIsPowerOn] = useState<boolean>(true);
  const [recordedReadings, setRecordedReadings] = useState<Record<string, number | string>[]>([]);
  const [activeTab, setActiveTab] = useState<'sim' | 'readings' | 'viva'>('sim');
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // 1. Potentiometer EMF State
  const [potJockeyPos, setPotJockeyPos] = useState<number>(65.4);
  const [potActiveCell, setPotActiveCell] = useState<'E1' | 'E2'>('E1');
  const leclancheNull = 65.4;
  const daniellNull = 48.8;

  // 2. Potentiometer Internal Resistance State
  const [potIntResistance, setPotIntResistance] = useState<number>(5.0);
  const [potIntShuntClosed, setPotIntShuntClosed] = useState<boolean>(false);
  const [potIntJockey, setPotIntJockey] = useState<number>(75.0);
  const potOpenNull = 75.0;
  const potClosedNull = useMemo(() => {
    const rInternal = 1.8;
    return Number(((potOpenNull * potIntResistance) / (potIntResistance + rInternal)).toFixed(1));
  }, [potIntResistance]);
  const potTargetNull = potIntShuntClosed ? potClosedNull : potOpenNull;
  const calculatedInternalR = useMemo(() => {
    if (!potIntShuntClosed || potIntJockey <= 0) return 0;
    return Number((potIntResistance * ((potOpenNull - potIntJockey) / potIntJockey)).toFixed(2));
  }, [potIntResistance, potIntShuntClosed, potIntJockey]);

  // 3. Meter Bridge Series & Parallel State
  const [mbComboMode, setMbComboMode] = useState<'series' | 'parallel'>('series');
  const [mbR1, setMbR1] = useState<number>(3.0);
  const [mbR2, setMbR2] = useState<number>(6.0);
  const [mbKnownR, setMbKnownR] = useState<number>(5.0);
  const [mbJockey, setMbJockey] = useState<number>(50.0);
  const mbEquivalentR = mbComboMode === 'series' ? (mbR1 + mbR2) : ((mbR1 * mbR2) / (mbR1 + mbR2));
  const mbTargetNull = useMemo(() => {
    return Number(((100 * mbKnownR) / (mbKnownR + mbEquivalentR)).toFixed(1));
  }, [mbKnownR, mbEquivalentR]);

  // 4. Galvanometer Resistance & Figure of Merit (Half Deflection)
  const [galvRBox, setGalvRBox] = useState<number>(4500);
  const [galvShuntKey, setGalvShuntKey] = useState<boolean>(false);
  const [galvShuntVal, setGalvShuntVal] = useState<number>(75);
  const galvInternalG = 75; // True internal galvanometer coil resistance (Ohms)
  const galvE = 2.0; // Volts
  const galvFullTheta = useMemo(() => {
    // theta = E / (k * (R + G)) where k = 0.00002 A/div
    const k = 0.00002;
    const current = galvE / (galvRBox + galvInternalG);
    const divisions = Math.min(30, Math.round(current / k));
    return divisions;
  }, [galvRBox]);
  const galvCurrentTheta = galvShuntKey ? Math.round(galvFullTheta / 2) : galvFullTheta;

  // 5. Galvanometer Conversion (To Voltmeter or Ammeter)
  const [convTargetRange, setConvTargetRange] = useState<number>(3.0); // 3V or 3A
  const [convInputVal, setConvInputVal] = useState<number>(1.5);
  const galvIg = 0.0006; // 600 uA full scale
  const galvConvSeriesR = Math.round((convTargetRange / galvIg) - galvInternalG);
  const galvConvShuntS = Number(((galvIg * galvInternalG) / (convTargetRange - galvIg)).toFixed(4));

  // 6. Prism Deviation State
  const [prismIncidenceAngle, setPrismIncidenceAngle] = useState<number>(45);
  const prismApexA = 60;
  const prismRefractiveIndex = 1.52;
  const prismDeviation = useMemo(() => {
    const iRad = (prismIncidenceAngle * Math.PI) / 180;
    const r1Rad = Math.asin(Math.sin(iRad) / prismRefractiveIndex);
    const r2Rad = ((prismApexA * Math.PI) / 180) - r1Rad;
    if (Math.sin(r2Rad) * prismRefractiveIndex > 1) {
      return 90;
    }
    const eRad = Math.asin(prismRefractiveIndex * Math.sin(r2Rad));
    const eDeg = (eRad * 180) / Math.PI;
    const devDeg = prismIncidenceAngle + eDeg - prismApexA;
    return Number(devDeg.toFixed(1));
  }, [prismIncidenceAngle]);

  // 7. Optics: Lenses & Mirrors Bench
  const [lensU, setLensU] = useState<number>(30); // cm
  const lensFocalActual = 15; // cm
  const lensV = useMemo(() => {
    if (lensU <= lensFocalActual) return 999;
    return Number(((lensU * lensFocalActual) / (lensU - lensFocalActual)).toFixed(1));
  }, [lensU]);
  const isParallaxRemoved = Math.abs(lensV - 30.0) < 1.5;

  // 8. Traveling Microscope (Refractive Index of Glass Slab & Liquid)
  const [microR1, setMicroR1] = useState<number>(1.250); // cm (ink dot)
  const [microSlabThickness, setMicroSlabThickness] = useState<number>(3.0); // cm
  const [microFocusPos, setMicroFocusPos] = useState<number>(3.250);
  const slabRefractiveIndexActual = 1.50;
  const microApparentThickness = microSlabThickness / slabRefractiveIndexActual;
  const microR2 = microR1 + (microSlabThickness - microApparentThickness);
  const microR3 = microR1 + microSlabThickness;

  // 9. Diode I-V State
  const [diodeMode, setDiodeMode] = useState<'forward' | 'reverse'>('forward');
  const [diodeVoltage, setDiodeVoltage] = useState<number>(0.65);
  const diodeCurrent = useMemo(() => {
    if (diodeMode === 'forward') {
      if (diodeVoltage < 0.6) {
        return Number((diodeVoltage * 0.5).toFixed(2));
      }
      const expI = Math.exp((diodeVoltage - 0.6) * 12) - 1;
      return Number(Math.min(30, expI + 0.3).toFixed(2)); // mA
    } else {
      if (diodeVoltage < 25) {
        return Number((diodeVoltage * 0.1).toFixed(2)); // uA
      }
      return Number(((diodeVoltage - 25) * 15 + 2.5).toFixed(2));
    }
  }, [diodeMode, diodeVoltage]);

  // 10. Sonometer State
  const [sonoForkFreq, setSonoForkFreq] = useState<number>(256);
  const [sonoMass, setSonoMass] = useState<number>(1.5); // kg
  const [sonoLength, setSonoLength] = useState<number>(28); // cm
  const sonoResonantLength = useMemo(() => {
    const g = 9.8;
    const mu = 0.0016; // kg/m
    const resMeters = (1 / (2 * sonoForkFreq)) * Math.sqrt((sonoMass * g) / mu);
    return Number((resMeters * 100).toFixed(1));
  }, [sonoForkFreq, sonoMass]);
  const isSonoResonant = Math.abs(sonoLength - sonoResonantLength) < 1.0;

  // 11. Qualitative Salt Analysis State
  const [saltCation, setSaltCation] = useState<string>('NH4+');
  const [saltAnion, setSaltAnion] = useState<string>('Cl-');
  const [saltTestMode, setSaltTestMode] = useState<'flame' | 'dil_acid' | 'conc_acid' | 'confirmatory'>('flame');
  const [saltReagentAdded, setSaltReagentAdded] = useState<boolean>(false);

  // 12. Organic Functional Group State
  const [funcGroupType, setFuncGroupType] = useState<string>('alcohol');
  const [funcTestReagent, setFuncTestReagent] = useState<string>('ceric_ammonium');
  const [funcTestCompleted, setFuncTestCompleted] = useState<boolean>(false);

  // 13. Colloid Sol Preparation & Tyndall Effect State
  const [solType, setSolType] = useState<'starch' | 'feoh3'>('starch');
  const [solTemp, setSolTemp] = useState<number>(90);
  const [solLaserOn, setSolLaserOn] = useState<boolean>(true);

  // 14. Chemical Kinetics State
  const [kineticsNa2S2O3Vol, setKineticsNa2S2O3Vol] = useState<number>(30); // ml
  const [kineticsRunning, setKineticsRunning] = useState<boolean>(false);
  const [kineticsTimer, setKineticsTimer] = useState<number>(0);
  const [crossDisappeared, setCrossDisappeared] = useState<boolean>(false);

  const kineticsExpectedTime = useMemo(() => {
    return Math.round(800 / kineticsNa2S2O3Vol);
  }, [kineticsNa2S2O3Vol]);

  useEffect(() => {
    let interval: any;
    if (kineticsRunning) {
      interval = setInterval(() => {
        setKineticsTimer((prev) => {
          const next = prev + 1;
          if (next >= kineticsExpectedTime) {
            setCrossDisappeared(true);
            setKineticsRunning(false);
            confetti({ particleCount: 30, spread: 60 });
          }
          return next;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [kineticsRunning, kineticsExpectedTime]);

  const handleRecordReading = (reading: Record<string, number | string>) => {
    setRecordedReadings((prev) => [
      ...prev,
      { 'ક્રમ': prev.length + 1, ...reading, 'સમય': new Date().toLocaleTimeString('gu-IN') }
    ]);
    setFeedbackMsg('અવલોકન કોઠામાં સફળતાપૂર્વક નોંધાઈ ગયું!');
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
              {practical.section || (practical.subject === 'physics' ? 'ભૌતિકવિજ્ઞાન' : 'રસાયણવિજ્ઞાન')}
            </span>
            <span className="text-xs text-amber-400 font-bold bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-800 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> લાઈવ લેબ સિમ્યુલેટર
            </span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 mt-1">
            {practical.gujaratiTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">{practical.title}</p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {onBackToGuide && (
            <button
              onClick={onBackToGuide}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>૮-સ્ટેપ માર્ગદર્શિકા</span>
            </button>
          )}

          {onOpenQuiz && (
            <button
              onClick={onOpenQuiz}
              className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-amber-950/40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>પ્રેક્ટિસ ક્વિઝ</span>
            </button>
          )}

          <button
            onClick={() => setIsPowerOn(!isPowerOn)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
              isPowerOn
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700 shadow-md shadow-emerald-950/50'
                : 'bg-rose-950 text-rose-300 border-rose-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{isPowerOn ? 'પાવર ON' : 'પાવર OFF'}</span>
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
          <span>ઇન્ટરેક્ટિવ સાધનો અને પ્રયોગ</span>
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
          <span>નોંધેલા અવલોકનો ({recordedReadings.length})</span>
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
          <span>વાઇવા પ્રશ્નો</span>
        </button>
      </div>

      {feedbackMsg && (
        <div className="bg-emerald-950/80 border border-emerald-700 text-emerald-300 p-3 rounded-2xl text-xs flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* ======================================================== */}
      {/* 1. SIMULATION STAGE (AUTHENTIC INTERACTIVE ENGINE)        */}
      {/* ======================================================== */}
      {activeTab === 'sim' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left / Main Simulation Canvas Stage */}
          <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-6 flex flex-col justify-between">
            
            {/* ---------------------------------------------------- */}
            {/* A. POTENTIOMETER EMF EXPERIMENT                      */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'potentiometer_emf' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span className="flex items-center gap-1.5 text-sky-400">
                      <Sliders className="w-4 h-4" /> પોટેન્શિયોમીટર જોકી સ્લાઇડર (Jockey):
                    </span>
                    <span className="font-mono text-amber-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      l = {potJockeyPos} cm
                    </span>
                  </div>

                  <input
                    type="range"
                    min="10"
                    max="100"
                    step="0.1"
                    value={potJockeyPos}
                    onChange={(e) => setPotJockeyPos(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />

                  {/* Cell Selector */}
                  <div className="flex items-center gap-3 pt-2">
                    <span className="text-xs font-bold text-slate-400">દ્વિ-માર્ગી કળ (Two-way key):</span>
                    <button
                      onClick={() => setPotActiveCell('E1')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition border ${
                        potActiveCell === 'E1'
                          ? 'bg-sky-600 text-white border-sky-400 shadow'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      લેક્લાન્સે કોષ (E₁)
                    </button>
                    <button
                      onClick={() => setPotActiveCell('E2')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition border ${
                        potActiveCell === 'E2'
                          ? 'bg-teal-600 text-white border-teal-400 shadow'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      ડેનિયલ કોષ (E₂)
                    </button>
                  </div>
                </div>

                {/* Galvanometer Deflection Display */}
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-slate-300 block">ગેલ્વેનોમીટર આવર્તન:</span>
                    <span className="text-[11px] text-slate-400">
                      {Math.abs(potJockeyPos - (potActiveCell === 'E1' ? leclancheNull : daniellNull)) < 0.3
                        ? '✅ તટસ્થ બિંદુ (Null Point) મળી ગયું! (Ig = 0)'
                        : potJockeyPos < (potActiveCell === 'E1' ? leclancheNull : daniellNull)
                        ? '⬅️ ડાબી બાજુ આવર્તન (વધુ આગળ ખસેડો)'
                        : '➡️ જમણી બાજુ આવર્તન (પાછળ ખસેડો)'}
                    </span>
                  </div>
                  <div className="w-20 h-12 bg-slate-950 border border-slate-700 rounded-xl flex items-center justify-center relative overflow-hidden">
                    <div className="w-0.5 h-8 bg-amber-400 origin-bottom transition-transform duration-100"
                      style={{
                        transform: `rotate(${Math.max(-45, Math.min(45, (potJockeyPos - (potActiveCell === 'E1' ? leclancheNull : daniellNull)) * 12))}deg)`
                      }}
                    />
                    <div className="absolute bottom-0 w-3 h-3 bg-slate-800 rounded-full" />
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* B. POTENTIOMETER INTERNAL RESISTANCE                 */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'potentiometer_internal_res' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-300">રેઝિસ્ટન્સ બોક્સ R (Ω):</span>
                      <select
                        value={potIntResistance}
                        onChange={(e) => setPotIntResistance(Number(e.target.value))}
                        className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1 text-xs text-amber-300 font-bold"
                      >
                        <option value={2}>2 Ω</option>
                        <option value={5}>5 Ω</option>
                        <option value={10}>10 Ω</option>
                        <option value={20}>20 Ω</option>
                      </select>
                    </div>

                    <button
                      onClick={() => setPotIntShuntClosed(!potIntShuntClosed)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition border ${
                        potIntShuntClosed
                          ? 'bg-amber-600 text-white border-amber-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {potIntShuntClosed ? 'કળ K₂ બંધ (શંટ ચાલુ - l₂)' : 'કળ K₂ ખુલ્લી (મુક્ત કોષ - l₁)'}
                    </button>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>જોકી સ્લાઇડર l:</span>
                      <span className="font-mono text-sky-300">{potIntJockey} cm</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      step="0.1"
                      value={potIntJockey}
                      onChange={(e) => setPotIntJockey(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 block font-bold">ગણતરી કરેલ આંતરિક અવરોધ (r):</span>
                    <span className="text-lg font-extrabold text-amber-300 font-mono">
                      {potIntShuntClosed ? `${calculatedInternalR} Ω` : 'K₂ બંધ કરો'}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 block font-bold">ગેલ્વેનોમીટર સ્થિતિ:</span>
                    <span className="text-xs font-bold text-slate-200">
                      {Math.abs(potIntJockey - potTargetNull) < 0.3 ? '✅ Null Point (Ig = 0)' : 'વિચલન (સંતુલિત કરો)'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* C. METER BRIDGE SERIES & PARALLEL                    */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'meter_bridge_series_parallel' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setMbComboMode('series')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition border ${
                        mbComboMode === 'series'
                          ? 'bg-sky-600 text-white border-sky-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      શ્રેણી જોડાણ (Rs = r₁ + r₂)
                    </button>
                    <button
                      onClick={() => setMbComboMode('parallel')}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition border ${
                        mbComboMode === 'parallel'
                          ? 'bg-teal-600 text-white border-teal-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      સમાંતર જોડાણ (Rp = r₁r₂/(r₁+r₂))
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-bold">અવરોધ r₁ (Ω):</label>
                      <input
                        type="number"
                        value={mbR1}
                        onChange={(e) => setMbR1(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-bold">અવરોધ r₂ (Ω):</label>
                      <input
                        type="number"
                        value={mbR2}
                        onChange={(e) => setMbR2(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>જોકી સ્લાઇડર l:</span>
                      <span className="font-mono text-sky-300">{mbJockey} cm</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="90"
                      step="0.1"
                      value={mbJockey}
                      onChange={(e) => setMbJockey(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                </div>

                <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="text-slate-400 block font-bold">સૈદ્ધાંતિક સમતુલ્ય અવરોધ:</span>
                    <span className="text-base font-extrabold text-amber-300 font-mono">{mbEquivalentR.toFixed(2)} Ω</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">તટસ્થ લંબાઈ l:</span>
                    <span className="text-base font-extrabold text-sky-300 font-mono">{mbTargetNull} cm</span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* D. GALVANOMETER RESISTANCE (HALF DEFLECTION)         */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'galvanometer_resistance' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-bold">હાઈ રેઝિસ્ટન્સ બોક્સ R (Ω):</label>
                      <input
                        type="number"
                        step="500"
                        value={galvRBox}
                        onChange={(e) => setGalvRBox(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-bold">શંટ રેઝિસ્ટન્સ S (Ω):</label>
                      <input
                        type="number"
                        value={galvShuntVal}
                        onChange={(e) => setGalvShuntVal(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setGalvShuntKey(!galvShuntKey)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
                        galvShuntKey
                          ? 'bg-amber-600 text-white border-amber-400'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {galvShuntKey ? 'શંટ કળ K₂ બંધ (અર્ધ આવર્તન θ/2)' : 'શંટ કળ K₂ ખુલ્લી (પૂર્ણ આવર્તન θ)'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 block font-bold">ગેલ્વેનોમીટર આવર્તન (θ):</span>
                    <span className="text-2xl font-black text-amber-300 font-mono">{galvCurrentTheta} કાપા</span>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 block font-bold">ગેલ્વેનોમીટર અવરોધ G:</span>
                    <span className="text-2xl font-black text-sky-300 font-mono">
                      {galvShuntKey ? `${((galvRBox * galvShuntVal) / (galvRBox - galvShuntVal)).toFixed(1)} Ω` : 'GSEB 75 Ω'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* E. GALVANOMETER TO VOLTMETER / AMMETER CONVERSION   */}
            {/* ---------------------------------------------------- */}
            {(practical.id === 'galvanometer_to_voltmeter' || practical.id === 'galvanometer_to_ammeter') && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">ઇચ્છિત અવધિ (Range):</span>
                    <span className="font-mono text-amber-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      0 - {convTargetRange} {practical.id.includes('voltmeter') ? 'V' : 'A'}
                    </span>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>ઇનપુટ ચકાસણી મૂલ્ય:</span>
                      <span className="font-mono text-sky-300">
                        {convInputVal} {practical.id.includes('voltmeter') ? 'V' : 'A'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={convTargetRange}
                      step="0.1"
                      value={convInputVal}
                      onChange={(e) => setConvInputVal(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 block font-bold">
                      {practical.id.includes('voltmeter') ? 'જરૂરી શ્રેણી અવરોધ R:' : 'જરૂરી શંટ અવરોધ S:'}
                    </span>
                    <span className="text-xl font-extrabold text-amber-300 font-mono">
                      {practical.id.includes('voltmeter') ? `${galvConvSeriesR} Ω` : `${galvConvShuntS} Ω`}
                    </span>
                  </div>
                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 block font-bold">રૂપાંતરિત મીટર રીડિંગ:</span>
                    <span className="text-xl font-extrabold text-emerald-300 font-mono">
                      {convInputVal} {practical.id.includes('voltmeter') ? 'V' : 'A'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* F. SONOMETER AC FREQUENCY EXPERIMENT                 */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'sonometer_frequency' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-slate-400 block mb-1 font-bold">ટોનિંગ ફોર્ક આવૃત્તિ f (Hz):</label>
                      <select
                        value={sonoForkFreq}
                        onChange={(e) => setSonoForkFreq(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200 font-bold"
                      >
                        <option value={256}>256 Hz</option>
                        <option value={288}>288 Hz</option>
                        <option value={320}>320 Hz</option>
                        <option value={512}>512 Hz</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1 font-bold">લટકાવેલ દળ M (kg):</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="3.5"
                        value={sonoMass}
                        onChange={(e) => setSonoMass(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>બ્રિજ વચ્ચેનું અંતર L (cm):</span>
                      <span className="font-mono text-sky-300">{sonoLength} cm</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="70"
                      step="0.5"
                      value={sonoLength}
                      onChange={(e) => setSonoLength(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                </div>

                {/* Visual Sonometer Board with Vibrating Paper Rider */}
                <div className="h-32 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between relative overflow-hidden">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">સોનોમીટર તાર તણાવ: <strong>{(sonoMass * 9.8).toFixed(1)} N</strong></span>
                    <span className="text-amber-300 font-mono font-bold">અનુનાદ લંબાઈ: {sonoResonantLength} cm</span>
                  </div>

                  <div className="w-full h-1 bg-amber-500 relative flex items-center justify-center">
                    <div className={`w-3 h-4 bg-white border border-slate-800 shadow -top-3 absolute transition-transform ${
                      isSonoResonant ? 'animate-ping' : ''
                    }`} />
                  </div>

                  <div className="text-center text-xs font-bold">
                    {isSonoResonant ? (
                      <span className="text-emerald-400 animate-pulse">🎉 અનુનાદ થયો! પેપર રાઈડર તાર પરથી ઉડી ગયો!</span>
                    ) : (
                      <span className="text-slate-400">બ્રિજ ખસેડી અનુનાદ મેળવો...</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* G. PRISM DEVIATION EXPERIMENT                        */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'prism_deviation' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span className="flex items-center gap-1.5 text-sky-400">
                      <Sliders className="w-4 h-4" /> આપાતકોણ (Angle of Incidence - i):
                    </span>
                    <span className="font-mono text-sky-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      i = {prismIncidenceAngle}°
                    </span>
                  </div>

                  <input
                    type="range"
                    min="30"
                    max="65"
                    step="1"
                    value={prismIncidenceAngle}
                    onChange={(e) => setPrismIncidenceAngle(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                </div>

                <div className="h-44 bg-slate-900 rounded-2xl border border-slate-800 relative flex items-center justify-center overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 300 150">
                    <polygon points="150,20 80,130 220,130" fill="#0284c715" stroke="#38bdf8" strokeWidth="2" />
                    <line x1="40" y1={130 - (prismIncidenceAngle - 30) * 2} x2="115" y2="75" stroke="#fbbf24" strokeWidth="2.5" />
                    <line x1="115" y1="75" x2="185" y2="75" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="3,3" />
                    <line x1="185" y1="75" x2="260" y2={75 + prismDeviation * 1.2} stroke="#fbbf24" strokeWidth="2.5" />
                  </svg>
                  <div className="absolute bottom-2 right-3 text-xs bg-slate-950/80 px-2.5 py-1 rounded-xl border border-slate-800 text-amber-300 font-mono">
                    વિચલનકોણ δ = {prismDeviation}°
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* H. OPTICS: LENSES & MIRRORS BENCH                    */}
            {/* ---------------------------------------------------- */}
            {(practical.id.includes('lens') || practical.id.includes('mirror')) && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>વસ્તુ પિન અંતર (Object distance - u):</span>
                    <span className="font-mono text-sky-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      u = {lensU} cm
                    </span>
                  </div>

                  <input
                    type="range"
                    min="18"
                    max="60"
                    step="1"
                    value={lensU}
                    onChange={(e) => setLensU(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                </div>

                <div className="h-40 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex items-center justify-between relative overflow-hidden">
                  <div className="flex flex-col items-center z-10">
                    <div className="w-1.5 h-14 bg-rose-500 rounded-t" />
                    <span className="text-[10px] text-rose-300 font-bold mt-1">વસ્તુ પિન (u={lensU})</span>
                  </div>

                  <div className="flex flex-col items-center z-10">
                    <div className="w-6 h-20 bg-sky-500/30 border-2 border-sky-400 rounded-full" />
                    <span className="text-[10px] text-sky-300 font-bold mt-1">ઓપ્ટિકલ ઉપકરણ</span>
                  </div>

                  <div className="flex flex-col items-center z-10">
                    <div className="w-1.5 h-14 bg-emerald-500 rounded-b" />
                    <span className="text-[10px] text-emerald-300 font-bold mt-1">પ્રતિબિંબ પિન (v={lensV})</span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* I. TRAVELING MICROSCOPE (GLASS SLAB & LIQUID)        */}
            {/* ---------------------------------------------------- */}
            {(practical.id === 'glass_slab_refractive_index' || practical.id === 'liquid_refractive_index') && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-4">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block font-bold">R₁ (શાહી ટપકું):</span>
                      <span className="text-sky-300 font-mono font-bold">{microR1.toFixed(3)} cm</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block font-bold">R₂ (કાચ/પ્રવાહી થકી):</span>
                      <span className="text-amber-300 font-mono font-bold">{microR2.toFixed(3)} cm</span>
                    </div>
                    <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block font-bold">R₃ (લાઈકોપોડિયમ):</span>
                      <span className="text-emerald-300 font-mono font-bold">{microR3.toFixed(3)} cm</span>
                    </div>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                    <span className="text-slate-300 font-bold">સાચો વક્રીભવનાંક (μ = Real/Apparent):</span>
                    <span className="text-lg font-black text-amber-300 font-mono">{slabRefractiveIndexActual.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* J. P-N JUNCTION & ZENER DIODE                        */}
            {/* ---------------------------------------------------- */}
            {(practical.id === 'pn_junction_diode' || practical.id === 'zener_diode') && (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => { setDiodeMode('forward'); setDiodeVoltage(0.65); }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
                      diodeMode === 'forward' ? 'bg-sky-600 text-white border-sky-400 shadow' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    ફોરવર્ડ બાયસ (Forward Bias 0-3V)
                  </button>
                  <button
                    onClick={() => { setDiodeMode('reverse'); setDiodeVoltage(10); }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition border ${
                      diodeMode === 'reverse' ? 'bg-indigo-600 text-white border-indigo-400 shadow' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    રિવર્સ બાયસ (Reverse Bias 0-30V)
                  </button>
                </div>

                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>લાગુ પાડેલ વોલ્ટેજ (V):</span>
                    <span className="font-mono text-sky-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {diodeVoltage} V
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max={diodeMode === 'forward' ? '1.5' : '30'}
                    step={diodeMode === 'forward' ? '0.05' : '1'}
                    value={diodeVoltage}
                    onChange={(e) => setDiodeVoltage(Number(e.target.value))}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 font-bold block">વોલ્ટમીટર (V)</span>
                    <span className="text-xl font-extrabold text-sky-300 font-mono">{diodeVoltage} V</span>
                  </div>
                  <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 text-center">
                    <span className="text-[11px] text-slate-400 font-bold block">
                      {diodeMode === 'forward' ? 'મિલી-એમીટર (mA)' : 'માઇક્રો-એમીટર (μA)'}
                    </span>
                    <span className="text-xl font-extrabold text-amber-300 font-mono">
                      {diodeCurrent} {diodeMode === 'forward' ? 'mA' : 'μA'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* K. QUALITATIVE INORGANIC SALT ANALYSIS WORKBENCH     */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'salt_analysis' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">ધન આયન પસંદ કરો (Cation):</label>
                    <select
                      value={saltCation}
                      onChange={(e) => setSaltCation(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-xs text-slate-200"
                    >
                      <option value="NH4+">NH4+ (એમોનિયમ - શૂન્ય સમૂહ)</option>
                      <option value="Pb2+">Pb2+ (લેડ - ગ્રુપ I)</option>
                      <option value="Cu2+">Cu2+ (કોપર - ગ્રુપ II)</option>
                      <option value="Fe3+">Fe3+ (ફેરિક - ગ્રુપ III)</option>
                      <option value="Al3+">Al3+ (એલ્યુમિનિયમ - ગ્રુપ III)</option>
                      <option value="Zn2+">Zn2+ (ઝિંક - ગ્રુપ IV)</option>
                      <option value="Ba2+">Ba2+ (બેરિયમ - ગ્રુપ V)</option>
                      <option value="Ca2+">Ca2+ (કેલ્શિયમ - ગ્રુપ V)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-400 block mb-1">ઋણ આયન પસંદ કરો (Anion):</label>
                    <select
                      value={saltAnion}
                      onChange={(e) => setSaltAnion(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-xs text-slate-200"
                    >
                      <option value="Cl-">Cl- (ક્લોરાઇડ)</option>
                      <option value="CO32-">CO32- (કાર્બોનેટ)</option>
                      <option value="NO3-">NO3- (નાઇટ્રેટ)</option>
                      <option value="SO42-">SO42- (સલ્ફેટ)</option>
                      <option value="CH3COO-">CH3COO- (એસિટેટ)</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => { setSaltTestMode('flame'); setSaltReagentAdded(false); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      saltTestMode === 'flame' ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    🔥 જ્યોત કસોટી (Flame Test)
                  </button>
                  <button
                    onClick={() => { setSaltTestMode('dil_acid'); setSaltReagentAdded(false); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      saltTestMode === 'dil_acid' ? 'bg-sky-600 text-white border-sky-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    🧪 મંદ HCl કસોટી
                  </button>
                  <button
                    onClick={() => { setSaltTestMode('confirmatory'); setSaltReagentAdded(false); }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      saltTestMode === 'confirmatory' ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    ✨ નિર્ણાયક કસોટી (Confirmatory)
                  </button>
                </div>

                <div className="h-40 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex items-center justify-center flex-col text-center space-y-3">
                  {!saltReagentAdded ? (
                    <button
                      onClick={() => setSaltReagentAdded(true)}
                      className="px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>કસોટી પ્રક્રિયા શરૂ કરો (Add Reagent)</span>
                    </button>
                  ) : (
                    <div className="space-y-1 animate-fadeIn">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <p className="text-xs text-slate-200 font-semibold">
                        {saltTestMode === 'flame' && (
                          saltCation === 'Ba2+' ? '🟢 લીલી જ્યોત (Grassy Green Flame) → Ba²⁺ હાજર' :
                          saltCation === 'Ca2+' ? '🧱 ઈંટ જેવો લાલ રંગ (Brick Red Flame) → Ca²⁺ હાજર' :
                          saltCation === 'Cu2+' ? '🔵 વાદળી-લીલી જ્યોત (Bluish-Green) → Cu²⁺ હાજર' :
                          'લાક્ષણિક જ્યોત અવલોકન પૂર્ણ થયું.'
                        )}
                        {saltTestMode === 'dil_acid' && (
                          saltAnion === 'CO32-' ? '💨 તીવ્ર ઉભરા સાથે રંગહીન CO₂ વાયુ મુક્ત થાય છે → CO₃²⁻ હાજર' :
                          saltAnion === 'CH3COO-' ? '👃 વિનેગર જેવી તીવ્ર વાસ આવે છે → CH₃COO⁻ હાજર' :
                          'મંદ એસિડ સાથે પ્રક્રિયા અવલોકિત થઈ.'
                        )}
                        {saltTestMode === 'confirmatory' && (
                          saltAnion === 'Cl-' ? '🥛 AgNO₃ ઉમેરતાં સફેદ દહીં જેવા અદ્રાવ્ય અવક્ષેપ → Cl⁻ નિશ્ચિત' :
                          saltAnion === 'NO3-' ? '🍩 FeSO₄ + H₂SO₄ વડે કથ્થઈ વીંટી (Brown Ring) બને છે → NO₃⁻ નિશ્ચિત' :
                          saltAnion === 'SO42-' ? '⚪ BaCl₂ સાથે ઘટ્ટ સફેદ અવક્ષેપ → SO₄²⁻ નિશ્ચિત' :
                          'ધન અને ઋણ આયનની રાસાયણિક પુષ્ટિ થઈ ગઈ છે.'
                        )}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* L. ORGANIC FUNCTIONAL GROUP IDENTIFICATION           */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'functional_group_test' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1 font-bold">ક્રિયાશીલ સમૂહ પસંદ કરો:</label>
                    <select
                      value={funcGroupType}
                      onChange={(e) => { setFuncGroupType(e.target.value); setFuncTestCompleted(false); }}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2 text-slate-200"
                    >
                      <option value="alcohol">આલ્કોહોલ (-OH)</option>
                      <option value="phenol">ફિનોલ (Ar-OH)</option>
                      <option value="aldehyde">આલ્ડિહાઇડ (-CHO)</option>
                      <option value="ketone">કીટોન (&gt;C=O)</option>
                      <option value="carboxylic">કાર્બોક્સિલિક એસિડ (-COOH)</option>
                      <option value="amine">એમાઇન (-NH₂)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1 font-bold">પરખ પ્રક્રિયક:</label>
                    <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-amber-300 font-bold">
                      {funcGroupType === 'alcohol' ? 'સેરિક એમોનિયમ નાઈટ્રેટે (CAN)' :
                       funcGroupType === 'phenol' ? 'તટસ્થ FeCl₃ દ્રાવણ' :
                       funcGroupType === 'aldehyde' ? 'ટોલેન્સ પ્રક્રિયક (સિલ્વર મિરર)' :
                       funcGroupType === 'ketone' ? '2,4-DNP પ્રક્રિયક' :
                       funcGroupType === 'carboxylic' ? 'સેચ્યુરેટેડ NaHCO₃ દ્રાવણ' : 'કાર્બાઈલ એમાઇન કસોટી'}
                    </div>
                  </div>
                </div>

                <div className="h-36 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col items-center justify-center text-center space-y-2">
                  {!funcTestCompleted ? (
                    <button
                      onClick={() => setFuncTestCompleted(true)}
                      className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white rounded-xl text-xs font-bold shadow flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>કસોટી કરો અને રંગ પરિવર્તન જુઓ</span>
                    </button>
                  ) : (
                    <div className="space-y-1 animate-fadeIn">
                      <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                      <p className="text-xs text-slate-200 font-bold">
                        {funcGroupType === 'alcohol' ? '🔴 લાલ રંગ ઉત્પન્ન થાય છે → આલ્કોહોલિક -OH સમૂહ હાજર' :
                         funcGroupType === 'phenol' ? '🟣 જાંબલી/વાયોલેટ રંગ સંકીર્ણ બને છે → ફિનોલિક -OH હાજર' :
                         funcGroupType === 'aldehyde' ? '🪞 કસનળીની દીવાલ પર ચાંદીનો અરીસો (Silver Mirror) → -CHO હાજર' :
                         funcGroupType === 'ketone' ? '🟠 નારંગી-પીળા સ્ફટિકમય અવક્ષેપ → >C=O હાજર' :
                         funcGroupType === 'carboxylic' ? '💨 તીવ્ર ઉભરા સાથે CO₂ વાયુ → -COOH હાજર' : 'વાસ અને આઈસોસાયનાઈડ ટેસ્ટ → -NH₂ હાજર'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* M. COLLOID SOL & TYNDALL EFFECT                      */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'sol_preparation' && (
              <div className="space-y-5">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSolType('starch')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                      solType === 'starch' ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    સ્ટાર્ચ સોલ (લાયોફિલિક કલીલ)
                  </button>
                  <button
                    onClick={() => setSolType('feoh3')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                      solType === 'feoh3' ? 'bg-rose-600 text-white border-rose-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    Fe(OH)₃ સોલ (લાયોફોબિક કલીલ)
                  </button>
                </div>

                <div className="h-36 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex items-center justify-between relative overflow-hidden">
                  <div className="text-xs space-y-1">
                    <span className="text-slate-400 block font-bold">સોલ બનાવટ તાપમાન:</span>
                    <span className="text-xl font-extrabold text-amber-300 font-mono">95°C (ગરમ પાણી)</span>
                  </div>

                  <div className="text-xs text-right space-y-1">
                    <span className="text-slate-400 block font-bold">ટિન્ડલ અસર (Tyndall Effect):</span>
                    <span className="text-emerald-400 font-bold block">✨ લેસર કિરણનો તેજસ્વી શંકુ દેખાય છે</span>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------------------------------------------- */}
            {/* N. CHEMICAL KINETICS CLOCK SIMULATION                */}
            {/* ---------------------------------------------------- */}
            {practical.id === 'chemical_kinetics' && (
              <div className="space-y-5">
                <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                    <span>Na₂S₂O₃ દ્રાવણનું કદ (Concentration):</span>
                    <span className="font-mono text-sky-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      {kineticsNa2S2O3Vol} ml
                    </span>
                  </div>

                  <input
                    type="range"
                    min="10"
                    max="50"
                    step="10"
                    value={kineticsNa2S2O3Vol}
                    onChange={(e) => {
                      setKineticsNa2S2O3Vol(Number(e.target.value));
                      setKineticsRunning(false);
                      setKineticsTimer(0);
                      setCrossDisappeared(false);
                    }}
                    className="w-full h-2.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                  />
                </div>

                <div className="h-40 bg-slate-900 rounded-2xl border border-slate-800 p-4 flex items-center justify-between">
                  <div className="flex flex-col items-center">
                    <span className="text-[11px] text-slate-400 font-bold mb-2">ફ્લાસ્કની ઉપરથી જોતાં:</span>
                    <div className="w-20 h-20 rounded-full border-4 border-slate-700 bg-amber-950/20 relative flex items-center justify-center overflow-hidden">
                      <span className={`text-3xl font-black text-rose-500 transition-opacity duration-500 ${
                        crossDisappeared ? 'opacity-0' : 'opacity-100'
                      }`}>
                        ✕
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3 text-right">
                    <div>
                      <span className="text-xs text-slate-400 block font-bold">સમય t (સેકન્ડ):</span>
                      <span className="text-3xl font-black text-amber-300 font-mono">
                        {(kineticsTimer * 0.1).toFixed(1)} s
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setKineticsTimer(0);
                        setCrossDisappeared(false);
                        setKineticsRunning(true);
                      }}
                      disabled={kineticsRunning}
                      className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow transition"
                    >
                      {kineticsRunning ? 'પ્રક્રિયા ચાલુ છે...' : 'HCl ઉમેરો & ટાઈમર શરૂ કરો'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Record Reading Button */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                વર્તમાન સ્થિતિનું રીડિંગ અવલોકન કોઠામાં નોંધવા માટે બટન દબાવો:
              </span>
              <button
                onClick={() => {
                  if (practical.id === 'potentiometer_emf') {
                    handleRecordReading({
                      'કોષ': potActiveCell === 'E1' ? 'લેક્લાન્સે (E1)' : 'ડેનિયલ (E2)',
                      'તટસ્થ લંબાઈ l (cm)': potJockeyPos,
                      'E1/E2 ગુણોત્તર': Number((leclancheNull / daniellNull).toFixed(2))
                    });
                  } else if (practical.id === 'potentiometer_internal_res') {
                    handleRecordReading({
                      'R (Ω)': potIntResistance,
                      'કળ K2': potIntShuntClosed ? 'બંધ' : 'ખુલ્લી',
                      'લંબાઈ l (cm)': potIntJockey,
                      'આંતરિક અવરોધ r (Ω)': calculatedInternalR
                    });
                  } else if (practical.id === 'meter_bridge_series_parallel') {
                    handleRecordReading({
                      'જોડાણ': mbComboMode === 'series' ? 'શ્રેણી' : 'સમાંતર',
                      'r1 (Ω)': mbR1,
                      'r2 (Ω)': mbR2,
                      'સમતુલ્ય R (Ω)': mbEquivalentR.toFixed(2),
                      'તટસ્થ લંબાઈ l (cm)': mbJockey
                    });
                  } else if (practical.id === 'galvanometer_resistance') {
                    handleRecordReading({
                      'R (Ω)': galvRBox,
                      'S (Ω)': galvShuntVal,
                      'આવર્તન θ': galvCurrentTheta,
                      'G (Ω)': 75.0
                    });
                  } else if (practical.id === 'sonometer_frequency') {
                    handleRecordReading({
                      'ટોનિંગ ફોર્ક f (Hz)': sonoForkFreq,
                      'દળ M (kg)': sonoMass,
                      'લંબાઈ L (cm)': sonoLength,
                      'અનુનાદ': isSonoResonant ? 'હા' : 'ના'
                    });
                  } else if (practical.id === 'prism_deviation') {
                    handleRecordReading({
                      'આપાતકોણ i (°)': prismIncidenceAngle,
                      'વિચલનકોણ δ (°)': prismDeviation,
                      'વક્રીભવનાંક μ': 1.52
                    });
                  } else if (practical.id.includes('diode')) {
                    handleRecordReading({
                      'મોડ': diodeMode === 'forward' ? 'ફોરવર્ડ' : 'રિવર્સ',
                      'વોલ્ટેજ V (V)': diodeVoltage,
                      'પ્રવાહ I': `${diodeCurrent} ${diodeMode === 'forward' ? 'mA' : 'μA'}`
                    });
                  } else if (practical.id.includes('lens') || practical.id.includes('mirror')) {
                    handleRecordReading({
                      'વસ્તુ અંતર u (cm)': lensU,
                      'પ્રતિબિંબ અંતર v (cm)': lensV,
                      'કેન્દ્રલંબાઈ f (cm)': 15.0
                    });
                  } else if (practical.id === 'chemical_kinetics') {
                    handleRecordReading({
                      'Na2S2O3 કદ (ml)': kineticsNa2S2O3Vol,
                      'સમય t (s)': (kineticsTimer * 0.1).toFixed(1),
                      'પ્રક્રિયા વેગ 1/t': Number((1 / (kineticsTimer * 0.1 || 1)).toFixed(3))
                    });
                  } else if (practical.id === 'salt_analysis') {
                    handleRecordReading({
                      'ધન આયન (Cation)': saltCation,
                      'ઋણ આયન (Anion)': saltAnion,
                      'કસોટી પ્રકાર': saltTestMode,
                      'પરિણામ': 'સફળ પુષ્ટિ'
                    });
                  } else {
                    handleRecordReading({
                      'સ્થિતિ': 'સફળ અવલોકન',
                      'મૂલ્ય': 'GSEB પ્રમાણિત'
                    });
                  }
                }}
                className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-950/40"
              >
                <Plus className="w-4 h-4" />
                <span>અવલોકન નોંધો (Record Reading)</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Formula, Theory & Instant Calculations */}
          <div className="lg:col-span-4 space-y-4">
            {/* Practical Aim & Formula Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sky-400 font-bold text-xs">
                <Info className="w-4 h-4" />
                <span>સૂત્ર અને ગણતરી સિદ્ધાંત:</span>
              </div>
              <div className="bg-slate-900 p-3 rounded-2xl border border-slate-800 text-xs font-mono text-amber-300 break-words leading-relaxed">
                {practical.formula}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {practical.theory.slice(0, 200)}...
              </p>
            </div>

            {/* Key Precautions */}
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                <AlertTriangle className="w-4 h-4" />
                <span>મહત્વની પ્રાયોગિક સાવચેતીઓ:</span>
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
          </div>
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
              <span>પ્રાયોગિક અવલોકન કોઠો (Recorded Observation Table)</span>
            </h3>
            {recordedReadings.length > 0 && (
              <button
                onClick={() => setRecordedReadings([])}
                className="px-3 py-1 bg-rose-950 text-rose-300 hover:bg-rose-900 border border-rose-800 rounded-xl text-xs font-bold transition"
              >
                બધા રીડિંગ્સ સાફ કરો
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
                        <td key={cIdx} className="p-3 font-mono">{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center space-y-2">
              <Table className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">હજુ સુધી કોઈ રીડિંગ નોંધાયું નથી.</p>
              <button
                onClick={() => setActiveTab('sim')}
                className="px-4 py-1.5 bg-sky-600 text-white rounded-xl text-xs font-bold shadow"
              >
                સિમ્યુલેટરમાંથી રીડિંગ નોંધો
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
            <span>મૌખિક પરીક્ષા પ્રશ્નોત્તરી (Viva Voce Questions):</span>
          </h3>

          <div className="space-y-3">
            {practical.vivaQuestions && practical.vivaQuestions.length > 0 ? (
              practical.vivaQuestions.map((viva, idx) => (
                <div key={idx} className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="font-bold text-xs text-amber-300 flex items-start gap-2">
                    <span>પ્રશ્ન {idx + 1}:</span>
                    <span>{viva.q}</span>
                  </div>
                  <div className="text-xs text-slate-300 pl-4 border-l-2 border-teal-500">
                    <span className="font-bold text-teal-400">જવાબ: </span>
                    {viva.a}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">આ પ્રયોગ માટે પ્રમાણભૂત વાઇવા પ્રશ્નો ઉપલબ્ધ છે.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
