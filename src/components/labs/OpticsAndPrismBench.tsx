/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sliders,
  Sparkles,
  Eye,
  CheckCircle2,
  RotateCcw,
  Plus,
  Compass,
  Maximize2,
  HelpCircle,
  Trophy,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { consumePendingSimulatorCommand, SimulatorControlCommand } from '../../lib/webMcpBridge';
import { appStorage } from '../../lib/storage';

interface OpticsAndPrismBenchProps {
  practicalId: string;
  onRecordReading: (reading: Record<string, number | string>) => void;
}

const PRISM_MATERIALS = [
  { id: 'crown', gu: 'ક્રાઉન કાચ (Crown Glass)', en: 'Crown Glass', hi: 'क्राउन कांच', mu: 1.52 },
  { id: 'flint', gu: 'ફ્લિન્ટ કાચ (Flint Glass)', en: 'Flint Glass', hi: 'फ्लिंट कांच', mu: 1.65 },
  { id: 'water', gu: 'પાણીનો હોલો પ્રિઝમ (Water)', en: 'Water Hollow Prism', hi: 'जल प्रिज्म', mu: 1.33 },
  { id: 'diamond', gu: 'હીરા પ્રિઝમ (High Dispersion)', en: 'Diamond Prism', hi: 'हीरा प्रिज्म', mu: 2.15 },
];

const MICROSCOPE_SAMPLES = [
  { id: 'glass', gu: 'કાચનો સ્લેબ (Glass Slab)', en: 'Glass Slab', hi: 'कांच का स्लैब', mu: 1.50, thickness: 3.0 },
  { id: 'water', gu: 'પાણી (Water)', en: 'Water Layer', hi: 'जल की परत', mu: 1.33, thickness: 3.0 },
  { id: 'glycerin', gu: 'ગ્લિસરીન (Glycerin)', en: 'Glycerin', hi: 'ग्लिसरीन', mu: 1.47, thickness: 3.0 },
];

export const OpticsAndPrismBench: React.FC<OpticsAndPrismBenchProps> = ({
  practicalId,
  onRecordReading,
}) => {
  const { language } = useLanguage();

  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  // =========================================================================
  // 1. PRISM DEVIATION & DISPERSION STATE
  // =========================================================================
  const [prismMaterialId, setPrismMaterialId] = useState<string>('crown');
  const [prismIncidence, setPrismIncidence] = useState<number>(48);
  const [prismDispersionMode, setPrismDispersionMode] = useState<'mono' | 'white'>('mono');
  const [prismMysteryMode, setPrismMysteryMode] = useState<boolean>(false);
  const [prismMysteryTargetMu, setPrismMysteryTargetMu] = useState<number>(1.65);
  const [prismMysteryGuess, setPrismMysteryGuess] = useState<string>('');
  const [prismMysteryResult, setPrismMysteryResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [plottedPrismPoints, setPlottedPrismPoints] = useState<Array<{ i: number; delta: number }>>([
    { i: 35, delta: 44.8 },
    { i: 48, delta: 38.9 },
    { i: 60, delta: 42.1 },
  ]);

  const activePrismMaterial = PRISM_MATERIALS.find((m) => m.id === prismMaterialId) || PRISM_MATERIALS[0];
  const prismMu = prismMysteryMode ? prismMysteryTargetMu : activePrismMaterial.mu;
  const prismApexA = 60;

  const calcPrismDeviation = (angleI: number, mu: number) => {
    const aRad = (prismApexA * Math.PI) / 180;
    const iRad = (angleI * Math.PI) / 180;
    const sinR1 = Math.sin(iRad) / mu;
    if (Math.abs(sinR1) >= 1) return { tir: true, delta: 90, e: 90, r1: 45, r2: 15 };
    const r1Rad = Math.asin(sinR1);
    const r2Rad = aRad - r1Rad;
    const sinE = mu * Math.sin(r2Rad);
    if (Math.abs(sinE) > 1) return { tir: true, delta: 90, e: 90, r1: (r1Rad * 180) / Math.PI, r2: (r2Rad * 180) / Math.PI };
    const eRad = Math.asin(sinE);
    const eDeg = (eRad * 180) / Math.PI;
    const delta = angleI + eDeg - prismApexA;
    return {
      tir: false,
      delta: Number(delta.toFixed(1)),
      e: Number(eDeg.toFixed(1)),
      r1: Number(((r1Rad * 180) / Math.PI).toFixed(1)),
      r2: Number(((r2Rad * 180) / Math.PI).toFixed(1)),
    };
  };

  const prismMetrics = useMemo(() => calcPrismDeviation(prismIncidence, prismMu), [prismIncidence, prismMu]);

  // Theoretical Minimum Deviation Dm for current mu & A=60
  const theoreticalMinDev = useMemo(() => {
    const aRad = (prismApexA * Math.PI) / 180;
    const sinHalf = prismMu * Math.sin(aRad / 2);
    if (sinHalf >= 1) return 60;
    const dmRad = 2 * Math.asin(sinHalf) - aRad;
    return Number(((dmRad * 180) / Math.PI).toFixed(1));
  }, [prismMu]);

  const theoreticalIncidenceAtDm = Number(((prismApexA + theoreticalMinDev) / 2).toFixed(1));
  const isAtMinDeviation = !prismMetrics.tir && Math.abs(prismIncidence - theoreticalIncidenceAtDm) <= 1.2;

  const prismCurveSamples = useMemo(() => {
    const pts: Array<{ i: number; delta: number }> = [];
    for (let ang = 28; ang <= 75; ang += 1) {
      const res = calcPrismDeviation(ang, prismMu);
      if (!res.tir && res.delta >= 15 && res.delta <= 75) {
        pts.push({ i: ang, delta: res.delta });
      }
    }
    return pts;
  }, [prismMu]);

  const handlePlotPrismPoint = () => {
    if (prismMetrics.tir) return;
    setPlottedPrismPoints((prev) => {
      if (prev.some((p) => p.i === prismIncidence)) return prev;
      return [...prev, { i: prismIncidence, delta: prismMetrics.delta }].sort((a, b) => a.i - b.i);
    });
    onRecordReading({
      [tr('આપાતકોણ i (°)', 'Incidence i (°)', 'आपतन कोण i (°)')]: prismIncidence,
      [tr('નિર્ગમનકોણ e (°)', 'Emergence e (°)', 'निर्गत कोण e (°)')]: prismMetrics.e,
      [tr('વિચલનકોણ δ (°)', 'Deviation δ (°)', 'विचलन कोण δ (°)')]: prismMetrics.delta,
      'μ': Number(
        (
          Math.sin(((prismApexA + prismMetrics.delta) * Math.PI) / 360) /
          Math.sin((prismApexA * Math.PI) / 360)
        ).toFixed(3)
      ),
    });
  };

  // WebMCP Autonomous Optics Listener (control_optics_bench)
  const opticsTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => {
    if (practicalId !== 'prism_deviation') return;
    const clearTimers = () => {
      opticsTimersRef.current.forEach((id) => clearTimeout(id));
      opticsTimersRef.current = [];
    };

    const runCommand = (cmd: SimulatorControlCommand) => {
      if (cmd.target !== 'optics') return;
      clearTimers();

      const nextMatId = cmd.materialId || prismMaterialId;
      const matObj = PRISM_MATERIALS.find((m) => m.id === nextMatId) || PRISM_MATERIALS[0];
      if (cmd.materialId) {
        setPrismMysteryMode(false);
        setPrismMaterialId(matObj.id);
      }

      if (cmd.action === 'set_incidence' && typeof cmd.incidenceAngle === 'number') {
        setPrismIncidence(Math.min(75, Math.max(28, Math.round(cmd.incidenceAngle))));
        return;
      }

      if (cmd.action === 'plot_point') {
        handlePlotPrismPoint();
        return;
      }

      if (cmd.action === 'sweep_minimum_deviation') {
        const aRad = (prismApexA * Math.PI) / 180;
        const sinHalf = matObj.mu * Math.sin(aRad / 2);
        const dmDeg = sinHalf >= 1 ? 60 : Number((((2 * Math.asin(sinHalf) - aRad) * 180) / Math.PI).toFixed(1));
        const targetI = Math.round((prismApexA + dmDeg) / 2);
        const sweepAngles = [34, 40, targetI];
        sweepAngles.forEach((ang, idx) => {
          const timer = setTimeout(() => {
            setPrismIncidence(ang);
            const metrics = calcPrismDeviation(ang, matObj.mu);
            if (!metrics.tir) {
              setPlottedPrismPoints((prev) =>
                prev.some((p) => p.i === ang) ? prev : [...prev, { i: ang, delta: metrics.delta }].sort((a, b) => a.i - b.i)
              );
              if (idx === sweepAngles.length - 1) {
                onRecordReading({
                  [tr('આપાતકોણ i (°)', 'Incidence i (°)', 'आपतन कोण i (°)')]: ang,
                  [tr('નિર્ગમનકોણ e (°)', 'Emergence e (°)', 'निर्गत कोण e (°)')]: metrics.e,
                  [tr('વિચલનકોણ δ (°)', 'Deviation δ (°)', 'विचलन कोण δ (°)')]: metrics.delta,
                  'μ': Number(
                    (
                      Math.sin(((prismApexA + metrics.delta) * Math.PI) / 360) /
                      Math.sin((prismApexA * Math.PI) / 360)
                    ).toFixed(3)
                  ),
                });
                appStorage.saveNote(
                  'prism_deviation',
                  `[WebMCP Prism Optics Verified] Material: ${matObj.en}, i=${ang}°, Minimum Deviation Dm=${metrics.delta}°, μ=${matObj.mu}`
                );
              }
            }
          }, (idx + 1) * 420);
          opticsTimersRef.current.push(timer);
        });
      }
    };

    const pending = consumePendingSimulatorCommand('optics');
    if (pending) runCommand(pending);

    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<SimulatorControlCommand>).detail;
      if (detail?.target === 'optics') {
        (window as any).__SCILAB12_PENDING_SIM_CMD__ = null;
        runCommand(detail);
      }
    };
    window.addEventListener('scilab:sim-control', onEvent);
    return () => {
      clearTimers();
      window.removeEventListener('scilab:sim-control', onEvent);
    };
  }, [practicalId, prismMaterialId]);

  // =========================================================================
  // 2. LENSES & MIRRORS OPTICAL BENCH STATE
  // =========================================================================
  const isConcaveMirror = practicalId === 'concave_mirror_focal_length';
  const isConvexMirror = practicalId === 'convex_mirror_focal_length';
  const isConcaveLens = practicalId === 'concave_lens_focal_length';
  const isConvexLens = !isConcaveMirror && !isConvexMirror && !isConcaveLens;

  const [benchFocalLength, setBenchFocalLength] = useState<number>(15);
  const [objectDistU, setObjectDistU] = useState<number>(30);
  const [eyeParallaxOffset, setEyeParallaxOffset] = useState<number>(0); // -10 to +10 mm parallax test

  const opticsResult = useMemo(() => {
    const f = (isConcaveLens || isConvexMirror) ? -benchFocalLength : benchFocalLength;
    const u = -objectDistU; // sign convention: object on left
    let v = 0;
    if (isConcaveMirror || isConvexMirror) {
      // 1/v = 1/f - 1/u
      const invV = 1 / f - 1 / u;
      v = Math.abs(invV) < 1e-4 ? 999 : 1 / invV;
    } else {
      // Lens: 1/v = 1/f + 1/u
      const invV = 1 / f + 1 / u;
      v = Math.abs(invV) < 1e-4 ? 999 : 1 / invV;
    }
    const m = (isConcaveMirror || isConvexMirror) ? -(v / u) : v / u;
    const isReal = (isConcaveMirror || isConvexMirror) ? v < 0 : v > 0;
    return {
      v: Number(v.toFixed(1)),
      m: Number(m.toFixed(2)),
      isReal,
      atInfinity: Math.abs(v) > 400,
    };
  }, [benchFocalLength, objectDistU, isConcaveLens, isConvexMirror, isConcaveMirror]);

  // =========================================================================
  // 3. TRAVELING MICROSCOPE STATE
  // =========================================================================
  const [microSampleId, setMicroSampleId] = useState<string>('glass');
  const [microFocusZ, setMicroFocusZ] = useState<number>(2.25); // 0.500 to 5.000 cm
  const activeMicroSample = MICROSCOPE_SAMPLES.find((s) => s.id === microSampleId) || MICROSCOPE_SAMPLES[0];

  const r1True = 1.25;
  const r3True = Number((r1True + activeMicroSample.thickness).toFixed(3));
  const apparentThickness = activeMicroSample.thickness / activeMicroSample.mu;
  const r2True = Number((r1True + (activeMicroSample.thickness - apparentThickness)).toFixed(3));

  const distToR1 = Math.abs(microFocusZ - r1True);
  const distToR2 = Math.abs(microFocusZ - r2True);
  const distToR3 = Math.abs(microFocusZ - r3True);
  const nearestFocusDist = Math.min(distToR1, distToR2, distToR3);
  const activeFocusTarget =
    nearestFocusDist === distToR1 ? 'R1' : nearestFocusDist === distToR2 ? 'R2' : 'R3';
  const blurPx = Math.min(10, Number((nearestFocusDist * 22).toFixed(1)));
  const isSharpFocus = nearestFocusDist < 0.04;

  // Vernier Decomposition (LC = 0.001 cm = 0.01 mm)
  const mainScaleReading = (Math.floor(microFocusZ * 20) / 20).toFixed(2); // 0.05 cm divisions
  const vernierDivs = Math.round(((microFocusZ - Number(mainScaleReading)) / 0.001));

  // -------------------------------------------------------------------------
  // RENDER A: PRISM DEVIATION & DISPERSION LAB
  // -------------------------------------------------------------------------
  if (practicalId === 'prism_deviation') {
    const startX = 48;
    const hit1X = 148;
    const hit1Y = 122;
    const iRad = (prismIncidence * Math.PI) / 180;
    const startY = hit1Y + Math.tan((30 * Math.PI) / 180 - iRad * 0.55) * 100;

    const hit2X = 246;
    const hit2Y = 122 + (prismIncidence - 48) * 0.25;
    const endX = 360;
    const endY = prismMetrics.tir ? 195 : hit2Y + Math.tan(((prismMetrics.delta - 15) * Math.PI) / 180) * 95;

    return (
      <div className="space-y-5">
        {/* Mode & Material Controls */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setPrismDispersionMode('mono')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  prismDispersionMode === 'mono'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-950 text-slate-300 border border-slate-800 hover:text-white'
                }`}
              >
                {tr('સોડિયમ લાઇટ (Mono)', 'Sodium Ray (Monochromatic)', 'एकवर्णी किरण (Mono)')}
              </button>
              <button
                type="button"
                onClick={() => setPrismDispersionMode('white')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  prismDispersionMode === 'white'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-950 text-slate-300 border border-slate-800 hover:text-white'
                }`}
              >
                {tr('શ્વેત પ્રકાશ વિભાજન (VIBGYOR)', 'White Light Dispersion (Rainbow)', 'श्वेत प्रकाश विक्षेपण')}
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const nextMystery = !prismMysteryMode;
                setPrismMysteryMode(nextMystery);
                setPrismMysteryResult('idle');
                setPrismMysteryGuess('');
                if (nextMystery) {
                  const pool = [1.33, 1.52, 1.65];
                  setPrismMysteryTargetMu(pool[Math.floor(Math.random() * pool.length)]);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border ${
                prismMysteryMode
                  ? 'bg-amber-600 text-white border-amber-400'
                  : 'bg-slate-950 text-amber-300 border-amber-700/60 hover:bg-amber-950/50'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>{prismMysteryMode ? tr('રહસ્ય મોડ બંધ કરો', 'Exit Mystery Mode', 'रहस्य मोड बंद करें') : tr('ચેલેન્જ: અજ્ઞાત કાચ શોધો', 'Challenge: Unknown Prism μ', 'चुनौती: अज्ञात प्रिज्म μ')}</span>
            </button>
          </div>

          {!prismMysteryMode ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRISM_MATERIALS.map((mat) => (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setPrismMaterialId(mat.id)}
                  className={`p-2 rounded-xl text-left text-xs border transition cursor-pointer ${
                    prismMaterialId === mat.id
                      ? 'bg-sky-950 border-sky-500 text-sky-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="truncate">{tr(mat.gu, mat.en, mat.hi)}</div>
                  <div className="text-[11px] font-mono text-amber-300 mt-0.5 tabular-nums">μ = {mat.mu.toFixed(2)}</div>
                </button>
              ))}
            </div>
          ) : (
            <div className="bg-amber-950/30 border border-amber-700/50 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-amber-200">
                <strong>{tr('બોર્ડ પ્રયોગ ચેલેન્જ:', 'Board Practical Challenge:', 'बोर्ड परीक्षा चुनौती:')}</strong>{' '}
                {tr(
                  'આપાતકોણ બદલીને ન્યૂનતમ વિચલન Dm શોધો અને અજ્ઞાત પ્રિઝમનો વક્રીભવનાંક μ ઓળખો:',
                  'Find minimum deviation Dm using the slider and guess the hidden refractive index μ:',
                  'आपतन कोण बदलकर न्यूनतम विचलन Dm खोजें और अज्ञात अपवर्तनांक μ पहचानें:'
                )}
              </div>
              <div className="flex items-center gap-2">
                {[1.33, 1.52, 1.65].map((guessMu) => (
                  <button
                    key={guessMu}
                    type="button"
                    onClick={() => {
                      setPrismMysteryGuess(guessMu.toString());
                      setPrismMysteryResult(guessMu === prismMysteryTargetMu ? 'correct' : 'wrong');
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                      prismMysteryGuess === guessMu.toString()
                        ? prismMysteryResult === 'correct'
                          ? 'bg-emerald-600 text-white border-emerald-400'
                          : 'bg-rose-600 text-white border-rose-400'
                        : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-amber-400'
                    }`}
                  >
                    μ = {guessMu}
                  </button>
                ))}
                {prismMysteryResult === 'correct' && (
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> {tr('સાચું!', 'Correct!', 'सही!')}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Incidence Angle Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-sky-400" />
                {tr('આપાતકોણ (Angle of Incidence i):', 'Angle of Incidence (i):', 'आपतन कोण (i):')}
              </span>
              <span className="font-mono font-bold text-sky-300 tabular-nums">{prismIncidence}°</span>
            </div>
            <input
              type="range"
              min="28"
              max="75"
              step="1"
              value={prismIncidence}
              onChange={(e) => setPrismIncidence(Number(e.target.value))}
              className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
            />
          </div>
        </div>

        {/* Interactive Dual View: Ray Tracing SVG + Live i vs delta Graph */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          {/* Optical Prism Stage (7 cols) */}
          <div className="xl:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">
                {tr('પ્રિઝમ કિરણ આકૃતિ (A = 60°)', 'Optical Ray Tracing (A = 60°)', 'प्रिज्म किरण आरेख (A = 60°)')}
              </span>
              <span
                className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                  isAtMinDeviation
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                    : prismMetrics.tir
                    ? 'bg-rose-950 text-rose-300 border border-rose-700'
                    : 'bg-slate-950 text-slate-300 border border-slate-800'
                }`}
              >
                {isAtMinDeviation
                  ? tr('● ન્યૂનતમ વિચલન Dm પ્રાપ્ત!', '● Minimum Deviation Dm!', '● न्यूनतम विचलन Dm!')
                  : prismMetrics.tir
                  ? tr('▲ પૂર્ણ આંતરિક પરાવર્તન (TIR)', '▲ Total Internal Reflection', '▲ पूर्ण आंतरिक परावर्तन')
                  : tr('લાઈવ વક્રીભવન ચાલુ', 'Live Refraction Active', 'लाइव अपवर्तन चालू')}
              </span>
            </div>

            <div className="w-full bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
              <svg viewBox="0 0 400 220" className="w-full h-56">
                <defs>
                  <linearGradient id="prismGlass" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#0284c7" stopOpacity="0.08" />
                  </linearGradient>
                </defs>

                {/* Optical Bench Grid */}
                <line x1="0" y1="205" x2="400" y2="205" stroke="#1e293b" strokeWidth="1.5" />

                {/* Extended Incident & Emergent Lines for Deviation Angle delta */}
                <line x1={hit1X} y1={hit1Y} x2={320} y2={hit1Y - (startY - hit1Y) * 1.1} stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
                {!prismMetrics.tir && (
                  <line x1={210} y1={hit2Y - (endY - hit2Y) * 0.35} x2={hit2X} y2={hit2Y} stroke="#475569" strokeWidth="1" strokeDasharray="4,4" />
                )}

                {/* Glass Prism Triangle (60 deg) */}
                <polygon points="200,32 108,195 292,195" fill="url(#prismGlass)" stroke="#38bdf8" strokeWidth="2.2" />
                <text x="200" y="54" fill="#bae6fd" fontSize="11" fontWeight="bold" textAnchor="middle">A=60°</text>

                {/* Surface Normals */}
                <line x1={hit1X - 35} y1={hit1Y - 20} x2={hit1X + 35} y2={hit1Y + 20} stroke="#64748b" strokeWidth="1" strokeDasharray="3,3" />
                <line x1={hit2X - 35} y1={hit2Y + 20} x2={hit2X + 35} y2={hit2Y - 20} stroke="#64748b" strokeWidth="1" strokeDasharray="3,3" />

                {/* Incident Ray */}
                <line
                  x1={startX}
                  y1={startY}
                  x2={hit1X}
                  y2={hit1Y}
                  stroke={prismDispersionMode === 'white' ? '#f8fafc' : '#fbbf24'}
                  strokeWidth="3"
                />
                <circle cx={hit1X} cy={hit1Y} r="3" fill="#fbbf24" />

                {/* Internal Refracted Ray(s) */}
                {prismDispersionMode === 'mono' ? (
                  <>
                    <line x1={hit1X} y1={hit1Y} x2={hit2X} y2={hit2Y} stroke="#fbbf24" strokeWidth="2.5" strokeDasharray={prismMetrics.tir ? '4,3' : undefined} />
                    <line x1={hit2X} y1={hit2Y} x2={endX} y2={endY} stroke={prismMetrics.tir ? '#f43f5e' : '#fbbf24'} strokeWidth="3" />
                  </>
                ) : (
                  <>
                    {/* Dispersion Rainbow Fan */}
                    {[
                      { color: '#ef4444', shift: -9 },
                      { color: '#f97316', shift: -5 },
                      { color: '#eab308', shift: -1 },
                      { color: '#22c55e', shift: 3 },
                      { color: '#3b82f6', shift: 7 },
                      { color: '#a855f7', shift: 12 },
                    ].map((band, idx) => (
                      <g key={idx}>
                        <line x1={hit1X} y1={hit1Y} x2={hit2X} y2={hit2Y + band.shift * 0.45} stroke={band.color} strokeWidth="2" opacity="0.9" />
                        <line x1={hit2X} y1={hit2Y + band.shift * 0.45} x2={endX} y2={endY + band.shift * 2.1} stroke={band.color} strokeWidth="2.4" opacity="0.95" />
                      </g>
                    ))}
                  </>
                )}

                {/* Live Angle Labels */}
                <text x={hit1X - 42} y={hit1Y - 6} fill="#38bdf8" fontSize="11" fontFamily="monospace" fontWeight="bold">i={prismIncidence}°</text>
                {!prismMetrics.tir && (
                  <>
                    <text x={hit2X + 16} y={hit2Y - 10} fill="#34d399" fontSize="11" fontFamily="monospace" fontWeight="bold">e={prismMetrics.e}°</text>
                    <rect x="260" y="20" width="128" height="32" rx="8" fill="#0f172a" stroke="#f59e0b" strokeOpacity="0.6" />
                    <text x="324" y="40" fill="#fbbf24" fontSize="12" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                      δ = {prismMetrics.delta}°
                    </text>
                  </>
                )}
              </svg>
            </div>

            {/* Live Metrics Row */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{tr('નિર્ગમન કોણ e:', 'Emergent e:', 'निर्गत कोण e:')}</span>
                <span className="font-mono font-bold text-emerald-300 tabular-nums">{prismMetrics.e}°</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{tr('વિચલનકોણ δ:', 'Deviation δ:', 'विचलन δ:')}</span>
                <span className="font-mono font-bold text-amber-300 tabular-nums">{prismMetrics.delta}°</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block">{tr('ન્યૂનતમ Dm:', 'Min Dm:', 'न्यूनतम Dm:')}</span>
                <span className="font-mono font-bold text-sky-300 tabular-nums">{theoreticalMinDev}°</span>
              </div>
            </div>
          </div>

          {/* Live i vs delta U-Curve Graph (5 cols) */}
          <div className="xl:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200">
                {tr('લાઈવ આલેખ: i વિરુદ્ધ δ (U-વક્ર)', 'Live Graph: Incidence (i) vs Deviation (δ)', 'लाइव ग्राफ: i बनाम δ')}
              </span>
              <span className="text-[11px] font-mono text-amber-300">
                {prismMysteryMode ? 'μ = ?' : `μ = ${prismMu.toFixed(2)}`}
              </span>
            </div>

            <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-2">
              <svg viewBox="0 0 260 175" className="w-full h-44">
                {/* Axes */}
                <line x1="34" y1="15" x2="34" y2="145" stroke="#475569" strokeWidth="1.5" />
                <line x1="34" y1="145" x2="245" y2="145" stroke="#475569" strokeWidth="1.5" />
                <text x="140" y="166" fill="#94a3b8" fontSize="9" textAnchor="middle">i (28° – 75°)</text>
                <text x="12" y="80" fill="#94a3b8" fontSize="9" transform="rotate(-90 12 80)" textAnchor="middle">δ (°)</text>

                {/* Theoretical U Curve */}
                <polyline
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2"
                  strokeOpacity="0.6"
                  points={prismCurveSamples
                    .map((p) => {
                      const gx = 34 + ((p.i - 28) / 47) * 205;
                      const gy = 145 - ((p.delta - 20) / 55) * 125;
                      return `${gx.toFixed(1)},${gy.toFixed(1)}`;
                    })
                    .join(' ')}
                />

                {/* Plotted Points */}
                {plottedPrismPoints.map((pt, idx) => {
                  const gx = 34 + ((pt.i - 28) / 47) * 205;
                  const gy = 145 - ((pt.delta - 20) / 55) * 125;
                  return <circle key={idx} cx={gx} cy={gy} r="3" fill="#10b981" />;
                })}

                {/* Active Current Marker */}
                {!prismMetrics.tir && (
                  <circle
                    cx={34 + ((prismIncidence - 28) / 47) * 205}
                    cy={145 - ((prismMetrics.delta - 20) / 55) * 125}
                    r="5.5"
                    fill="#fbbf24"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                )}
              </svg>
            </div>

            <button
              type="button"
              onClick={handlePlotPrismPoint}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('આલેખ & અવલોકન કોઠામાં નોંધો', 'Plot Point & Record Reading', 'ग्राफ और तालिका में दर्ज करें')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER B: TRAVELING MICROSCOPE LAB
  // -------------------------------------------------------------------------
  if (practicalId === 'glass_slab_refractive_index' || practicalId === 'liquid_refractive_index') {
    return (
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-200">
              {tr('માધ્યમ / નમૂનો પસંદ કરો:', 'Select Optical Medium:', 'माध्यम चुनें:')}
            </span>
            <div className="flex gap-2 flex-wrap">
              {MICROSCOPE_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setMicroSampleId(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                    microSampleId === s.id
                      ? 'bg-sky-600 text-white border-sky-400'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tr(s.gu, s.en, s.hi)} (μ={s.mu})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-200 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-sky-400" />
                {tr('માઇક્રોસ્કોપ ફોકસ ઊંચાઈ (Vernier Height Z):', 'Microscope Vertical Focus Z:', 'माइक्रोस्कोप ऊँचाई Z:')}
              </span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">{microFocusZ.toFixed(3)} cm</span>
            </div>
            <input
              type="range"
              min="1.00"
              max="4.60"
              step="0.005"
              value={microFocusZ}
              onChange={(e) => setMicroFocusZ(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <button type="button" onClick={() => setMicroFocusZ(r1True)} className="hover:text-sky-300 cursor-pointer">
                R₁ Ink: {r1True.toFixed(3)}cm
              </button>
              <button type="button" onClick={() => setMicroFocusZ(r2True)} className="hover:text-amber-300 cursor-pointer">
                R₂ Raised: {r2True.toFixed(3)}cm
              </button>
              <button type="button" onClick={() => setMicroFocusZ(r3True)} className="hover:text-emerald-300 cursor-pointer">
                R₃ Top: {r3True.toFixed(3)}cm
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Eyepiece Crosswire View (5 cols) */}
          <div className="md:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col items-center space-y-3">
            <div className="text-xs font-bold text-slate-200">
              {tr('આઈપીસ ક્રોસવાયર વ્યૂ (Eyepiece Focus)', 'Eyepiece Crosswire View', 'आईपीस क्रॉसवायर दृश्य')}
            </div>

            <div className="relative w-44 h-44 rounded-full bg-amber-50 border-4 border-slate-700 shadow-inner overflow-hidden flex items-center justify-center">
              {/* Target Content blurred until sharp */}
              <div
                style={{ filter: `blur(${blurPx}px)` }}
                className="transition-all duration-100 flex items-center justify-center"
              >
                {activeFocusTarget === 'R3' ? (
                  <div className="grid grid-cols-3 gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <div className="w-2 h-2 rounded-full bg-amber-600" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-2 h-2 rounded-full bg-amber-600" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  </div>
                ) : (
                  <span className="text-3xl font-black text-sky-800 select-none">✕</span>
                )}
              </div>

              {/* Sharp Crosswires always crisp */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-slate-900/80 pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-slate-900/80 pointer-events-none" />
            </div>

            <div
              className={`text-xs font-bold px-3 py-1 rounded-lg ${
                isSharpFocus ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              {isSharpFocus
                ? tr(`● તીક્ષ્ણ ફોકસ (${activeFocusTarget})`, `● Sharp Focus (${activeFocusTarget})`, `● स्पष्ट फोकस (${activeFocusTarget})`)
                : tr('○ ફોકસ ઝાંખું છે — સ્લાઇડર ફેરવો', '○ Out of focus — adjust height Z', '○ धुंधला — ऊँचाई Z समायोजित करें')}
            </div>
          </div>

          {/* Readings & Vernier Decomposition (7 cols) */}
          <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
              <span className="text-slate-300 font-semibold">{tr('વર્નિયર સ્કેલ રીડિંગ (LC = 0.001 cm):', 'Vernier Scale Readout (LC = 0.001 cm):', 'वर्नियर स्केल पाठ्यांक:')}</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                MSR {mainScaleReading} + (VSD {vernierDivs} × 0.001) = {microFocusZ.toFixed(3)} cm
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">R₁ (Ink Dot)</span>
                <span className="font-mono font-bold text-sky-300 text-sm tabular-nums">{r1True.toFixed(3)} cm</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">R₂ (Raised)</span>
                <span className="font-mono font-bold text-amber-300 text-sm tabular-nums">{r2True.toFixed(3)} cm</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[11px] text-slate-400 block">R₃ (Lycopodium)</span>
                <span className="font-mono font-bold text-emerald-300 text-sm tabular-nums">{r3True.toFixed(3)} cm</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">{tr('વાસ્તવિક ઊંડાઈ (R₃ - R₁):', 'Real Depth (R₃ - R₁):', 'वास्तविक गहराई:')}</span>
                <span className="text-slate-100 font-bold tabular-nums">{(r3True - r1True).toFixed(3)} cm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{tr('આભાસી ઊંડાઈ (R₃ - R₂):', 'Apparent Depth (R₃ - R₂):', 'आभासी गहराई:')}</span>
                <span className="text-slate-100 font-bold tabular-nums">{(r3True - r2True).toFixed(3)} cm</span>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-1.5 text-sm">
                <span className="text-amber-300 font-bold">μ = (R₃ - R₁) / (R₃ - R₂):</span>
                <span className="text-emerald-400 font-extrabold tabular-nums">{activeMicroSample.mu.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onRecordReading({
                  [tr('માધ્યમ', 'Sample', 'माध्यम')]: tr(activeMicroSample.gu, activeMicroSample.en, activeMicroSample.hi),
                  'R₁ (cm)': r1True.toFixed(3),
                  'R₂ (cm)': r2True.toFixed(3),
                  'R₃ (cm)': r3True.toFixed(3),
                  'μ': activeMicroSample.mu.toFixed(2),
                })
              }
              className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('માઇક્રોસ્કોપ રીડિંગ નોંધો', 'Record Microscope Reading', 'माइक्रोस्कोप रीडिंग दर्ज करें')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER C: LENSES & MIRRORS RAY DIAGRAM BENCH
  // -------------------------------------------------------------------------
  const centerX = 210;
  const axisY = 120;
  const scalePxPerCm = 2.6;
  const objX = centerX - objectDistU * scalePxPerCm;
  const objTopY = axisY - 38;
  const imgX = opticsResult.atInfinity ? 395 : centerX + opticsResult.v * scalePxPerCm;
  const imgHeightPx = Math.max(-58, Math.min(58, 38 * opticsResult.m));
  const imgTipY = axisY - imgHeightPx;
  const fPx = benchFocalLength * scalePxPerCm;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('વસ્તુ અંતર u:', 'Object Distance u:', 'वस्तु दूरी u:')}</span>
            <span className="font-mono font-bold text-rose-300 tabular-nums">{objectDistU} cm</span>
          </div>
          <input
            type="range"
            min="8"
            max="60"
            step="1"
            value={objectDistU}
            onChange={(e) => setObjectDistU(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-rose-400"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('કેન્દ્રલંબાઈ f:', 'Focal Length f:', 'फोकस दूरी f:')}</span>
            <span className="font-mono font-bold text-sky-300 tabular-nums">{benchFocalLength} cm</span>
          </div>
          <input
            type="range"
            min="10"
            max="25"
            step="1"
            value={benchFocalLength}
            onChange={(e) => setBenchFocalLength(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('આંખ હલાવી લંબન ચકાસો:', 'Eye Parallax Check:', 'लंबन जांच (Parallax):')}</span>
            <span className="font-mono font-bold text-amber-300 tabular-nums">{eyeParallaxOffset} mm</span>
          </div>
          <input
            type="range"
            min="-10"
            max="10"
            step="1"
            value={eyeParallaxOffset}
            onChange={(e) => setEyeParallaxOffset(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
          />
        </div>
      </div>

      {/* Live Ray Diagram SVG */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">
            {tr('લાઈવ કિરણ આકૃતિ અને ઓપ્ટિકલ બેન્ચ (Interactive Ray Tracing)', 'Interactive Ray Diagram & Optical Bench', 'लाइव किरण आरेख और ऑप्टिकल बेंच')}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded font-semibold ${
              opticsResult.isReal
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                : 'bg-amber-950 text-amber-300 border border-amber-700'
            }`}
          >
            {opticsResult.atInfinity
              ? tr('પ્રતિબિંબ અનંત અંતરે', 'Image at Infinity', 'अनंत पर प्रतिबिंब')
              : opticsResult.isReal
              ? tr('વાસ્તવિક અને ઊલટું પ્રતિબિંબ', 'Real & Inverted Image', 'वास्तविक व उल्टा प्रतिबिंब')
              : tr('આભાસી અને ચત્તું પ્રતિબિંબ', 'Virtual & Erect Image', 'आभासी व सीधा प्रतिबिंब')}
          </span>
        </div>

        <div className="w-full bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
          <svg viewBox="0 0 420 230" className="w-full h-60">
            {/* Principal Axis */}
            <line x1="10" y1={axisY} x2="410" y2={axisY} stroke="#475569" strokeWidth="1.5" strokeDasharray="4,4" />

            {/* Focal & 2F Markers */}
            {[-2, -1, 1, 2].map((mult) => {
              const mx = centerX + mult * fPx;
              if (mx < 15 || mx > 405) return null;
              return (
                <g key={mult}>
                  <circle cx={mx} cy={axisY} r="2.8" fill="#38bdf8" />
                  <text x={mx} y={axisY + 14} fill="#94a3b8" fontSize="9" textAnchor="middle">
                    {Math.abs(mult) === 1 ? 'F' : '2F'}
                  </text>
                </g>
              );
            })}

            {/* Optical Element (Lens or Mirror) */}
            {isConvexLens && (
              <path
                d={`M ${centerX} 38 Q ${centerX + 20} ${axisY} ${centerX} 202 Q ${centerX - 20} ${axisY} ${centerX} 38 Z`}
                fill="#0284c735"
                stroke="#38bdf8"
                strokeWidth="2"
              />
            )}
            {isConcaveLens && (
              <path
                d={`M ${centerX - 10} 38 Q ${centerX + 4} ${axisY} ${centerX - 10} 202 L ${centerX + 10} 202 Q ${centerX - 4} ${axisY} ${centerX + 10} 38 Z`}
                fill="#0284c735"
                stroke="#38bdf8"
                strokeWidth="2"
              />
            )}
            {isConcaveMirror && (
              <path
                d={`M ${centerX - 8} 38 Q ${centerX + 16} ${axisY} ${centerX - 8} 202`}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="4"
              />
            )}
            {isConvexMirror && (
              <path
                d={`M ${centerX + 8} 38 Q ${centerX - 16} ${axisY} ${centerX + 8} 202`}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="4"
              />
            )}

            {/* Ray 1: Parallel from Object Top -> Lens/Mirror -> Focal */}
            <line x1={objX} y1={objTopY} x2={centerX} y2={objTopY} stroke="#fbbf24" strokeWidth="1.8" />
            {!opticsResult.atInfinity && (
              <line
                x1={centerX}
                y1={objTopY}
                x2={Math.max(15, Math.min(405, imgX))}
                y2={imgTipY + eyeParallaxOffset * 0.4}
                stroke="#fbbf24"
                strokeWidth="1.8"
                strokeDasharray={!opticsResult.isReal ? '4,3' : undefined}
              />
            )}

            {/* Ray 2: Through Optical Center / Pole */}
            {!opticsResult.atInfinity && (
              <line
                x1={objX}
                y1={objTopY}
                x2={Math.max(15, Math.min(405, imgX))}
                y2={imgTipY + eyeParallaxOffset * 0.4}
                stroke="#34d399"
                strokeWidth="1.5"
                strokeDasharray={!opticsResult.isReal ? '4,3' : undefined}
              />
            )}

            {/* Object Pin */}
            <line x1={objX} y1={axisY} x2={objX} y2={objTopY} stroke="#f43f5e" strokeWidth="3.5" />
            <polygon points={`${objX},${objTopY - 7} ${objX - 4},${objTopY + 2} ${objX + 4},${objTopY + 2}`} fill="#f43f5e" />
            <text x={objX} y={axisY + 24} fill="#fda4af" fontSize="9.5" textAnchor="middle" fontWeight="bold">
              u={objectDistU}
            </text>

            {/* Formed Image Pin */}
            {!opticsResult.atInfinity && imgX > 10 && imgX < 410 && (
              <g>
                <line
                  x1={imgX}
                  y1={axisY}
                  x2={imgX}
                  y2={imgTipY + eyeParallaxOffset * 0.4}
                  stroke="#10b981"
                  strokeWidth="3.5"
                  strokeDasharray={!opticsResult.isReal ? '3,2' : undefined}
                />
                <circle cx={imgX} cy={imgTipY + eyeParallaxOffset * 0.4} r="3.5" fill="#10b981" />
                <text x={imgX} y={axisY + 24} fill="#6ee7b7" fontSize="9.5" textAnchor="middle" fontWeight="bold">
                  v={Math.abs(opticsResult.v)}
                </text>
              </g>
            )}
          </svg>
        </div>

        {/* Bottom Readout Cards & Record Button */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block">{tr('પ્રતિબિંબ અંતર v:', 'Image Dist v:', 'प्रतिबिंब दूरी v:')}</span>
            <span className="font-mono font-bold text-emerald-300 tabular-nums">
              {opticsResult.atInfinity ? '∞' : `${opticsResult.v} cm`}
            </span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block">{tr('મોટવણી m:', 'Magnification m:', 'आवर्धन m:')}</span>
            <span className="font-mono font-bold text-sky-300 tabular-nums">{opticsResult.m}×</span>
          </div>
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block">{tr('કેન્દ્રલંબાઈ f:', 'Focal Length f:', 'फोकस दूरी f:')}</span>
            <span className="font-mono font-bold text-amber-300 tabular-nums">{benchFocalLength} cm</span>
          </div>
          <button
            type="button"
            onClick={() =>
              onRecordReading({
                'u (cm)': objectDistU,
                'v (cm)': opticsResult.atInfinity ? '∞' : Math.abs(opticsResult.v),
                'f (cm)': benchFocalLength,
                'm': opticsResult.m,
              })
            }
            className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 p-2.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('રીડિંગ નોંધો', 'Record', 'दर्ज करें')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
