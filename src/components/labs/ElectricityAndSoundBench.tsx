/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sliders,
  Plus,
  CheckCircle2,
  Zap,
  Activity,
  Sparkles,
  Binary,
  Radio,
} from 'lucide-react';
import { AnalogMeter } from '../common/AnalogMeter';
import { useLanguage } from '../../context/LanguageContext';

interface ElectricityAndSoundBenchProps {
  practicalId: string;
  isPowerOn: boolean;
  onRecordReading: (reading: Record<string, number | string>) => void;
}

export const ElectricityAndSoundBench: React.FC<ElectricityAndSoundBenchProps> = ({
  practicalId,
  isPowerOn,
  onRecordReading,
}) => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [showMicroscopicParticles, setShowMicroscopicParticles] = useState<boolean>(true);

  // =========================================================================
  // 1. POTENTIOMETER (EMF & INTERNAL RESISTANCE) + METER BRIDGE SERIES/PARALLEL
  // =========================================================================
  const [potActiveCell, setPotActiveCell] = useState<'E1' | 'E2'>('E1');
  const [potJockey, setPotJockey] = useState<number>(65.4);
  const leclancheNull = 65.4;
  const daniellNull = 48.8;

  const [potIntR, setPotIntR] = useState<number>(5.0);
  const [potIntShuntClosed, setPotIntShuntClosed] = useState<boolean>(false);
  const [potIntJockey, setPotIntJockey] = useState<number>(75.0);
  const potOpenNull = 75.0;
  const potClosedNull = useMemo(() => Number(((potOpenNull * potIntR) / (potIntR + 1.8)).toFixed(1)), [potIntR]);
  const calcInternalR = useMemo(() => {
    if (!potIntShuntClosed || potIntJockey <= 0) return 0;
    return Number((potIntR * ((potOpenNull - potIntJockey) / potIntJockey)).toFixed(2));
  }, [potIntR, potIntShuntClosed, potIntJockey]);

  const [mbComboMode, setMbComboMode] = useState<'series' | 'parallel'>('series');
  const [mbR1, setMbR1] = useState<number>(3.0);
  const [mbR2, setMbR2] = useState<number>(6.0);
  const [mbKnownR, setMbKnownR] = useState<number>(5.0);
  const [mbJockey, setMbJockey] = useState<number>(50.0);
  const mbEqR = mbComboMode === 'series' ? mbR1 + mbR2 : (mbR1 * mbR2) / Math.max(0.5, mbR1 + mbR2);
  const mbTargetNull = useMemo(() => Number(((100 * mbKnownR) / (mbKnownR + mbEqR)).toFixed(1)), [mbKnownR, mbEqR]);

  // =========================================================================
  // 2. GALVANOMETER HALF-DEFLECTION & CONVERSION
  // =========================================================================
  const [galvRBox, setGalvRBox] = useState<number>(4500);
  const [galvShuntKey, setGalvShuntKey] = useState<boolean>(false);
  const [galvShuntS, setGalvShuntS] = useState<number>(75);
  const galvInternalG = 75;
  const galvFullTheta = useMemo(() => {
    const k = 0.00002;
    const current = 2.0 / (galvRBox + galvInternalG);
    return Math.min(30, Math.round(current / k));
  }, [galvRBox]);
  const galvDeflection = galvShuntKey ? Math.round(galvFullTheta / 2) : galvFullTheta;

  const [convTargetRange, setConvTargetRange] = useState<number>(3.0);
  const [convInputVal, setConvInputVal] = useState<number>(1.5);
  const galvIg = 0.0006;
  const convSeriesR = Math.round(convTargetRange / galvIg - galvInternalG);
  const convShuntS = Number(((galvIg * galvInternalG) / Math.max(0.1, convTargetRange - galvIg)).toFixed(4));

  // =========================================================================
  // 3. SONOMETER STANDING WAVE CANVAS STATE
  // =========================================================================
  const [sonoForkFreq, setSonoForkFreq] = useState<number>(256);
  const [sonoMass, setSonoMass] = useState<number>(1.5);
  const [sonoLength, setSonoLength] = useState<number>(28.0);
  const sonoCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const sonoResonantLength = useMemo(() => {
    const mu = 0.0016;
    const resMeters = (1 / (2 * sonoForkFreq)) * Math.sqrt((sonoMass * 9.8) / mu);
    return Number((resMeters * 100).toFixed(1));
  }, [sonoForkFreq, sonoMass]);
  const sonoError = Math.abs(sonoLength - sonoResonantLength);
  const isSonoResonant = sonoError < 1.0 && isPowerOn;

  useEffect(() => {
    if (practicalId !== 'sonometer_frequency') return;
    const canvas = sonoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let phase = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const midY = h * 0.56;

      // Wooden Sonometer Resonance Box
      ctx.fillStyle = '#451a03';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(24, midY + 18, w - 70, 52, 8);
      ctx.fill();
      ctx.stroke();

      // Pulley & Hanging Mass
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w - 32, midY + 14, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(w - 44, midY + 46, 24, 24);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`${sonoMass}kg`, w - 42, midY + 62);

      // Knife Edge Bridges
      const leftBridgeX = 60;
      const bridgeSpanPx = ((sonoLength - 10) / 60) * (w - 170) + 55;
      const rightBridgeX = leftBridgeX + bridgeSpanPx;

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(leftBridgeX - 8, midY + 18);
      ctx.lineTo(leftBridgeX, midY);
      ctx.lineTo(leftBridgeX + 8, midY + 18);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(rightBridgeX - 8, midY + 18);
      ctx.lineTo(rightBridgeX, midY);
      ctx.lineTo(rightBridgeX + 8, midY + 18);
      ctx.fill();

      // Vibrating Steel Wire Standing Wave
      const amp = !isPowerOn ? 0 : isSonoResonant ? 24 : Math.max(2, 16 / (1 + sonoError * 0.8));
      phase += isPowerOn ? 0.28 : 0;

      ctx.strokeStyle = isSonoResonant ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(30, midY);
      ctx.lineTo(leftBridgeX, midY);

      const segs = 60;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const x = leftBridgeX + t * (rightBridgeX - leftBridgeX);
        const y = midY + Math.sin(t * Math.PI) * amp * Math.sin(phase);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w - 32, midY);
      ctx.stroke();

      // V-Shaped Paper Rider (flutters & flies off at resonance!)
      const midSpanX = (leftBridgeX + rightBridgeX) / 2;
      const riderJumpY = isSonoResonant ? -34 - Math.abs(Math.sin(phase * 0.5)) * 12 : Math.sin(phase) * amp * 0.6;
      const riderRot = isSonoResonant ? phase * 0.25 : 0;

      ctx.save();
      ctx.translate(midSpanX, midY + riderJumpY - 4);
      ctx.rotate(riderRot);
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = isSonoResonant ? '#fde047' : '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-7, 8);
      ctx.lineTo(0, -6);
      ctx.lineTo(7, 8);
      ctx.stroke();
      ctx.restore();

      frameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frameId);
  }, [practicalId, sonoLength, sonoMass, isSonoResonant, isPowerOn, sonoError]);

  // =========================================================================
  // 4. P-N JUNCTION & ZENER DIODE (PARTICLE + LIVE I-V CURVE)
  // =========================================================================
  const [diodeMode, setDiodeMode] = useState<'forward' | 'reverse'>(
    practicalId === 'zener_diode' ? 'reverse' : 'forward'
  );
  const [diodeMaterial, setDiodeMaterial] = useState<'si' | 'ge'>('si');
  const [diodeVoltage, setDiodeVoltage] = useState<number>(
    practicalId === 'zener_diode' ? 5.6 : 0.72
  );
  const kneeV = diodeMaterial === 'si' ? 0.7 : 0.3;
  const zenerBreakdownV = 5.6;

  const diodeCurrent = useMemo(() => {
    if (!isPowerOn) return 0;
    if (diodeMode === 'forward') {
      if (diodeVoltage < kneeV) return Number((diodeVoltage * 0.45).toFixed(2));
      return Number(Math.min(32, 0.5 + (Math.exp((diodeVoltage - kneeV) * 8) - 1) * 1.4).toFixed(2));
    } else {
      if (practicalId === 'zener_diode') {
        if (diodeVoltage < zenerBreakdownV) return Number((diodeVoltage * 0.15).toFixed(2));
        return Number(Math.min(40, (diodeVoltage - zenerBreakdownV) * 18 + 1.2).toFixed(2));
      }
      if (diodeVoltage < 24) return Number((diodeVoltage * 0.1).toFixed(2));
      return Number(((diodeVoltage - 24) * 12 + 2.4).toFixed(2));
    }
  }, [isPowerOn, diodeMode, diodeVoltage, kneeV, practicalId]);

  const depletionWidthPx = useMemo(() => {
    if (diodeMode === 'forward') {
      return Math.max(8, 36 - (diodeVoltage / 1.2) * 28);
    }
    return Math.min(72, 36 + diodeVoltage * 1.6);
  }, [diodeMode, diodeVoltage]);

  // -------------------------------------------------------------------------
  // RENDER 1: POTENTIOMETER & METER BRIDGE SERIES/PARALLEL
  // -------------------------------------------------------------------------
  if (
    practicalId === 'potentiometer_emf' ||
    practicalId === 'potentiometer_internal_res' ||
    practicalId === 'meter_bridge_series_parallel'
  ) {
    const isPotEmf = practicalId === 'potentiometer_emf';
    const isPotInt = practicalId === 'potentiometer_internal_res';
    const currentJockey = isPotEmf ? potJockey : isPotInt ? potIntJockey : mbJockey;
    const setCurrentJockey = isPotEmf ? setPotJockey : isPotInt ? setPotIntJockey : setMbJockey;
    const targetNull = isPotEmf
      ? potActiveCell === 'E1'
        ? leclancheNull
        : daniellNull
      : isPotInt
      ? potIntShuntClosed
        ? potClosedNull
        : potOpenNull
      : mbTargetNull;

    const deflection = !isPowerOn ? 0 : Math.max(-30, Math.min(30, Number(((currentJockey - targetNull) * 3.2).toFixed(1))));
    const isNull = isPowerOn && Math.abs(currentJockey - targetNull) < 0.35;

    return (
      <div className="space-y-5">
        {/* Controls Header */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {isPotEmf && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPotActiveCell('E1')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    potActiveCell === 'E1' ? 'bg-sky-600 text-white border-sky-400' : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {tr('લેક્લાન્સે કોષ (E₁)', 'Leclanché Cell (E₁)', 'लेक्लांशी सेल (E₁)')}
                </button>
                <button
                  type="button"
                  onClick={() => setPotActiveCell('E2')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    potActiveCell === 'E2' ? 'bg-teal-600 text-white border-teal-400' : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {tr('ડેનિયલ કોષ (E₂)', 'Daniell Cell (E₂)', 'डेनियल सेल (E₂)')}
                </button>
              </div>
            )}

            {isPotInt && (
              <div className="flex items-center gap-3 flex-wrap">
                <select
                  value={potIntR}
                  onChange={(e) => setPotIntR(Number(e.target.value))}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-amber-300 font-bold"
                >
                  {[2, 5, 10, 20].map((v) => (
                    <option key={v} value={v}>R = {v} Ω</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setPotIntShuntClosed(!potIntShuntClosed)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    potIntShuntClosed ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                  }`}
                >
                  {potIntShuntClosed
                    ? tr('કળ K₂ બંધ (શંટ ચાલુ l₂)', 'Key K₂ Closed (l₂)', 'कुंजी K₂ बंद (l₂)')
                    : tr('કળ K₂ ખુલ્લી (મુક્ત l₁)', 'Key K₂ Open (l₁)', 'कुंजी K₂ खुली (l₁)')}
                </button>
              </div>
            )}

            {!isPotEmf && !isPotInt && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setMbComboMode('series')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    mbComboMode === 'series' ? 'bg-sky-600 text-white border-sky-400' : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {tr('શ્રેણી (Rs = r₁ + r₂)', 'Series (Rs = r₁ + r₂)', 'श्रेणीक्रम (Rs)')}
                </button>
                <button
                  type="button"
                  onClick={() => setMbComboMode('parallel')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    mbComboMode === 'parallel' ? 'bg-teal-600 text-white border-teal-400' : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {tr('સમાંતર (Rp)', 'Parallel (Rp)', 'समानांतर (Rp)')}
                </button>
                <span className="text-xs font-mono text-amber-300 ml-2">
                  r₁={mbR1}Ω, r₂={mbR2}Ω → Req={mbEqR.toFixed(2)}Ω
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowMicroscopicParticles(!showMicroscopicParticles)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                showMicroscopicParticles
                  ? 'bg-indigo-950 text-indigo-300 border-indigo-700'
                  : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}
            >
              {showMicroscopicParticles
                ? tr('⚡ ઇલેક્ટ્રોન પ્રવાહ: ચાલુ', '⚡ Electron Flow: ON', '⚡ इलेक्ट्रॉन प्रवाह: चालू')
                : tr('⚡ ઇલેક્ટ્રોન પ્રવાહ: બંધ', '⚡ Electron Flow: OFF', '⚡ इलेक्ट्रॉन प्रवाह: बंद')}
            </button>
          </div>

          {!isPotEmf && !isPotInt && (
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">r₁ (Ω)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={mbR1}
                  onChange={(e) => setMbR1(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">r₂ (Ω)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={mbR2}
                  onChange={(e) => setMbR2(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Known R (Ω)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={mbKnownR}
                  onChange={(e) => setMbKnownR(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 font-mono text-slate-100"
                />
              </div>
            </div>
          )}

          {/* Jockey Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-200">{tr('જોકી પોઝિશન (Jockey Position l):', 'Jockey Position (l):', 'जॉकी स्थिति (l):')}</span>
              <span className="font-mono font-bold text-sky-300 tabular-nums">{currentJockey.toFixed(1)} cm</span>
            </div>
            <input
              type="range"
              min="5"
              max="95"
              step="0.1"
              value={currentJockey}
              onChange={(e) => setCurrentJockey(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
            />
          </div>
        </div>

        {/* Visual Wooden Board + Live Galvanometer Dial */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            {/* Wooden Board SVG */}
            <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-2">
              <svg viewBox="0 0 440 160" className="w-full h-40">
                {/* Teak Wood Board */}
                <rect x="14" y="16" width="412" height="128" rx="10" fill="#451a03" stroke="#92400e" strokeWidth="2" />
                {/* Brass L-strips */}
                <rect x="26" y="28" width="40" height="14" rx="2" fill="#f59e0b" />
                <rect x="374" y="28" width="40" height="14" rx="2" fill="#f59e0b" />
                <rect x="165" y="28" width="110" height="14" rx="2" fill="#f59e0b" />
                {/* Meter Scale Ruler */}
                <rect x="46" y="108" width="348" height="20" fill="#fef3c7" stroke="#d97706" rx="2" />
                {[0, 20, 40, 60, 80, 100].map((cm) => {
                  const x = 46 + (cm / 100) * 348;
                  return (
                    <g key={cm}>
                      <line x1={x} y1="108" x2={x} y2="115" stroke="#0f172a" strokeWidth="1.2" />
                      <text x={x} y="125" fontSize="8" fill="#0f172a" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
                        {cm}
                      </text>
                    </g>
                  );
                })}
                {/* Resistance / Potentiometer Wire */}
                <line x1="46" y1="88" x2="394" y2="88" stroke="#cbd5e1" strokeWidth="3" />
                {/* Microscopic Electron Dots */}
                {showMicroscopicParticles && isPowerOn && !isNull && (
                  <>
                    {[0.15, 0.35, 0.55, 0.75, 0.9].map((frac, idx) => (
                      <circle key={idx} cx={46 + frac * 348} cy="88" r="2.8" fill="#38bdf8" />
                    ))}
                  </>
                )}
                {/* Sliding Jockey */}
                {(() => {
                  const jx = 46 + (currentJockey / 100) * 348;
                  return (
                    <g>
                      <line x1={jx} y1="54" x2={jx} y2="88" stroke="#fbbf24" strokeWidth="3" />
                      <polygon points={`${jx},88 ${jx - 5},78 ${jx + 5},78`} fill={isNull ? '#10b981' : '#fbbf24'} />
                      <circle cx={jx} cy="52" r="7" fill={isNull ? '#10b981' : '#0284c7'} stroke="#ffffff" strokeWidth="1.5" />
                    </g>
                  );
                })()}
              </svg>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className={`px-3 py-1.5 rounded-xl font-bold ${isNull ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-950 text-slate-300 border border-slate-800'}`}>
                {isNull
                  ? tr(`✅ શૂન્ય આવર્તન (Null Point) l = ${currentJockey.toFixed(1)} cm!`, `✅ Null Point Found at l = ${currentJockey.toFixed(1)} cm!`, `✅ शून्य विक्षेप बिंदु l = ${currentJockey.toFixed(1)} cm!`)
                  : deflection < 0
                  ? tr('⬅️ ડાબી બાજુ આવર્તન — જોકી જમણે ખસેડો', '⬅️ Left Deflection — Slide Jockey Right', '⬅️ बायां विक्षेप — जॉकी दाएँ सरकाएँ')
                  : tr('➡️ જમણી બાજુ આવર્તન — જોકી ડાબે ખસેડો', '➡️ Right Deflection — Slide Jockey Left', '➡️ दायां विक्षेप — जॉकी बाएँ सरकाएँ')}
              </div>

              <button
                type="button"
                onClick={() =>
                  onRecordReading(
                    isPotEmf
                      ? { Cell: potActiveCell, 'l (cm)': currentJockey.toFixed(1), 'E1/E2': Number((leclancheNull / daniellNull).toFixed(2)) }
                      : isPotInt
                      ? { 'R (Ω)': potIntR, 'l (cm)': currentJockey.toFixed(1), 'r (Ω)': calcInternalR }
                      : { Mode: mbComboMode, 'Req (Ω)': mbEqR.toFixed(2), 'l (cm)': currentJockey.toFixed(1) }
                  )
                }
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{tr('રીડિંગ નોંધો', 'Record Reading', 'रीडिंग दर्ज करें')}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-4 flex justify-center">
            <AnalogMeter
              type="galvanometer"
              value={deflection}
              maxValue={30}
              unit="div"
              label="G"
              gujaratiLabel={tr('ગેલ્વેનોમીટર (30-0-30)', 'Galvanometer (30-0-30)', 'गैल्वेनोमीटर (30-0-30)')}
              isCircuitClosed={isPowerOn}
            />
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER 2: GALVANOMETER RESISTANCE & CONVERSION (DUAL ANALOG METERS)
  // -------------------------------------------------------------------------
  if (
    practicalId === 'galvanometer_resistance' ||
    practicalId === 'galvanometer_to_voltmeter' ||
    practicalId === 'galvanometer_to_ammeter'
  ) {
    const isHalfDef = practicalId === 'galvanometer_resistance';
    const isVolt = practicalId === 'galvanometer_to_voltmeter';

    return (
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
          {isHalfDef ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs items-end">
              <div>
                <label className="text-slate-300 font-bold block mb-1">High Resistance Box R (Ω)</label>
                <input
                  type="number"
                  step="500"
                  value={galvRBox}
                  onChange={(e) => setGalvRBox(Math.max(500, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 font-mono text-slate-100"
                />
              </div>
              <div>
                <label className="text-slate-300 font-bold block mb-1">Shunt Resistance S (Ω)</label>
                <input
                  type="number"
                  value={galvShuntS}
                  onChange={(e) => setGalvShuntS(Math.max(5, Number(e.target.value)))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 font-mono text-slate-100"
                />
              </div>
              <button
                type="button"
                onClick={() => setGalvShuntKey(!galvShuntKey)}
                className={`py-2 px-3 rounded-xl font-bold border cursor-pointer ${
                  galvShuntKey ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                }`}
              >
                {galvShuntKey
                  ? tr('શંટ કળ K₂ બંધ (θ/2)', 'Shunt K₂ Closed (θ/2)', 'शंट कुंजी K₂ बंद (θ/2)')
                  : tr('શંટ કળ K₂ ખુલ્લી (θ)', 'Shunt K₂ Open (θ)', 'शंट कुंजी K₂ खुली (θ)')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-slate-300">{tr('ઇચ્છિત રેન્જ (Target Range):', 'Target Meter Range:', 'लक्षित परास (Range):')}</span>
                  <span className="font-mono text-amber-300 font-bold">0 – {convTargetRange} {isVolt ? 'V' : 'A'}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={convTargetRange}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setConvTargetRange(next);
                    if (convInputVal > next) setConvInputVal(next);
                  }}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-slate-300">{tr('ચકાસણી ઇનપુટ:', 'Test Input Signal:', 'परीक्षण इनपुट:')}</span>
                  <span className="font-mono text-sky-300 font-bold">{convInputVal.toFixed(1)} {isVolt ? 'V' : 'A'}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={convTargetRange}
                  step="0.1"
                  value={convInputVal}
                  onChange={(e) => setConvInputVal(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 flex justify-center">
            {isHalfDef ? (
              <AnalogMeter
                type="galvanometer"
                value={galvDeflection}
                maxValue={30}
                unit="div"
                label="G"
                gujaratiLabel={tr('ગેલ્વેનોમીટર આવર્તન (θ)', 'Galvanometer Deflection', 'गैल्वेनोमीटर विक्षेप')}
                isCircuitClosed={isPowerOn}
              />
            ) : (
              <AnalogMeter
                type={isVolt ? 'voltmeter' : 'ammeter'}
                value={convInputVal}
                maxValue={convTargetRange}
                unit={isVolt ? 'V' : 'A'}
                label={isVolt ? 'V' : 'A'}
                gujaratiLabel={isVolt ? tr('રૂપાંતરિત વોલ્ટમીટર', 'Converted Voltmeter', 'रूपांतरित वोल्टमीटर') : tr('રૂપાંતરિત એમીટર', 'Converted Ammeter', 'रूपांतरित अमीटर')}
                isCircuitClosed={isPowerOn}
              />
            )}
          </div>

          <div className="md:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs">
            <div className="font-bold text-slate-200">
              {isHalfDef
                ? tr('અર્ધ-આવર્તન ગણતરી (Half-Deflection Result):', 'Half-Deflection Calculation:', 'अर्ध-विक्षेप गणना:')
                : tr('મીટર રૂપાંતરણ પરિપથ ગણતરી (Conversion Formula):', 'Conversion Design Values:', 'रूपांतरण गणना:')}
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono space-y-1.5">
              {isHalfDef ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Deflection θ:</span>
                    <span className="text-amber-300 font-bold tabular-nums">{galvDeflection} div</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">G = (R · S) / (R - S):</span>
                    <span className="text-sky-300 font-bold tabular-nums">
                      {((galvRBox * galvShuntS) / Math.max(1, galvRBox - galvShuntS)).toFixed(1)} Ω
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{isVolt ? 'High Series R = (V/Ig) - G:' : 'Low Shunt S = (Ig·G)/(I - Ig):'}</span>
                    <span className="text-amber-300 font-bold tabular-nums">{isVolt ? `${convSeriesR} Ω (Series)` : `${convShuntS} Ω (Parallel)`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">G = 75 Ω, Ig = 600 μA:</span>
                    <span className="text-emerald-300 font-bold tabular-nums">
                      {convInputVal.toFixed(1)} {isVolt ? 'V' : 'A'}
                    </span>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onRecordReading(
                  isHalfDef
                    ? { 'R (Ω)': galvRBox, 'S (Ω)': galvShuntS, 'θ': galvDeflection, 'G (Ω)': Number(((galvRBox * galvShuntS) / Math.max(1, galvRBox - galvShuntS)).toFixed(1)) }
                    : { Range: `0-${convTargetRange}${isVolt ? 'V' : 'A'}`, [isVolt ? 'Series R (Ω)' : 'Shunt S (Ω)']: isVolt ? convSeriesR : convShuntS, Reading: convInputVal }
                )
              }
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('અવલોકન નોંધો', 'Record Observation', 'अवलोकन दर्ज करें')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER 3: SONOMETER AC FREQUENCY STANDING WAVE SIMULATOR
  // -------------------------------------------------------------------------
  if (practicalId === 'sonometer_frequency') {
    return (
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-slate-300 font-bold block mb-1">{tr('ટ્યુનિંગ ફોર્ક આવૃત્તિ f:', 'Frequency f (Hz):', 'आवृत्ति f (Hz):')}</label>
              <select
                value={sonoForkFreq}
                onChange={(e) => setSonoForkFreq(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 font-mono text-amber-300 font-bold"
              >
                {[256, 288, 320, 384, 512].map((f) => (
                  <option key={f} value={f}>{f} Hz</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-slate-300 font-bold block mb-1">{tr('લટકાવેલ દળ M (kg):', 'Hanging Mass M (kg):', 'लटका द्रव्यमान M (kg):')}</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="3.5"
                value={sonoMass}
                onChange={(e) => setSonoMass(Math.max(0.5, Number(e.target.value)))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 font-mono text-slate-100"
              />
            </div>
            <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex flex-col justify-center">
              <span className="text-[10px] text-slate-400">{tr('અનુનાદ લંબાઈ (Target):', 'Resonant Length:', 'अनुनाद लंबाई:')}</span>
              <span className="font-mono font-bold text-emerald-300 text-sm tabular-nums">{sonoResonantLength} cm</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-slate-200">{tr('બ્રિજ વચ્ચેનું અંતર L:', 'Distance between Knife-Edges L:', 'सेतुओं के बीच की दूरी L:')}</span>
              <span className="font-mono font-bold text-sky-300 tabular-nums">{sonoLength.toFixed(1)} cm</span>
            </div>
            <input
              type="range"
              min="10"
              max="65"
              step="0.5"
              value={sonoLength}
              onChange={(e) => setSonoLength(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
            />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('લાઈવ સ્થિત તરંગ અને પેપર રાઇડર (Standing Wave)', 'Live Standing Wave & Paper Rider', 'लाइव अप्रगामी तरंग व पेपर राइडर')}</span>
            <span
              className={`px-2.5 py-0.5 rounded font-semibold ${
                isSonoResonant ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-slate-950 text-slate-400 border border-slate-800'
              }`}
            >
              {isSonoResonant
                ? tr('● અનુનાદ થયો! પેપર રાઇડર ઉડી ગયો', '● RESONANCE! Paper Rider Tossed Off', '● अनुनाद! पेपर राइडर गिर गया')
                : tr('○ બ્રિજ ખસેડી અનુનાદ મેળવો', '○ Slide knife-edge for resonance', '○ अनुनाद के लिए सेतु सरकाएँ')}
            </span>
          </div>

          <div className="w-full bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
            <canvas ref={sonoCanvasRef} width={520} height={170} className="w-full h-44 object-contain" />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                onRecordReading({
                  'f (Hz)': sonoForkFreq,
                  'M (kg)': sonoMass,
                  'L (cm)': sonoLength,
                  'Resonant': isSonoResonant ? 'Yes' : 'No',
                })
              }
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('રીડિંગ નોંધો', 'Record Reading', 'रीडिंग दर्ज करें')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER 4: P-N JUNCTION & ZENER DIODE (PARTICLE DEPLETION + LIVE I-V GRAPH)
  // -------------------------------------------------------------------------
  const curvePts: Array<{ v: number; i: number }> = [];
  if (diodeMode === 'forward') {
    for (let v = 0; v <= 1.25; v += 0.05) {
      const i = v < kneeV ? v * 0.45 : Math.min(32, 0.5 + (Math.exp((v - kneeV) * 8) - 1) * 1.4);
      curvePts.push({ v, i });
    }
  } else {
    const maxV = practicalId === 'zener_diode' ? 10 : 30;
    for (let v = 0; v <= maxV; v += maxV / 24) {
      let i = 0;
      if (practicalId === 'zener_diode') {
        i = v < zenerBreakdownV ? v * 0.15 : Math.min(40, (v - zenerBreakdownV) * 18 + 1.2);
      } else {
        i = v < 24 ? v * 0.1 : (v - 24) * 12 + 2.4;
      }
      curvePts.push({ v, i });
    }
  }

  const maxPlotV = diodeMode === 'forward' ? 1.25 : practicalId === 'zener_diode' ? 10 : 30;
  const maxPlotI = diodeMode === 'forward' ? 32 : 40;

  return (
    <div className="space-y-5">
      {/* Bias & Material Selector */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setDiodeMode('forward');
                setDiodeVoltage(0.72);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                diodeMode === 'forward' ? 'bg-sky-600 text-white border-sky-400' : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}
            >
              {tr('ફોરવર્ડ બાયસ (Forward)', 'Forward Bias', 'अग्र अभिनति (Forward)')}
            </button>
            <button
              type="button"
              onClick={() => {
                setDiodeMode('reverse');
                setDiodeVoltage(practicalId === 'zener_diode' ? 5.8 : 12);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                diodeMode === 'reverse' ? 'bg-indigo-600 text-white border-indigo-400' : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}
            >
              {tr('રિવર્સ બાયસ (Reverse)', 'Reverse Bias', 'पश्च अभिनति (Reverse)')}
            </button>
          </div>

          <div className="flex gap-2">
            {(['si', 'ge'] as const).map((mat) => (
              <button
                key={mat}
                type="button"
                onClick={() => setDiodeMaterial(mat)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  diodeMaterial === mat ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                {mat === 'si' ? 'Silicon (0.7V)' : 'Germanium (0.3V)'}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('લાગુ પાડેલ વોલ્ટેજ V:', 'Applied Voltage V:', 'आरोपित वोल्टता V:')}</span>
            <span className="font-mono font-bold text-sky-300 tabular-nums">{diodeVoltage.toFixed(2)} V</span>
          </div>
          <input
            type="range"
            min="0"
            max={maxPlotV}
            step={diodeMode === 'forward' ? '0.02' : '0.2'}
            value={diodeVoltage}
            onChange={(e) => setDiodeVoltage(Number(e.target.value))}
            className="w-full h-2.5 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
          />
        </div>
      </div>

      {/* Dual View: Microscopic P-N Junction Carrier Simulation + Live I-V Characteristic Curve */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* P-N Junction Microscopic View (6 cols) */}
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200">
              {tr('સૂક્ષ્મદર્શીય P-N જંકશન અને ડેપ્લેશન સ્તર', 'Microscopic P-N Junction & Depletion Layer', 'सूक्ष्म P-N संधि व अवक्षय परत')}
            </span>
            <span className="font-mono text-amber-300 font-bold tabular-nums">
              {diodeCurrent} {diodeMode === 'forward' ? 'mA' : practicalId === 'zener_diode' && diodeVoltage >= zenerBreakdownV ? 'mA (Zener)' : 'μA'}
            </span>
          </div>

          <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-2">
            <svg viewBox="0 0 320 140" className="w-full h-36">
              {/* P-Region */}
              <rect x="20" y="25" width={140 - depletionWidthPx / 2} height="90" fill="#be123c" fillOpacity="0.25" stroke="#fb7185" strokeWidth="1.5" />
              <text x="55" y="42" fill="#fda4af" fontSize="11" fontWeight="bold">P-Type (Holes +)</text>

              {/* Depletion Layer */}
              <rect
                x={160 - depletionWidthPx / 2}
                y="25"
                width={depletionWidthPx}
                height="90"
                fill="#0f172a"
                stroke="#fbbf24"
                strokeDasharray="3,2"
              />
              <text x="160" y="130" fill="#fbbf24" fontSize="9" textAnchor="middle">
                {tr('ડેપ્લેશન સ્તર', 'Depletion Width', 'अवक्षय परत')}
              </text>

              {/* N-Region */}
              <rect
                x={160 + depletionWidthPx / 2}
                y="25"
                width={140 - depletionWidthPx / 2}
                height="90"
                fill="#0369a1"
                fillOpacity="0.25"
                stroke="#38bdf8"
                strokeWidth="1.5"
              />
              <text x="235" y="42" fill="#7dd3fc" fontSize="11" fontWeight="bold">N-Type (e⁻)</text>

              {/* Holes (+) */}
              {[
                [45, 65], [75, 80], [55, 95], [95, 62],
              ].map(([cx, cy], idx) => (
                <circle key={`h-${idx}`} cx={cx} cy={cy} r="5" fill="none" stroke="#fb7185" strokeWidth="2" />
              ))}

              {/* Electrons (-) */}
              {[
                [215, 65], [245, 82], [270, 65], [235, 96],
              ].map(([cx, cy], idx) => (
                <circle key={`e-${idx}`} cx={cx} cy={cy} r="4.5" fill="#38bdf8" />
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Voltmeter V</span>
              <span className="font-mono font-bold text-sky-300 text-sm tabular-nums">{diodeVoltage.toFixed(2)} V</span>
            </div>
            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block">Ammeter I</span>
              <span className="font-mono font-bold text-emerald-300 text-sm tabular-nums">
                {diodeCurrent} {diodeMode === 'forward' ? 'mA' : 'μA'}
              </span>
            </div>
          </div>
        </div>

        {/* Live I-V Characteristic Curve (6 cols) */}
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('લાઈવ I-V લાક્ષણિક વક્ર (Characteristic Curve)', 'Live I-V Characteristic Curve', 'लाइव I-V अभिलाक्षणिक वक्र')}</span>
            <span className="text-[11px] font-mono text-amber-300">
              {diodeMode === 'forward' ? `Knee ≈ ${kneeV}V` : practicalId === 'zener_diode' ? `Vz = ${zenerBreakdownV}V` : 'Reverse'}
            </span>
          </div>

          <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-2">
            <svg viewBox="0 0 260 145" className="w-full h-36">
              <line x1="32" y1="12" x2="32" y2="122" stroke="#475569" strokeWidth="1.5" />
              <line x1="32" y1="122" x2="245" y2="122" stroke="#475569" strokeWidth="1.5" />
              <text x="138" y="138" fill="#94a3b8" fontSize="9" textAnchor="middle">Voltage V (V)</text>
              <text x="12" y="70" fill="#94a3b8" fontSize="9" transform="rotate(-90 12 70)" textAnchor="middle">Current I</text>

              <polyline
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                points={curvePts
                  .map((p) => {
                    const gx = 32 + (p.v / maxPlotV) * 205;
                    const gy = 122 - (p.i / maxPlotI) * 102;
                    return `${gx.toFixed(1)},${gy.toFixed(1)}`;
                  })
                  .join(' ')}
              />

              <circle
                cx={32 + (diodeVoltage / maxPlotV) * 205}
                cy={122 - (Math.min(maxPlotI, diodeCurrent) / maxPlotI) * 102}
                r="5"
                fill="#fbbf24"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <button
            type="button"
            onClick={() =>
              onRecordReading({
                Bias: diodeMode,
                'V (V)': diodeVoltage.toFixed(2),
                'I': `${diodeCurrent} ${diodeMode === 'forward' ? 'mA' : 'μA'}`,
              })
            }
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('I-V રીડિંગ નોંધો', 'Record I-V Reading', 'I-V रीडिंग दर्ज करें')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
