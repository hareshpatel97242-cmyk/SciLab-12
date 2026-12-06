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
import { useLanguage } from '../../context/LanguageContext';
import { consumePendingSimulatorCommand, SimulatorControlCommand } from '../../lib/webMcpBridge';
import { appStorage } from '../../lib/storage';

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
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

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
  const [confirmClearObs, setConfirmClearObs] = useState<boolean>(false);
  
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
        message: tr('સાધનોને વાયર વડે જોડો. ટર્મિનલ પર ટેપ કરો.', 'Connect apparatus using wires. Tap terminals to link.', 'उपकरणों को तार से जोड़ें। टर्मिनल पर टैप करें।'),
        isError: false,
        details: tr('પરિપથ શરૂ કરવા બેટરી(+) થી કી(T1) સુધી વાયર જોડો.', 'Start by connecting Battery(+) to Key(T1), or tap Auto Wire.', 'शुरू करने के लिए बैटरी(+) को कुंजी(T1) से जोड़ें।')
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
    const keyConnectedToBatPos = hasConnection('bat_pos', 'key_t1') || hasConnection('bat_pos', 'key_t2');
    const keyOther = hasConnection('bat_pos', 'key_t1') ? 'key_t2' : 'key_t1';
    const rheoConnectedToKey = hasConnection(keyOther, 'rheo_bot_left') || hasConnection(keyOther, 'rheo_top_wiper');
    const rheoOther = hasConnection(keyOther, 'rheo_bot_left') ? 'rheo_top_wiper' : 'rheo_bot_left';
    const ammConnectedToRheo = hasConnection(rheoOther, 'amm_pos') || hasConnection(rheoOther, 'amm_neg');
    const ammPolarityCorrect = hasConnection(rheoOther, 'amm_pos');
    const resConnectedToAmm = hasConnection('amm_neg', 'res_t1') || hasConnection('amm_neg', 'res_t2') ||
                              hasConnection('amm_pos', 'res_t1') || hasConnection('amm_pos', 'res_t2');
    const resConnectedNode = hasConnection('amm_neg', 'res_t1') ? 'res_t1' : 'res_t2';
    const resOtherNode = resConnectedNode === 'res_t1' ? 'res_t2' : 'res_t1';
    const resConnectedToBatNeg = hasConnection(resOtherNode, 'bat_neg');
    const voltPosConnected = hasConnection('volt_pos', 'res_t1') || hasConnection('volt_pos', 'res_t2');
    const voltNegConnected = hasConnection('volt_neg', 'res_t1') || hasConnection('volt_neg', 'res_t2');
    const voltParallel = voltPosConnected && voltNegConnected && 
                         ((hasConnection('volt_pos', resConnectedNode) && hasConnection('volt_neg', resOtherNode)) ||
                          (hasConnection('volt_pos', resOtherNode) && hasConnection('volt_neg', resConnectedNode)));

    const mainLoopClosed = keyConnectedToBatPos && rheoConnectedToKey && ammConnectedToRheo && resConnectedToAmm && resConnectedToBatNeg;

    if (wires.length >= 4 && !mainLoopClosed && !voltParallel) {
      return {
        isValid: false,
        message: tr('જોડાણ ભૂલભરેલું છે, ફરીથી ચકાસો.', 'Incorrect wiring detected, please re-check.', 'परिपथ संयोजन त्रुटिपूर्ण है, पुनः जांचें।'),
        isError: true,
        details: tr(
          'બેટરી(+) → કી → રીઓસ્ટેટ → એમીટર(+) → અવરોધ તાર → બેટરી(-) શ્રેણીમાં જોડો.',
          'Connect Battery(+) → Key → Rheostat → Ammeter(+) → Resistor → Battery(-) in series.',
          'बैटरी(+) → कुंजी → रियोस्टेट → अमीटर(+) → प्रतिरोध तार → बैटरी(-) श्रेणी में जोड़ें।'
        )
      };
    }

    if (mainLoopClosed && !voltParallel) {
      return {
        isValid: false,
        message: tr('વોલ્ટમીટરનું જોડાણ અધૂરું છે.', 'Voltmeter connection incomplete.', 'वोल्टमीटर संयोजन अधूरा है।'),
        isError: true,
        details: tr(
          'વોલ્ટમીટરને અજ્ઞાત અવરોધ તાર (A અને B) સાથે સમાંતરમાં જોડો.',
          'Connect Voltmeter in parallel across Resistor terminals (A and B).',
          'वोल्टमीटर को अज्ञात प्रतिरोध तार (A और B) के समानांतर जोड़ें।'
        )
      };
    }

    if (mainLoopClosed && voltParallel) {
      if (!ammPolarityCorrect) {
        return {
          isValid: false,
          message: tr('જોડાણ ભૂલભરેલું છે, ફરીથી ચકાસો.', 'Polarity error, please check Ammeter (+).', 'ध्रुवता त्रुटि, अमीटर (+) पुनः जांचें।'),
          isError: true,
          details: tr(
            'એમીટરના ધન (+) ધ્રુવ તરફ પ્રવાહ આવવો જોઈએ.',
            'Current should enter at the Ammeter positive (+) terminal.',
            'धारा अमीटर के धन (+) टर्मिनल से प्रवेश करनी चाहिए।'
          )
        };
      }
      return {
        isValid: true,
        message: tr('સંપૂર્ણ સાચું પરિપથ જોડાણ! ✓', 'Circuit Connected Properly! ✓', 'सही परिपथ संयोजन पूर्ण! ✓'),
        isError: false,
        details: isKeyPlugged && isBatteryOn 
          ? tr('પરિપથ ચાલુ છે. રીડિંગ જોઈ શકાય છે.', 'Circuit is active. Live meter readings are available.', 'परिपथ सक्रिय है। रीडिंग देखे जा सकते हैं।')
          : tr('કી નો પ્લગ દાખલ કરો અને બેટરી ચાલુ કરો.', 'Insert the plug key and turn ON the battery.', 'कुंजी लगाएं और बैटरी चालू करें।')
      };
    }

    return {
      isValid: false,
      message: tr('જોડાણ ચાલુ છે... બાકીના વાયર જોડો.', 'Wiring in progress... connect remaining terminals.', 'संयोजन जारी है... शेष तार जोड़ें।'),
      isError: false,
      details: tr(`${wires.length}/7 વાયર જોડાયા છે.`, `${wires.length}/7 wires connected.`, `${wires.length}/7 तार जुड़े हैं।`)
    };
  }, [wires, isKeyPlugged, isBatteryOn, language]);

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
      setToastMsg(tr('કૃપા કરીને પહેલા સાચો પરિપથ જોડો!', 'Please complete the valid circuit first!', 'कृपया पहले सही परिपथ जोड़ें!'));
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    if (!isKeyPlugged || !isBatteryOn) {
      setToastMsg(tr('પ્લગ કી દાખલ કરો અને બેટરી ચાલુ કરો!', 'Insert plug key and switch battery ON!', 'प्लग कुंजी लगाएं और बैटरी चालू करें!'));
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    if (currentI <= 0) return;

    const calcR = Number((voltageV / currentI).toFixed(2));
    const locale = language === 'en' ? 'en-US' : language === 'hi' ? 'hi-IN' : 'gu-IN';
    const newObs: OhmObservation = {
      id: `obs_${Date.now()}`,
      srNo: observations.length + 1,
      voltage: voltageV,
      current: currentI,
      resistance: calcR,
      timestamp: new Date().toLocaleTimeString(locale)
    };

    setObservations(prev => [...prev, newObs]);
    setToastMsg(tr('અવલોકન સફળતાપૂર્વક કોઠામાં નોંધાઈ ગયું!', 'Observation recorded to table!', 'अवलोकन सफलतापूर्वक तालिका में दर्ज हुआ!'));
    setTimeout(() => setToastMsg(null), 2500);
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
  };

  // Clear observations with inline confirm
  const handleClearObservations = () => {
    if (!confirmClearObs) {
      setConfirmClearObs(true);
      setTimeout(() => setConfirmClearObs(false), 3500);
      return;
    }
    setObservations([]);
    setConfirmClearObs(false);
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

  // WebMCP Autonomous Apparatus Listener (control_physics_circuit)
  const sweepTimersRef = React.useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => {
    const clearSweepTimers = () => {
      sweepTimersRef.current.forEach((id) => clearTimeout(id));
      sweepTimersRef.current = [];
    };

    const runCommand = (cmd: SimulatorControlCommand) => {
      if (cmd.target !== 'ohms_law') return;
      clearSweepTimers();

      if (cmd.action === 'auto_wire') {
        handleAutoWire();
        setIsBatteryOn(true);
        setIsKeyPlugged(true);
        return;
      }

      if (cmd.action === 'set_voltage' && typeof cmd.targetVoltage === 'number') {
        const clampedV = Math.min(12, Math.max(2, Math.round(cmd.targetVoltage)));
        setBatteryVoltage(clampedV);
        return;
      }

      if (cmd.action === 'set_rheostat' && typeof cmd.rheostatPercent === 'number') {
        setRheostatPosition(Math.min(100, Math.max(0, cmd.rheostatPercent)));
        return;
      }

      if (cmd.action === 'record_reading') {
        handleAddObservation();
        return;
      }

      if (cmd.action === 'run_full_demo') {
        const vBatt = Math.min(12, Math.max(2, Number(cmd.targetVoltage || batteryVoltage || 6)));
        handleAutoWire();
        setBatteryVoltage(vBatt);
        setIsBatteryOn(true);
        setIsKeyPlugged(true);
        setToastMsg(
          tr(
            'WebMCP ઓટોપાઇલટ: 7 વાયર જોડીને 3 V-I રીડિંગ્સ પ્લોટ થઈ રહ્યા છે...',
            'WebMCP Autopilot: Auto-wired 7 terminals — sweeping rheostat for 3 V-I points...',
            'WebMCP ऑटोपायलट: 7 तार जोड़कर 3 V-I रीडिंग प्लॉट की जा रही हैं...'
          )
        );

        const sweepPositions = [20, 50, 80];
        const locale = language === 'en' ? 'en-US' : language === 'hi' ? 'hi-IN' : 'gu-IN';

        sweepPositions.forEach((pos, idx) => {
          const timer = setTimeout(() => {
            setRheostatPosition(pos);
            const rheoR = (pos / 100) * 25.0;
            const totalR = resistorValue + rheoR + 0.6;
            const iVal = Number((vBatt / totalR).toFixed(3));
            const vVal = Number((iVal * resistorValue).toFixed(3));
            const rVal = iVal > 0 ? Number((vVal / iVal).toFixed(2)) : resistorValue;
            setObservations((prev) => [
              ...prev,
              {
                id: `obs_mcp_${Date.now()}_${idx}`,
                srNo: prev.length + 1,
                voltage: vVal,
                current: iVal,
                resistance: rVal,
                timestamp: new Date().toLocaleTimeString(locale),
              },
            ]);
            if (idx === sweepPositions.length - 1) {
              appStorage.saveNote(
                'ohms_law',
                `[WebMCP Circuit Autopilot] Auto-wired 7 terminals at ${vBatt}V battery; plotted 3 V-I points -> Mean R = ${resistorValue.toFixed(2)} Ω`
              );
              setToastMsg(
                tr(
                  'WebMCP ઓટોપાઇલટ પૂર્ણ: 3 વેરિફાઇડ રીડિંગ્સ V-I ગ્રાફ અને જર્નલમાં નોંધાયા!',
                  'WebMCP Autopilot complete: 3 verified V-I points plotted and logged to Student Journal!',
                  'WebMCP ऑटोपायलट पूर्ण: 3 सत्यापित रीडिंग V-I ग्राफ़ व जर्नल में दर्ज हो गईं!'
                )
              );
              setTimeout(() => setToastMsg(null), 3500);
            }
          }, (idx + 1) * 480);
          sweepTimersRef.current.push(timer);
        });
      }
    };

    const pending = consumePendingSimulatorCommand('ohms_law');
    if (pending) runCommand(pending);

    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<SimulatorControlCommand>).detail;
      if (detail?.target === 'ohms_law') {
        (window as any).__SCILAB12_PENDING_SIM_CMD__ = null;
        runCommand(detail);
      }
    };
    window.addEventListener('scilab:sim-control', onEvent);
    return () => {
      clearSweepTimers();
      window.removeEventListener('scilab:sim-control', onEvent);
    };
  }, [resistorValue, batteryVoltage, language]);

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="bg-emerald-950 border border-emerald-600 text-emerald-200 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg">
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
              {tr('ફિઝિક્સ માસ્ટર લેબ (Advanced Physics Lab - Class 12)', 'Physics Master Lab (Advanced Class 12)', 'फिजिक्स मास्टर लैब (कक्षा 12 उन्नत)')}
              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-700 px-2 py-0.5 rounded-full font-bold">
                {tr('સંપૂર્ણ સિલેબસ', 'Full Syllabus', 'संपूर्ण पाठ्यक्रम')}
              </span>
            </h4>
            <p className="text-xs text-slate-300 mt-0.5">
              {tr(
                'વિકિરણની દ્વૈત પ્રકૃતિ (ફોટોઇલેક્ટ્રિક અસર), પરમાણુઓ (રૂધરફર્ડ અને બોહર), ન્યુક્લિયસ (ક્ષય & B/A વક્ર), સેમિકન્ડક્ટર (ડાયોડ, ઝેનર, લોજિક ગેટ્સ)',
                'Dual Nature (Photoelectric Effect), Atoms (Bohr Spectrum), Nuclei (Decay & Binding Energy), Semiconductors (Diode, Zener, Logic Gates)',
                'द्वैत प्रकृति (प्रकाश विद्युत प्रभाव), परमाणु (बोहर मॉडल), नाभिक (क्षय व बंधन ऊर्जा), अर्धचालक (डायोड, ज़ेनर, लॉजिक गेट्स)'
              )}
            </p>
          </div>
        </div>
        <a
          href="/physics_master_lab.html"
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap text-xs bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-bold px-4 py-2 rounded-xl transition shadow-md flex items-center gap-1.5 shrink-0"
        >
          <span>{tr('માસ્ટર લેબ ખોલો ↗', 'Open Master Lab ↗', 'मास्टर लैब खोलें ↗')}</span>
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
            {tr('ઓટો જોડાણ (ગાઈડ)', 'Auto Wire (Guide)', 'ऑटो कनेक्शन (गाइड)')}
          </button>
          <button
            id="clear-wire-btn"
            onClick={handleClearWires}
            className="flex-1 sm:flex-initial text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold px-3 py-2 rounded-xl transition flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {tr('વાયર સાફ કરો', 'Clear Wires', 'तार हटाएं')}
          </button>
          <button
            onClick={() => setShowTheoryModal(true)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center justify-center gap-1.5"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {tr('સિદ્ધાંત', 'Theory', 'सिद्धांत')}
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
              {tr('પ્રયોગ પરિપથ બોર્ડ (Interactive Circuit Board)', 'Interactive Circuit Board', 'प्रयोग परिपथ बोर्ड (Interactive Circuit Board)')}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" /> {tr('ધન (+)', 'Positive (+)', 'धन (+)')}
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-800 border border-slate-600 inline-block" /> {tr('ઋણ (-)', 'Negative (-)', 'ऋण (-)')}
            </span>
            <span className="text-slate-500">|</span>
            <span className="text-sky-400 font-medium">{tr('ટર્મિનલ પર ક્લિક કરી વાયર જોડો', 'Click terminals to connect wires', 'तार जोड़ने के लिए टर्मिनल पर क्लिक करें')}</span>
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
                <h5 className="font-bold text-sm text-slate-200">{tr('બેટરી એલિમિનેટર', 'Battery Eliminator', 'बैटरी एलिमिनेटर')}</h5>
                <span className="text-[11px] text-slate-400">{tr('DC પાવર સપ્લાય', 'DC Power Supply', 'DC पावर सप्लाई')}</span>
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
                {isBatteryOn ? tr('પાવર: ON', 'Power: ON', 'पावर: ON') : tr('પાવર: OFF', 'Power: OFF', 'पावर: OFF')}
              </button>
            </div>

            {/* Voltage knob selector */}
            <div className="mb-4">
              <div className="flex justify-between items-center text-xs text-slate-300 mb-1.5">
                <span>{tr('વોલ્ટેજ સેટિંગ:', 'Voltage Setting:', 'वोल्टेज सेटिंग:')}</span>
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
                <span className="text-[10px] text-red-400 font-bold">{tr('ધન (+)', 'Pos (+)', 'धन (+)')}</span>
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
                <span className="text-[10px] text-slate-400 font-bold">{tr('ઋણ (-)', 'Neg (-)', 'ऋण (-)')}</span>
              </button>
            </div>
          </div>

          {/* 2. PLUG KEY */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">{tr('પ્લગ કી (Plug Key)', 'Plug Key', 'प्लग कुंजी (Plug Key)')}</h5>
                <span className="text-[11px] text-slate-400">{tr('એક-માર્ગી કી', 'One-Way Key', 'एक-मार्गी कुंजी')}</span>
              </div>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                isKeyPlugged ? 'bg-emerald-950 text-emerald-300 border border-emerald-600' : 'bg-rose-950 text-rose-300 border border-rose-600'
              }`}>
                {isKeyPlugged ? tr('દાખલ કરેલ (Closed)', 'Inserted (Closed)', 'लगी हुई (Closed)') : tr('કાઢેલ (Open)', 'Removed (Open)', 'निकाली गई (Open)')}
              </span>
            </div>

            {/* Interactive Brass Block Visualization */}
            <div className="my-2 flex flex-col items-center justify-center">
              <div 
                id="plug-key-interactive"
                onClick={() => setIsKeyPlugged(!isKeyPlugged)}
                className="cursor-pointer group flex items-center justify-center bg-gradient-to-r from-amber-700 via-amber-600 to-amber-700 p-3.5 rounded-2xl border-2 border-amber-400/80 shadow-lg relative w-44 hover:brightness-110 transition active:scale-95"
                title={tr('પ્લગ દાખલ કરવા અથવા કાઢવા ટેપ કરો', 'Tap to insert or remove plug key', 'प्लग लगाने या निकालने के लिए टैप करें')}
              >
                <div className="w-12 h-10 bg-amber-500 rounded-l-md border border-amber-300 shadow-inner" />
                <div className="w-10 h-10 bg-amber-900 border-x-2 border-amber-950 flex items-center justify-center relative">
                  {isKeyPlugged ? (
                    <div className="w-7 h-11 bg-gradient-to-b from-amber-200 to-amber-500 rounded border border-amber-100 shadow-md flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-950" />
                    </div>
                  ) : (
                    <div className="w-4 h-4 rounded-full bg-slate-950 border border-amber-800 animate-pulse" />
                  )}
                </div>
                <div className="w-12 h-10 bg-amber-500 rounded-r-md border border-amber-300 shadow-inner" />
              </div>
              <span className="text-[10px] text-amber-300 mt-1">
                {tr('(ટેપ કરી પ્લગ દાખલ / દૂર કરો)', '(Tap to insert / remove plug)', '(प्लग लगाने / निकालने के लिए टैप करें)')}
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
                <span className="text-[10px] text-amber-300 font-bold">{tr('ટર્મિનલ ૧', 'Terminal 1', 'टर्मिनल 1')}</span>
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
                <span className="text-[10px] text-amber-300 font-bold">{tr('ટર્મિનલ ૨', 'Terminal 2', 'टर्मिनल 2')}</span>
              </button>
            </div>
          </div>

          {/* 3. RHEOSTAT */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2 border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">{tr('રીઓસ્ટેટ (Rheostat)', 'Rheostat', 'रियोस्टेट (Rheostat)')}</h5>
                <span className="text-[11px] text-slate-400">{tr('ચલ અવરોધ કંટ્રોલ', 'Variable Resistance Control', 'परिवर्ती प्रतिरोध नियंत्रक')}</span>
              </div>
              <span className="font-mono text-xs font-bold text-sky-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {effectiveRheoR} Ω ({rheostatPosition}%)
              </span>
            </div>

            {/* Visual Slider Wiper */}
            <div className="my-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>{tr('સ્લાઈડર (વાઈપર):', 'Slider (Wiper):', 'स्लाइडर (वाइपर):')}</span>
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
                <span className="text-[10px] text-slate-400 font-bold">{tr('નીચે ટર્મિનલ', 'Lower Terminal', 'निचला टर्मिनल')}</span>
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
                <span className="text-[10px] text-sky-400 font-bold">{tr('ઉપર વાઈપર', 'Upper Wiper', 'ऊपरी वाइपर')}</span>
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
              gujaratiLabel={tr('વોલ્ટમીટર (સમાંતર)', 'Voltmeter (Parallel)', 'वोल्टमीटर (समानांतर)')}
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

          {/* 5. UNKNOWN RESISTOR */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-700/80 p-4 shadow-xl flex flex-col justify-between h-full">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <h5 className="font-bold text-sm text-slate-200">{tr('અજ્ઞાત અવરોધ તાર (R)', 'Unknown Resistance Wire (R)', 'अज्ञात प्रतिरोध तार (R)')}</h5>
                <span className="text-[11px] text-slate-400">{tr('નાઇક્રોમ કોઈલ બોબિન', 'Nichrome Wire Coil', 'नाइक्रोम तार कुंडली')}</span>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                R = {resistorValue} Ω
              </span>
            </div>

            {/* Coil Visual */}
            <div className="my-3 flex flex-col items-center justify-center">
              <div className="w-36 h-16 bg-amber-950/70 rounded-xl border-2 border-amber-700/70 p-2 flex items-center justify-center relative overflow-hidden shadow-inner">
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
                <span className="text-[9px] text-amber-300 font-bold">{tr('ટર્મિનલ A', 'Terminal A', 'टर्मिनल A')}</span>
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
                <span className="text-[9px] text-amber-300 font-bold">{tr('ટર્મિનલ B', 'Terminal B', 'टर्मिनल B')}</span>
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
              gujaratiLabel={tr('એમીટર (શ્રેણી)', 'Ammeter (Series)', 'अमीटर (श्रेणी)')}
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
            {tr('+ અવલોકન કોઠામાં રીડિંગ નોંધો', '+ Record Reading to Table', '+ तालिका में रीडिंग दर्ज करें')}
          </button>
        </div>
      </div>

      {/* Observation Table and Graph Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Observation Table */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-sky-950 rounded-xl text-sky-400 border border-sky-800">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">{tr('અવલોકન કોઠો (Observation Table)', 'Observation Table', 'प्रेक्षण तालिका (Observation Table)')}</h4>
                  <span className="text-xs text-slate-400">{tr('વોલ્ટેજ અને પ્રવાહના મૂલ્યો', 'Voltage and Current Readings', 'वोल्टेज और धारा के मान')}</span>
                </div>
              </div>

              {observations.length > 0 && (
                <button
                  onClick={handleClearObservations}
                  className={`text-xs flex items-center gap-1 px-2.5 py-1 rounded-lg border transition ${
                    confirmClearObs
                      ? 'bg-rose-600 text-white border-rose-400 font-bold'
                      : 'text-rose-400 hover:text-rose-300 bg-rose-950/40 border-rose-900'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {confirmClearObs ? tr('ચોક્કસ સાફ કરો?', 'Confirm Clear?', 'पक्का साफ़ करें?') : tr('સાફ કરો', 'Clear', 'साफ़ करें')}
                </button>
              )}
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                    <th className="p-2.5 text-center">{tr('ક્રમ', 'Sr.', 'क्र.')}</th>
                    <th className="p-2.5 text-center">{tr('વોલ્ટમીટર (V)', 'Voltmeter (V)', 'वोल्टमीटर (V)')}</th>
                    <th className="p-2.5 text-center">{tr('એમીટર (I)', 'Ammeter (I)', 'अमीटर (I)')}</th>
                    <th className="p-2.5 text-center font-bold text-emerald-400">R = V/I (Ω)</th>
                    <th className="p-2.5 text-center">{tr('સમય', 'Time', 'समय')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {observations.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-500">
                        {tr(
                          'હજુ સુધી કોઈ રીડિંગ નોંધાયેલ નથી. રીઓસ્ટેટ બદલીને "રીડિંગ નોંધો" પર ક્લિક કરો.',
                          'No readings recorded yet. Adjust the rheostat slider and click "Record Reading".',
                          'अभी तक कोई रीडिंग दर्ज नहीं हुई है। रियोस्टेट बदलकर "रीडिंग दर्ज करें" पर क्लिक करें।'
                        )}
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
              <span className="text-slate-400">{tr('કુલ અવલોકનો:', 'Total Readings:', 'कुल प्रेक्षण:')}</span> <strong className="text-white">{observations.length}</strong>
            </div>
            <div className="text-sm font-bold text-emerald-400">
              {tr('સરેરાશ અવરોધ', 'Mean Resistance', 'औसत प्रतिरोध')} <span className="font-mono">(R̄) = {meanResistance > 0 ? `${meanResistance} Ω` : '--'}</span>
            </div>
          </div>
        </div>

        {/* Live V vs I Graph */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-950 rounded-xl text-emerald-400 border border-emerald-800">
                  <ChartIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">{tr('V vs I આલેખ (Graph)', 'V vs I Graph', 'V बनाम I ग्राफ')}</h4>
                  <span className="text-xs text-slate-400">{tr('ઢાળ (Slope) = અજ્ઞાત તારનો અવરોધ', 'Slope = Unknown Wire Resistance', 'ढाल (Slope) = अज्ञात तार का प्रतिरोध')}</span>
                </div>
              </div>

              {graphSlope !== null && (
                <span className="text-xs font-mono font-bold text-sky-400 bg-sky-950/60 px-2.5 py-1 rounded-lg border border-sky-800">
                  {tr('ઢાળ', 'Slope', 'ढाल')} R = {graphSlope} Ω
                </span>
              )}
            </div>

            {/* SVG Graph View */}
            <div className="w-full aspect-[16/10] bg-slate-950 rounded-2xl border border-slate-800 relative p-3 flex items-center justify-center">
              <svg viewBox="0 0 320 200" className="w-full h-full">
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
                  {tr('I (એમ્પીયર) →', 'I (Ampere) →', 'I (एम्पीयर) →')}
                </text>
                <text x="15" y="25" fill="#f59e0b" fontSize="10" fontWeight="bold" transform="rotate(-90 20 25)" textAnchor="end">
                  {tr('V (વોલ્ટ) →', 'V (Volt) →', 'V (वोल्ट) →')}
                </text>
                <text x="32" y="172" fill="#94a3b8" fontSize="9" textAnchor="middle">0</text>

                {/* Scale Markings */}
                <text x="120" y="172" fill="#64748b" fontSize="8" textAnchor="middle">1.0 A</text>
                <text x="200" y="172" fill="#64748b" fontSize="8" textAnchor="middle">2.0 A</text>
                <text x="280" y="172" fill="#64748b" fontSize="8" textAnchor="middle">3.0 A</text>

                <text x="32" y="104" fill="#64748b" fontSize="8" textAnchor="end">5 V</text>
                <text x="32" y="48" fill="#64748b" fontSize="8" textAnchor="end">10 V</text>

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

                {observations.map((obs, idx) => {
                  const cx = 40 + (obs.current / 3.0) * 240;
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
            <span>{tr('સૂત્ર:', 'Formula:', 'सूत्र:')} <strong className="text-amber-300">R = ΔV / ΔI</strong> {tr('(સુરેખાનો ઢાળ)', '(Slope of Line)', '(रेखा की ढाल)')}</span>
            <span className="text-emerald-400 font-semibold">{tr('ઓહ્મના નિયમની ચકાસણી થાય છે.', 'Verifies Ohm’s Law.', 'ओम के नियम का सत्यापन होता है।')}</span>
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
                {tr('પ્રયોગ: ઓહ્મનો નિયમ અને અજ્ઞાત અવરોધ શોધવો', 'Experiment: Ohm’s Law & Unknown Resistance', 'प्रयोग: ओम का नियम व अज्ञात प्रतिरोध')}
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
                <h5 className="font-bold text-sky-400 mb-1">{tr('૧. હેતુ (Aim):', '1. Aim:', '1. उद्देश्य:')}</h5>
                <p>{tr(
                  'આપેલા અજ્ઞાત અવરોધ તારમાંથી વહેતા પ્રવાહ (I) અને તેના બે છેડા વચ્ચેના વિદ્યુતસ્થિતિમાનના તફાવત (V) નો સંબંધ મેળવી ઓહ્મના નિયમની ચકાસણી કરવી અને તારનો અવરોધ (R) શોધવો.',
                  'To determine the resistance of a given wire by plotting a graph of potential difference (V) versus current (I), thereby verifying Ohm’s Law.',
                  'दिए गए अज्ञात प्रतिरोध तार के लिए विभवांतर (V) और विद्युत धारा (I) के बीच ग्राफ खींचकर ओम के नियम का सत्यापन करना तथा तार का प्रतिरोध ज्ञात करना।'
                )}</p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૨. સિદ્ધાંત (Principle & Formula):', '2. Principle & Formula:', '2. सिद्धांत एवं सूत्र:')}</h5>
                <p>{tr(
                  'નિશ્ચિત ભૌતિક પરિસ્થિતિમાં વાહક તારમાંથી વહેતો પ્રવાહ (I) તેના બે છેડા વચ્ચેના વિદ્યુતસ્થિતિમાનના તફાવત (V) ના સમપ્રમાણમાં હોય છે:',
                  'At constant temperature and physical conditions, the current (I) flowing through a conductor is directly proportional to the potential difference (V) across its ends:',
                  'नियत ताप व भौतिक अवस्था में किसी चालक से प्रवाहित धारा (I) उसके सिरों के बीच के विभवांतर (V) के समानुपाती होती है:'
                )}</p>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 my-2 font-mono text-center text-amber-300 font-bold">
                  V ∝ I &nbsp; ⇒ &nbsp; V = I · R &nbsp; ⇒ &nbsp; R = V / I
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૩. સાધનો જોડાણ પદ્ધતિ (Wiring Procedure):', '3. Wiring Procedure:', '3. परिपथ संयोजन विधि:')}</h5>
                <ul className="list-disc list-inside space-y-1 text-slate-400 text-xs">
                  <li>{tr('બેટરીના ધન (+) છેડાને પ્લગ કી સાથે જોડો.', 'Connect Battery (+) to Plug Key (T1).', 'बैटरी के धन (+) टर्मिनल को प्लग कुंजी (T1) से जोड़ें।')}</li>
                  <li>{tr('કીના બીજા છેડાને રીઓસ્ટેટના નીચેના ટર્મિનલ સાથે જોડો.', 'Connect Key (T2) to Rheostat lower terminal (L1).', 'कुंजी (T2) को रियोस्टेट के निचले टर्मिनल (L1) से जोड़ें।')}</li>
                  <li>{tr('રીઓસ્ટેટના ઉપરના સ્લાઈડર વાઈપરને એમીટરના ધન (+) ટર્મિનલ સાથે જોડો.', 'Connect Rheostat wiper (W) to Ammeter (+).', 'रियोस्टेट वाइपर (W) को अमीटर (+) से जोड़ें।')}</li>
                  <li>{tr('એમીટરના ઋણ (-) ટર્મિનલને અજ્ઞાત અવરોધ તારના એક છેડે જોડો.', 'Connect Ammeter (-) to Resistor terminal A.', 'अमीटर (-) को प्रतिरोध तार के टर्मिनल A से जोड़ें।')}</li>
                  <li>{tr('અવરોધ તારના બીજા છેડાને બેટરીના ઋણ (-) છેડે જોડો (શ્રેણી જોડાણ પૂર્ણ).', 'Connect Resistor terminal B to Battery (-) to complete the series loop.', 'तार के दूसरे सिरे B को बैटरी (-) से जोड़ें।')}</li>
                  <li>{tr('વોલ્ટમીટરને અજ્ઞાત અવરોધ તારના બે છેડા સાથે સમાંતર (Parallel) માં જોડો.', 'Connect Voltmeter in parallel across Resistor terminals A and B.', 'वोल्टमीटर को प्रतिरोध तार A और B के समानांतर जोड़ें।')}</li>
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૪. સાવચેતીઓ (Precautions):', '4. Precautions:', '4. सावधानियाँ:')}</h5>
                <p className="text-xs text-slate-400">
                  • {tr('બધા જોડાણો ચુસ્ત હોવા જોઈએ.', 'All electrical connections must be clean and tight.', 'सभी संयोजन कसे हुए होने चाहिए।')}<br />
                  • {tr('એમીટર હંમેશા શ્રેણીમાં અને વોલ્ટમીટર હંમેશા સમાંતરમાં જોડવું.', 'Ammeter must always be in series and Voltmeter in parallel.', 'अमीटर हमेशा श्रेणी में और वोल्टमीटर समानांतर में जोड़ें।')}<br />
                  • {tr('રીડિંગ લેતી વખતે જ કી દાખલ કરવી જેથી તાર ગરમ થઈ અવરોધ બદલાય નહીં.', 'Insert plug key only while taking readings to avoid heating of the resistance wire.', 'केवल रीडिंग लेते समय कुंजी लगाएं ताकि तार गर्म न हो।')}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                {tr('સમજાયું, પ્રયોગ શરૂ કરો', 'Got it, Start Experiment', 'समझ गया, प्रयोग शुरू करें')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
