import React, { useState, useMemo, useEffect } from 'react';
import { 
  Sliders, 
  RotateCcw, 
  Plus, 
  Trash2, 
  BookOpen, 
  Sparkles, 
  CheckCircle2, 
  Calculator 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnalogMeter } from '../common/AnalogMeter';
import { MeterBridgeObservation } from '../../types';

export const MeterBridgeLab: React.FC = () => {
  // Meter Bridge State
  const [knownR, setKnownR] = useState<number>(5.0); // Resistance Box R (Ohms)
  const [unknownS, setUnknownS] = useState<number>(7.5); // True unknown resistor (Ohms)
  const [jockeyPosition, setJockeyPosition] = useState<number>(40.0); // 0 to 100 cm
  const [isKeyPlugged, setIsKeyPlugged] = useState<boolean>(true);
  const [showTheoryModal, setShowTheoryModal] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  // Observations
  const [readings, setReadings] = useState<MeterBridgeObservation[]>(() => {
    try {
      const saved = localStorage.getItem('scilab12_meterbridge_readings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('scilab12_meterbridge_readings', JSON.stringify(readings));
    } catch (e) {
      console.error(e);
    }
  }, [readings]);

  // Balancing point calculation: R / S = l / (100 - l) => l_balance = 100 * R / (R + S)
  const trueBalancePoint = useMemo(() => {
    return Number(((100 * knownR) / (knownR + unknownS)).toFixed(1));
  }, [knownR, unknownS]);

  // Galvanometer Deflection (-30 to +30 divs)
  const galvanometerDeflection = useMemo(() => {
    if (!isKeyPlugged) return 0;
    const diff = jockeyPosition - trueBalancePoint;
    // Scale deflection
    const def = Math.max(-30, Math.min(30, diff * 3.5));
    return Number(def.toFixed(1));
  }, [isKeyPlugged, jockeyPosition, trueBalancePoint]);

  const isNullPoint = Math.abs(galvanometerDeflection) < 0.3;

  // Add observation
  const handleAddReading = () => {
    if (!isNullPoint) {
      setToastMsg({ text: 'કૃપા કરીને પહેલા ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન (Null Point) મેળવો!', isError: true });
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }

    const l = jockeyPosition;
    const remainingL = Number((100 - l).toFixed(1));
    const calculatedS = Number((knownR * (remainingL / l)).toFixed(2));

    const newObs: MeterBridgeObservation = {
      id: `mb_${Date.now()}`,
      srNo: readings.length + 1,
      knownResistanceR: knownR,
      balancingLengthL: l,
      remainingLength: remainingL,
      unknownResistanceS: calculatedS
    };

    setReadings(prev => [...prev, newObs]);
    setToastMsg({ text: `અવલોકન સફળતાપૂર્વક નોંધાયું: S = ${calculatedS} Ω`, isError: false });
    setTimeout(() => setToastMsg(null), 3000);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
  };

  const meanS = useMemo(() => {
    if (readings.length === 0) return 0;
    const sum = readings.reduce((acc, c) => acc + c.unknownResistanceS, 0);
    return Number((sum / readings.length).toFixed(2));
  }, [readings]);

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

      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-950 border border-amber-700/60 flex items-center justify-center text-amber-400 font-bold shrink-0">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
              મીટર બ્રિજ (Meter Bridge - Wheatstone Bridge)
              <span className="text-xs bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full border border-amber-800">
                વ્હીટસ્ટન બ્રિજ સિદ્ધાંત
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              સૂત્ર: S = R · (100 - l) / l | જોકી ખસેડી ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન મેળવો
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowTheoryModal(true)}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition shadow"
        >
          <BookOpen className="w-3.5 h-3.5" />
          સિદ્ધાંત અને પરિપથ
        </button>
      </div>

      {/* Interactive Meter Bridge Board */}
      <div className="bg-slate-950 rounded-3xl border-2 border-slate-800 p-4 md:p-6 shadow-2xl space-y-6">
        
        {/* Top Apparatus Row: Resistance Box (R), Galvanometer (G), Unknown Coil (S) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          
          {/* Left: Resistance Box (R) */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
              <span className="font-bold text-sm text-slate-200">રેઝિસ્ટન્સ બોક્સ (R)</span>
              <span className="font-mono text-xs font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded">
                R = {knownR} Ω
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-2">ડાબી ખાંચમાં જોડેલ જાણીતો અવરોધ:</p>
            <div className="grid grid-cols-4 gap-1.5">
              {[2, 4, 5, 8, 10, 12, 15, 20].map((v) => (
                <button
                  key={v}
                  onClick={() => setKnownR(v)}
                  className={`py-1 rounded text-xs font-bold border transition ${
                    knownR === v
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {v}Ω
                </button>
              ))}
            </div>
          </div>

          {/* Center: Galvanometer (Center Zero) */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col items-center">
            <AnalogMeter
              type="galvanometer"
              value={galvanometerDeflection}
              maxValue={30}
              minValue={-30}
              unit="div"
              label="G"
              gujaratiLabel="ગેલ્વેનોમીટર (તટસ્થ બિંદુ)"
              isCircuitClosed={isKeyPlugged}
            />
            <div className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${
              isNullPoint 
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-600 animate-pulse' 
                : 'bg-slate-950 text-slate-400 border border-slate-800'
            }`}>
              {isNullPoint ? '✓ તટસ્થ બિંદુ (Null Point) પ્રાપ્ત!' : `આવર્તન: ${galvanometerDeflection} divs`}
            </div>
          </div>

          {/* Right: Unknown Coil (S) */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
              <span className="font-bold text-sm text-slate-200">અજ્ઞાત અવરોધ તાર (S)</span>
              <span className="text-xs font-bold text-sky-400">જમણી ખાંચમાં જોડેલ</span>
            </div>
            <p className="text-xs text-slate-400 mb-2">અજ્ઞાત તાર પસંદ કરો:</p>
            <div className="grid grid-cols-3 gap-1.5">
              {[4.0, 7.5, 12.0].map((sVal, idx) => (
                <button
                  key={sVal}
                  onClick={() => setUnknownS(sVal)}
                  className={`py-1.5 rounded text-xs font-bold border transition ${
                    unknownS === sVal
                      ? 'bg-sky-500 text-slate-950 border-sky-400'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  તાર #{idx + 1}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Meter Bridge 1-Meter Wire Canvas & Draggable Jockey */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3">
          <div className="flex justify-between items-center text-xs text-slate-300">
            <span className="font-bold text-amber-400 flex items-center gap-1.5">
              ૧ મીટર લાંબો મેંગેનીન/કોન્સ્ટન્ટન વાયર (0 to 100 cm)
            </span>
            <span className="font-mono font-bold text-sky-400 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
              જોકી સ્થાન (l): {jockeyPosition.toFixed(1)} cm | (100 - l) = {(100 - jockeyPosition).toFixed(1)} cm
            </span>
          </div>

          {/* Draggable Slider Track */}
          <div className="relative pt-2 pb-4">
            <input
              id="jockey-slider"
              type="range"
              min="1"
              max="99"
              step="0.1"
              value={jockeyPosition}
              onChange={(e) => setJockeyPosition(parseFloat(e.target.value))}
              className="w-full accent-amber-400 h-3 bg-slate-950 rounded-lg cursor-pointer"
            />

            {/* Wooden scale marks */}
            <div className="flex justify-between text-[10px] text-slate-500 px-1 mt-1 font-mono">
              <span>0 cm (A)</span>
              <span>25 cm</span>
              <span>50 cm</span>
              <span>75 cm</span>
              <span>100 cm (B)</span>
            </div>
          </div>

          {/* Record button */}
          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              onClick={handleAddReading}
              disabled={!isNullPoint}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                isNullPoint
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              અવલોકન કોઠામાં રીડિંગ ઉમેરો (S = {(knownR * ((100 - jockeyPosition) / jockeyPosition)).toFixed(2)} Ω)
            </button>
          </div>
        </div>

      </div>

      {/* Observation Table */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <h4 className="font-bold text-slate-200 text-base">અવલોકન કોઠો (Meter Bridge Observations)</h4>
          {readings.length > 0 && (
            <button
              onClick={() => setReadings([])}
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
                <th className="p-2.5 text-center">ક્રમ</th>
                <th className="p-2.5 text-center">જાણીતો અવરોધ R (Ω)</th>
                <th className="p-2.5 text-center">તટસ્થ લંબાઈ l (cm)</th>
                <th className="p-2.5 text-center">(100 - l) cm</th>
                <th className="p-2.5 text-center font-bold text-emerald-400">અજ્ઞાત અવરોધ S = R·(100-l)/l (Ω)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    હજુ સુધી કોઈ રીડિંગ નોંધાયેલ નથી. જોકી ખસેડી તટસ્થ બિંદુ મેળવો અને રીડિંગ ઉમેરો.
                  </td>
                </tr>
              ) : (
                readings.map((r, i) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-2.5 text-center font-mono font-bold text-slate-400">{i + 1}</td>
                    <td className="p-2.5 text-center font-mono text-amber-400">{r.knownResistanceR.toFixed(1)} Ω</td>
                    <td className="p-2.5 text-center font-mono text-sky-400">{r.balancingLengthL.toFixed(1)} cm</td>
                    <td className="p-2.5 text-center font-mono text-slate-300">{r.remainingLength.toFixed(1)} cm</td>
                    <td className="p-2.5 text-center font-mono text-emerald-400 font-bold">{r.unknownResistanceS.toFixed(2)} Ω</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-400">અજ્ઞાત અવરોધનું સરેરાશ મૂલ્ય:</span>
          <strong className="text-emerald-400 font-mono text-sm">
            S̄ = {meanS > 0 ? `${meanS} Ω` : '--'}
          </strong>
        </div>
      </div>

      {/* Theory Modal */}
      {showTheoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-bold text-lg text-amber-400 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                મીટર બ્રિજ દ્વારા અજ્ઞાત અવરોધ શોધવો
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
                <h5 className="font-bold text-sky-400 mb-1">૧. સિદ્ધાંત (Wheatstone Bridge Principle):</h5>
                <p>વ્હીટસ્ટન બ્રિજની સંતુલન સ્થિતિમાં ચાર અવરોધો વચ્ચેનો સંબંધ:</p>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 my-2 font-mono text-center text-amber-300 font-bold">
                  R / S = l / (100 - l) &nbsp; ⇒ &nbsp; S = R · (100 - l) / l
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૨. પદ્ધતિ:</h5>
                <p className="text-xs text-slate-400">
                  - રેઝિસ્ટન્સ બોક્સ R માંથી યોગ્ય અવરોધ કાઢો.<br />
                  - જોકીને વાયર પર સરકાવી ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન (Null deflection) આપતું બિંદુ l શોધો.<br />
                  - સૂત્રની મદદથી અજ્ઞાત અવરોધ S ની ગણતરી કરો.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                બંધ કરો
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
