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
import { useLanguage } from '../../context/LanguageContext';
import { consumePendingSimulatorCommand, SimulatorControlCommand } from '../../lib/webMcpBridge';
import { appStorage } from '../../lib/storage';

export const MeterBridgeLab: React.FC = () => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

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
      setToastMsg({
        text: tr(
          'કૃપા કરીને પહેલા ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન (Null Point) મેળવો!',
          'Please obtain zero deflection (Null Point) on the galvanometer first!',
          'कृपया पहले गैल्वेनोमीटर में शून्य विक्षेप (Null Point) प्राप्त करें!'
        ),
        isError: true,
      });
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
    setToastMsg({
      text: tr(
        `અવલોકન સફળતાપૂર્વક નોંધાયું: S = ${calculatedS} Ω`,
        `Observation recorded successfully: S = ${calculatedS} Ω`,
        `अवलोकन सफलतापूर्वक दर्ज हुआ: S = ${calculatedS} Ω`
      ),
      isError: false,
    });
    setTimeout(() => setToastMsg(null), 3000);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
  };

  const meanS = useMemo(() => {
    if (readings.length === 0) return 0;
    const sum = readings.reduce((acc, c) => acc + c.unknownResistanceS, 0);
    return Number((sum / readings.length).toFixed(2));
  }, [readings]);

  // WebMCP Autonomous Apparatus Listener (control_meter_bridge)
  const autoTimersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => {
    const clearAutoTimers = () => {
      autoTimersRef.current.forEach((id) => clearTimeout(id));
      autoTimersRef.current = [];
    };

    const runCommand = (cmd: SimulatorControlCommand) => {
      if (cmd.target !== 'meter_bridge') return;
      clearAutoTimers();
      setIsKeyPlugged(true);

      const targetR = typeof cmd.knownR === 'number' && cmd.knownR > 0 ? cmd.knownR : knownR;
      if (cmd.action === 'set_known_r') {
        setKnownR(targetR);
        return;
      }

      if (cmd.action === 'record_reading') {
        handleAddReading();
        return;
      }

      if (cmd.action === 'find_null_point' || cmd.action === 'run_full_demo') {
        setKnownR(targetR);
        const nullPoint = Number(((100 * targetR) / (targetR + unknownS)).toFixed(1));
        setToastMsg({
          text: tr(
            `WebMCP ઓટોપાઇલટ: R = ${targetR} Ω માટે ગેલ્વેનોમીટર તટસ્થ બિંદુ l = ${nullPoint} cm શોધી રહ્યું છે...`,
            `WebMCP Autopilot: Sweeping jockey for R = ${targetR} Ω toward Wheatstone null point l = ${nullPoint} cm...`,
            `WebMCP ऑटोपायलट: R = ${targetR} Ω के लिए शून्य बिंदु l = ${nullPoint} cm खोजा जा रहा है...`
          ),
          isError: false,
        });

        const sweepStops = [20, 50, 75, nullPoint];
        sweepStops.forEach((pos, idx) => {
          const t = setTimeout(() => {
            setJockeyPosition(pos);
            if (idx === sweepStops.length - 1 && cmd.action === 'run_full_demo') {
              const remL = Number((100 - nullPoint).toFixed(1));
              const calcS = Number((targetR * (remL / nullPoint)).toFixed(2));
              setReadings((prev) => [
                ...prev,
                {
                  id: `mb_mcp_${Date.now()}`,
                  srNo: prev.length + 1,
                  knownResistanceR: targetR,
                  balancingLengthL: nullPoint,
                  remainingLength: remL,
                  unknownResistanceS: calcS,
                },
              ]);
              appStorage.saveNote(
                'meter_bridge',
                `[WebMCP Meter Bridge Verified] R=${targetR} Ω, null length l=${nullPoint} cm -> Unknown S=${calcS} Ω`
              );
              setToastMsg({
                text: tr(
                  `WebMCP મીટર બ્રિજ પૂર્ણ: l = ${nullPoint} cm પર તટસ્થ બિંદુ, અજ્ઞાત અવરોધ S = ${calcS} Ω`,
                  `WebMCP Meter Bridge Complete: Null point at l = ${nullPoint} cm, S = ${calcS} Ω logged to Journal!`,
                  `WebMCP मीटर ब्रिज पूर्ण: l = ${nullPoint} cm पर शून्य बिंदु, S = ${calcS} Ω दर्ज!`
                ),
                isError: false,
              });
              confetti({ particleCount: 30, spread: 50, origin: { y: 0.75 } });
              setTimeout(() => setToastMsg(null), 3600);
            }
          }, (idx + 1) * 420);
          autoTimersRef.current.push(t);
        });
      }
    };

    const pending = consumePendingSimulatorCommand('meter_bridge');
    if (pending) runCommand(pending);

    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<SimulatorControlCommand>).detail;
      if (detail?.target === 'meter_bridge') {
        (window as any).__SCILAB12_PENDING_SIM_CMD__ = null;
        runCommand(detail);
      }
    };
    window.addEventListener('scilab:sim-control', onEvent);
    return () => {
      clearAutoTimers();
      window.removeEventListener('scilab:sim-control', onEvent);
    };
  }, [knownR, unknownS, language]);

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg border ${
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
              {tr('મીટર બ્રિજ (Wheatstone Bridge)', 'Meter Bridge (Wheatstone Bridge)', 'मीटर ब्रिज (व्हीटस्टोन सेतु)')}
              <span className="text-xs bg-amber-950 text-amber-300 px-2 py-0.5 rounded-full border border-amber-800">
                {tr('વ્હીટસ્ટન બ્રિજ સિદ્ધાંત', 'Wheatstone Bridge Principle', 'व्हीटस्टोन सेतु सिद्धांत')}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {tr(
                'સૂત્ર: S = R · (100 - l) / l | જોકી ખસેડી ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન મેળવો',
                'Formula: S = R · (100 - l) / l | Slide the jockey to find the galvanometer null point',
                'सूत्र: S = R · (100 - l) / l | जॉकी खिसकाकर गैल्वेनोमीटर में शून्य विक्षेप प्राप्त करें'
              )}
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowTheoryModal(true)}
          className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition shadow"
        >
          <BookOpen className="w-3.5 h-3.5" />
          {tr('સિદ્ધાંત અને પરિપથ', 'Theory & Circuit', 'सिद्धांत एवं परिपथ')}
        </button>
      </div>

      {/* Interactive Meter Bridge Board */}
      <div className="bg-slate-950 rounded-3xl border-2 border-slate-800 p-4 md:p-6 shadow-2xl space-y-6">
        
        {/* Top Apparatus Row: Resistance Box (R), Galvanometer (G), Unknown Coil (S) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          
          {/* Left: Resistance Box (R) */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
              <span className="font-bold text-sm text-slate-200">{tr('રેઝિસ્ટન્સ બોક્સ (R)', 'Resistance Box (R)', 'प्रतिरोध बॉक्स (R)')}</span>
              <span className="font-mono text-xs font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded">
                R = {knownR} Ω
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-2">{tr('ડાબી ખાંચમાં જોડેલ જાણીતો અવરોધ:', 'Known resistance connected in Left Gap:', 'बाएँ अंतराल में जुड़ा ज्ञात प्रतिरोध:')}</p>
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
              gujaratiLabel={tr('ગેલ્વેનોમીટર (તટસ્થ બિંદુ)', 'Galvanometer (Null Point)', 'गैल्वेनोमीटर (शून्य बिंदु)')}
              isCircuitClosed={isKeyPlugged}
            />
            <div className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${
              isNullPoint 
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-600' 
                : 'bg-slate-950 text-slate-400 border border-slate-800'
            }`}>
              {isNullPoint
                ? tr('✓ તટસ્થ બિંદુ (Null Point) પ્રાપ્ત!', '✓ Null Point Found!', '✓ शून्य विक्षेप बिंदु प्राप्त!')
                : tr(`આવર્તન: ${galvanometerDeflection} divs`, `Deflection: ${galvanometerDeflection} divs`, `विक्षेप: ${galvanometerDeflection} भाग`)}
            </div>
          </div>

          {/* Right: Unknown Coil (S) */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 flex flex-col justify-between">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-2">
              <span className="font-bold text-sm text-slate-200">{tr('અજ્ઞાત અવરોધ તાર (S)', 'Unknown Wire (S)', 'अज्ञात प्रतिरोध तार (S)')}</span>
              <span className="text-xs font-bold text-sky-400">{tr('જમણી ખાંચમાં જોડેલ', 'In Right Gap', 'दाएँ अंतराल में')}</span>
            </div>
            <p className="text-xs text-slate-400 mb-2">{tr('અજ્ઞાત તાર પસંદ કરો:', 'Select Unknown Wire Sample:', 'अज्ञात तार चुनें:')}</p>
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
                  {tr(`તાર #${idx + 1}`, `Wire #${idx + 1}`, `तार #${idx + 1}`)}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Meter Bridge 1-Meter Wire Canvas & Draggable Jockey */}
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-4 space-y-3">
          <div className="flex justify-between items-center text-xs text-slate-300 flex-wrap gap-2">
            <span className="font-bold text-amber-400 flex items-center gap-1.5">
              {tr('૧ મીટર લાંબો મેંગેનીન/કોન્સ્ટન્ટન વાયર (0 to 100 cm)', '1-Meter Manganin/Constantan Wire (0 to 100 cm)', '1 मीटर लंबा मैंगनिन/कॉन्स्टैंटन तार (0 से 100 cm)')}
            </span>
            <span className="font-mono font-bold text-sky-400 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
              {tr('જોકી સ્થાન (l):', 'Jockey Position (l):', 'जॉकी स्थिति (l):')} {jockeyPosition.toFixed(1)} cm | (100 - l) = {(100 - jockeyPosition).toFixed(1)} cm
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
              {tr('અવલોકન કોઠામાં રીડિંગ ઉમેરો', 'Add Reading to Table', 'तालिका में रीडिंग जोड़ें')} (S = {(knownR * ((100 - jockeyPosition) / jockeyPosition)).toFixed(2)} Ω)
            </button>
          </div>
        </div>

      </div>

      {/* Observation Table */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <h4 className="font-bold text-slate-200 text-base">{tr('અવલોકન કોઠો (Observations)', 'Observation Table (Meter Bridge)', 'प्रेक्षण तालिका (मीटर ब्रिज)')}</h4>
          {readings.length > 0 && (
            <button
              onClick={() => setReadings([])}
              className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-900"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {tr('સાફ કરો', 'Clear', 'साफ़ करें')}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                <th className="p-2.5 text-center">{tr('ક્રમ', 'Sr.', 'क्र.')}</th>
                <th className="p-2.5 text-center">{tr('જાણીતો અવરોધ R (Ω)', 'Known Resistance R (Ω)', 'ज्ञात प्रतिरोध R (Ω)')}</th>
                <th className="p-2.5 text-center">{tr('તટસ્થ લંબાઈ l (cm)', 'Null Length l (cm)', 'संतुलन लंबाई l (cm)')}</th>
                <th className="p-2.5 text-center">(100 - l) cm</th>
                <th className="p-2.5 text-center font-bold text-emerald-400">{tr('અજ્ઞાત અવરોધ S = R·(100-l)/l (Ω)', 'Unknown Resistance S = R·(100-l)/l (Ω)', 'अज्ञात प्रतिरोध S = R·(100-l)/l (Ω)')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {readings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    {tr(
                      'હજુ સુધી કોઈ રીડિંગ નોંધાયેલ નથી. જોકી ખસેડી તટસ્થ બિંદુ મેળવો અને રીડિંગ ઉમેરો.',
                      'No readings recorded yet. Slide the jockey to find the null point and add a reading.',
                      'अभी तक कोई रीडिंग दर्ज नहीं हुई है। जॉकी सरकाकर शून्य बिंदु प्राप्त करें और रीडिंग जोड़ें।'
                    )}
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
          <span className="text-slate-400">{tr('અજ્ઞાત અવરોધનું સરેરાશ મૂલ્ય:', 'Mean Unknown Resistance:', 'अज्ञात प्रतिरोध का औसत मान:')}</span>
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
                {tr('મીટર બ્રિજ દ્વારા અજ્ઞાત અવરોધ શોધવો', 'Finding Unknown Resistance by Meter Bridge', 'मीटर ब्रिज द्वारा अज्ञात प्रतिरोध ज्ञात करना')}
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
                <h5 className="font-bold text-sky-400 mb-1">{tr('૧. સિદ્ધાંત (Wheatstone Bridge Principle):', '1. Principle (Wheatstone Bridge):', '1. सिद्धांत (व्हीटस्टोन सेतु सिद्धांत):')}</h5>
                <p>{tr('વ્હીટસ્ટન બ્રિજની સંતુલન સ્થિતિમાં ચાર અવરોધો વચ્ચેનો સંબંધ:', 'At the balanced condition of a Wheatstone bridge:', 'व्हीटस्टोन सेतु की संतुलन अवस्था में चार प्रतिरोधों के बीच संबंध:')}</p>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 my-2 font-mono text-center text-amber-300 font-bold">
                  R / S = l / (100 - l) &nbsp; ⇒ &nbsp; S = R · (100 - l) / l
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૨. પદ્ધતિ:', '2. Procedure:', '2. विधि:')}</h5>
                <p className="text-xs text-slate-400">
                  {tr(
                    '• રેઝિસ્ટન્સ બોક્સ R માંથી યોગ્ય અવરોધ પસંદ કરો.',
                    '• Select a known resistance from Resistance Box R.',
                    '• प्रतिरोध बॉक्स R से उपयुक्त ज्ञात प्रतिरोध चुनें।'
                  )}<br />
                  {tr(
                    '• જોકીને વાયર પર સરકાવી ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન (Null deflection) આપતું બિંદુ l શોધો.',
                    '• Slide the jockey along the wire to locate the null deflection point l on the galvanometer.',
                    '• तार पर जॉकी खिसकाकर गैल्वेनोमीटर में शून्य विक्षेप बिंदु l ज्ञात करें।'
                  )}<br />
                  {tr(
                    '• સૂત્રની મદદથી અજ્ઞાત અવરોધ S ની ગણતરી કરો.',
                    '• Calculate unknown resistance S using the balanced bridge formula.',
                    '• सूत्र की सहायता से अज्ञात प्रतिरोध S की गणना करें।'
                  )}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                {tr('બંધ કરો', 'Close', 'बंद करें')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
