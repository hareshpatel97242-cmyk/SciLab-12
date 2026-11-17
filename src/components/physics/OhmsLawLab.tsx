import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  Zap, 
  RotateCcw, 
  Plus, 
  Trash2, 
  Info, 
  CheckCircle2, 
  AlertTriangle, 
  Sliders, 
  LineChart as ChartIcon, 
  Sparkles, 
  Download,
  BookOpen,
  ArrowRight,
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnalogMeter } from '../common/AnalogMeter';
import { OhmObservation, Wire } from '../../types';

interface TerminalDef {
  id: string;
  name: string;
  gujarati: string;
  type: 'positive' | 'negative' | 'neutral';
  color: string;
  xPercent: number; // 0-100
  yPercent: number; // 0-100
}

interface ComponentDef {
  id: string;
  name: string;
  gujarati: string;
  terminals: TerminalDef[];
}

export const OhmsLawLab: React.FC = () => {
  // Circuit Settings & State
  const [batteryVoltage, setBatteryVoltage] = useState<number>(6.0);
  const [isBatteryOn, setIsBatteryOn] = useState<boolean>(true);
  const [isKeyPlugged, setIsKeyPlugged] = useState<boolean>(true);
  const [rheostatPosition, setRheostatPosition] = useState<number>(45); // 0 to 100%
  const [resistorValue, setResistorValue] = useState<number>(10.0); // 10 Ohms wire
  
  // Wiring State
  const [wires, setWires] = useState<Wire[]>([]);
  const [selectedTerminal, setSelectedTerminal] = useState<string | null>(null);
  const [showWireHint, setShowWireHint] = useState<boolean>(false);
  const [showTheoryModal, setShowTheoryModal] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  
  // Observation Table
  const [observations, setObservations] = useState<OhmObservation[]>(() => {
    try {
      const saved = localStorage.getItem('scilab12_ohms_readings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save observations on change
  useEffect(() => {
    try {
      localStorage.setItem('scilab12_ohms_readings', JSON.stringify(observations));
    } catch (e) {
      console.error(e);
    }
  }, [observations]);

  // Terminal Definitions on the Lab Board
  const terminalsMap: Record<string, TerminalDef> = useMemo(() => ({
    // Battery Terminals
    'bat_pos': { id: 'bat_pos', name: 'Battery (+)', gujarati: 'બેટરી (+)', type: 'positive', color: '#ef4444', xPercent: 12, yPercent: 28 },
    'bat_neg': { id: 'bat_neg', name: 'Battery (-)', gujarati: 'બેટરી (-)', type: 'negative', color: '#1e293b', xPercent: 22, yPercent: 28 },
    
    // Plug Key Terminals
    'key_t1': { id: 'key_t1', name: 'Key (T1)', gujarati: 'કી (T1)', type: 'neutral', color: '#eab308', xPercent: 37, yPercent: 28 },
    'key_t2': { id: 'key_t2', name: 'Key (T2)', gujarati: 'કી (T2)', type: 'neutral', color: '#eab308', xPercent: 47, yPercent: 28 },

    // Rheostat Terminals
    'rheo_bot_left': { id: 'rheo_bot_left', name: 'Rheostat (L1)', gujarati: 'રીઓસ્ટેટ (નીચે ડાબે)', type: 'neutral', color: '#94a3b8', xPercent: 62, yPercent: 28 },
    'rheo_top_wiper': { id: 'rheo_top_wiper', name: 'Rheostat (Wiper)', gujarati: 'રીઓસ્ટેટ (સ્લાઈડર)', type: 'neutral', color: '#0284c7', xPercent: 74, yPercent: 20 },

    // Ammeter Terminals
    'amm_pos': { id: 'amm_pos', name: 'Ammeter (+)', gujarati: 'એમીટર (+)', type: 'positive', color: '#ef4444', xPercent: 84, yPercent: 45 },
    'amm_neg': { id: 'amm_neg', name: 'Ammeter (-)', gujarati: 'એમીટર (-)', type: 'negative', color: '#1e293b', xPercent: 94, yPercent: 45 },

    // Unknown Resistor Terminals
    'res_t1': { id: 'res_t1', name: 'Resistor (A)', gujarati: 'અવરોધ તાર (A)', type: 'neutral', color: '#f59e0b', xPercent: 48, yPercent: 78 },
    'res_t2': { id: 'res_t2', name: 'Resistor (B)', gujarati: 'અવરોધ તાર (B)', type: 'neutral', color: '#f59e0b', xPercent: 62, yPercent: 78 },

    // Voltmeter Terminals
    'volt_pos': { id: 'volt_pos', name: 'Voltmeter (+)', gujarati: 'વોલ્ટમીટર (+)', type: 'positive', color: '#ef4444', xPercent: 20, yPercent: 78 },
    'volt_neg': { id: 'volt_neg', name: 'Voltmeter (-)', gujarati: 'વોલ્ટમીટર (-)', type: 'negative', color: '#1e293b', xPercent: 32, yPercent: 78 },
  }), []);

  // Check circuit completeness and correctness
  const circuitStatus = useMemo(() => {
    if (wires.length === 0) {
      return {
        isValid: false,
        message: 'સાધનોને વાયર વડે જોડો. ટર્મિનલ પર ટેપ કરો.',
        isError: false,
        details: 'પરિપથ શરૂ કરવા બેટરી(+) થી કી(T1) સુધી વાયર જોડો.'
      };
    }

    // Helper: is connected between two sets of terminals
    const hasConnection = (tA: string, tB: string) => {
      return wires.some(
        w => (w.fromTerminalId === tA && w.toTerminalId === tB) ||
             (w.fromTerminalId === tB && w.toTerminalId === tA)
      );
    };

    // Standard connections check:
    // 1. bat_pos <-> key_t1 (or key_t2)
    const keyConnectedToBatPos = hasConnection('bat_pos', 'key_t1') || hasConnection('bat_pos', 'key_t2');
    const keyOther = hasConnection('bat_pos', 'key_t1') ? 'key_t2' : 'key_t1';

    // 2. keyOther <-> rheo_bot_left (or rheo_top_wiper)
    const rheoConnectedToKey = hasConnection(keyOther, 'rheo_bot_left') || hasConnection(keyOther, 'rheo_top_wiper');
    const rheoOther = hasConnection(keyOther, 'rheo_bot_left') ? 'rheo_top_wiper' : 'rheo_bot_left';

    // 3. rheoOther <-> amm_pos
    const ammConnectedToRheo = hasConnection(rheoOther, 'amm_pos') || hasConnection(rheoOther, 'amm_neg');
    const ammPolarityCorrect = hasConnection(rheoOther, 'amm_pos');

    // 4. amm_neg <-> res_t1 (or res_t2)
    const resConnectedToAmm = hasConnection('amm_neg', 'res_t1') || hasConnection('amm_neg', 'res_t2') ||
                              hasConnection('amm_pos', 'res_t1') || hasConnection('amm_pos', 'res_t2');
    const resConnectedNode = hasConnection('amm_neg', 'res_t1') ? 'res_t1' : 'res_t2';
    const resOtherNode = resConnectedNode === 'res_t1' ? 'res_t2' : 'res_t1';

    // 5. resOtherNode <-> bat_neg
    const resConnectedToBatNeg = hasConnection(resOtherNode, 'bat_neg');

    // 6. Voltmeter parallel across Resistor
    const voltPosConnected = hasConnection('volt_pos', 'res_t1') || hasConnection('volt_pos', 'res_t2');
    const voltNegConnected = hasConnection('volt_neg', 'res_t1') || hasConnection('volt_neg', 'res_t2');
    const voltParallel = voltPosConnected && voltNegConnected && 
                         ((hasConnection('volt_pos', resConnectedNode) && hasConnection('volt_neg', resOtherNode)) ||
                          (hasConnection('volt_pos', resOtherNode) && hasConnection('volt_neg', resConnectedNode)));

    const mainLoopClosed = keyConnectedToBatPos && rheoConnectedToKey && ammConnectedToRheo && resConnectedToAmm && resConnectedToBatNeg;

    // Check errors
    if (wires.length >= 4 && !mainLoopClosed && !voltParallel) {
      return {
        isValid: false,
        message: 'જોડાણ ભૂલભરેલું છે, ફરીથી ચકાસો.',
        isError: true,
        details: 'બેટરી(+) → કી → રીઓસ્ટેટ → એમીટર(+) → અવરોધ તાર → બેટરી(-) શ્રેણીમાં જોડો.'
      };
    }

    if (mainLoopClosed && !voltParallel) {
      return {
        isValid: false,
        message: 'વોલ્ટમીટરનું જોડાણ અધૂરું છે.',
        isError: true,
        details: 'વોલ્ટમીટરને અજ્ઞાત અવરોધ તાર (A અને B) સાથે સમાંતરમાં જોડો.'
      };
    }

    if (mainLoopClosed && voltParallel) {
      if (!ammPolarityCorrect) {
        return {
          isValid: false,
          message: 'જોડાણ ભૂલભરેલું છે, ફરીથી ચકાસો.',
          isError: true,
          details: 'એમીટરના ધન (+) ધ્રુવ તરફ પ્રવાહ આવવો જોઈએ.'
        };
      }
      return {
        isValid: true,
        message: 'સંપૂર્ણ સાચું પરિપથ જોડાણ! ✓',
        isError: false,
        details: isKeyPlugged && isBatteryOn 
          ? 'પરિપથ ચાલુ છે. રીડિંગ જોઈ શકાય છે.' 
          : 'કી નો પ્લગ દાખલ કરો અને બેટરી ચાલુ કરો.'
      };
    }

    return {
      isValid: false,
      message: 'જોડાણ ચાલુ છે... બાકીના વાયર જોડો.',
      isError: false,
      details: `${wires.length}/6 વાયર જોડાયા છે.`
    };
  }, [wires, isKeyPlugged, isBatteryOn]);

  // Electrical Physics Calculations
  const { currentI, voltageV, effectiveRheoR } = useMemo(() => {
    if (!circuitStatus.isValid || !isBatteryOn || !isKeyPlugged) {
      return { currentI: 0, voltageV: 0, effectiveRheoR: 0 };
    }

    // Rheostat resistance: 0 to 25 Ohms
    const rheoR = (rheostatPosition / 100) * 25.0;
    // Internal resistance of battery + ammeter wire resistance ~ 0.5 ohm
    const circuitResistance = resistorValue + rheoR + 0.6;
    
    // Ohms Law: I = V / R_total
    const I = batteryVoltage / circuitResistance;
    // Voltage across unknown resistor: V = I * R_resistor
    const V = I * resistorValue;

    return {
      currentI: Number(I.toFixed(3)),
      voltageV: Number(V.toFixed(3)),
      effectiveRheoR: Number(rheoR.toFixed(1))
    };
  }, [circuitStatus.isValid, isBatteryOn, isKeyPlugged, batteryVoltage, rheostatPosition, resistorValue]);

  // Handle Terminal Click for Wiring
  const handleTerminalClick = (terminalId: string) => {
    if (!selectedTerminal) {
      setSelectedTerminal(terminalId);
    } else {
      if (selectedTerminal === terminalId) {
        setSelectedTerminal(null);
        return;
      }

      // Check if wire already exists
      const exists = wires.some(
        w => (w.fromTerminalId === selectedTerminal && w.toTerminalId === terminalId) ||
             (w.fromTerminalId === terminalId && w.toTerminalId === selectedTerminal)
      );

      if (exists) {
        // Remove existing wire
        setWires(prev => prev.filter(
          w => !((w.fromTerminalId === selectedTerminal && w.toTerminalId === terminalId) ||
                 (w.fromTerminalId === terminalId && w.toTerminalId === selectedTerminal))
        ));
      } else {
        // Add new wire with appropriate wire color
        const t1 = terminalsMap[selectedTerminal];
        const t2 = terminalsMap[terminalId];
        let wireColor = '#38bdf8'; // sky blue default
        if (t1.type === 'positive' || t2.type === 'positive') wireColor = '#ef4444'; // red
        else if (t1.type === 'negative' || t2.type === 'negative') wireColor = '#1e293b'; // black
        else wireColor = '#eab308'; // yellow

        setWires(prev => [
          ...prev,
          {
            id: `wire_${Date.now()}`,
            fromTerminalId: selectedTerminal,
            toTerminalId: terminalId,
            color: wireColor,
          }
        ]);
      }
      setSelectedTerminal(null);
    }
  };

  // Auto Wire Guide
  const handleAutoWire = () => {
    const correctWires: Wire[] = [
      { id: 'w1', fromTerminalId: 'bat_pos', toTerminalId: 'key_t1', color: '#ef4444' },
      { id: 'w2', fromTerminalId: 'key_t2', toTerminalId: 'rheo_bot_left', color: '#eab308' },
      { id: 'w3', fromTerminalId: 'rheo_top_wiper', toTerminalId: 'amm_pos', color: '#ef4444' },
      { id: 'w4', fromTerminalId: 'amm_neg', toTerminalId: 'res_t1', color: '#1e293b' },
      { id: 'w5', fromTerminalId: 'res_t2', toTerminalId: 'bat_neg', color: '#1e293b' },
      { id: 'w6', fromTerminalId: 'volt_pos', toTerminalId: 'res_t1', color: '#ef4444' },
      { id: 'w7', fromTerminalId: 'volt_neg', toTerminalId: 'res_t2', color: '#1e293b' },
    ];
    setWires(correctWires);
    setSelectedTerminal(null);
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
  };

  // Clear all wires
  const handleClearWires = () => {
    setWires([]);
    setSelectedTerminal(null);
  };

  // Record Reading to Observation Table
  const handleAddObservation = () => {
    if (!circuitStatus.isValid) {
      setToastMsg('કૃપા કરીને પહેલા સાચો પરિપથ જોડો!');
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    if (!isKeyPlugged || !isBatteryOn) {
      setToastMsg('પ્લગ કી દાખલ કરો અને બેટરી ચાલુ કરો!');
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    if (currentI <= 0) return;

    const calcR = Number((voltageV / currentI).toFixed(2));
    const newObs: OhmObservation = {
      id: `obs_${Date.now()}`,
      srNo: observations.length + 1,
      voltage: voltageV,
      current: currentI,
      resistance: calcR,
      timestamp: new Date().toLocaleTimeString('gu-IN')
    };

    setObservations(prev => [...prev, newObs]);
    setToastMsg('અવલોકન સફળતાપૂર્વક કોઠામાં નોંધાઈ ગયું!');
    setTimeout(() => setToastMsg(null), 2500);
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
  };

  // Clear observations
  const handleClearObservations = () => {
    if (confirm('શું તમે અવલોકન કોઠો સાફ કરવા માંગો છો?')) {
      setObservations([]);
    }
  };

  // Mean Resistance Calculation
  const meanResistance = useMemo(() => {
    if (observations.length === 0) return 0;
    const sum = observations.reduce((acc, curr) => acc + curr.resistance, 0);
    return Number((sum / observations.length).toFixed(2));
  }, [observations]);

  // Graph Slope calculation
  const graphSlope = useMemo(() => {
    if (observations.length < 2) return null;
    // Linear regression through origin: Slope = sum(I * V) / sum(I * I)
    let num = 0;
    let den = 0;
    observations.forEach(o => {
      num += o.current * o.voltage;
      den += o.current * o.current;
    });
    if (den === 0) return null;
    return Number((num / den).toFixed(2));
  }, [observations]);

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-600 text-emerald-200 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Advanced Physics Master Lab Direct Banner */}
      <div className="bg-gradient-to-r from-sky-950 via-indigo-950 to-purple-950 border border-sky-500/40 rounded-2xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-amber-300 font-bold shrink-0">
            ⚡
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              ફિઝિક્સ માસ્ટર લેબ (Advanced Physics Lab - Class 12)
              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-700 px-2 py-0.5 rounded-full font-bold">
                સંપૂર્ણ સિલેબસ
              </span>
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              વિકિરણની દ્વૈત પ્રકૃતિ (ફોટોઇલેક્ટ્રિક અસર), પરમાણુઓ (રૂધરફર્ડ અને બોહર), ન્યુક્લિયસ (ક્ષય & B/A વક્ર), સેમિકન્ડક્ટર (ડાયોડ, ઝેનર, લોજિક ગેટ્સ)
            </p>
          </div>
        </div>
        <a
          href="/physics_master_lab.html"
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap text-xs bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold px-4 py-2 rounded-xl transition shadow-md flex items-center gap-1.5 shrink-0"
        >
          <span>માસ્ટર લેબ ખોલો ↗</span>
        </a>
      </div>

      {/* Alert / Status Bar */}
      <div 
        id="circuit-status-banner"
        className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md ${
          circuitStatus.isError
            ? 'bg-rose-950/80 border-rose-600 text-rose-200'
            : circuitStatus.isValid
            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
            : 'bg-slate-800/90 border-slate-700 text-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          {circuitStatus.isError ? (
            <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0 animate-pulse" />
          ) : circuitStatus.isValid ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
          ) : (
            <Info className="w-6 h-6 text-sky-400 shrink-0" />
          )}
          <div>
            <h4 className="font-bold text-base tracking-wide flex items-center gap-2">
              {circuitStatus.message}
            </h4>
            <p className="text-xs opacity-90 mt-0.5">{circuitStatus.details}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            id="auto-wire-btn"
            onClick={handleAutoWire}
            className="flex-1 sm:flex-initial text-xs bg-sky-600 hover:bg-sky-500 text-white font-semibold px-3 py-2 rounded-xl transition flex items-center justify-center gap-1.5 shadow"
          >
            <Sparkles className="w-3.5 h-3.5" />
            ઓટો જોડાણ (ગાઈડ)
          </button>
          <button
            id="clear-wire-btn"
            onClick={handleClearWires}
            className="flex-1 sm:flex-initial text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-3 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            વાયર સાફ કરો
          </button>
          <button
            onClick={() => setShowTheoryModal(true)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            સિદ્ધાંત
          </button>
        </div>
      </div>

      {/* Main Lab Bench Workspace */}
      <div className="relative w-full bg-slate-950 rounded-3xl border-2 border-slate-800 shadow-2xl overflow-hidden p-4 md:p-6">
        {/* Board Background Texture and Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px] opacity-30 pointer-events-none" />

        {/* Header inside Bench */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-bold text-sm text-slate-200 tracking-wide">
              પ્રયોગ પરિપથ બોર્ડ (Interactive Circuit Board)
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> ધન (+)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-600 inline-block" /> ઋણ (-)
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-sky-400 font-medium">ટર્મિનલ પર ક્લિક કરી વાયર જોડો</span>
          </div>
        </div>

        {/* SVG Wiring Canvas Overlay */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
          style={{ overflow: 'visible' }}
        >
          {wires.map((wire) => {
            const t1 = terminalsMap[wire.fromTerminalId];
            const t2 = terminalsMap[wire.toTerminalId];
            if (!t1 || !t2) return null;

            // Bezier curve calculations for natural hanging wire appearance
            const dx = t2.xPercent - t1.xPercent;
            const dy = t2.yPercent - t1.yPercent;
            const cx = (t1.xPercent + t2.xPercent) / 2;
            const cy = Math.max(t1.yPercent, t2.yPercent) + Math.min(18, Math.hypot(dx, dy) * 0.25);

            return (
              <g key={wire.id}>
                {/* Shadow */}
                <path
                  d={`M ${t1.xPercent}% ${t1.yPercent}% Q ${cx}% ${cy + 2}% ${t2.xPercent}% ${t2.yPercent}%`}
                  fill="none"
                  stroke="rgba(0,0,0,0.6)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                {/* Main wire */}
                <path
                  d={`M ${t1.xPercent}% ${t1.yPercent}% Q ${cx}% ${cy}% ${t2.xPercent}% ${t2.yPercent}%`}
                  fill="none"
                  stroke={wire.color || '#38bdf8'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Active drag line if terminal is selected */}
          {selectedTerminal && (
            <circle
              cx={`${terminalsMap[selectedTerminal].xPercent}%`}
              cy={`${terminalsMap[selectedTerminal].yPercent}%`}
              r="12"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2.5"
              className="animate-ping opacity-75"
            />
          )}
        </svg>

        {/* Apparatus Layout Grid */}
        <div className="relative z-30 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          
          {/* 1. BATTERY ELIMINATOR */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">બેટરી એલિમિનેટર</h5>
                <span className="text-[11px] text-slate-400">DC પાવર સપ્લાય</span>
              </div>
              <button
                id="battery-power-btn"
                onClick={() => setIsBatteryOn(!isBatteryOn)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow ${
                  isBatteryOn 
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500' 
                    : 'bg-rose-700 text-white hover:bg-rose-600'
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                {isBatteryOn ? 'પાવર: ON' : 'પાવર: OFF'}
              </button>
            </div>

            {/* Voltage knob selector */}
            <div className="mb-4">
              <div className="flex justify-between items-center text-xs text-slate-300 mb-1.5">
                <span>વોલ્ટેજ સેટિંગ:</span>
                <span className="font-mono font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded">
                  {batteryVoltage.toFixed(1)} V
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {[2, 4, 6, 8, 10].map(v => (
                  <button
                    key={v}
                    onClick={() => setBatteryVoltage(v)}
                    className={`py-1 rounded text-xs font-bold border transition ${
                      batteryVoltage === v
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {v}V
                  </button>
                ))}
              </div>
            </div>

            {/* Terminals */}
            <div className="flex items-center justify-around bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              {/* Positive (+) */}
              <button
                id="terminal-bat-pos"
                onClick={() => handleTerminalClick('bat_pos')}
                className={`group flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                  selectedTerminal === 'bat_pos' ? 'bg-red-500/30 ring-2 ring-red-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-red-600 border-2 border-red-300 flex items-center justify-center text-white font-bold text-xs shadow-lg group-hover:scale-110 transition">
                  +
                </div>
                <span className="text-[10px] text-red-400 font-bold">ધન (+)</span>
              </button>

              {/* Negative (-) */}
              <button
                id="terminal-bat-neg"
                onClick={() => handleTerminalClick('bat_neg')}
                className={`group flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                  selectedTerminal === 'bat_neg' ? 'bg-slate-700/50 ring-2 ring-slate-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 border-2 border-slate-400 flex items-center justify-center text-slate-200 font-bold text-xs shadow-lg group-hover:scale-110 transition">
                  -
                </div>
                <span className="text-[10px] text-slate-400 font-bold">ઋણ (-)</span>
              </button>
            </div>
          </div>

          {/* 2. PLUG KEY (પ્લગ કી) */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">પ્લગ કી (Plug Key)</h5>
                <span className="text-[11px] text-slate-400">એક-માર્ગી કી</span>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                isKeyPlugged ? 'bg-emerald-950 text-emerald-300 border border-emerald-600' : 'bg-rose-950 text-rose-300 border border-rose-600'
              }`}>
                {isKeyPlugged ? 'દાખલ કરેલ (Closed)' : 'કાઢેલ (Open)'}
              </span>
            </div>

            {/* Interactive Brass Block Visualization */}
            <div className="my-2 flex flex-col items-center justify-center">
              <div 
                id="plug-key-interactive"
                onClick={() => setIsKeyPlugged(!isKeyPlugged)}
                className="cursor-pointer group flex items-center justify-center bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 p-3.5 rounded-2xl border-2 border-amber-400/80 shadow-lg relative w-44 hover:brightness-110 transition active:scale-95"
                title="પ્લગ દાખલ કરવા અથવા કાઢવા ટેપ કરો"
              >
                {/* Brass Left Block */}
                <div className="w-12 h-10 bg-amber-500 rounded-l-md border border-amber-300 shadow-inner" />
                
                {/* Plug Gap & Brass Pin */}
                <div className="w-10 h-10 bg-amber-900 border-x-2 border-amber-950 flex items-center justify-center relative">
                  {isKeyPlugged ? (
                    <div className="w-7 h-11 bg-gradient-to-b from-amber-200 to-amber-500 rounded border border-amber-100 shadow-md flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-950" />
                    </div>
                  ) : (
                    <div className="w-4 h-4 rounded-full bg-slate-950 border border-amber-800 animate-pulse" />
                  )}
                </div>

                {/* Brass Right Block */}
                <div className="w-12 h-10 bg-amber-500 rounded-r-md border border-amber-300 shadow-inner" />
              </div>
              <span className="text-[10px] text-amber-300 mt-1">
                (ટેપ કરી પ્લગ દાખલ / દૂર કરો)
              </span>
            </div>

            {/* Key Terminals */}
            <div className="flex items-center justify-around bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <button
                id="terminal-key-t1"
                onClick={() => handleTerminalClick('key_t1')}
                className={`group flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                  selectedTerminal === 'key_t1' ? 'bg-amber-500/30 ring-2 ring-amber-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-amber-500 border-2 border-amber-200 flex items-center justify-center text-slate-950 font-bold text-xs shadow-lg group-hover:scale-110 transition">
                  T1
                </div>
                <span className="text-[10px] text-amber-300 font-bold">ટર્મિનલ ૧</span>
              </button>

              <button
                id="terminal-key-t2"
                onClick={() => handleTerminalClick('key_t2')}
                className={`group flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                  selectedTerminal === 'key_t2' ? 'bg-amber-500/30 ring-2 ring-amber-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-amber-500 border-2 border-amber-200 flex items-center justify-center text-slate-950 font-bold text-xs shadow-lg group-hover:scale-110 transition">
                  T2
                </div>
                <span className="text-[10px] text-amber-300 font-bold">ટર્મિનલ ૨</span>
              </button>
            </div>
          </div>

          {/* 3. RHEOSTAT (રીઓસ્ટેટ - ચલ અવરોધ) */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">રીઓસ્ટેટ (Rheostat)</h5>
                <span className="text-[11px] text-slate-400">ચલ અવરોધ કંટ્રોલ</span>
              </div>
              <span className="font-mono text-xs font-bold text-sky-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {effectiveRheoR} Ω ({rheostatPosition}%)
              </span>
            </div>

            {/* Visual Slider Wiper */}
            <div className="my-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>સ્લાઈડર (વાઈપર):</span>
                <span>0 Ω → 25 Ω</span>
              </div>
              <input
                id="rheostat-slider-input"
                type="range"
                min="0"
                max="100"
                value={rheostatPosition}
                onChange={(e) => setRheostatPosition(Number(e.target.value))}
                className="w-full accent-sky-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="w-full h-3 bg-gradient-to-r from-amber-900 via-amber-700 to-amber-900 rounded-full mt-1.5 border border-amber-600/40 relative">
                {/* Wiper position indicator */}
                <div 
                  className="absolute top-[-3px] w-3 h-5 bg-sky-400 rounded-sm shadow-md border border-white"
                  style={{ left: `calc(${rheostatPosition}% - 6px)` }}
                />
              </div>
            </div>

            {/* Rheostat Terminals */}
            <div className="flex items-center justify-around bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <button
                id="terminal-rheo-bot-left"
                onClick={() => handleTerminalClick('rheo_bot_left')}
                className={`group flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                  selectedTerminal === 'rheo_bot_left' ? 'bg-sky-500/30 ring-2 ring-sky-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-slate-700 border-2 border-slate-400 flex items-center justify-center text-slate-200 font-bold text-xs shadow-lg group-hover:scale-110 transition">
                  L1
                </div>
                <span className="text-[10px] text-slate-400 font-bold">નીચે ટર્મિનલ</span>
              </button>

              <button
                id="terminal-rheo-top-wiper"
                onClick={() => handleTerminalClick('rheo_top_wiper')}
                className={`group flex flex-col items-center gap-1 p-2 rounded-xl transition ${
                  selectedTerminal === 'rheo_top_wiper' ? 'bg-sky-500/30 ring-2 ring-sky-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-7 h-7 rounded-full bg-sky-600 border-2 border-sky-300 flex items-center justify-center text-white font-bold text-xs shadow-lg group-hover:scale-110 transition">
                  W
                </div>
                <span className="text-[10px] text-sky-400 font-bold">ઉપર વાઈપર</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Apparatus Row: Meters & Resistor */}
        <div className="relative z-30 grid grid-cols-1 md:grid-cols-3 gap-6 items-center mt-6 pt-4 border-t border-slate-800/80">
          
          {/* 4. VOLTMETER */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col items-center">
            <AnalogMeter
              type="voltmeter"
              value={voltageV}
              maxValue={10}
              minValue={0}
              unit="V"
              label="V"
              gujaratiLabel="વોલ્ટમીટર (સમાંતર)"
              isCircuitClosed={circuitStatus.isValid && isBatteryOn && isKeyPlugged}
            />

            {/* Voltmeter Terminals */}
            <div className="w-full flex items-center justify-around bg-slate-950 p-2 rounded-xl border border-slate-800 mt-3">
              <button
                id="terminal-volt-pos"
                onClick={() => handleTerminalClick('volt_pos')}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                  selectedTerminal === 'volt_pos' ? 'bg-red-500/30 ring-2 ring-red-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-red-600 border-2 border-red-300 flex items-center justify-center text-white font-bold text-[10px] shadow-lg group-hover:scale-110 transition">
                  +
                </div>
                <span className="text-[9px] text-red-400 font-bold">V (+)</span>
              </button>

              <button
                id="terminal-volt-neg"
                onClick={() => handleTerminalClick('volt_neg')}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                  selectedTerminal === 'volt_neg' ? 'bg-slate-700/50 ring-2 ring-slate-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-slate-900 border-2 border-slate-400 flex items-center justify-center text-slate-200 font-bold text-[10px] shadow-lg group-hover:scale-110 transition">
                  -
                </div>
                <span className="text-[9px] text-slate-400 font-bold">V (-)</span>
              </button>
            </div>
          </div>

          {/* 5. UNKNOWN RESISTOR (અજ્ઞાત અવરોધ તાર) */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between h-full">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">અજ્ઞાત અવરોધ તાર (R)</h5>
                <span className="text-[11px] text-slate-400">નાઇક્રોમ કોઈલ બોબિન</span>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                R = {resistorValue} Ω
              </span>
            </div>

            {/* Coil Visual */}
            <div className="my-3 flex flex-col items-center justify-center">
              <div className="w-36 h-16 bg-amber-950/70 rounded-xl border-2 border-amber-700/70 p-2 flex items-center justify-center relative overflow-hidden shadow-inner">
                {/* Winding wire lines */}
                <div className="flex gap-1.5 items-center">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="w-1.5 h-12 bg-gradient-to-b from-amber-300 via-amber-500 to-amber-600 rounded-full shadow-sm" />
                  ))}
                </div>
              </div>
              <div className="flex gap-1.5 mt-2">
                {[5, 10, 15, 20].map((val) => (
                  <button
                    key={val}
                    onClick={() => setResistorValue(val)}
                    className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                      resistorValue === val
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                    }`}
                  >
                    {val}Ω
                  </button>
                ))}
              </div>
            </div>

            {/* Resistor Terminals */}
            <div className="flex items-center justify-around bg-slate-950 p-2 rounded-xl border border-slate-800">
              <button
                id="terminal-res-t1"
                onClick={() => handleTerminalClick('res_t1')}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                  selectedTerminal === 'res_t1' ? 'bg-amber-500/30 ring-2 ring-amber-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-amber-500 border-2 border-amber-200 flex items-center justify-center text-slate-950 font-bold text-[10px] shadow-lg group-hover:scale-110 transition">
                  A
                </div>
                <span className="text-[9px] text-amber-300 font-bold">ટર્મિનલ A</span>
              </button>

              <button
                id="terminal-res-t2"
                onClick={() => handleTerminalClick('res_t2')}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                  selectedTerminal === 'res_t2' ? 'bg-amber-500/30 ring-2 ring-amber-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-amber-500 border-2 border-amber-200 flex items-center justify-center text-slate-950 font-bold text-[10px] shadow-lg group-hover:scale-110 transition">
                  B
                </div>
                <span className="text-[9px] text-amber-300 font-bold">ટર્મિનલ B</span>
              </button>
            </div>
          </div>

          {/* 6. AMMETER */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col items-center">
            <AnalogMeter
              type="ammeter"
              value={currentI}
              maxValue={3.0}
              minValue={0}
              unit="A"
              label="A"
              gujaratiLabel="એમીટર (શ્રેણી)"
              isCircuitClosed={circuitStatus.isValid && isBatteryOn && isKeyPlugged}
            />

            {/* Ammeter Terminals */}
            <div className="w-full flex items-center justify-around bg-slate-950 p-2 rounded-xl border border-slate-800 mt-3">
              <button
                id="terminal-amm-pos"
                onClick={() => handleTerminalClick('amm_pos')}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                  selectedTerminal === 'amm_pos' ? 'bg-red-500/30 ring-2 ring-red-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-red-600 border-2 border-red-300 flex items-center justify-center text-white font-bold text-[10px] shadow-lg group-hover:scale-110 transition">
                  +
                </div>
                <span className="text-[9px] text-red-400 font-bold">A (+)</span>
              </button>

              <button
                id="terminal-amm-neg"
                onClick={() => handleTerminalClick('amm_neg')}
                className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition ${
                  selectedTerminal === 'amm_neg' ? 'bg-slate-700/50 ring-2 ring-slate-400' : 'hover:bg-slate-800'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-slate-900 border-2 border-slate-400 flex items-center justify-center text-slate-200 font-bold text-[10px] shadow-lg group-hover:scale-110 transition">
                  -
                </div>
                <span className="text-[9px] text-slate-400 font-bold">A (-)</span>
              </button>
            </div>
          </div>

        </div>

        {/* Live Action Bar: Record Reading Button */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs text-slate-300">
            <span className="font-mono bg-slate-900 px-2.5 py-1 rounded border border-slate-700">
              V: <strong className="text-amber-400">{voltageV.toFixed(2)} V</strong>
            </span>
            <span className="font-mono bg-slate-900 px-2.5 py-1 rounded border border-slate-700">
              I: <strong className="text-sky-400">{currentI.toFixed(2)} A</strong>
            </span>
            <span className="font-mono bg-slate-900 px-2.5 py-1 rounded border border-slate-700">
              R = V/I: <strong className="text-emerald-400">{currentI > 0 ? (voltageV / currentI).toFixed(2) : '0.00'} Ω</strong>
            </span>
          </div>

          <button
            id="record-reading-btn"
            onClick={handleAddObservation}
            disabled={!circuitStatus.isValid || !isKeyPlugged || !isBatteryOn}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition ${
              circuitStatus.isValid && isKeyPlugged && isBatteryOn
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white cursor-pointer'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
            }`}
          >
            <Plus className="w-4 h-4" />
            + અવલોકન કોઠામાં રીડિંગ નોંધો
          </button>
        </div>
      </div>

      {/* Observation Table and Graph Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Observation Table (અવલોકન કોઠો) */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-sky-950 rounded-xl text-sky-400 border border-sky-800">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">અવલોકન કોઠો (Observation Table)</h4>
                  <span className="text-xs text-slate-400">વોલ્ટેજ અને પ્રવાહના મૂલ્યો</span>
                </div>
              </div>

              {observations.length > 0 && (
                <button
                  onClick={handleClearObservations}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-900"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  સાફ કરો
                </button>
              )}
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                    <th className="p-2.5 text-center">ક્રમ</th>
                    <th className="p-2.5 text-center">વોલ્ટમીટર (V)</th>
                    <th className="p-2.5 text-center">એમીટર (I)</th>
                    <th className="p-2.5 text-center font-bold text-emerald-400">R = V/I (Ω)</th>
                    <th className="p-2.5 text-center">સમય</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {observations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        હજુ સુધી કોઈ રીડિંગ નોંધાયેલ નથી. રીઓસ્ટેટ બદલીને "રીડિંગ નોંધો" પર ક્લિક કરો.
                      </td>
                    </tr>
                  ) : (
                    observations.map((obs, idx) => (
                      <tr key={obs.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-2.5 text-center font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="p-2.5 text-center font-mono text-amber-400 font-medium">{obs.voltage.toFixed(2)} V</td>
                        <td className="p-2.5 text-center font-mono text-sky-400 font-medium">{obs.current.toFixed(2)} A</td>
                        <td className="p-2.5 text-center font-mono text-emerald-400 font-bold">{obs.resistance.toFixed(2)} Ω</td>
                        <td className="p-2.5 text-center text-[10px] text-slate-500">{obs.timestamp}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Results Summary Box */}
          <div className="mt-4 p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-300">
              <span className="text-slate-400">કુલ અવલોકનો:</span> <strong className="text-white">{observations.length}</strong>
            </div>
            <div className="text-sm font-bold text-emerald-400">
              સરેરાશ અવરોધ <span className="font-mono">(R̄) = {meanResistance > 0 ? `${meanResistance} Ω` : '--'}</span>
            </div>
          </div>
        </div>

        {/* Live V vs I Graph (આલેખ) */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-950 rounded-xl text-emerald-400 border border-emerald-800">
                  <ChartIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">V vs I આલેખ (Graph)</h4>
                  <span className="text-xs text-slate-400">ઢાળ (Slope) = અજ્ઞાત તારનો અવરોધ</span>
                </div>
              </div>

              {graphSlope !== null && (
                <span className="text-xs font-mono font-bold text-sky-400 bg-sky-950/60 px-2.5 py-1 rounded-lg border border-sky-800">
                  ઢાળ R = {graphSlope} Ω
                </span>
              )}
            </div>

            {/* SVG Graph View */}
            <div className="w-full aspect-[16/10] bg-slate-950 rounded-2xl border border-slate-800 relative p-3 flex items-center justify-center">
              <svg viewBox="0 0 320 200" className="w-full h-full">
                {/* Grid lines */}
                {Array.from({ length: 7 }).map((_, i) => (
                  <line
                    key={`gx-${i}`}
                    x1={40 + i * 40}
                    y1={20}
                    x2={40 + i * 40}
                    y2={160}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                ))}
                {Array.from({ length: 6 }).map((_, i) => (
                  <line
                    key={`gy-${i}`}
                    x1={40}
                    y1={20 + i * 28}
                    x2={280}
                    y2={20 + i * 28}
                    stroke="#1e293b"
                    strokeWidth="1"
                    strokeDasharray="2 2"
                  />
                ))}

                {/* X and Y Axes */}
                <line x1="40" y1="160" x2="295" y2="160" stroke="#64748b" strokeWidth="2" markerEnd="url(#arrow)" />
                <line x1="40" y1="160" x2="40" y2="15" stroke="#64748b" strokeWidth="2" />

                {/* Axis Labels */}
                <text x="290" y="175" fill="#38bdf8" fontSize="10" fontWeight="bold" textAnchor="end">
                  I (એમ્પીયર) →
                </text>
                <text x="15" y="25" fill="#f59e0b" fontSize="10" fontWeight="bold" transform="rotate(-90 20 25)" textAnchor="end">
                  V (વોલ્ટ) →
                </text>
                <text x="32" y="172" fill="#94a3b8" fontSize="9" textAnchor="middle">0</text>

                {/* Scale Markings */}
                <text x="120" y="172" fill="#64748b" fontSize="8" textAnchor="middle">1.0 A</text>
                <text x="200" y="172" fill="#64748b" fontSize="8" textAnchor="middle">2.0 A</text>
                <text x="280" y="172" fill="#64748b" fontSize="8" textAnchor="middle">3.0 A</text>

                <text x="32" y="104" fill="#64748b" fontSize="8" textAnchor="end">5 V</text>
                <text x="32" y="48" fill="#64748b" fontSize="8" textAnchor="end">10 V</text>

                {/* Best Fit Line if slope exists */}
                {graphSlope !== null && (
                  <line
                    x1="40"
                    y1="160"
                    x2={40 + 2.5 * 80}
                    y2={160 - (2.5 * graphSlope * 11.2)}
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                  />
                )}

                {/* Plotted Points */}
                {observations.map((obs, idx) => {
                  // Map I (0 to 3 A) -> x (40 to 280)
                  const cx = 40 + (obs.current / 3.0) * 240;
                  // Map V (0 to 10 V) -> y (160 to 20)
                  const cy = 160 - (obs.voltage / 10.0) * 140;

                  return (
                    <g key={obs.id}>
                      <circle cx={cx} cy={cy} r="4.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
                      <text x={cx + 6} y={cy - 4} fill="#e2e8f0" fontSize="8" fontFamily="monospace">
                        P{idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Graph Explanation */}
          <div className="mt-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span>સૂત્ર: <strong className="text-amber-300">R = ΔV / ΔI</strong> (સુરેખાનો ઢાળ)</span>
            <span className="text-emerald-400 font-semibold">ઓહ્મના નિયમની ચકાસણી થાય છે.</span>
          </div>
        </div>

      </div>

      {/* Theory / Procedure Modal */}
      {showTheoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-bold text-lg text-amber-400 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                પ્રયોગ: ઓહ્મનો નિયમ અને અજ્ઞાત અવરોધ શોધવો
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
                <p>આપેલા અજ્ઞાત અવરોધ તારમાંથી વહેતા પ્રવાહ (I) અને તેના બે છેડા વચ્ચેના વિદ્યુતસ્થિતિમાનના તફાવત (V) નો સંબંધ મેળવી ઓહ્મના નિયમની ચકાસણી કરવી અને તારનો અવરોધ (R) શોધવો.</p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૨. સિદ્ધાંત (Principle & Formula):</h5>
                <p>નિશ્ચિત ભૌતિક પરિસ્થિતિમાં વાહક તારમાંથી વહેતો પ્રવાહ (I) તેના બે છેડા વચ્ચેના વિદ્યુતસ્થિતિમાનના તફાવત (V) ના સમપ્રમાણમાં હોય છે:</p>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 my-2 font-mono text-center text-amber-300 font-bold">
                  V ∝ I &nbsp; ⇒ &nbsp; V = I · R &nbsp; ⇒ &nbsp; R = V / I
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૩. સાધનો જોડાણ પદ્ધતિ (Wiring Procedure):</h5>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-xs">
                  <li>બેટરીના ધન (+) છેડાને પ્લગ કી સાથે જોડો.</li>
                  <li>કીના બીજા છેડાને રીઓસ્ટેટના નીચેના ટર્મિનલ સાથે જોડો.</li>
                  <li>રીઓસ્ટેટના ઉપરના સ્લાઈડર વાઈપરને એમીટરના ધન (+) ટર્મિનલ સાથે જોડો.</li>
                  <li>એમીટરના ઋણ (-) ટર્મિનલને અજ્ઞાત અવરોધ તારના એક છેડે જોડો.</li>
                  <li>અવરોધ તારના બીજા છેડાને બેટરીના ઋણ (-) છેડે જોડો (શ્રેણી જોડાણ પૂર્ણ).</li>
                  <li>વોલ્ટમીટરને અજ્ઞાત અવરોધ તારના બે છેડા સાથે સમાંતર (Parallel) માં જોડો.</li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">૪. સાવચેતીઓ (Precautions):</h5>
                <p className="text-xs text-slate-400">
                  - બધા જોડાણો ચુસ્ત હોવા જોઈએ.<br />
                  - એમીટર હંમેશા શ્રેણીમાં અને વોલ્ટમીટર હંમેશા સમાંતરમાં જોડવું.<br />
                  - રીડિંગ લેતી વખતે જ કી દાખલ કરવી જેથી તાર ગરમ થઈ અવરોધ બદલાય નહીં.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                સમજાયું, પ્રયોગ શરૂ કરો
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
