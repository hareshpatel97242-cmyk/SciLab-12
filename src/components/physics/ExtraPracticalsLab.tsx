/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Atom,
  Sparkles,
  Sliders,
  Table,
  Download,
  Activity,
  ExternalLink
} from 'lucide-react';
import { PhotoelectricJournalModal, PhotoelectricReading } from '../export/PhotoelectricJournalModal';
import { useLanguage, AppLanguage as Language } from '../../context/LanguageContext';

interface ExtraPracticalsLabProps {
  onNavigateToPractical?: (id: string) => void;
  initialChapter?: ChapterId;
}

type ChapterId = 'dual_nature' | 'atoms' | 'nuclei' | 'semiconductors';

interface PhotoMetal {
  id: string;
  names: Record<Language, string>;
  short: Record<Language, string>;
  workFunction: number;
  color: string;
}

const PHOTO_METALS: PhotoMetal[] = [
  {
    id: 'cs',
    names: { gu: 'સિઝિયમ (Cesium - Cs)', en: 'Cesium (Cs)', hi: 'सीज़ियम (Cesium - Cs)' },
    short: { gu: 'સિઝિયમ', en: 'Cesium', hi: 'सीज़ियम' },
    workFunction: 2.14,
    color: '#f59e0b'
  },
  {
    id: 'k',
    names: { gu: 'પોટેશિયમ (Potassium - K)', en: 'Potassium (K)', hi: 'पोटैशियम (Potassium - K)' },
    short: { gu: 'પોટેશિયમ', en: 'Potassium', hi: 'पोटैशियम' },
    workFunction: 2.30,
    color: '#a855f7'
  },
  {
    id: 'na',
    names: { gu: 'સોડિયમ (Sodium - Na)', en: 'Sodium (Na)', hi: 'सोडियम (Sodium - Na)' },
    short: { gu: 'સોડિયમ', en: 'Sodium', hi: 'सोडियम' },
    workFunction: 2.75,
    color: '#eab308'
  },
  {
    id: 'ca',
    names: { gu: 'કેલ્શિયમ (Calcium - Ca)', en: 'Calcium (Ca)', hi: 'कैल्शियम (Calcium - Ca)' },
    short: { gu: 'કેલ્શિયમ', en: 'Calcium', hi: 'कैल्शियम' },
    workFunction: 2.87,
    color: '#06b6d4'
  },
  {
    id: 'zn',
    names: { gu: 'ઝિંક (Zinc - Zn)', en: 'Zinc (Zn)', hi: 'ज़िंक (Zinc - Zn)' },
    short: { gu: 'ઝિંક', en: 'Zinc', hi: 'ज़िंक' },
    workFunction: 4.31,
    color: '#94a3b8'
  },
  {
    id: 'pt',
    names: { gu: 'પ્લેટિનમ (Platinum - Pt)', en: 'Platinum (Pt)', hi: 'प्लैटिनम (Platinum - Pt)' },
    short: { gu: 'પ્લેટિનમ', en: 'Platinum', hi: 'प्लैटिनम' },
    workFunction: 5.65,
    color: '#cbd5e1'
  }
];

interface IsotopeItem {
  id: string;
  names: Record<Language, string>;
  halfLifeStr: Record<Language, string>;
  halfLifeDays: number;
  decayType: Record<Language, string>;
}

const ISOTOPES: IsotopeItem[] = [
  {
    id: 'rn222',
    names: { gu: 'રેડોન-222 (Rn-222)', en: 'Radon-222 (Rn-222)', hi: 'रेडॉन-222 (Rn-222)' },
    halfLifeStr: { gu: '3.82 દિવસ', en: '3.82 Days', hi: '3.82 दिन' },
    halfLifeDays: 3.82,
    decayType: { gu: 'α-ક્ષય', en: 'α-Decay', hi: 'α-क्षय' }
  },
  {
    id: 'i131',
    names: { gu: 'આયોડિન-131 (I-131)', en: 'Iodine-131 (I-131)', hi: 'आयोडीन-131 (I-131)' },
    halfLifeStr: { gu: '8.02 દિવસ', en: '8.02 Days', hi: '8.02 दिन' },
    halfLifeDays: 8.02,
    decayType: { gu: 'β-ક્ષય', en: 'β-Decay', hi: 'β-क्षय' }
  },
  {
    id: 'co60',
    names: { gu: 'કોબાલ્ટ-60 (Co-60)', en: 'Cobalt-60 (Co-60)', hi: 'कोबाल्ट-60 (Co-60)' },
    halfLifeStr: { gu: '5.27 વર્ષ', en: '5.27 Years', hi: '5.27 वर्ष' },
    halfLifeDays: 1925,
    decayType: { gu: 'β, γ-ક્ષય', en: 'β, γ-Decay', hi: 'β, γ-क्षय' }
  },
  {
    id: 'c14',
    names: { gu: 'કાર્બન-14 (C-14)', en: 'Carbon-14 (C-14)', hi: 'कार्बन-14 (C-14)' },
    halfLifeStr: { gu: '5,730 વર્ષ', en: '5,730 Years', hi: '5,730 वर्ष' },
    halfLifeDays: 2092800,
    decayType: { gu: 'β-ક્ષય', en: 'β-Decay', hi: 'β-क्षय' }
  },
  {
    id: 'u238',
    names: { gu: 'યુરેનિયમ-238 (U-238)', en: 'Uranium-238 (U-238)', hi: 'यूरेनियम-238 (U-238)' },
    halfLifeStr: { gu: '4.47 અબજ વર્ષ', en: '4.47 Billion Years', hi: '4.47 अरब वर्ष' },
    halfLifeDays: 1.63e12,
    decayType: { gu: 'α-વિખંડન', en: 'α-Fission', hi: 'α-विखंडन' }
  }
];

interface AtomReading {
  srNo: number;
  series: string;
  transition: string;
  deltaE: string;
  wavelength: string;
  region: string;
}

interface DecayReading {
  srNo: number;
  isotope: string;
  timeRatio: string;
  n0: number;
  nt: number;
  decayed: number;
  halfLife: string;
}

export const ExtraPracticalsLab: React.FC<ExtraPracticalsLabProps> = ({
  initialChapter
}) => {
  const { t, language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [activeChapter, setActiveChapter] = useState<ChapterId>(initialChapter || 'dual_nature');

  useEffect(() => {
    if (initialChapter) {
      setActiveChapter(initialChapter);
    }
  }, [initialChapter]);

  // CHAPTER 11: PHOTOELECTRIC EFFECT STATE
  const [peWavelength, setPeWavelength] = useState<number>(380);
  const [peIntensity, setPeIntensity] = useState<number>(60);
  const [peVoltage, setPeVoltage] = useState<number>(1.5);
  const [peMetalId, setPeMetalId] = useState<string>('cs');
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

  useEffect(() => {
    try {
      localStorage.setItem('scilab12_photoelectric_readings', JSON.stringify(peReadings));
    } catch (e) {
      console.error(e);
    }
  }, [peReadings]);

  const peCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const currentMetal = PHOTO_METALS.find(m => m.id === peMetalId) || PHOTO_METALS[0];

  const photonEnergy = 1239.84 / peWavelength;
  const frequency = (3e17 / peWavelength) / 1e14;
  const workFunction = currentMetal.workFunction;
  const maxKineticEnergy = Math.max(0, photonEnergy - workFunction);
  const stoppingPotential = maxKineticEnergy;
  const isEmitting = photonEnergy >= workFunction && peIntensity > 0;

  let photoelectricCurrent = 0;
  if (isEmitting) {
    const baseCurrent = (peIntensity / 100) * 20.0;
    if (peVoltage >= 0) {
      photoelectricCurrent = baseCurrent * (1 - 0.25 * Math.exp(-peVoltage * 1.5));
    } else if (Math.abs(peVoltage) >= stoppingPotential) {
      photoelectricCurrent = 0;
    } else {
      const factor = (stoppingPotential - Math.abs(peVoltage)) / stoppingPotential;
      photoelectricCurrent = baseCurrent * Math.pow(factor, 1.4);
    }
  }

  const wavelengthToRGB = (wl: number) => {
    let r = 0, g = 0, b = 0;
    if (wl >= 200 && wl < 400) {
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

    const emitterLabel = language === 'en' ? 'Emitter Plate (C)' : language === 'hi' ? 'उत्सर्जक प्लेट (C)' : 'ઉત્સર્જક પ્લેટ (C)';
    const collectorLabel = language === 'en' ? 'Collector Plate (A)' : language === 'hi' ? 'संग्राहक प्लेट (A)' : 'સંગ્રાહક પ્લેટ (A)';
    const accelTag = language === 'en' ? 'Accel' : language === 'hi' ? 'त्वरक' : 'પ્રવેગક';
    const retardTag = language === 'en' ? 'Retard' : language === 'hi' ? 'मंदक' : 'મંદક';
    const voltPrefix = language === 'en' ? 'Potential V:' : language === 'hi' ? 'विभव V:' : 'વિદ્યુતસ્થિતિમાન V:';

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 3;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.beginPath();
      ctx.roundRect(80, 50, 440, 160, 40);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(140, 50, 24, Math.PI, 2 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
      ctx.fill();
      ctx.restore();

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

        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 4; i++) {
          const prog = (Date.now() / 600 + i * 0.25) % 1;
          const px = 140 + (cathodeX - 140) * prog;
          const py = 10 + (centerY - 10) * prog;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = currentMetal.color;
      ctx.fillRect(cathodeX - 8, centerY - plateHeight / 2, 10, plateHeight);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(cathodeX - 8, centerY - plateHeight / 2, 10, plateHeight);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(emitterLabel, cathodeX - 50, centerY + plateHeight / 2 + 18);
      ctx.fillText(`[${currentMetal.short[language]}]`, cathodeX - 42, centerY + plateHeight / 2 + 32);

      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(anodeX, centerY - plateHeight / 2, 10, plateHeight);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(anodeX, centerY - plateHeight / 2, 10, plateHeight);

      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(collectorLabel, anodeX - 24, centerY + plateHeight / 2 + 18);
      ctx.restore();

      ctx.save();
      ctx.fillStyle = peVoltage >= 0 ? '#4ade80' : '#f43f5e';
      ctx.font = 'bold 11px monospace';
      const vText = peVoltage >= 0 ? `+${peVoltage.toFixed(2)} V (${accelTag})` : `${peVoltage.toFixed(2)} V (${retardTag})`;
      ctx.fillText(`${voltPrefix} ${vText}`, 220, 80);
      ctx.restore();

      if (isEmitting && Math.random() < (peIntensity / 100) * 0.85) {
        const v0 = Math.sqrt(maxKineticEnergy) * 2.8 + 0.6;
        const angle = (Math.random() - 0.5) * 0.7;
        electrons.push({
          x: cathodeX + 2,
          y: centerY + (Math.random() - 0.5) * (plateHeight * 0.75),
          vx: Math.cos(angle) * v0,
          vy: Math.sin(angle) * v0,
          turned: false,
          life: 0
        });
      }

      const accelX = (peVoltage / 4.0) * 0.08;

      ctx.save();
      for (let i = electrons.length - 1; i >= 0; i--) {
        const e = electrons[i];
        e.vx += accelX;
        e.x += e.vx;
        e.y += e.vy;
        e.life++;

        if (peVoltage < 0 && e.vx < 0 && !e.turned) {
          e.turned = true;
        }

        ctx.beginPath();
        ctx.fillStyle = e.turned ? '#fb7185' : '#38bdf8';
        ctx.shadowColor = e.turned ? '#f43f5e' : '#0284c7';
        ctx.shadowBlur = 6;
        ctx.arc(e.x, e.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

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
  }, [activeChapter, peWavelength, peIntensity, peVoltage, peMetalId, maxKineticEnergy, isEmitting, lightColorStr, language, currentMetal]);

  const handleRecordPeReading = () => {
    const reading: PhotoelectricReading = {
      srNo: peReadings.length + 1,
      metal: currentMetal.names[language],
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

  // CHAPTER 12: ATOMS & HYDROGEN SPECTRUM STATE
  const [bohrSeries, setBohrSeries] = useState<'lyman' | 'balmer' | 'paschen' | 'brackett' | 'pfund'>('balmer');
  const [bohrNi, setBohrNi] = useState<number>(3);
  const [atomReadings, setAtomReadings] = useState<AtomReading[]>([]);

  const nfMap = { lyman: 1, balmer: 2, paschen: 3, brackett: 4, pfund: 5 };
  const currentNf = nfMap[bohrSeries];
  const deltaE = 13.6 * (1 / (currentNf * currentNf) - 1 / (bohrNi * bohrNi));
  const spectralWavelengthNm = deltaE > 0 ? (1239.84 / deltaE) : 0;

  let bohrRegion = tr('પારજાંબલી (UV)', 'Ultraviolet (UV)', 'पराबैंगनी (UV)');
  if (bohrSeries === 'balmer') {
    if (bohrNi === 3) {
      bohrRegion = tr('દ્રશ્ય પ્રકાશ (H-α લાલ 656.3 nm)', 'Visible Light (H-α Red 656.3 nm)', 'दृश्य प्रकाश (H-α लाल 656.3 nm)');
    } else if (bohrNi === 4) {
      bohrRegion = tr('દ્રશ્ય પ્રકાશ (H-β વાદળી 486.1 nm)', 'Visible Light (H-β Cyan 486.1 nm)', 'दृश्य प्रकाश (H-β नीला 486.1 nm)');
    } else if (bohrNi === 5) {
      bohrRegion = tr('દ્રશ્ય પ્રકાશ (H-γ વાદળી-જાંબલી 434.0 nm)', 'Visible Light (H-γ Blue-Violet 434.0 nm)', 'दृश्य प्रकाश (H-γ नीला-बैंगनी 434.0 nm)');
    } else {
      bohrRegion = tr('દ્રશ્ય પ્રકાશ (H-δ જાંબલી 410.2 nm)', 'Visible Light (H-δ Violet 410.2 nm)', 'दृश्य प्रकाश (H-δ बैंगनी 410.2 nm)');
    }
  } else if (bohrSeries === 'lyman') {
    bohrRegion = tr('પારજાંબલી વિસ્તાર (UV)', 'Ultraviolet Region (UV)', 'पराबैंगनी क्षेत्र (UV)');
  } else {
    bohrRegion = tr('પારરક્ત વિસ્તાર (Infrared - IR)', 'Infrared Region (IR)', 'अवरक्त क्षेत्र (Infrared - IR)');
  }

  // CHAPTER 13: NUCLEI & RADIOACTIVE DECAY STATE
  const [selectedIsotopeId, setSelectedIsotopeId] = useState<string>('rn222');
  const [decayN0] = useState<number>(400);
  const [decayTimeRatio, setDecayTimeRatio] = useState<number>(1.0);
  const [decayReadings, setDecayReadings] = useState<DecayReading[]>([]);

  const currentIsotope = ISOTOPES.find(i => i.id === selectedIsotopeId) || ISOTOPES[0];
  const undecayedN = Math.round(decayN0 * Math.pow(0.5, decayTimeRatio));
  const decayedCount = decayN0 - undecayedN;
  const decayPercent = ((undecayedN / decayN0) * 100).toFixed(1);

  // CHAPTER 14: SEMICONDUCTOR ELECTRONICS STATE
  const [semiSubTab, setSemiSubTab] = useState<'pn_diode' | 'zener' | 'logic_gates'>('pn_diode');
  const [diodeBias, setDiodeBias] = useState<'forward' | 'reverse'>('forward');
  const [diodeMaterial] = useState<'si' | 'ge'>('si');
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
    diodeCurrent = (diodeVoltage / 20.0) * 1.5;
  }

  const dynamicResistance =
    diodeBias === 'forward' && diodeVoltage >= kneeVoltage ? (12.5 / (diodeCurrent * 0.1)).toFixed(1) : '∞';

  const [zenerVin, setZenerVin] = useState<number>(12.0);
  const [zenerRs] = useState<number>(220);
  const [zenerRl] = useState<number>(1000);
  const zenerVz = 5.60;
  const isZenerRegulating = zenerVin >= zenerVz;
  const zenerVout = isZenerRegulating ? zenerVz : zenerVin;
  const zenerIl = (zenerVout / zenerRl) * 1000;
  const zenerIs = isZenerRegulating ? ((zenerVin - zenerVz) / zenerRs) * 1000 : (zenerVin / (zenerRs + zenerRl)) * 1000;
  const zenerIz = Math.max(0, zenerIs - zenerIl);

  const [activeGate, setActiveGate] = useState<'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR'>('AND');
  const [gateInputA, setGateInputA] = useState<number>(1);
  const [gateInputB, setGateInputB] = useState<number>(1);

  const evalLogicGate = (gate: string, a: number, b: number) => {
    if (gate === 'AND') return a === 1 && b === 1 ? 1 : 0;
    if (gate === 'OR') return a === 1 || b === 1 ? 1 : 0;
    if (gate === 'NOT') return a === 1 ? 0 : 1;
    if (gate === 'NAND') return !(a === 1 && b === 1) ? 1 : 0;
    if (gate === 'NOR') return !(a === 1 || b === 1) ? 1 : 0;
    return 0;
  };

  const gateOutputY = evalLogicGate(activeGate, gateInputA, gateInputB);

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
                {t.extraSuiteBadge}
              </span>
              <span className="text-[11px] font-bold text-slate-400">
                {t.boardClassBadge}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-sky-300">
              {t.extraTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              {t.extraDesc}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => setIsJournalModalOpen(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl text-xs font-black flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
              title={tr('લેબ રેકોર્ડ PDF ડાઉનલોડ કરો', 'Download Lab Record PDF', 'लैब रिकॉर्ड PDF डाउनलोड करें')}
            >
              <Download className="w-4 h-4 text-emerald-200" />
              <span>{tr('📄 જર્નલ PDF ડાઉનલોડ', '📄 Journal PDF Download', '📄 जर्नल PDF डाउनलोड')}</span>
            </button>
            <a
              href="/physics_master_lab.html"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
              <span>{tr('સ્ટેન્ડઅલોન લેબ', 'Standalone Lab', 'स्टैंडअलोन लैब')}</span>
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
            <span className="text-[10px] text-amber-400 font-mono">
              {tr('ચેપ્ટર ૧૧ • વિકિરણ & દ્રવ્ય', 'Chapter 11 • Dual Nature', 'अध्याय 11 • विकिरण और द्रव्य')}
            </span>
            <span className="text-sm">{tr('ફોટોઇલેક્ટ્રિક અસર (Photoelectric)', 'Photoelectric Effect', 'प्रकाश-विद्युत प्रभाव')}</span>
          </button>

          <button
            onClick={() => setActiveChapter('atoms')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'atoms'
                ? 'bg-sky-950/80 border-sky-500 text-sky-200 shadow-lg shadow-sky-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-sky-400 font-mono">
              {tr('ચેપ્ટર ૧૨ • પરમાણુઓ', 'Chapter 12 • Atoms', 'अध्याय 12 • परमाणु')}
            </span>
            <span className="text-sm">{tr('હાઇડ્રોજન વર્ણપટ & બોહર', 'Hydrogen Spectrum & Bohr', 'हाइड्रोजन स्पेक्ट्रम और बोहर')}</span>
          </button>

          <button
            onClick={() => setActiveChapter('nuclei')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'nuclei'
                ? 'bg-rose-950/80 border-rose-500 text-rose-200 shadow-lg shadow-rose-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-rose-400 font-mono">
              {tr('ચેપ્ટર ૧૩ • ન્યુક્લિયસ', 'Chapter 13 • Nuclei', 'अध्याय 13 • नाभिक')}
            </span>
            <span className="text-sm">{tr('રેડિયોએક્ટિવ ક્ષય & અર્ધઆયુ', 'Radioactive Decay & Half-Life', 'रेडियोधर्मी क्षय और अर्ध-आयु')}</span>
          </button>

          <button
            onClick={() => setActiveChapter('semiconductors')}
            className={`p-3 rounded-2xl text-xs font-black transition flex flex-col items-start gap-1 text-left border ${
              activeChapter === 'semiconductors'
                ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-950/40'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <span className="text-[10px] text-emerald-400 font-mono">
              {tr('ચેપ્ટર ૧૪ • સેમિકન્ડક્ટર', 'Chapter 14 • Semiconductors', 'अध्याय 14 • अर्धचालक')}
            </span>
            <span className="text-sm">{tr('ડાયોડ, ઝેનર & લોજિક ગેટ્સ', 'Diode, Zener & Logic Gates', 'डायोड, ज़ेनर और लॉजिक गेट')}</span>
          </button>
        </div>
      </div>

      {/* 1. CHAPTER 11: PHOTOELECTRIC EFFECT */}
      {activeChapter === 'dual_nature' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <h3 className="text-sm font-black text-amber-300 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <span>{tr('આપાત પ્રકાશ & ધાતુ નિયંત્રણો', 'Light & Metal Controls', 'आपतित प्रकाश और धातु नियंत्रण')}</span>
                </h3>
                <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                  {tr('લેનાર્ડ ચેમ્બર', 'Lenard Chamber', 'लेनार्ड कक्ष')}
                </span>
              </div>

              {/* Target Metal Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>{tr('ધાતુ પ્લેટ પસંદ કરો (Work Function W₀):', 'Select Metal Plate (Work Function W₀):', 'धातु प्लेट चुनें (कार्य फलन W₀):')}</span>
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
                      <span className="truncate">{metal.short[language]}</span>
                      <span className="text-[10px] text-slate-500">{metal.workFunction.toFixed(2)} eV</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Wavelength Slider */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{tr('તરંગલંબાઈ λ (Wavelength):', 'Wavelength λ:', 'तरंगदैर्घ्य λ (Wavelength):')}</span>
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
                  <span>{tr('400nm (વાયોલેટ)', '400nm (Violet)', '400nm (बैंगनी)')}</span>
                  <span>{tr('550nm (ગ્રીન)', '550nm (Green)', '550nm (हरा)')}</span>
                  <span>800nm (IR)</span>
                </div>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                  <span>{tr('પ્રકાશ રંગ:', 'Light Color:', 'प्रकाश रंग:')}</span>
                  <div className="w-5 h-5 rounded-full border border-white/40 shadow-sm" style={{ backgroundColor: lightColorStr }} />
                  <span className="font-mono text-amber-300">ν = {frequency.toFixed(2)} × 10¹⁴ Hz</span>
                </div>
              </div>

              {/* Light Intensity Slider */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{tr('પ્રકાશની તીવ્રતા (Intensity):', 'Light Intensity:', 'प्रकाश की तीव्रता (Intensity):')}</span>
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
                  {tr(
                    'તીવ્રતા વધારવાથી માત્ર ફોટોઇલેક્ટ્રોનની સંખ્યા (પ્રવાહ) વધે છે, ઊર્જા નહીં.',
                    'Increasing intensity increases photoelectron count (current), not kinetic energy.',
                    'तीव्रता बढ़ाने से केवल फोटोइलेक्ट्रॉन की संख्या (धारा) बढ़ती है, ऊर्जा नहीं।'
                  )}
                </span>
              </div>

              {/* Retarding / Accelerating Voltage */}
              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{tr('લાગુ પાડેલ વોલ્ટેજ V:', 'Applied Voltage V:', 'लागू वोल्टेज V:')}</span>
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
                  <span>{tr('-4.0V (મંદક)', '-4.0V (Retarding)', '-4.0V (मंदक)')}</span>
                  <span>0.0V</span>
                  <span>{tr('+4.0V (પ્રવેગક)', '+4.0V (Accelerating)', '+4.0V (त्वरक)')}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  onClick={handleRecordPeReading}
                  className="py-2.5 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer"
                >
                  <span>{tr('+ રીડિંગ નોંધો', '+ Record Reading', '+ रीडिंग दर्ज करें')}</span>
                </button>
                <button
                  onClick={() => setIsJournalModalOpen(true)}
                  className="py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
                  title={tr('ફોટોઇલેક્ટ્રિક લેબ રેકોર્ડ PDF ડાઉનલોડ કરો', 'Download Photoelectric Lab Record PDF', 'फोटोइलेक्ट्रिक लैब रिकॉर्ड PDF डाउनलोड करें')}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{tr('📄 PDF ડાઉનલોડ', '📄 PDF Download', '📄 PDF डाउनलोड')}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between text-xs border-b border-slate-800 pb-2 gap-2">
                  <span className="font-bold text-slate-300 flex items-center gap-1.5">
                    <Atom className="w-4 h-4 text-sky-400" />
                    <span>{tr('ફોટોસેલ શૂન્યાવકાશ ટ્યુબ સિમ્યુલેશન (Photoelectric Chamber)', 'Photocell Vacuum Tube Simulation', 'फोटोसेल निर्वात ट्यूब सिमुलेशन')}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isEmitting ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-rose-950 text-rose-300 border border-rose-800'
                    }`}
                  >
                    {isEmitting
                      ? tr('● ઇલેક્ટ્રોન ઉત્સર્જન ચાલુ', '● Electron Emission Active', '● इलेक्ट्रॉन उत्सर्जन सक्रिय')
                      : tr('○ થ્રેશોલ્ડ કરતાં ઓછી ઊર્જા', '○ Photon Energy Below Threshold', '○ देहली ऊर्जा से कम ऊर्जा')}
                  </span>
                </div>

                <div className="w-full h-64 bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden relative">
                  <canvas ref={peCanvasRef} width={560} height={256} className="w-full h-full object-contain" />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-1">
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{tr('ફોટોન ઊર્જા E:', 'Photon Energy E:', 'फोटॉन ऊर्जा E:')}</span>
                    <span className="font-mono font-bold text-sky-300 text-sm">{photonEnergy.toFixed(2)} eV</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{tr('મહત્તમ ગતિઊર્જા K_max:', 'Max Kinetic Energy K_max:', 'अधिकतम गतिज ऊर्जा K_max:')}</span>
                    <span className="font-mono font-bold text-emerald-300 text-sm">{maxKineticEnergy.toFixed(2)} eV</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{tr('સ્ટોપિંગ પોટેન્શિયલ V₀:', 'Stopping Potential V₀:', 'निरोधी विभव V₀:')}</span>
                    <span className="font-mono font-bold text-rose-300 text-sm">-{stoppingPotential.toFixed(2)} V</span>
                  </div>
                  <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">{tr('ફોટોપ્રવાહ I:', 'Photocurrent I:', 'प्रकाश-विद्युत धारा I:')}</span>
                    <span className="font-mono font-bold text-amber-300 text-sm">{photoelectricCurrent.toFixed(2)} μA</span>
                  </div>
                </div>

                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 font-mono space-y-1">
                  <div className="text-slate-200 font-bold">
                    {tr('આઇન્સ્ટાઇનનું ફોટોઇલેક્ટ્રિક સમીકરણ:', "Einstein's Photoelectric Equation:", 'आइंस्टीन का प्रकाश-विद्युत समीकरण:')}
                  </div>
                  <div className="text-amber-300">• hν = W₀ + K_max = W₀ + e·V₀</div>
                  <div>
                    {tr(
                      '• સ્ટોપિંગ પોટેન્શિયલ V₀ = (h/e)·ν - (W₀/e) | આલેખનો ઢાળ = h/e = 4.14 × 10⁻¹⁵ V·s',
                      '• Stopping Potential V₀ = (h/e)·ν - (W₀/e) | Slope = h/e = 4.14 × 10⁻¹⁵ V·s',
                      '• निरोधी विभव V₀ = (h/e)·ν - (W₀/e) | ग्राफ का ढाल = h/e = 4.14 × 10⁻¹⁵ V·s'
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-2 gap-2">
                  <h4 className="font-bold text-xs md:text-sm text-slate-200 flex items-center gap-1.5">
                    <Table className="w-4 h-4 text-amber-400" />
                    <span>{tr('અવલોકન કોઠો: ફોટોઇલેક્ટ્રિક અસર (Photoelectric Table)', 'Observation Table: Photoelectric Effect', 'अवलोकन तालिका: प्रकाश-विद्युत प्रभाव')}</span>
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsJournalModalOpen(true)}
                      className="px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-emerald-950/50 transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-200" />
                      <span>{tr('📄 જર્નલ PDF ડાઉનલોડ', '📄 Journal PDF Download', '📄 जर्नल PDF डाउनलोड')}</span>
                    </button>
                    {peReadings.length > 0 && (
                      <button
                        onClick={() => {
                          setPeReadings([]);
                          localStorage.removeItem('scilab12_photoelectric_readings');
                        }}
                        className="text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
                      >
                        {tr('સાફ કરો', 'Clear', 'साफ करें')}
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2">{tr('ક્રમ', 'Sr.', 'क्रम')}</th>
                        <th className="p-2">{tr('ધાતુ', 'Metal', 'धातु')}</th>
                        <th className="p-2">λ (nm)</th>
                        <th className="p-2">{tr('આવૃત્તિ ν (10¹⁴)', 'Freq ν (10¹⁴)', 'आवृत्ति ν (10¹⁴)')}</th>
                        <th className="p-2">{tr('તીવ્રતા (%)', 'Intensity (%)', 'तीव्रता (%)')}</th>
                        <th className="p-2">{tr('વોલ્ટેજ V', 'Voltage V', 'वोल्टेज V')}</th>
                        <th className="p-2">{tr('પ્રવાહ I (μA)', 'Current I (μA)', 'धारा I (μA)')}</th>
                        <th className="p-2">{tr('સ્ટોપિંગ V₀', 'Stopping V₀', 'निरोधी V₀')}</th>
                        <th className="p-2">{tr('પ્લાન્ક h', 'Planck h', 'प्लांक h')}</th>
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
                            {tr(
                              'હજુ કોઈ રીડિંગ નોંધાયેલ નથી. ઉપરના સ્લાઇડર્સ સેટ કરી "+ રીડિંગ નોંધો" બટન દબાવો.',
                              'No readings recorded yet. Adjust sliders above and click "+ Record Reading".',
                              'अभी तक कोई रीडिंग दर्ज नहीं है। ऊपर स्लाइडर सेट करें और "+ रीडिंग दर्ज करें" दबाएं।'
                            )}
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

      {/* 2. CHAPTER 12: ATOMS & HYDROGEN SPECTRUM */}
      {activeChapter === 'atoms' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-black text-sky-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Sliders className="w-4 h-4 text-sky-400" />
                <span>{tr('હાઇડ્રોજન વર્ણપટ શ્રેણી પસંદગી', 'Hydrogen Spectral Series', 'हाइड्रोजन स्पेक्ट्रम श्रेणी चयन')}</span>
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  {tr('વર્ણપટ શ્રેણી (Spectral Series):', 'Spectral Series:', 'स्पेक्ट्रम श्रेणी (Spectral Series):')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => { setBohrSeries('lyman'); setBohrNi(2); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'lyman' ? 'bg-indigo-950 border-indigo-500 text-indigo-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tr('લાયમન (Lyman, n_f=1)', 'Lyman (n_f=1)', 'लाइमन (Lyman, n_f=1)')}
                  </button>
                  <button
                    onClick={() => { setBohrSeries('balmer'); setBohrNi(3); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'balmer' ? 'bg-sky-950 border-sky-500 text-sky-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tr('બામર (Balmer, n_f=2)', 'Balmer (n_f=2)', 'बामर (Balmer, n_f=2)')}
                  </button>
                  <button
                    onClick={() => { setBohrSeries('paschen'); setBohrNi(4); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'paschen' ? 'bg-teal-950 border-teal-500 text-teal-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tr('પાશ્ચન (Paschen, n_f=3)', 'Paschen (n_f=3)', 'पाश्चन (Paschen, n_f=3)')}
                  </button>
                  <button
                    onClick={() => { setBohrSeries('brackett'); setBohrNi(5); }}
                    className={`p-2 rounded-xl text-xs font-bold border transition text-left ${
                      bohrSeries === 'brackett' ? 'bg-amber-950 border-amber-500 text-amber-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tr('બ્રેકેટ (Brackett, n_f=4)', 'Brackett (n_f=4)', 'ब्रैकेट (Brackett, n_f=4)')}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{tr('પ્રારંભિક કક્ષા (n_i):', 'Initial Orbit (n_i):', 'प्रारंभिक कक्षा (n_i):')}</span>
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
                  {tr('સંક્રાંતિ:', 'Transition:', 'संक्रमण:')} n_i = {bohrNi} → n_f = {currentNf}
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>{tr('ઉત્સર્જિત ફોટોન ઊર્જા ΔE:', 'Emitted Photon Energy ΔE:', 'उत्सर्जित फोटॉन ऊर्जा ΔE:')}</span>
                  <span className="font-mono font-bold text-amber-400">{deltaE.toFixed(2)} eV</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>{tr('તરંગલંબાઈ λ:', 'Wavelength λ:', 'तरंगदैर्घ्य λ:')}</span>
                  <span className="font-mono font-bold text-sky-300">{spectralWavelengthNm.toFixed(1)} nm</span>
                </div>
                <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-2 gap-2">
                  <span className="shrink-0">{tr('વર્ણપટ વિભાગ:', 'Spectrum Region:', 'स्पेक्ट्रम क्षेत्र:')}</span>
                  <span className="font-bold text-slate-200 text-right">{bohrRegion}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setAtomReadings(prev => [
                    {
                      srNo: prev.length + 1,
                      series: bohrSeries.toUpperCase(),
                      transition: `${bohrNi} → ${currentNf}`,
                      deltaE: deltaE.toFixed(2),
                      wavelength: spectralWavelengthNm.toFixed(1),
                      region: bohrRegion
                    },
                    ...prev
                  ]);
                }}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
              >
                <span>{tr('+ અવલોકન કોઠામાં નોંધો', '+ Record Observation', '+ अवलोकन तालिका में दर्ज करें')}</span>
              </button>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  {tr(
                    'હાઇડ્રોજન અણુ ઊર્જા સ્તરો અને ઉત્સર્જન વર્ણપટ (Emission Spectrum Strip)',
                    'Hydrogen Atomic Energy Levels & Emission Spectrum Strip',
                    'हाइड्रोजन परमाणु ऊर्जा स्तर एवं उत्सर्जन स्पेक्ट्रम पट्टी'
                  )}
                </h4>

                <div className="space-y-1.5">
                  <div className="text-[11px] text-slate-400 flex justify-between font-mono">
                    <span>{tr('400 nm (વાયોલેટ)', '400 nm (Violet)', '400 nm (बैंगनी)')}</span>
                    <span className="text-amber-300 font-bold">
                      {tr('દ્રશ્ય પ્રકાશ વર્ણપટ રેખાઓ', 'Visible Spectral Lines', 'दृश्य प्रकाश स्पेक्ट्रम रेखाएं')}
                    </span>
                    <span>{tr('700 nm (લાલ)', '700 nm (Red)', '700 nm (लाल)')}</span>
                  </div>
                  <div className="w-full h-12 rounded-xl relative overflow-hidden bg-gradient-to-r from-purple-900 via-sky-600 via-emerald-600 via-yellow-500 to-rose-700 border border-slate-700 shadow-inner">
                    {spectralWavelengthNm >= 400 && spectralWavelengthNm <= 700 && (
                      <div
                        className="absolute top-0 bottom-0 w-1.5 bg-white shadow-lg animate-pulse"
                        style={{ left: `${((spectralWavelengthNm - 400) / 300) * 100}%` }}
                      />
                    )}
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs">
                  <div className="text-slate-300 font-bold border-b border-slate-800 pb-1">
                    {tr('બોહર કક્ષા ઊર્જા: En = -13.6 / n² eV', 'Bohr Orbit Energy: En = -13.6 / n² eV', 'बोहर कक्षा ऊर्जा: En = -13.6 / n² eV')}
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[10px] font-mono">
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800"><span>n=1: -13.6 eV</span></div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800"><span>n=2: -3.40 eV</span></div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800"><span>n=3: -1.51 eV</span></div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800"><span>n=4: -0.85 eV</span></div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800"><span>n=5: -0.54 eV</span></div>
                    <div className="bg-slate-900 p-2 rounded-lg border border-slate-800"><span>n=6: -0.38 eV</span></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-xs md:text-sm text-slate-200">
                    {tr('અવલોકન કોઠો: હાઇડ્રોજન વર્ણપટ રેખાઓ', 'Observation Table: Hydrogen Spectral Lines', 'अवलोकन तालिका: हाइड्रोजन स्पेक्ट्रम रेखाएं')}
                  </h4>
                  {atomReadings.length > 0 && (
                    <button onClick={() => setAtomReadings([])} className="text-xs text-rose-400">
                      {tr('સાફ કરો', 'Clear', 'साफ करें')}
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2">{tr('ક્રમ', 'Sr.', 'क्रम')}</th>
                        <th className="p-2">{tr('શ્રેણી', 'Series', 'श्रेणी')}</th>
                        <th className="p-2">{tr('સંક્રાંતિ', 'Transition', 'संक्रमण')}</th>
                        <th className="p-2">{tr('ઊર્જા ΔE (eV)', 'Energy ΔE (eV)', 'ऊर्जा ΔE (eV)')}</th>
                        <th className="p-2">{tr('તરંગલંબાઈ λ (nm)', 'Wavelength λ (nm)', 'तरंगदैर्घ्य λ (nm)')}</th>
                        <th className="p-2">{tr('વિસ્તાર / રંગ', 'Region / Color', 'क्षेत्र / रंग')}</th>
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
                        <tr>
                          <td colSpan={6} className="p-4 text-center text-slate-500 italic">
                            {tr('હજુ કોઈ અવલોકન નોંધાયેલ નથી.', 'No observations recorded yet.', 'अभी तक कोई अवलोकन दर्ज नहीं है।')}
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

      {/* 3. CHAPTER 13: NUCLEI & RADIOACTIVE DECAY */}
      {activeChapter === 'nuclei' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <h3 className="text-sm font-black text-rose-300 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Activity className="w-4 h-4 text-rose-400" />
                <span>{tr('રેડિયોએક્ટિવ ક્ષય નિયંત્રણો', 'Radioactive Decay Controls', 'रेडियोधर्मी क्षय नियंत्रण')}</span>
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  {tr('સમસ્થાનિક (Radioactive Isotope):', 'Radioactive Isotope:', 'रेडियोधर्मी समस्थानिक (Isotope):')}
                </label>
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
                      <span>{iso.names[language]}</span>
                      <span className="text-[10px] font-mono text-amber-400">T₁/₂ = {iso.halfLifeStr[language]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300">{tr('વીતેલો સમય (t / T₁/₂):', 'Elapsed Time (t / T₁/₂):', 'बीता हुआ समय (t / T₁/₂):')}</span>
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
                  <span>{tr('0 (શરૂઆત)', '0 (Start)', '0 (प्रारंभ)')}</span>
                  <span>1 T₁/₂ (50%)</span>
                  <span>2 T₁/₂ (25%)</span>
                  <span>4 T₁/₂ (6.25%)</span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>{tr('પ્રારંભિક ન્યુક્લિયસ N₀:', 'Initial Nuclei N₀:', 'प्रारंभिक नाभिक N₀:')}</span>
                  <span className="font-mono font-bold text-slate-200">{decayN0}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>{tr('અવિભંજિત N(t):', 'Undecayed N(t):', 'अविघटित N(t):')}</span>
                  <span className="font-mono font-bold text-emerald-300">{undecayedN} ({decayPercent}%)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>{tr('ક્ષય પામેલા ન્યુક્લિયસ:', 'Decayed Nuclei:', 'क्षयित नाभिक:')}</span>
                  <span className="font-mono font-bold text-rose-400">{decayedCount}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setDecayReadings(prev => [
                    {
                      srNo: prev.length + 1,
                      isotope: currentIsotope.names[language],
                      timeRatio: `${decayTimeRatio.toFixed(2)} T₁/₂`,
                      n0: decayN0,
                      nt: undecayedN,
                      decayed: decayedCount,
                      halfLife: currentIsotope.halfLifeStr[language]
                    },
                    ...prev
                  ]);
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
              >
                <span>{tr('+ અવલોકન કોઠામાં નોંધો', '+ Record Observation', '+ अवलोकन तालिका में दर्ज करें')}</span>
              </button>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
                  <span className="font-bold text-slate-300">
                    {tr('⚛️ પરમાણુ ન્યુક્લિયસ સ્ટોકેસ્ટિક લેટિસ (Stochastic 400-Nuclei Grid)', '⚛️ Stochastic 400-Nuclei Decay Grid', '⚛️ परमाणु नाभिक स्टोकैस्टिक 400-नाभिक ग्रिड')}
                  </span>
                  <span className="text-xs font-mono text-emerald-400">
                    {tr('અવિભંજિત:', 'Remaining:', 'अविघटित:')} {decayPercent}%
                  </span>
                </div>

                <div className="grid grid-cols-20 gap-1 p-3 bg-slate-950 rounded-2xl border border-slate-800 max-h-56 overflow-hidden">
                  {Array.from({ length: 400 }).map((_, idx) => {
                    const isDecayed = idx >= undecayedN;
                    return (
                      <div
                        key={idx}
                        className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                          isDecayed ? 'bg-rose-600/70' : 'bg-emerald-400 shadow-sm shadow-emerald-400/50'
                        }`}
                        title={
                          isDecayed
                            ? tr('ક્ષય પામેલ દીકરી ન્યુક્લિયસ', 'Decayed Daughter Nucleus', 'क्षयित संतति नाभिक')
                            : tr('મૂળ અવિભંજિત ન્યુક્લિયસ', 'Undecayed Parent Nucleus', 'मूल अविघटित नाभिक')
                        }
                      />
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-slate-400 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block" />
                    <span>{tr('મૂળ ન્યુક્લિયસ (Parent)', 'Parent Nucleus (Undecayed)', 'मूल नाभिक (Parent)')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-600 inline-block" />
                    <span>{tr('ક્ષય પામેલા (Daughter)', 'Daughter Nucleus (Decayed)', 'क्षयित नाभिक (Daughter)')}</span>
                  </div>
                  <span className="font-mono text-amber-300">N(t) = N₀ · e^(-λt)</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <h4 className="font-bold text-xs md:text-sm text-slate-200">
                    {tr('અવલોકન કોઠો: રેડિયોએક્ટિવ ક્ષય', 'Observation Table: Radioactive Decay', 'अवलोकन तालिका: रेडियोधर्मी क्षय')}
                  </h4>
                  {decayReadings.length > 0 && (
                    <button onClick={() => setDecayReadings([])} className="text-xs text-rose-400">
                      {tr('સાફ કરો', 'Clear', 'साफ करें')}
                    </button>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <th className="p-2">{tr('ક્રમ', 'Sr.', 'क्रम')}</th>
                        <th className="p-2">{tr('સમસ્થાનિક', 'Isotope', 'समस्थानिक')}</th>
                        <th className="p-2">{tr('વીતેલો સમય', 'Elapsed Time', 'बीता समय')}</th>
                        <th className="p-2">N₀</th>
                        <th className="p-2">{tr('અવિભંજિત N(t)', 'Undecayed N(t)', 'अविघटित N(t)')}</th>
                        <th className="p-2">{tr('ક્ષય પામેલા', 'Decayed', 'क्षयित')}</th>
                        <th className="p-2">{tr('અર્ધઆયુષ્ય T₁/₂', 'Half-Life T₁/₂', 'अर्ध-आयु T₁/₂')}</th>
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
                        <tr>
                          <td colSpan={7} className="p-4 text-center text-slate-500 italic">
                            {tr('હજુ કોઈ અવલોકન નોંધાયેલ નથી.', 'No observations recorded yet.', 'अभी तक कोई अवलोकन दर्ज नहीं है।')}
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

      {/* 4. CHAPTER 14: SEMICONDUCTOR ELECTRONICS */}
      {activeChapter === 'semiconductors' && (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            <button
              onClick={() => setSemiSubTab('pn_diode')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                semiSubTab === 'pn_diode' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tr('પ્રયોગ ૧: p-n ડાયોડ લાક્ષણિકતાઓ', 'Exp 1: p-n Diode Characteristics', 'प्रयोग 1: p-n डायोड अभिलाक्षणिक')}
            </button>
            <button
              onClick={() => setSemiSubTab('zener')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                semiSubTab === 'zener' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tr('પ્રયોગ ૨: ઝેનર વોલ્ટેજ રેગ્યુલેટર', 'Exp 2: Zener Voltage Regulator', 'प्रयोग 2: ज़ेनर वोल्टेज रेगुलेटर')}
            </button>
            <button
              onClick={() => setSemiSubTab('logic_gates')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
                semiSubTab === 'logic_gates' ? 'bg-emerald-600 text-white shadow' : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {tr('પ્રયોગ ૩: ડિજિટલ લોજિક ગેટ્સ', 'Exp 3: Digital Logic Gates', 'प्रयोग 3: डिजिटल लॉजिक गेट्स')}
            </button>
          </div>

          {semiSubTab === 'pn_diode' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-emerald-300">
                  {tr('ડાયોડ કંટ્રોલ્સ & પરિમાણો', 'Diode Controls & Parameters', 'डायोड नियंत्रण और पैरामीटर')}
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setDiodeBias('forward')}
                    className={`p-2 rounded-xl text-xs font-bold border ${
                      diodeBias === 'forward' ? 'bg-emerald-950 border-emerald-500 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tr('ફોરવર્ડ બાયસ (Forward)', 'Forward Bias', 'अग्र अभिनति (Forward)')}
                  </button>
                  <button
                    onClick={() => setDiodeBias('reverse')}
                    className={`p-2 rounded-xl text-xs font-bold border ${
                      diodeBias === 'reverse' ? 'bg-emerald-950 border-emerald-500 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {tr('રિવર્સ બાયસ (Reverse)', 'Reverse Bias', 'पश्च अभिनति (Reverse)')}
                  </button>
                </div>

                <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">{tr('લાગુ પાડેલ વોલ્ટેજ V:', 'Applied Voltage V:', 'लागू वोल्टेज V:')}</span>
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
                    <span>{tr('પ્રવાહ I:', 'Current I:', 'धारा I:')}</span>
                    <span className="font-mono font-bold text-sky-400 text-sm">
                      {diodeCurrent.toFixed(2)} {diodeBias === 'forward' ? 'mA' : 'μA'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>{tr('ગતિશીલ અવરોધ r_f:', 'Dynamic Resistance r_f:', 'गतिक प्रतिरोध r_f:')}</span>
                    <span className="font-mono font-bold text-amber-300">{dynamicResistance} Ω</span>
                  </div>
                  <div className="flex justify-between text-slate-400 border-t border-slate-800 pt-1.5">
                    <span>{tr('ની-વોલ્ટેજ (Knee):', 'Knee Voltage:', 'नी-वोल्टेज (Knee):')}</span>
                    <span className="font-mono text-emerald-300">{kneeVoltage.toFixed(2)} V</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  {tr('p-n જંક્શન V-I લાક્ષણિકતા આલેખ & અવલોકન', 'p-n Junction V-I Characteristics & Notes', 'p-n जंक्शन V-I अभिलाक्षणिक और अवलोकन')}
                </h4>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
                  <p>
                    {tr(
                      `• ફોરવર્ડ બાયસમાં ની-વોલ્ટેજ (${kneeVoltage} V) પછી ડેપ્લેશન સ્તર તૂટતાં પ્રવાહ ઘાતાંકીય રીતે વધે છે અને ફોરવર્ડ અવરોધ ઘટે છે (r_f ≈ ${dynamicResistance} Ω).`,
                      `• In forward bias beyond the knee voltage (${kneeVoltage} V), the depletion barrier collapses and current rises exponentially with low dynamic resistance (r_f ≈ ${dynamicResistance} Ω).`,
                      `• अग्र अभिनति में नी-वोल्टेज (${kneeVoltage} V) के बाद अवक्षय परत घटने से धारा तेजी से बढ़ती है और गतिक प्रतिरोध कम होता है (r_f ≈ ${dynamicResistance} Ω)।`
                    )}
                  </p>
                  <p>
                    {tr(
                      `• રિવર્સ બાયસમાં ડેપ્લેશન સ્તર પહોળું થવાથી માત્ર અલ્પ માઇનોરિટી પ્રવાહ (${diodeCurrent.toFixed(2)} μA) વહે છે.`,
                      `• In reverse bias, the widened depletion layer restricts flow to tiny minority-carrier leakage current (${diodeCurrent.toFixed(2)} μA).`,
                      `• पश्च अभिनति में अवक्षय परत चौड़ी होने से केवल अल्पसंख्यक आवेश वाहक धारा (${diodeCurrent.toFixed(2)} μA) बहती है।`
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {semiSubTab === 'zener' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-emerald-300">
                  {tr('ઝેનર વોલ્ટેજ રેગ્યુલેટર કંટ્રોલ્સ', 'Zener Voltage Regulator Controls', 'ज़ेनर वोल्टेज रेगुलेटर नियंत्रण')}
                </h3>
                <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">{tr('ઇનપુટ વોલ્ટેજ V_in:', 'Input Voltage V_in:', 'इनपुट वोल्टेज V_in:')}</span>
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
                    <span>{tr('આઉટપુટ વોલ્ટેજ V_out:', 'Output Voltage V_out:', 'आउटपुट वोल्टेज V_out:')}</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">
                      {zenerVout.toFixed(2)} V ({tr('અચળ', 'Regulated', 'नियत')})
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>{tr('ઝેનર પ્રવાહ I_Z:', 'Zener Current I_Z:', 'ज़ेनर धारा I_Z:')}</span>
                    <span className="font-mono font-bold text-sky-400">{zenerIz.toFixed(1)} mA</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>{tr('લોડ પ્રવાહ I_L:', 'Load Current I_L:', 'लोड धारा I_L:')}</span>
                    <span className="font-mono text-slate-300">{zenerIl.toFixed(1)} mA</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  {tr('વોલ્ટેજ નિયમન સિદ્ધાંત', 'Voltage Regulation Principle', 'वोल्टेज नियमन सिद्धांत')}
                </h4>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
                  <p>
                    {tr(
                      `• જ્યારે ઇનપુટ વોલ્ટેજ V_in (${zenerVin} V) બ્રેકડાઉન વોલ્ટેજ (5.60 V) કરતાં વધુ હોય ત્યારે ઝેનર ડાયોડ રિવર્સ બ્રેકડાઉનમાં કાર્ય કરી આઉટપુટ વોલ્ટેજ 5.60 V પર અચળ રાખે છે.`,
                      `• Whenever V_in (${zenerVin} V) exceeds the breakdown voltage (5.60 V), the Zener diode operates in reverse breakdown to lock V_out steady at 5.60 V.`,
                      `• जब इनपुट वोल्टेज V_in (${zenerVin} V) भंजन वोल्टेज (5.60 V) से अधिक होता है, तो ज़ेनर डायोड पश्च भंजन में कार्य करके आउटपुट को 5.60 V पर स्थिर रखता है।`
                    )}
                  </p>
                  <p>
                    {tr(
                      `• વધારાનો વોલ્ટેજ ડ્રોપ શ્રેણી અવરોધ R_s (${zenerRs} Ω) પર થાય છે અને વધારાનો પ્રવાહ I_Z (${zenerIz.toFixed(1)} mA) ઝેનરમાંથી પસાર થાય છે.`,
                      `• Excess voltage drops across the series resistor R_s (${zenerRs} Ω), while excess current I_Z (${zenerIz.toFixed(1)} mA) shunts safely through the Zener diode.`,
                      `• अतिरिक्त वोल्टेज पतन श्रेणी प्रतिरोध R_s (${zenerRs} Ω) पर होता है और अतिरिक्त धारा I_Z (${zenerIz.toFixed(1)} mA) ज़ेनर से प्रवाहित होती है।`
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {semiSubTab === 'logic_gates' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <h3 className="text-sm font-black text-emerald-300">
                  {tr('લોજિક ગેટ પસંદગી', 'Select Logic Gate', 'लॉजिक गेट चयन')}
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(['AND', 'OR', 'NOT', 'NAND', 'NOR'] as const).map(gate => (
                    <button
                      key={gate}
                      onClick={() => setActiveGate(gate)}
                      className={`p-2 rounded-xl text-xs font-bold border ${
                        activeGate === gate ? 'bg-emerald-950 border-emerald-500 text-emerald-200' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {gate}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 pt-2">
                  <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-200">{tr('ઇનપુટ A:', 'Input A:', 'इनपुट A:')} {gateInputA}</span>
                    <button
                      onClick={() => setGateInputA(prev => (prev === 1 ? 0 : 1))}
                      className={`px-3 py-1 rounded-xl text-xs font-bold border ${gateInputA === 1 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                    >
                      {gateInputA === 1 ? 'HIGH (1)' : 'LOW (0)'}
                    </button>
                  </div>

                  {activeGate !== 'NOT' && (
                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-200">{tr('ઇનપુટ B:', 'Input B:', 'इनपुट B:')} {gateInputB}</span>
                      <button
                        onClick={() => setGateInputB(prev => (prev === 1 ? 0 : 1))}
                        className={`px-3 py-1 rounded-xl text-xs font-bold border ${gateInputB === 1 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                      >
                        {gateInputB === 1 ? 'HIGH (1)' : 'LOW (0)'}
                      </button>
                    </div>
                  )}

                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-200">{tr('આઉટપુટ Y:', 'Output Y:', 'आउटपुट Y:')}</span>
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded-full ${gateOutputY === 1 ? 'bg-emerald-400 shadow-lg shadow-emerald-400/80' : 'bg-slate-700'}`} />
                      <span className="font-mono font-bold text-base text-slate-100">{gateOutputY}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3">
                <h4 className="font-bold text-xs md:text-sm text-slate-200">
                  {activeGate} {tr('ગેટ સત્યાર્થતા કોષ્ટક (Truth Table)', 'Gate Truth Table', 'गेट सत्यता सारणी (Truth Table)')}
                </h4>
                <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800">
                        <th className="p-2">A</th>
                        {activeGate !== 'NOT' && <th className="p-2">B</th>}
                        <th className="p-2">{tr('આઉટપુટ Y', 'Output Y', 'आउटपुट Y')}</th>
                        <th className="p-2">{tr('સ્થિતિ', 'State', 'स्थिति')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {activeGate === 'NOT' ? (
                        <>
                          <tr className={gateInputA === 0 ? 'bg-emerald-950/60 font-bold text-emerald-300' : ''}>
                            <td className="p-2">0</td>
                            <td className="p-2">1</td>
                            <td className="p-2">{gateInputA === 0 ? tr('● સક્રિય', '● Active', '● सक्रिय') : '○'}</td>
                          </tr>
                          <tr className={gateInputA === 1 ? 'bg-emerald-950/60 font-bold text-emerald-300' : ''}>
                            <td className="p-2">1</td>
                            <td className="p-2">0</td>
                            <td className="p-2">{gateInputA === 1 ? tr('● સક્રિય', '● Active', '● सक्रिय') : '○'}</td>
                          </tr>
                        </>
                      ) : (
                        [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, b], idx) => {
                          const y = evalLogicGate(activeGate, a, b);
                          const isCurrent = a === gateInputA && b === gateInputB;
                          return (
                            <tr key={idx} className={isCurrent ? 'bg-emerald-950/60 font-bold text-emerald-300' : ''}>
                              <td className="p-2">{a}</td>
                              <td className="p-2">{b}</td>
                              <td className="p-2 font-mono font-bold">{y}</td>
                              <td className="p-2">
                                {isCurrent ? tr('● સક્રિય વર્તમાન સ્થિતિ', '● Active Current State', '● वर्तमान सक्रिय स्थिति') : '○'}
                              </td>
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
