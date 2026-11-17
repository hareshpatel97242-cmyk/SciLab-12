/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Atom, 
  Zap, 
  Sparkles, 
  Sliders, 
  Layers, 
  Table, 
  RotateCcw, 
  Printer, 
  Download, 
  FileText,
  CheckCircle2, 
  ChevronRight, 
  Activity, 
  Play, 
  Pause, 
  ExternalLink,
  BookOpen,
  HelpCircle,
  Volume2,
  VolumeX,
  Gauge
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';
import { PhotoelectricJournalModal, PhotoelectricReading } from '../export/PhotoelectricJournalModal';

interface ExtraPracticalsLabProps {
  onNavigateToPractical?: (id: string) => void;
}

type ChapterId = 'dual_nature' | 'atoms' | 'nuclei' | 'semiconductors';

// Chapter 11 Metals
const PHOTO_METALS = [
  { id: 'cs', name: 'સિઝિયમ (Cesium - Cs)', workFunction: 2.14, color: '#f59e0b' },
  { id: 'k', name: 'પોટેશિયમ (Potassium - K)', workFunction: 2.30, color: '#a855f7' },
  { id: 'na', name: 'સોડિયમ (Sodium - Na)', workFunction: 2.75, color: '#eab308' },
  { id: 'ca', name: 'કેલ્શિયમ (Calcium - Ca)', workFunction: 2.87, color: '#06b6d4' },
  { id: 'zn', name: 'ઝિંક (Zinc - Zn)', workFunction: 4.31, color: '#94a3b8' },
  { id: 'pt', name: 'પ્લેટિનમ (Platinum - Pt)', workFunction: 5.65, color: '#cbd5e1' }
];

// Chapter 13 Isotopes
const ISOTOPES = [
  { id: 'rn222', name: 'રેડોન-222 (Rn-222)', halfLifeStr: '3.82 દિવસ', halfLifeDays: 3.82, decayType: 'α-ક્ષય' },
  { id: 'i131', name: 'આયોડિન-131 (I-131)', halfLifeStr: '8.02 દિવસ', halfLifeDays: 8.02, decayType: 'β-ક્ષય' },
  { id: 'co60', name: 'કોબાલ્ટ-60 (Co-60)', halfLifeStr: '5.27 વર્ષ', halfLifeDays: 1925, decayType: 'β, γ-ક્ષય' },
  { id: 'c14', name: 'કાર્બન-14 (C-14)', halfLifeStr: '5,730 વર્ષ', halfLifeDays: 2092800, decayType: 'β-ક્ષય' },
  { id: 'u238', name: 'યુરેનિયમ-238 (U-238)', halfLifeStr: '4.47 અબજ વર્ષ', halfLifeDays: 1.63e12, decayType: 'α-વિખંડન' }
];

export const ExtraPracticalsLab: React.FC<ExtraPracticalsLabProps> = ({
  onNavigateToPractical
}) => {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('dual_nature');

  // -------------------------------------------------------------
  // CHAPTER 11: PHOTOELECTRIC EFFECT STATE
  // -------------------------------------------------------------
  const [peWavelength, setPeWavelength] = useState<number>(380); // nm (200 to 800)
  const [peIntensity, setPeIntensity] = useState<number>(60); // 0 to 100%
  const [peVoltage, setPeVoltage] = useState<number>(1.5); // Retarding/Accelerating: -4.0 to +4.0 V
  const [peMetalId, setPeMetalId] = useState<string>('cs');
  const [peGraphMode, setPeGraphMode] = useState<'iv' | 'stopping'>('iv');
  const [isJournalModalOpen, setIsJournalModalOpen] = useState<boolean>(false);
  const [peReadings, setPeReadings] = useState<PhotoelectricReading[]>(() => {
    try {
      const saved = localStorage.getItem('scilab12_photoelectric_readings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [
      { srNo: 1, metal: 'Cesium (Cs)', wavelength: 380, frequency: '7.89', intensity: 60, voltage: '+1.50', current: '11.75', stoppingV0: '1.12', planckH: '6.63 × 10⁻³⁴ J·s' },
      { srNo: 2, metal: 'Cesium (Cs)', wavelength: 450, frequency: '6.67', intensity: 60, voltage: '+1.50', current: '9.40', stoppingV0: '0.62', planckH: '6.63 × 10⁻³⁴ J·s' },
      { srNo: 3, metal: 'Potassium (K)', wavelength: 350, frequency: '8.57', intensity: 80, voltage: '+2.00', current: '15.60', stoppingV0: '1.24', planckH: '6.63 × 10⁻³⁴ J·s' }
    ];
  });

  // Sync peReadings to localStorage for persistence & journal view
  useEffect(() => {
    try {
      localStorage.setItem('scilab12_photoelectric_readings', JSON.stringify(peReadings));
    } catch (e) {
      console.error(e);
    }
  }, [peReadings]);

  const peCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const peAnimRef = useRef<number | null>(null);

  // Selected Metal
  const currentMetal = PHOTO_METALS.find(m => m.id === peMetalId) || PHOTO_METALS[0];

  // Physics Calculations for Photoelectric
  // c = 3e8, h = 4.1357e-15 eV·s, 1 nm = 1e-9 m => E(eV) = 1239.8 / lambda(nm)
  const photonEnergy = 1239.84 / peWavelength; // in eV
  const frequency = (3e17 / peWavelength) / 1e14; // in 10^14 Hz
  const workFunction = currentMetal.workFunction;
  const maxKineticEnergy = Math.max(0, photonEnergy - workFunction); // in eV
  const stoppingPotential = maxKineticEnergy; // V_0 in Volts
  const isEmitting = photonEnergy >= workFunction && peIntensity > 0;

  // Current calculation with retarding voltage effect
  let photoelectricCurrent = 0; // in microamperes
  if (isEmitting) {
    const baseCurrent = (peIntensity / 100) * 20.0; // saturation proportional to intensity
    if (peVoltage >= 0) {
      // Saturation region
      photoelectricCurrent = baseCurrent * (1 - 0.25 * Math.exp(-peVoltage * 1.5));
    } else {
      // Retarding potential
      if (Math.abs(peVoltage) >= stoppingPotential) {
        photoelectricCurrent = 0;
      } else {
        const factor = (stoppingPotential - Math.abs(peVoltage)) / stoppingPotential;
        photoelectricCurrent = baseCurrent * Math.pow(factor, 1.4);
      }
    }
  }

  // Wavelength to RGB representation
  const wavelengthToRGB = (wl: number) => {
    let r = 0, g = 0, b = 0;
    if (wl >= 200 && wl < 400) {
      // Ultraviolet
      r = 160; g = 32; b = 240;
    } else if (wl >= 400 && wl < 440) {
      r = -(wl - 440) / (440 - 400) * 255;
      b = 255;
    } else if (wl >= 440 && wl < 490) {
      g = (wl - 440) / (490 - 440) * 255;
      b = 255;
    } else if (wl >= 490 && wl < 510) {
      g = 255;
      b = -(wl - 510) / (510 - 490) * 255;
    } else if (wl >= 510 && wl < 580) {
      r = (wl - 510) / (580 - 510) * 255;
      g = 255;
    } else if (wl >= 580 && wl < 645) {
      r = 255;
      g = -(wl - 645) / (645 - 580) * 255;
    } else if (wl >= 645 && wl <= 750) {
      r = 255;
    } else {
      // Infrared
      r = 140; g = 10; b = 10;
    }
    return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
  };

  const lightColorStr = wavelengthToRGB(peWavelength);

  // Animated Electron Particles simulation
  useEffect(() => {
    if (activeChapter !== 'dual_nature') return;

    const canvas = peCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface Electron {
      x: number;
      y: number;
      vx: number;
      vy: number;
      turned: boolean;
      life: number;
    }

    const electrons: Electron[] = [];
    let frameId: number;

    const cathodeX = 140;
    const anodeX = 460;
    const centerY = 130;
    const plateHeight = 110;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Vacuum Tube Glass Envelop
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.beginPath();
      ctx.roundRect(80, 50, 440, 160, 40);
      ctx.fill();
      ctx.stroke();

      // Quartz Window at Top Left
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(140, 50, 24, Math.PI, 2 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
      ctx.fill();
      ctx.restore();

      // 2. Incident Light Beam
      if (peIntensity > 0) {
        ctx.save();
        const beamGrad = ctx.createLinearGradient(140, 10, cathodeX, centerY);
        beamGrad.addColorStop(0, lightColorStr);
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
        ctx.strokeStyle = beamGrad;
        ctx.lineWidth = Math.max(3, (peIntensity / 100) * 16);
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(140, 10);
        ctx.lineTo(cathodeX, centerY);
        ctx.stroke();

        // Photons animation particles along beam
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 4; i++) {
          const t = ((Date.now() / 600 + i * 0.25) % 1);
          const px = 140 + (cathodeX - 140) * t;
          const py = 10 + (centerY - 10) * t;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Draw Cathode Plate (Emitter)
      ctx.save();
      ctx.fillStyle = currentMetal.color;
      ctx.fillRect(cathodeX - 8, centerY - plateHeight / 2, 10, plateHeight);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(cathodeX - 8, centerY - plateHeight / 2, 10, plateHeight);

      // Label C
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('ઉત્સર્જક પ્લેટ (C)', cathodeX - 50, centerY + plateHeight / 2 + 18);
      ctx.fillText(`[${currentMetal.name.split(' ')[0]}]`, cathodeX - 42, centerY + plateHeight / 2 + 32);

      // 4. Draw Anode Plate (Collector)
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(anodeX, centerY - plateHeight / 2, 10, plateHeight);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(anodeX, centerY - plateHeight / 2, 10, plateHeight);

      // Label A
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('સંગ્રાહક પ્લેટ (A)', anodeX - 20, centerY + plateHeight / 2 + 18);
      ctx.restore();

      // 5. Electric field / retarding voltage indicator
      ctx.save();
      ctx.fillStyle = peVoltage >= 0 ? '#4ade80' : '#f43f5e';
      ctx.font = 'bold 11px monospace';
      const vText = peVoltage >= 0 ? `+${peVoltage.toFixed(2)} V (પ્રવેગક)` : `${peVoltage.toFixed(2)} V (મંદક)`;
      ctx.fillText(`વિદ્યુતસ્થિતિમાન V: ${vText}`, 230, 80);
      ctx.restore();

      // 6. Spawn electrons if emitting
      if (isEmitting && Math.random() < (peIntensity / 100) * 0.85) {
        // Initial velocity depends on sqrt(Kmax)
        const v0 = Math.sqrt(maxKineticEnergy) * 2.8 + 0.6;
        const angle = (Math.random() - 0.5) * 0.7; // slight spray
        electrons.push({
          x: cathodeX + 2,
          y: centerY + (Math.random() - 0.5) * (plateHeight * 0.75),
          vx: Math.cos(angle) * v0,
          vy: Math.sin(angle) * v0,
          turned: false,
          life: 0
        });
      }

      // 7. Update and Draw Electrons
      // Acceleration from voltage: a = e * V / d
      const accelX = (peVoltage / 4.0) * 0.08;

      ctx.save();
      for (let i = electrons.length - 1; i >= 0; i--) {
        const e = electrons[i];
        e.vx += accelX;
        e.x += e.vx;
        e.y += e.vy;
        e.life++;

        // If retarding and vx becomes negative, particle turns back
        if (peVoltage < 0 && e.vx < 0 && !e.turned) {
          e.turned = true;
        }

        // Draw Electron as Glowing Cyan Dot
        ctx.beginPath();
        ctx.fillStyle = e.turned ? '#fb7185' : '#38bdf8';
        ctx.shadowColor = e.turned ? '#f43f5e' : '#0284c7';
        ctx.shadowBlur = 6;
        ctx.arc(e.x, e.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Check if reached collector or died
        if (e.x >= anodeX || e.x < cathodeX - 5 || e.y < 60 || e.y > 200 || e.life > 180) {
          electrons.splice(i, 1);
        }
      }
      ctx.restore();

      frameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [activeChapter, peWavelength, peIntensity, peVoltage, peMetalId, maxKineticEnergy, isEmitting, lightColorStr]);

  // Record photoelectric reading
  const handleRecordPeReading = () => {
    const reading = {
      srNo: peReadings.length + 1,
      metal: currentMetal.name.split(' ')[0],
      wavelength: peWavelength,
      frequency: frequency.toFixed(2),
      intensity: peIntensity,
      voltage: peVoltage.toFixed(2),
      current: photoelectricCurrent.toFixed(2),
      stoppingV0: stoppingPotential.toFixed(2),
      kMax: maxKineticEnergy.toFixed(2),
      planckH: '6.63 × 10⁻³⁴ J·s'
    };
    setPeReadings(prev => [reading, ...prev]);
  };

  // -------------------------------------------------------------
  // CHAPTER 12: ATOMS & HYDROGEN SPECTRUM STATE
  // -------------------------------------------------------------
  const [bohrSeries, setBohrSeries] = useState<'lyman' | 'balmer' | 'paschen' | 'brackett' | 'pfund'>('balmer');
  const [bohrNi, setBohrNi] = useState<number>(3);
  const [atomReadings, setAtomReadings] = useState<any[]>([]);

  // Hydrogen spectral calculations
  // 1/lambda = R_H * (1/nf^2 - 1/ni^2)
  const nfMap = { lyman: 1, balmer: 2, paschen: 3, brackett: 4, pfund: 5 };
  const currentNf = nfMap[bohrSeries];
  const deltaE = 13.6 * (1 / (currentNf * currentNf) - 1 / (bohrNi * bohrNi));
  const spectralWavelengthNm = deltaE > 0 ? (1239.84 / deltaE) : 0;

  // Spectral line color in visible range (400-700nm)
  let bohrLineColor = '#94a3b8';
  let bohrRegion = 'પારજાંબલી (UV)';
  if (bohrSeries === 'balmer') {
    if (bohrNi === 3) { bohrLineColor = '#ef4444'; bohrRegion = 'દ્રશ્ય પ્રકાશ (H-α લાલ 656.3 nm)'; }
    else if (bohrNi === 4) { bohrLineColor = '#06b6d4'; bohrRegion = 'દ્રશ્ય પ્રકાશ (H-β વાદળી 486.1 nm)'; }
    else if (bohrNi === 5) { bohrLineColor = '#3b82f6'; bohrRegion = 'દ્રશ્ય પ્રકાશ (H-γ વાદળી-જાંબલી 434.0 nm)'; }
    else { bohrLineColor = '#8b5cf6'; bohrRegion = 'દ્રશ્ય પ્રકાશ (H-δ જાંબલી 410.2 nm)'; }
  } else if (bohrSeries === 'lyman') {
    bohrRegion = 'પારજાંબલી વિસ્તાર (UV)';
    bohrLineColor = '#a855f7';
  } else {
    bohrRegion = 'પારરક્ત વિસ્તાર (Infrared - IR)';
    bohrLineColor = '#f43f5e';
  }

  // -------------------------------------------------------------
  // CHAPTER 13: NUCLEI & RADIOACTIVE DECAY STATE
  // -------------------------------------------------------------
  const [selectedIsotopeId, setSelectedIsotopeId] = useState<string>('rn222');
  const [decayN0, setDecayN0] = useState<number>(400);
  const [decayTimeRatio, setDecayTimeRatio] = useState<number>(1.0); // in units of T_1/2 (0 to 5)
  const [decayReadings, setDecayReadings] = useState<any[]>([]);

  const currentIsotope = ISOTOPES.find(i => i.id === selectedIsotopeId) || ISOTOPES[0];
  const undecayedN = Math.round(decayN0 * Math.pow(0.5, decayTimeRatio));
  const decayedCount = decayN0 - undecayedN;
  const decayPercent = ((undecayedN / decayN0) * 100).toFixed(1);

  // -------------------------------------------------------------
  // CHAPTER 14: SEMICONDUCTOR ELECTRONICS STATE
  // -------------------------------------------------------------
  const [semiSubTab, setSemiSubTab] = useState<'pn_diode' | 'zener' | 'logic_gates'>('pn_diode');
  
  // P-N Diode
  const [diodeBias, setDiodeBias] = useState<'forward' | 'reverse'>('forward');
  const [diodeMaterial, setDiodeMaterial] = useState<'si' | 'ge'>('si');
  const [diodeVoltage, setDiodeVoltage] = useState<number>(0.72);
  const kneeVoltage = diodeMaterial === 'si' ? 0.70 : 0.30;
  
  let diodeCurrent = 0;
  if (diodeBias === 'forward') {
    if (diodeVoltage < kneeVoltage) {
      diodeCurrent = (diodeVoltage / kneeVoltage) * 0.8;
    } else {
      diodeCurrent = 0.8 + Math.exp((diodeVoltage - kneeVoltage) * 12.0) * 2.5;
    }
  } else {
    // Reverse bias micro-amps
    diodeCurrent = (diodeVoltage / 20.0) * 1.5; // microamp
  }

  // Dynamic forward resistance rf = Delta V / Delta I
  const dynamicResistance = diodeBias === 'forward' && diodeVoltage >= kneeVoltage ? (12.5 / (diodeCurrent * 0.1)).toFixed(1) : '∞';

  // Zener Regulator
  const [zenerVin, setZenerVin] = useState<number>(12.0); // 6 to 24 V
  const [zenerRs, setZenerRs] = useState<number>(220); // Ohm
  const [zenerRl, setZenerRl] = useState<number>(1000); // Ohm
  const zenerVz = 5.60;
  const isZenerRegulating = zenerVin >= zenerVz;
  const zenerVout = isZenerRegulating ? zenerVz : zenerVin;
  const zenerIl = (zenerVout / zenerRl) * 1000; // mA
  const zenerIs = isZenerRegulating ? ((zenerVin - zenerVz) / zenerRs) * 1000 : (zenerVin / (zenerRs + zenerRl)) * 1000;
  const zenerIz = Math.max(0, zenerIs - zenerIl);

  // Logic Gates
  const [activeGate, setActiveGate] = useState<'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR'>('AND');
  const [gateInputA, setGateInputA] = useState<number>(1);
  const [gateInputB, setGateInputB] = useState<number>(1);
  const [gateReadings, setGateReadings] = useState<any[]>([]);

  const evalLogicGate = (gate: string, a: number, b: number) => {
    if (gate === 'AND') return (a === 1 && b === 1) ? 1 : 0;
    if (gate === 'OR') return (a === 1 || b === 1) ? 1 : 0;
    if (gate === 'NOT') return a === 1 ? 0 : 1;
    if (gate === 'NAND') return !(a === 1 && b === 1) ? 1 : 0;
    if (gate === 'NOR') return !(a === 1 || b === 1) ? 1 : 0;
    return 0;
  };

  const gateOutputY = evalLogicGate(activeGate, gateInputA, gateInputB);

  // Open Lab Journal PDF Export for Extra Practicals
  const handlePrintJournal = () => {
    setIsJournalModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Mode Identity */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border-2 border-emerald-500/50 rounded-3xl p-5 md:p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-black bg-emerald-950 text-emerald-300 border border-emerald-600 shadow-sm flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                નવો એક્સ્ટ્રા મોડ (Extra Practicals Suite)
              </span>
              <span className="text-[11px] font-bold text-slate-400">
                GSEB ધોરણ-૧૨ ભૌતિકવિજ્ઞાન એડવાન્સ્ડ પ્રયોગો
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-sky-300">
              વધારાના આધુનિક પ્રાયોગિક વર્ચ્યુઅલ બેન્ચ (Class 12 Master Lab)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              ચેપ્ટર ૧૧ (ફોટોઇલેક્ટ્રિક અસર), ચેપ્ટર ૧૨ (હાઇડ્રોજન સ્પેક્ટ્રમ & રૂધરફર્ડ), ચેપ્ટર ૧૩ (રેડિયોએક્ટિવ ક્ષય), અને ચેપ્ટર ૧૪ (p-n ડાયોડ, ઝેનર રેગ્યુલેટર, લોજિક ગેટ્સ) નું લાઈવ ઇન્ટરેક્ટિવ સિમ્યુલેશન.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => setIsJournalModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
              title="લેબ રેકોર્ડ PDF ડાઉનલોડ કરો"
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span>📄 જર્નલ PDF ડાઉનલોડ</span>
            </button>
            <a
              href="/physics_master_lab.html"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              <span>સ્ટેન્ડઅલોન લેબ</span>
            </a>
          </div>
        </div>

        {/* 4 Chapter Tabs Selector */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-5 border-t border-slate-800/80 mt-5">
          <button
            onClick={() => setActiveChapter('dual_nature')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'dual_nature'
                ? 'bg-amber-950/80 border-amber-500 text-amber-200 shadow-lg shadow-amber-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-amber-400 font-mono">ચેપ્ટર ૧૧ • વિકિરણ & દ્રવ્ય</span>
            <span className="text-sm">ફોટોઇલેક્ટ્રિક અસર (Photoelectric)</span>
          </button>

          <button
            onClick={() => setActiveChapter('atoms')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'atoms'
                ? 'bg-sky-950/80 border-sky-500 text-sky-200 shadow-lg shadow-sky-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-sky-400 font-mono">ચેપ્ટર ૧૨ • પરમાણુઓ</span>
            <span className="text-sm">હાઇડ્રોજન વર્ણપટ & બોહર</span>
          </button>

          <button
            onClick={() => setActiveChapter('nuclei')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'nuclei'
                ? 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-lg shadow-rose-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-rose-400 font-mono">ચેપ્ટર ૧૩ • ન્યુક્લિયસ</span>
            <span className="text-sm">રેડિયોએક્ટિવ ક્ષય & અર્ધઆયુ</span>
          </button>

          <button
            onClick={() => setActiveChapter('semiconductors')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'semiconductors'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-emerald-400 font-mono">ચેપ્ટર ૧૪ • સેમિકન્ડક્ટર</span>
            <span className="text-sm">ડાયોડ, ઝેનર & લોજિક ગેટ્સ</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. CHAPTER 11: PHOTOELECTRIC EFFECT INTERACTIVE BENCH                     */}
      {/* ========================================================================= */}
      {activeChapter === 'dual_nature' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* Left Controls Column (4 cols) */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <h3 className="text-sm font-black text-amber-300 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <span>આપાત પ્રકાશ & ધાતુ નિયંત્રણો</span>
                </h3>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                  લેનાર્ડ ચેમ્બર
                </span>
              </div>

              {/* Target Metal Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>ધાતુ પ્લેટ પસંદ કરો (Work Function W₀):</span>
                  <span className="text-amber-400 font-mono text-xs">{currentMetal.workFunction.toFixed(2)} eV</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5 text-xs">
                  {PHOTO_METALS.map(metal => (
                    <button
                      key={metal.id}
                      onClick={() => setPeMetalId(metal.id)}
                      className={`p-2 rounded-xl text-left border font-semibold transition flex flex-col ${
                        peMetalId === metal.id
                          ? 'bg-amber-950 border-amber-500 text-amber-200 shadow'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate">{metal.name.split(' ')[0]}</span>
                      <span className="text-[10px] text-slate-500">{metal.workFunction.toFixed(2)} eV</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Wavelength Slider */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">તરંગલંબાઈ λ (Wavelength):</span>
                  <span className="font-mono font-bold text-sky-400 text-sm">{peWavelength} nm</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="800"
                  step="2"
                  value={peWavelength}
                  onChange={(e) => setPeWavelength(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>200nm (UV)</span>
                  <span>400nm (વાયોલેટ)</span>
                  <span>550nm (ગ્રીન)</span>
                  <span>800nm (IR)</span>
                </div>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                  <span>પ્રકાશ રંગ:</span>
                  <div className="w-5 h-5 rounded-full border border-white/40 shadow-sm" style={{ backgroundColor: lightColorStr }} />
                  <span className="font-mono text-amber-300">ν = {frequency.toFixed(2)} × 10¹⁴ Hz</span>
                </div>
              </div>

              {/* Light Intensity Slider */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">પ્રકાશની તીવ્રતા (Intensity):</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">{peIntensity}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={peIntensity}
                  onChange={(e) => setPeIntensity(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
                />
                <span className="text-[10px] text-slate-500 block">
                  તીવ્રતા વધારવાથી માત્ર ફોટોઇલેક્ટ્રોનની સંખ્યા (પ્રવાહ) વધે છે, ઊર્જા નહીં.
                </span>
              </div>

              {/* Retarding / Accelerating Voltage */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">લાગુ પાડેલ વોલ્ટેજ V:</span>
                  <span className={`font-mono font-bold text-sm ${peVoltage >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {peVoltage >= 0 ? `+${peVoltage.toFixed(2)}` : peVoltage.toFixed(2)} V
                  </span>
                </div>
                <input
                  type="range"
                  min="-4.0"
                  max="4.0"
                  step="0.05"
                  value={peVoltage}
                  onChange={(e) => setPeVoltage(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-indigo-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>-4.0V (મંદક)</span>
                  <span>0.0V</span>
                  <span>+4.0V (પ્રવેગક)</span>
                </div>
              </div>

              {/* Action Buttons: Record Reading & Download Journal PDF */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  onClick={handleRecordPeReading}
                  className="py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer"
                >
                  <span>+ રીડિંગ નોંધો</span>
                </button>
                <button
                  onClick={() => setIsJournalModalOpen(true)}
                  className="py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
                  title="ફોટોઇલેક્ટ્રિક લેબ રેકોર્ડ PDF ડાઉનલોડ કરો"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>📄 PDF ડાઉનલોડ</span>
                </button>
              </div>
            </div>

            {/* Right Interactive Tube Canvas & Live Visualizer (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* Vacuum Tube Visualizer */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-300 flex items-center gap-1.5">
                    <Atom className="w-4 h-4 text-sky-400" />
                    <span>ફોટોસેલ શૂન્યાવકાશ ટ્યુબ સિમ્યુલેશન (Photoelectric Chamber)</span>
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isEmitting ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                  }`}>
                    {isEmitting ? '● ઇલેક્ટ્રોન ઉત્સર્જન ચાલુ' : '○ થ્રેશોલ્ડ કરતાં ઓછી ઊર્જા'}
                  </span>
                </div>

                {/* Animated Canvas */}
                <div className="w-full h-64 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden relative">
                  <canvas
                    ref={peCanvasRef}
                    width={560}
                    height={256}
                    className="w-full h-full object-contain"
                  />
                </div>

                {/* Live Real-time Physics Gauges Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">ફોટોન ઊર્જા E:</span>
                    <span className="font-mono font-bold text-sky-300 text-sm">{photonEnergy.toFixed(2)} eV</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">મહત્તમ ગતિઊર્જા K_max:</span>
                    <span className="font-mono font-bold text-emerald-300 text-sm">{maxKineticEnergy.toFixed(2)} eV</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">સ્ટોપિંગ પોટેન્શિયલ V₀:</span>
                    <span className="font-mono font-bold text-rose-300 text-sm">-{stoppingPotential.toFixed(2)} V</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">ફોટોપ્રવાહ I:</span>
                    <span className="font-mono font-bold text-amber-300 text-sm">{photoelectricCurrent.toFixed(2)} μA</span>
                  </div>
                </div>

                {/* Formulas & Theoretical Insight */}
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 font-mono space-y-1">
                  <div className="text-slate-200 font-bold">આઇન્સ્ટાઇનનું ફોટોઇલેક્ટ્રિક સમીકરણ:</div>
                  <div className="text-amber-300">• hν = W₀ + K_max = W₀ + e·V₀</div>
                  <div>• સ્ટોપિંગ પોટેન્શિયલ V₀ = (h/e)·ν - (W₀/e) | આલેખનો ઢાળ = h/e = 4.14 × 10⁻¹⁵ V·s</div>
                </div>
              </div>

              {/* Observation Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-2 gap-2">
                  <h4 className="font-bold text-xs md:text-sm text-slate-200 flex items-center gap-1.5">
                    <Table className="w-4 h-4 text-amber-400" />
                    <span>અવલોકન કોઠો: ફોટોઇલેક્ટ્રિક અસર (Photoelectric Table)</span>
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsJournalModalOpen(true)}
                      className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-950/50 transition cursor-pointer"
                      title="આ પ્રયોગનો સંપૂર્ણ લેબ રેકોર્ડ PDF ડાઉનલોડ કરો"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-200" />
                      <span>📄 જર્નલ PDF ડાઉનલોડ</span>
                    </button>
                    {peReadings.length > 0 && (
                      <button
                        onClick={() => {
                          setPeReadings([]);
                          localStorage.removeItem('scilab12_photoelectric_readings');
                        }}
                        className="text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                      >
                        સાફ કરો
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2">ક્રમ</th>
                        <th className="p-2">ધાતુ</th>
                        <th className="p-2">λ (nm)</th>
                        <th className="p-2">આવૃત્તિ ν (10¹⁴)</th>
                        <th className="p-2">તીવ્રતા (%)</th>
                        <th className="p-2">વોલ્ટેજ V</th>
                        <th className="p-2">પ્રવાહ I (μA)</th>
                        <th className="p-2">સ્ટોપિંગ V₀</th>
                        <th className="p-2">પ્લાન્ક h</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {peReadings.length > 0 ? (
                        peReadings.map((r, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/40">
                            <td className="p-2">{r.srNo}</td>
                            <td className="p-2 font-bold text-amber-300">{r.metal}</td>
                            <td className="p-2">{r.wavelength}</td>
                            <td className="p-2 font-mono">{r.frequency}</td>
                            <td className="p-2">{r.intensity}%</td>
                            <td className="p-2 font-mono">{r.voltage} V</td>
                            <td className="p-2 font-mono font-bold text-sky-300">{r.current}</td>
                            <td className="p-2 font-mono text-rose-300">-{r.stoppingV0} V</td>
                            <td className="p-2 font-mono text-xs">{r.planckH}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={9} className="p-4 text-center text-slate-500 italic">
                            હજુ કોઈ રીડિંગ નોંધાયેલ નથી. ઉપરના સ્લાઇડર્સ સેટ કરી "+ અવલોકન કોઠામાં નોંધો" બટન દબાવો.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. CHAPTER 12: ATOMS & HYDROGEN SPECTRUM                                  */}
      {/* ========================================================================= */}
      {activeChapter === 'atoms' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* Left Controls (4 cols) */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-black text-sky-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Sliders className="w-4 h-4 text-sky-400" />
                <span>હાઇડ્રોજન વર્ણપટ શ્રેણી પસંદગી</span>
              </h3>

              {/* Spectral Series Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">વર્ણપટ શ્રેણી (Spectral Series):</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setBohrSeries('lyman'); setBohrNi(2); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'lyman' ? 'bg-indigo-950 border-indigo-500 text-indigo-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    લાયમન (Lyman, n_f=1)
                  </button>
                  <button
                    onClick={() => { setBohrSeries('balmer'); setBohrNi(3); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'balmer' ? 'bg-sky-950 border-sky-500 text-sky-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    બામર (Balmer, n_f=2)
                  </button>
                  <button
                    onClick={() => { setBohrSeries('paschen'); setBohrNi(4); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'paschen' ? 'bg-teal-950 border-teal-500 text-teal-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    પાશ્ચન (Paschen, n_f=3)
                  </button>
                  <button
                    onClick={() => { setBohrSeries('brackett'); setBohrNi(5); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'brackett' ? 'bg-amber-950 border-amber-500 text-amber-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    બ્રેકેટ (Brackett, n_f=4)
                  </button>
                </div>
              </div>

              {/* Initial Level n_i Slider */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">પ્રારંભિક કક્ષા (n_i):</span>
                  <span className="font-mono font-bold text-sky-400 text-sm">n = {bohrNi}</span>
                </div>
                <input
                  type="range"
                  min={currentNf + 1}
                  max="6"
                  step="1"
                  value={bohrNi}
                  onChange={(e) => setBohrNi(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
                />
                <span className="text-[10px] text-slate-500 block">
                  સંક્રાંતિ: n_i = {bohrNi} → n_f = {currentNf}
                </span>
              </div>

              {/* Calculations Box */}
              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>ઉત્સર્જિત ફોટોન ઊર્જા ΔE:</span>
                  <span className="font-mono font-bold text-amber-400">{deltaE.toFixed(2)} eV</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>તરંગલંબાઈ λ:</span>
                  <span className="font-mono font-bold text-sky-300">{spectralWavelengthNm.toFixed(1)} nm</span>
                </div>
                <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-2">
                  <span>વર્ણપટ વિભાગ:</span>
                  <span className="font-bold text-slate-200">{bohrRegion}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setAtomReadings(prev => [{
                    srNo: prev.length + 1,
                    series: bohrSeries.toUpperCase(),
                    transition: `${bohrNi} → ${currentNf}`,
                    deltaE: deltaE.toFixed(2),
                    wavelength: spectralWavelengthNm.toFixed(1),
                    region: bohrRegion
                  }, ...prev]);
                }}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
              >
                <span>+ અવલોકન કોઠામાં નોંધો</span>
              </button>
            </div>

            {/* Right Visualization & Spectrum Strip (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  હાઇડ્રોજન અણુ ઊર્જા સ્તરો અને ઉત્સર્જન વર્ણપટ (Emission Spectrum Strip)
                </h4>

                {/* Visual Spectrum Band (400 - 700 nm) */}
                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-400 flex justify-between font-mono">
                    <span>400 nm (વાયોલેટ)</span>
                    <span className="text-amber-300 font-bold">દ્રશ્ય પ્રકાશ વર્ણપટ રેખાઓ</span>
                    <span>700 nm (લાલ)</span>
                  </div>
                  <div className="w-full h-12 rounded-xl relative overflow-hidden bg-gradient-to-r from-purple-900 via-sky-600 via-emerald-600 via-yellow-500 to-rose-700 border border-slate-700 shadow-inner">
                    {/* Active Line Marker */}
                    {spectralWavelengthNm >= 400 && spectralWavelengthNm <= 700 && (
                      <div
                        className="absolute top-0 bottom-0 w-1.5 bg-white shadow-lg animate-pulse"
                        style={{
                          left: `${((spectralWavelengthNm - 400) / 300) * 100}%`
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Energy Level Diagram */}
                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="text-slate-300 font-bold border-b border-slate-800 pb-1">
                    બોહર કક્ષા ઊર્જા: En = -13.6 / n² eV
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[10px] font-mono">
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span>n=1: -13.6 eV</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span>n=2: -3.40 eV</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span>n=3: -1.51 eV</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span>n=4: -0.85 eV</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span>n=5: -0.54 eV</span>
                    </div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                      <span>n=6: -0.38 eV</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Atom Observation Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-xs md:text-sm text-slate-200">
                    અવલોકન કોઠો: હાઇડ્રોજન વર્ણપટ રેખાઓ
                  </h4>
                  {atomReadings.length > 0 && (
                    <button onClick={() => setAtomReadings([])} className="text-xs text-rose-400">સાફ કરો</button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2">ક્રમ</th>
                        <th className="p-2">શ્રેણી</th>
                        <th className="p-2">સંક્રાંતિ</th>
                        <th className="p-2">ઊર્જા ΔE (eV)</th>
                        <th className="p-2">તરંગલંબાઈ λ (nm)</th>
                        <th className="p-2">વિસ્તાર / રંગ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {atomReadings.length > 0 ? (
                        atomReadings.map((r, idx) => (
                          <tr key={idx}>
                            <td className="p-2">{r.srNo}</td>
                            <td className="p-2 font-bold text-sky-300">{r.series}</td>
                            <td className="p-2 font-mono">{r.transition}</td>
                            <td className="p-2 font-mono">{r.deltaE}</td>
                            <td className="p-2 font-mono font-bold text-emerald-300">{r.wavelength}</td>
                            <td className="p-2 text-xs">{r.region}</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={6} className="p-4 text-center text-slate-500 italic">હજુ કોઈ અવલોકન નોંધાયેલ નથી.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. CHAPTER 13: NUCLEI & RADIOACTIVE DECAY                                 */}
      {/* ========================================================================= */}
      {activeChapter === 'nuclei' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            
            {/* Controls (4 cols) */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-black text-rose-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Activity className="w-4 h-4 text-rose-400" />
                <span>રેડિયોએક્ટિવ ક્ષય નિયંત્રણો</span>
              </h3>

              {/* Isotope Choice */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">સમસ્થાનિક (Radioactive Isotope):</label>
                <div className="space-y-1.5">
                  {ISOTOPES.map(iso => (
                    <button
                      key={iso.id}
                      onClick={() => setSelectedIsotopeId(iso.id)}
                      className={`w-full p-2.5 rounded-xl text-left border font-semibold text-xs transition flex justify-between items-center ${
                        selectedIsotopeId === iso.id
                          ? 'bg-rose-950 border-rose-500 text-rose-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{iso.name}</span>
                      <span className="text-[10px] font-mono text-amber-400">T₁/₂ = {iso.halfLifeStr}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Slider (in half-lives) */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">વીતેલો સમય (t / T₁/₂):</span>
                  <span className="font-mono font-bold text-rose-400 text-sm">{decayTimeRatio.toFixed(2)} × T₁/₂</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="4.0"
                  step="0.1"
                  value={decayTimeRatio}
                  onChange={(e) => setDecayTimeRatio(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-rose-400"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>0 (શરૂઆત)</span>
                  <span>1 T₁/₂ (50%)</span>
                  <span>2 T₁/₂ (25%)</span>
                  <span>4 T₁/₂ (6.25%)</span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>પ્રારંભિક ન્યુક્લિયસ N₀:</span>
                  <span className="font-mono font-bold text-slate-200">{decayN0}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>અવિભંજિત N(t):</span>
                  <span className="font-mono font-bold text-emerald-300">{undecayedN} ({decayPercent}%)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>ક્ષય પામેલા ન્યુક્લિયસ:</span>
                  <span className="font-mono font-bold text-rose-400">{decayedCount}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setDecayReadings(prev => [{
                    srNo: prev.length + 1,
                    isotope: currentIsotope.name,
                    timeRatio: `${decayTimeRatio.toFixed(2)} T₁/₂`,
                    n0: decayN0,
                    nt: undecayedN,
                    decayed: decayedCount,
                    halfLife: currentIsotope.halfLifeStr
                  }, ...prev]);
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
              >
                <span>+ અવલોકન કોઠામાં નોંધો</span>
              </button>
            </div>

            {/* Right Visualization: 400-Nucleus Grid & Decay Curve (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-300">
                    ⚛️ પરમાણુ ન્યુક્લિયસ સ્ટોકેસ્ટિક લેટિસ (Stochastic 400-Nuclei Grid)
                  </span>
                  <span className="text-xs font-mono text-emerald-400">
                    અવિભંજિત: {decayPercent}%
                  </span>
                </div>

                {/* 400 Nuclei Grid Visual */}
                <div className="grid grid-cols-20 gap-1 p-3 bg-slate-950 rounded-2xl border border-slate-800 max-h-56 overflow-hidden">
                  {Array.from({ length: 400 }).map((_, idx) => {
                    const isDecayed = idx >= undecayedN;
                    return (
                      <div
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                          isDecayed ? 'bg-rose-600/70' : 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                        }`}
                        title={isDecayed ? 'ક્ષય પામેલ દીકરી ન્યુક્લિયસ' : 'મૂળ અવિભંજિત ન્યુક્લિયસ'}
                      />
                    );
                  })}
                </div>

                <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
                    <span>મૂળ ન્યુક્લિયસ (Parent)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-600 inline-block" />
                    <span>ક્ષય પામેલા (Daughter)</span>
                  </div>
                  <span className="font-mono text-amber-300">
                    N(t) = N₀ · e^(-λt)
                  </span>
                </div>
              </div>

              {/* Decay Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-xs md:text-sm text-slate-200">
                    અવલોકન કોઠો: રેડિયોએક્ટિવ ક્ષય
                  </h4>
                  {decayReadings.length > 0 && (
                    <button onClick={() => setDecayReadings([])} className="text-xs text-rose-400">સાફ કરો</button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2">ક્રમ</th>
                        <th className="p-2">સમસ્થાનિક</th>
                        <th className="p-2">વીતેલો સમય</th>
                        <th className="p-2">N₀</th>
                        <th className="p-2">અવિભંજિત N(t)</th>
                        <th className="p-2">ક્ષય પામેલા</th>
                        <th className="p-2">અર્ધઆયુષ્ય T₁/₂</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-slate-200">
                      {decayReadings.length > 0 ? (
                        decayReadings.map((r, idx) => (
                          <tr key={idx}>
                            <td className="p-2">{r.srNo}</td>
                            <td className="p-2 font-bold text-rose-300">{r.isotope}</td>
                            <td className="p-2 font-mono">{r.timeRatio}</td>
                            <td className="p-2 font-mono">{r.n0}</td>
                            <td className="p-2 font-mono text-emerald-300 font-bold">{r.nt}</td>
                            <td className="p-2 font-mono text-rose-400">{r.decayed}</td>
                            <td className="p-2 text-xs">{r.halfLife}</td>
                          </tr>
                        ))
                      ) : (
                        <tr><td colSpan={7} className="p-4 text-center text-slate-500 italic">હજુ કોઈ અવલોકન નોંધાયેલ નથી.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. CHAPTER 14: SEMICONDUCTOR ELECTRONICS (DIODE, ZENER, LOGIC GATES)      */}
      {/* ========================================================================= */}
      {activeChapter === 'semiconductors' && (
        <div className="space-y-6">
          {/* Sub-selector for Semiconductor Experiments */}
          <div className="flex gap-2 border-b border-slate-800 pb-3">
            <button
              onClick={() => setSemiSubTab('pn_diode')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                semiSubTab === 'pn_diode' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              પ્રયોગ ૧: p-n ડાયોડ લાક્ષણિકતાઓ
            </button>
            <button
              onClick={() => setSemiSubTab('zener')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                semiSubTab === 'zener' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              પ્રયોગ ૨: ઝેનર વોલ્ટેજ રેગ્યુલેટર
            </button>
            <button
              onClick={() => setSemiSubTab('logic_gates')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                semiSubTab === 'logic_gates' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              પ્રયોગ ૩: ડિજિટલ લોજિક ગેટ્સ
            </button>
          </div>

          {/* Subtab 1: P-N Diode */}
          {semiSubTab === 'pn_diode' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-emerald-300">ડાયોડ કંટ્રોલ્સ & પરિમાણો</h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setDiodeBias('forward')}
                    className={`p-2 rounded-xl text-xs font-bold border ${diodeBias === 'forward' ? 'bg-emerald-950 border-emerald-500 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                  >
                    ફોરવર્ડ બાયસ (Forward)
                  </button>
                  <button
                    onClick={() => setDiodeBias('reverse')}
                    className={`p-2 rounded-xl text-xs font-bold border ${diodeBias === 'reverse' ? 'bg-emerald-950 border-emerald-500 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                  >
                    રિવર્સ બાયસ (Reverse)
                  </button>
                </div>

                <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">લાગુ પાડેલ વોલ્ટેજ V:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">{diodeVoltage.toFixed(2)} V</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={diodeBias === 'forward' ? '1.2' : '25.0'}
                    step={diodeBias === 'forward' ? '0.02' : '0.5'}
                    value={diodeVoltage}
                    onChange={(e) => setDiodeVoltage(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-emerald-400"
                  />
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>પ્રવાહ I:</span>
                    <span className="font-mono font-bold text-sky-400 text-sm">
                      {diodeCurrent.toFixed(2)} {diodeBias === 'forward' ? 'mA' : 'μA'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>ગતિશીલ અવરોધ r_f:</span>
                    <span className="font-mono font-bold text-amber-300">{dynamicResistance} Ω</span>
                  </div>
                  <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-1.5">
                    <span>ની-વોલ્ટેજ (Knee):</span>
                    <span className="font-mono text-emerald-300">{kneeVoltage.toFixed(2)} V</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  p-n જંક્શન V-I લાક્ષણિકતા આલેખ & અવલોકન
                </h4>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
                  <p>
                    • ફોરવર્ડ બાયસમાં ની-વોલ્ટેજ ({kneeVoltage} V) પછી ડેપ્લેશન સ્તર તૂટતાં પ્રવાહ ઘાતાંકીય રીતે વધે છે અને ફોરવર્ડ અવરોધ ઘટે છે (r_f ≈ {dynamicResistance} Ω).
                  </p>
                  <p>
                    • રિવર્સ બાયસમાં ડેપ્લેશન સ્તર પહોળું થવાથી માત્ર અલ્પ માઇનોરિટી પ્રવાહ ({diodeCurrent.toFixed(2)} μA) વહે છે.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Subtab 2: Zener Regulator */}
          {semiSubTab === 'zener' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-emerald-300">ઝેનર વોલ્ટેજ રેગ્યુલેટર કંટ્રોલ્સ</h3>
                <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">ઇનપુટ વોલ્ટેજ V_in:</span>
                    <span className="font-mono font-bold text-amber-400 text-sm">{zenerVin.toFixed(1)} V</span>
                  </div>
                  <input
                    type="range"
                    min="6"
                    max="24"
                    step="0.5"
                    value={zenerVin}
                    onChange={(e) => setZenerVin(Number(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
                  />
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>આઉટપુટ વોલ્ટેજ V_out:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">{zenerVout.toFixed(2)} V (અચળ)</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>ઝેનર પ્રવાહ I_Z:</span>
                    <span className="font-mono font-bold text-sky-400">{zenerIz.toFixed(1)} mA</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>લોડ પ્રવાહ I_L:</span>
                    <span className="font-mono text-slate-300">{zenerIl.toFixed(1)} mA</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  વોલ્ટેજ નિયમન સિદ્ધાંત
                </h4>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
                  <p>
                    • જ્યારે ઇનપુટ વોલ્ટેજ V_in ({zenerVin} V) બ્રેકડાઉન વોલ્ટેજ (5.60 V) કરતાં વધુ હોય ત્યારે ઝેનર ડાયોડ રિવર્સ બ્રેકડાઉનમાં કાર્ય કરી આઉટપુટ વોલ્ટેજ 5.60 V પર અચળ રાખે છે.
                  </p>
                  <p>
                    • વધારાનો વોલ્ટેજ ડ્રોપ શ્રેણી અવરોધ R_s ({zenerRs} Ω) પર થાય છે અને વધારાનો પ્રવાહ I_Z ({zenerIz.toFixed(1)} mA) ઝેનરમાંથી પસાર થાય છે.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Subtab 3: Logic Gates */}
          {semiSubTab === 'logic_gates' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-emerald-300">લોજિક ગેટ પસંદગી</h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['AND', 'OR', 'NOT', 'NAND', 'NOR'] as const).map(gate => (
                    <button
                      key={gate}
                      onClick={() => setActiveGate(gate)}
                      className={`p-2 rounded-xl text-xs font-bold border ${activeGate === gate ? 'bg-emerald-950 border-emerald-500 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                    >
                      {gate}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 pt-2">
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-200">ઇનપુટ A: {gateInputA}</span>
                    <button
                      onClick={() => setGateInputA(prev => prev === 1 ? 0 : 1)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold border ${gateInputA === 1 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                      {gateInputA === 1 ? 'HIGH (1)' : 'LOW (0)'}
                    </button>
                  </div>

                  {activeGate !== 'NOT' && (
                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-200">ઇનપુટ B: {gateInputB}</span>
                      <button
                        onClick={() => setGateInputB(prev => prev === 1 ? 0 : 1)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border ${gateInputB === 1 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                      >
                        {gateInputB === 1 ? 'HIGH (1)' : 'LOW (0)'}
                      </button>
                    </div>
                  )}

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-200">આઉટપુટ Y:</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full ${gateOutputY === 1 ? 'bg-emerald-400 shadow-lg shadow-emerald-400/80' : 'bg-slate-700'}`} />
                      <span className="font-mono font-bold text-base text-slate-100">{gateOutputY}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  {activeGate} ગેટ સત્યાર્થતા કોષ્ટક (Truth Table)
                </h4>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800">
                        <th className="p-2">A</th>
                        {activeGate !== 'NOT' && <th className="p-2">B</th>}
                        <th className="p-2">આઉટપુટ Y</th>
                        <th className="p-2">સ્થિતિ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {activeGate === 'NOT' ? (
                        <>
                          <tr className={gateInputA === 0 ? 'bg-emerald-950/60 font-bold text-emerald-300' : ''}>
                            <td className="p-2">0</td>
                            <td className="p-2">1</td>
                            <td className="p-2">{gateInputA === 0 ? '● સક્રિય' : '○'}</td>
                          </tr>
                          <tr className={gateInputA === 1 ? 'bg-emerald-950/60 font-bold text-emerald-300' : ''}>
                            <td className="p-2">1</td>
                            <td className="p-2">0</td>
                            <td className="p-2">{gateInputA === 1 ? '● સક્રિય' : '○'}</td>
                          </tr>
                        </>
                      ) : (
                        [[0,0], [0,1], [1,0], [1,1]].map(([a, b], idx) => {
                          const y = evalLogicGate(activeGate, a, b);
                          const isCurrent = a === gateInputA && b === gateInputB;
                          return (
                            <tr key={idx} className={isCurrent ? 'bg-emerald-950/60 font-bold text-emerald-300' : ''}>
                              <td className="p-2">{a}</td>
                              <td className="p-2">{b}</td>
                              <td className="p-2 font-mono font-bold">{y}</td>
                              <td className="p-2">{isCurrent ? '● સક્રિય વર્તમાન સ્થિતિ' : '○'}</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Photoelectric Lab Record PDF / Print Modal */}
      <PhotoelectricJournalModal
        isOpen={isJournalModalOpen}
        onClose={() => setIsJournalModalOpen(false)}
        readings={peReadings}
      />
    </div>
  );
};
