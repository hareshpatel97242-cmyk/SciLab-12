/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Plus,
  Trophy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useLanguage } from '../../context/LanguageContext';

interface ChemistryInteractiveBenchProps {
  practicalId: string;
  onRecordReading: (reading: Record<string, number | string>) => void;
}

const UNKNOWN_SALTS = [
  { cation: 'Ba2+', anion: 'Cl-', label: 'Barium Chloride (BaCl₂)' },
  { cation: 'Cu2+', anion: 'SO42-', label: 'Copper Sulphate (CuSO₄)' },
  { cation: 'Ca2+', anion: 'CO32-', label: 'Calcium Carbonate (CaCO₃)' },
  { cation: 'Fe3+', anion: 'Cl-', label: 'Ferric Chloride (FeCl₃)' },
  { cation: 'Pb2+', anion: 'NO3-', label: 'Lead Nitrate (Pb(NO₃)₂)' },
];

export const ChemistryInteractiveBench: React.FC<ChemistryInteractiveBenchProps> = ({
  practicalId,
  onRecordReading,
}) => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  // =========================================================================
  // 1. SALT ANALYSIS (BUNSEN FLAME + TEST TUBE REACTIONS + MYSTERY SALT EXAM)
  // =========================================================================
  const [saltCation, setSaltCation] = useState<string>('Cu2+');
  const [saltAnion, setSaltAnion] = useState<string>('Cl-');
  const [saltTestMode, setSaltTestMode] = useState<'flame' | 'dil_acid' | 'confirmatory'>('flame');
  const [saltReagentAdded, setSaltReagentAdded] = useState<boolean>(false);

  const [mysterySaltMode, setMysterySaltMode] = useState<boolean>(false);
  const [mysterySaltIdx, setMysterySaltIdx] = useState<number>(0);
  const [guessCation, setGuessCation] = useState<string>('Ba2+');
  const [guessAnion, setGuessAnion] = useState<string>('Cl-');
  const [mysteryFeedback, setMysteryFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const effectiveCation = mysterySaltMode ? UNKNOWN_SALTS[mysterySaltIdx].cation : saltCation;
  const effectiveAnion = mysterySaltMode ? UNKNOWN_SALTS[mysterySaltIdx].anion : saltAnion;

  const flameColor = useMemo(() => {
    if (!saltReagentAdded || saltTestMode !== 'flame') return '#38bdf8';
    if (effectiveCation === 'Ba2+') return '#4ade80';
    if (effectiveCation === 'Ca2+') return '#f97316';
    if (effectiveCation === 'Cu2+') return '#2dd4bf';
    return '#60a5fa';
  }, [saltReagentAdded, saltTestMode, effectiveCation]);

  const tubeReactionVisual = useMemo(() => {
    if (!saltReagentAdded) {
      return {
        liquidColor: effectiveCation === 'Cu2+' ? '#0284c740' : effectiveCation === 'Fe3+' ? '#d9770640' : '#e2e8f030',
        precipitateColor: null as string | null,
        bubbles: false,
        brownRing: false,
        text: tr('ટેસ્ટ કરવા માટે "કસોટી શરૂ કરો" બટન દબાવો.', 'Press "Run Test / Add Reagent" to observe the reaction.', 'अभिक्रिया देखने के लिए "परीक्षण शुरू करें" दबाएँ।'),
      };
    }
    if (saltTestMode === 'flame') {
      if (effectiveCation === 'Ba2+') return { liquidColor: '#4ade8040', precipitateColor: null, bubbles: false, brownRing: false, text: tr('🟢 ઘાસ જેવો લીલો રંગ (Grassy Green Flame) → Ba²⁺ હાજર', '🟢 Grassy Green Flame → Ba²⁺ Present', '🟢 घास जैसी हरी लौ → Ba²⁺ उपस्थित') };
      if (effectiveCation === 'Ca2+') return { liquidColor: '#f9731640', precipitateColor: null, bubbles: false, brownRing: false, text: tr('🧱 ઈંટ જેવો લાલ રંગ (Brick Red Flame) → Ca²⁺ હાજર', '🧱 Brick Red Flame → Ca²⁺ Present', '🧱 ईंट जैसा लाल रंग → Ca²⁺ उपस्थित') };
      if (effectiveCation === 'Cu2+') return { liquidColor: '#2dd4bf40', precipitateColor: null, bubbles: false, brownRing: false, text: tr('🔵 વાદળી-લીલી જ્યોત (Bluish-Green Flame) → Cu²⁺ હાજર', '🔵 Bluish-Green Flame → Cu²⁺ Present', '🔵 नीली-हरी लौ → Cu²⁺ उपस्थित') };
      return { liquidColor: '#60a5fa35', precipitateColor: null, bubbles: false, brownRing: false, text: tr('લાક્ષણિક ફ્લેમ રંગ નથી — નિર્ણાયક ભીની કસોટી કરો', 'No characteristic flame color — run Confirmatory wet test', 'कोई विशिष्ट ज्वाला रंग नहीं — आर्द्र परीक्षण करें') };
    }
    if (saltTestMode === 'dil_acid') {
      if (effectiveAnion === 'CO32-') return { liquidColor: '#f8fafc30', precipitateColor: null, bubbles: true, brownRing: false, text: tr('💨 તીવ્ર ઊભરા સાથે રંગહીન CO₂ વાયુ → CO₃²⁻ હાજર', '💨 Brisk Effervescence of CO₂ Gas → CO₃²⁻ Present', '💨 तीव्र बुदबुदाहट (CO₂ गैस) → CO₃²⁻ उपस्थित') };
      if (effectiveAnion === 'CH3COO-') return { liquidColor: '#fef3c730', precipitateColor: null, bubbles: false, brownRing: false, text: tr('👃 વિનેગર જેવી તીવ્ર વાસ → CH₃COO⁻ હાજર', '👃 Vinegar-like smell → Acetate (CH₃COO⁻) Present', '👃 सिरके जैसी गंध → CH₃COO⁻ उपस्थित') };
      return { liquidColor: '#cbd5e130', precipitateColor: null, bubbles: false, brownRing: false, text: tr('મંદ HCl સાથે કોઈ ઊભરા નથી — નિર્ણાયક કસોટી કરો', 'No brisk effervescence with dil. HCl — run Confirmatory test', 'तनु HCl से कोई गैस नहीं — निर्णायक परीक्षण करें') };
    }
    if (effectiveAnion === 'NO3-') {
      return { liquidColor: '#fef08a30', precipitateColor: null, bubbles: false, brownRing: true, text: tr('🍩 કસનળીના જંકશન પર કથ્થઈ વીંટી (Brown Ring) → NO₃⁻ નિશ્ચિત', '🍩 Dark Brown Ring at junction → Nitrate (NO₃⁻) Confirmed', '🍩 भूरा वलय (Brown Ring) → NO₃⁻ पुष्ट') };
    }
    if (effectiveAnion === 'Cl-') {
      return { liquidColor: '#f1f5f940', precipitateColor: '#f8fafc', bubbles: false, brownRing: false, text: tr('🥛 AgNO₃ ઉમેરતાં સફેદ દહીં જેવા અવક્ષેપ (NH₄OH માં દ્રાવ્ય) → Cl⁻ નિશ્ચિત', '🥛 Curdy White Precipitate (AgCl) → Chloride (Cl⁻) Confirmed', '🥛 दही जैसा सफेद अवक्षेप (AgCl) → Cl⁻ पुष्ट') };
    }
    if (effectiveAnion === 'SO42-') {
      return { liquidColor: '#f1f5f935', precipitateColor: '#ffffff', bubbles: false, brownRing: false, text: tr('⚪ BaCl₂ સાથે ઘટ્ટ સફેદ અદ્રાવ્ય અવક્ષેપ (BaSO₄) → SO₄²⁻ નિશ્ચિત', '⚪ Heavy White Insoluble Precipitate (BaSO₄) → SO₄²⁻ Confirmed', '⚪ भारी सफेद अवक्षेप (BaSO₄) → SO₄²⁻ पुष्ट') };
    }
    if (effectiveCation === 'Pb2+') {
      return { liquidColor: '#fef08a40', precipitateColor: '#facc15', bubbles: false, brownRing: false, text: tr('💛 KI સાથે સોનેરી પીળા અવક્ષેપ (PbI₂) → Pb²⁺ નિશ્ચિત', '💛 Golden Yellow Precipitate (PbI₂) → Pb²⁺ Confirmed', '💛 सुनहरा पीला अवक्षेप (PbI₂) → Pb²⁺ पुष्ट') };
    }
    if (effectiveCation === 'Fe3+') {
      return { liquidColor: '#fb923c40', precipitateColor: '#b45309', bubbles: false, brownRing: false, text: tr('🤎 NH₄OH સાથે લાલ-કથ્થઈ અવક્ષેપ Fe(OH)₃ → Fe³⁺ નિશ્ચિત', '🤎 Reddish-Brown Precipitate Fe(OH)₃ → Fe³⁺ Confirmed', '🤎 लाल-भूरा अवक्षेप → Fe³⁺ पुष्ट') };
    }
    return { liquidColor: '#38bdf845', precipitateColor: '#0ea5e9', bubbles: false, brownRing: false, text: tr('🔵 લાક્ષણિક અવક્ષેપ દ્વારા આયનની પુષ્ટિ થઈ', '🔵 Characteristic precipitate confirms ion presence', '🔵 विशिष्ट अवक्षेप द्वारा आयन पुष्ट हुआ') };
  }, [saltReagentAdded, saltTestMode, effectiveCation, effectiveAnion, language]);

  // =========================================================================
  // 2. ORGANIC FUNCTIONAL GROUP INTERACTIVE TEST TUBE
  // =========================================================================
  const [funcGroup, setFuncGroup] = useState<'alcohol' | 'phenol' | 'aldehyde' | 'ketone' | 'carboxylic' | 'amine'>('aldehyde');
  const [funcTested, setFuncTested] = useState<boolean>(false);

  const funcMeta = {
    alcohol: {
      reagent: 'Ceric Ammonium Nitrate (CAN)',
      color: '#dc2626',
      silverMirror: false,
      bubbles: false,
      eq: 'ROH + [Ce(NO₃)₆]²⁻ → [RO·Ce(NO₃)₅]⁻ (Red Complex)',
      obs: tr('🔴 ઘેરો લાલ રંગ ઉત્પન્ન થાય છે → આલ્કોહોલિક -OH હાજર', '🔴 Deep Red Complex forms → Alcoholic (-OH) Confirmed', '🔴 गहरा लाल संकुल बनता है → एल्कोहॉल (-OH) पुष्ट'),
    },
    phenol: {
      reagent: 'Neutral FeCl₃ Solution',
      color: '#9333ea',
      silverMirror: false,
      bubbles: false,
      eq: '6Ar-OH + FeCl₃ → [Fe(OAr)₆]³⁻ (Violet) + 3H⁺ + 3HCl',
      obs: tr('🟣 જાંબલી/વાયોલેટ સંકીર્ણ રંગ → ફિનોલિક (Ar-OH) હાજર', '🟣 Intense Violet Complex → Phenolic (-OH) Confirmed', '🟣 बैंगनी रंग का संकुल → फीनॉल (Ar-OH) पुष्ट'),
    },
    aldehyde: {
      reagent: "Tollens' Reagent [Ag(NH₃)₂]⁺ + Heat",
      color: '#cbd5e1',
      silverMirror: true,
      bubbles: false,
      eq: 'R-CHO + 2[Ag(NH₃)₂]⁺ + 3OH⁻ → RCOO⁻ + 2Ag↓ (Silver Mirror) + 4NH₃',
      obs: tr('🪞 કસનળીની દીવાલ પર ચાંદીનો ચળકતો અરીસો → -CHO હાજર', '🪞 Shining Silver Mirror on tube wall → Aldehyde (-CHO) Confirmed', '🪞 परखनली की दीवार पर चांदी जैसा दर्पण → एल्डिहाइड (-CHO) पुष्ट'),
    },
    ketone: {
      reagent: '2,4-Dinitrophenylhydrazine (2,4-DNP)',
      color: '#f97316',
      silverMirror: false,
      bubbles: false,
      eq: 'R₂C=O + H₂N-NH-Ar → R₂C=N-NH-Ar↓ (Orange-Yellow Crystal)',
      obs: tr('🟠 નારંગી-પીળા સ્ફટિકમય અવક્ષેપ → કીટોન (>C=O) હાજર', '🟠 Orange-Yellow Crystalline PPT → Ketone (>C=O) Confirmed', '🟠 नारंगी-पीला क्रिस्टलीय अवक्षेप → कीटोन (>C=O) पुष्ट'),
    },
    carboxylic: {
      reagent: 'Saturated NaHCO₃ Solution',
      color: '#e0f2fe',
      silverMirror: false,
      bubbles: true,
      eq: 'R-COOH + NaHCO₃ → R-COONa + H₂O + CO₂↑',
      obs: tr('💨 તીવ્ર ઊભરા સાથે CO₂ વાયુ → કાર્બોક્સિલિક (-COOH) હાજર', '💨 Brisk CO₂ Effervescence → Carboxylic Acid (-COOH) Confirmed', '💨 तीव्र CO₂ बुदबुदाहट → कार्बोक्सिलिक अम्ल (-COOH) पुष्ट'),
    },
    amine: {
      reagent: 'CHCl₃ + Alc. KOH (Carbylamine)',
      color: '#fde047',
      silverMirror: false,
      bubbles: false,
      eq: 'R-NH₂ + CHCl₃ + 3KOH → R-NC (Isocyanide) + 3KCl + 3H₂O',
      obs: tr('👃 લાક્ષણિક તીવ્ર આઇસોસાયનાઇડ વાસ → પ્રાથમિક એમાઇન (-NH₂) હાજર', '👃 Foul Isocyanide Odour → Primary Amine (-NH₂) Confirmed', '👃 तीव्र आइसोसायनाइड गंध → प्राथमिक एमीन (-NH₂) पुष्ट'),
    },
  }[funcGroup];

  // =========================================================================
  // 3. COLLOID SOL & TYNDALL LASER EFFECT
  // =========================================================================
  const [solMedium, setSolMedium] = useState<'true' | 'starch' | 'feoh3'>('starch');
  const [laserOn, setLaserOn] = useState<boolean>(true);

  // =========================================================================
  // 4. CHEMICAL KINETICS CLOCK REACTION + LIVE RATE GRAPH
  // =========================================================================
  const [kineticsVol, setKineticsVol] = useState<number>(30);
  const [kineticsTemp, setKineticsTemp] = useState<number>(30);
  const [kineticsRunning, setKineticsRunning] = useState<boolean>(false);
  const [kineticsTicks, setKineticsTicks] = useState<number>(0);
  const [kineticsDone, setKineticsDone] = useState<boolean>(false);
  const [kineticsHistory, setKineticsHistory] = useState<Array<{ vol: number; rate: number }>>([
    { vol: 10, rate: 0.012 },
    { vol: 20, rate: 0.025 },
  ]);

  const expectedTimeSec = useMemo(() => {
    const tempFactor = Math.pow(1.06, kineticsTemp - 30);
    return Number((240 / (kineticsVol * tempFactor)).toFixed(1));
  }, [kineticsVol, kineticsTemp]);

  useEffect(() => {
    if (!kineticsRunning) return;
    const timer = setInterval(() => {
      setKineticsTicks((prev) => {
        const next = prev + 1;
        if (next * 0.1 >= expectedTimeSec) {
          setKineticsRunning(false);
          setKineticsDone(true);
          const rateVal = Number((1 / Math.max(0.5, next * 0.1)).toFixed(3));
          setKineticsHistory((h) => [...h.filter((item) => item.vol !== kineticsVol), { vol: kineticsVol, rate: rateVal }].sort((a, b) => a.vol - b.vol));
          confetti({ particleCount: 25, spread: 50 });
        }
        return next;
      });
    }, 100);
    return () => clearInterval(timer);
  }, [kineticsRunning, expectedTimeSec, kineticsVol]);

  // -------------------------------------------------------------------------
  // RENDER A: SALT ANALYSIS WORKBENCH
  // -------------------------------------------------------------------------
  if (practicalId === 'salt_analysis') {
    return (
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const next = !mysterySaltMode;
                setMysterySaltMode(next);
                setSaltReagentAdded(false);
                setMysteryFeedback('idle');
                if (next) setMysterySaltIdx(Math.floor(Math.random() * UNKNOWN_SALTS.length));
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
                mysterySaltMode ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-950 text-amber-300 border-amber-700/60 hover:bg-amber-950/40'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>{mysterySaltMode ? tr('સામાન્ય પ્રેક્ટિસ મોડમાં જાઓ', 'Switch to Practice Mode', 'सामान्य मोड में जाएँ') : tr('પરીક્ષા ચેલેન્જ: અજ્ઞાત ક્ષાર ઓળખો', 'Exam Challenge: Mystery Salt', 'परीक्षा चुनौती: अज्ञात लवण पहचानें')}</span>
            </button>

            <div className="flex gap-2 flex-wrap">
              {[
                { id: 'flame', label: tr('🔥 જ્યોત કસોટી', '🔥 Flame Test', '🔥 ज्वाला परीक्षण') },
                { id: 'dil_acid', label: tr('🧪 મંદ HCl કસોટી', '🧪 Dilute HCl', '🧪 तनु HCl') },
                { id: 'confirmatory', label: tr('✨ નિર્ણાયક કસોટી', '✨ Confirmatory', '✨ निर्णायक परीक्षण') },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSaltTestMode(m.id as any);
                    setSaltReagentAdded(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    saltTestMode === m.id ? 'bg-sky-600 text-white border-sky-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {!mysterySaltMode ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">{tr('ધન આયન (Cation):', 'Select Cation:', 'धनायन (Cation):')}</label>
                <select
                  value={saltCation}
                  onChange={(e) => { setSaltCation(e.target.value); setSaltReagentAdded(false); }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-100 font-semibold"
                >
                  <option value="Cu2+">Cu²⁺ (Copper - Group II)</option>
                  <option value="Ba2+">Ba²⁺ (Barium - Group V)</option>
                  <option value="Ca2+">Ca²⁺ (Calcium - Group V)</option>
                  <option value="Fe3+">Fe³⁺ (Ferric - Group III)</option>
                  <option value="Pb2+">Pb²⁺ (Lead - Group I)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 font-bold block mb-1">{tr('ઋણ આયન (Anion):', 'Select Anion:', 'ऋणायन (Anion):')}</label>
                <select
                  value={saltAnion}
                  onChange={(e) => { setSaltAnion(e.target.value); setSaltReagentAdded(false); }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-slate-100 font-semibold"
                >
                  <option value="Cl-">Cl⁻ (Chloride)</option>
                  <option value="CO32-">CO₃²⁻ (Carbonate)</option>
                  <option value="NO3-">NO₃⁻ (Nitrate - Brown Ring)</option>
                  <option value="SO42-">SO₄²⁻ (Sulphate)</option>
                  <option value="CH3COO-">CH₃COO⁻ (Acetate)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="bg-amber-950/30 border border-amber-700/50 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-amber-200 font-semibold">
                {tr('તમારો અંદાજ સબમિટ કરો:', 'Submit your identified ions:', 'अपना उत्तर चुनें:')}
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                <select value={guessCation} onChange={(e) => setGuessCation(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white">
                  {['Ba2+', 'Cu2+', 'Ca2+', 'Fe3+', 'Pb2+'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={guessAnion} onChange={(e) => setGuessAnion(e.target.value)} className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-white">
                  {['Cl-', 'CO32-', 'NO3-', 'SO42-'].map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const target = UNKNOWN_SALTS[mysterySaltIdx];
                    const ok = guessCation === target.cation && guessAnion === target.anion;
                    setMysteryFeedback(ok ? 'correct' : 'wrong');
                    if (ok) confetti({ particleCount: 35, spread: 60 });
                  }}
                  className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold cursor-pointer"
                >
                  {tr('ચકાસો', 'Verify', 'जांचें')}
                </button>
                {mysteryFeedback === 'correct' && <span className="text-emerald-400 font-bold">✅ {UNKNOWN_SALTS[mysterySaltIdx].label}</span>}
                {mysteryFeedback === 'wrong' && <span className="text-rose-400 font-bold">❌ {tr('ફરીથી કસોટી કરો', 'Run more tests & retry', 'पुनः प्रयास करें')}</span>}
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="w-full md:w-56 h-52 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center relative overflow-hidden">
            <svg viewBox="0 0 180 180" className="w-full h-full">
              {saltTestMode === 'flame' ? (
                <>
                  <rect x="70" y="148" width="40" height="12" rx="3" fill="#475569" />
                  <rect x="83" y="98" width="14" height="50" fill="#64748b" />
                  <path d="M 90 36 Q 112 72 98 98 L 82 98 Q 68 72 90 36 Z" fill={flameColor} opacity="0.9" />
                  <path d="M 90 62 Q 98 80 93 98 L 87 98 Q 82 80 90 62 Z" fill="#e0f2fe" opacity="0.85" />
                  <line x1="25" y1="74" x2="86" y2="74" stroke="#cbd5e1" strokeWidth="2.5" />
                  <circle cx="89" cy="74" r="4" fill="none" stroke="#f8fafc" strokeWidth="2" />
                </>
              ) : (
                <>
                  <path d="M 68 30 L 68 138 A 22 22 0 0 0 112 138 L 112 30" fill="none" stroke="#94a3b8" strokeWidth="3" />
                  <path d="M 70 82 L 70 138 A 20 20 0 0 0 110 138 L 110 82 Z" fill={tubeReactionVisual.liquidColor} />
                  {tubeReactionVisual.precipitateColor && (
                    <path d="M 71 136 A 19 19 0 0 0 109 136 Z" fill={tubeReactionVisual.precipitateColor} opacity="0.95" />
                  )}
                  {tubeReactionVisual.brownRing && (
                    <rect x="70" y="102" width="40" height="6" fill="#78350f" stroke="#451a03" />
                  )}
                  {tubeReactionVisual.bubbles && (
                    <>
                      <circle cx="84" cy="116" r="3" fill="#f8fafc" opacity="0.85" />
                      <circle cx="95" cy="98" r="2.5" fill="#f8fafc" opacity="0.85" />
                      <circle cx="88" cy="72" r="3.5" fill="#f8fafc" opacity="0.7" />
                    </>
                  )}
                </>
              )}
            </svg>
          </div>

          <div className="flex-1 space-y-4">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
              <div className="text-xs text-slate-400 font-bold mb-1">
                {tr('લાઈવ રાસાયણિક અવલોકન:', 'Live Chemical Observation:', 'लाइव रासायनिक अवलोकन:')}
              </div>
              <p className="text-sm font-bold text-slate-100 leading-relaxed">{tubeReactionVisual.text}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setSaltReagentAdded(true)}
                className="px-4 py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow"
              >
                <Play className="w-4 h-4" />
                <span>{tr('કસોટી શરૂ કરો (Run Test)', 'Run Test / Add Reagent', 'परीक्षण शुरू करें')}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onRecordReading({
                    Cation: effectiveCation,
                    Anion: effectiveAnion,
                    Test: saltTestMode,
                    Result: 'Confirmed',
                  })
                }
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{tr('જર્નલમાં નોંધો', 'Record Result', 'जर्नल में दर्ज करें')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER B: ORGANIC FUNCTIONAL GROUP TEST TUBE
  // -------------------------------------------------------------------------
  if (practicalId === 'functional_group_test') {
    return (
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 text-xs">
          {(
            [
              { id: 'alcohol', label: 'Alcohol (-OH)' },
              { id: 'phenol', label: 'Phenol (Ar-OH)' },
              { id: 'aldehyde', label: 'Aldehyde (-CHO)' },
              { id: 'ketone', label: 'Ketone (>C=O)' },
              { id: 'carboxylic', label: 'Acid (-COOH)' },
              { id: 'amine', label: 'Amine (-NH₂)' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => { setFuncGroup(g.id); setFuncTested(false); }}
              className={`p-2 rounded-xl font-bold border text-center cursor-pointer transition ${
                funcGroup === g.id ? 'bg-pink-600 text-white border-pink-400' : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-center gap-6">
          <div className="w-full md:w-48 h-48 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center">
            <svg viewBox="0 0 160 160" className="w-full h-full">
              <path d="M 58 24 L 58 122 A 22 22 0 0 0 102 122 L 102 24" fill="none" stroke="#94a3b8" strokeWidth="3" />
              <path
                d="M 60 72 L 60 122 A 20 20 0 0 0 100 122 L 100 72 Z"
                fill={funcTested ? funcMeta.color : '#e2e8f0'}
                fillOpacity={funcTested ? (funcMeta.silverMirror ? 0.85 : 0.72) : 0.25}
              />
              {funcTested && funcMeta.silverMirror && (
                <path d="M 61 68 L 61 122 A 19 19 0 0 0 99 122 L 99 68" fill="none" stroke="#f8fafc" strokeWidth="4" />
              )}
              {funcTested && funcMeta.bubbles && (
                <>
                  <circle cx="72" cy="92" r="3" fill="#ffffff" />
                  <circle cx="86" cy="80" r="2.5" fill="#ffffff" />
                  <circle cx="78" cy="60" r="3" fill="#ffffff" />
                </>
              )}
            </svg>
          </div>

          <div className="flex-1 space-y-3 text-xs">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-slate-400 block font-bold">{tr('પરખ પ્રક્રિયક (Reagent):', 'Reagent:', 'अभिकर्मक:')}</span>
              <span className="text-amber-300 font-bold text-sm">{funcMeta.reagent}</span>
            </div>
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-sky-300">
              {funcMeta.eq}
            </div>
            {funcTested && (
              <div className="bg-emerald-950/60 border border-emerald-700 p-3 rounded-xl text-sm font-bold text-emerald-200">
                {funcMeta.obs}
              </div>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFuncTested(true)}
                className="px-4 py-2 bg-pink-600 hover:bg-pink-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>{tr('પ્રક્રિયક ઉમેરો અને અવલોકન કરો', 'Add Reagent & Test', 'अभिकर्मक डालें')}</span>
              </button>
              <button
                type="button"
                onClick={() => onRecordReading({ Group: funcGroup, Reagent: funcMeta.reagent, Result: 'Positive' })}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{tr('નોંધો', 'Record', 'दर्ज करें')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER C: COLLOID SOL & TYNDALL LASER EFFECT
  // -------------------------------------------------------------------------
  if (practicalId === 'sol_preparation') {
    return (
      <div className="space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 flex-wrap">
            {[
              { id: 'true', label: tr('ખાંડનું સાચું દ્રાવણ (True Solution)', 'True Solution (No Tyndall)', 'वास्तविक विलयन') },
              { id: 'starch', label: tr('સ્ટાર્ચ સોલ (Lyophilic)', 'Starch Sol (Lyophilic)', 'स्टार्च सॉल') },
              { id: 'feoh3', label: tr('Fe(OH)₃ સોલ (Lyophobic)', 'Fe(OH)₃ Sol (Lyophobic)', 'Fe(OH)₃ सॉल') },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSolMedium(s.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  solMedium === s.id ? 'bg-amber-600 text-white border-amber-400' : 'bg-slate-950 text-slate-300 border-slate-800'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLaserOn(!laserOn)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              laserOn ? 'bg-rose-600 text-white border-rose-400' : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            {laserOn ? tr('🔦 લેસર કિરણ: ચાલુ', '🔦 Laser Beam: ON', '🔦 लेजर बीम: चालू') : tr('🔦 લેસર કિરણ: બંધ', '🔦 Laser Beam: OFF', '🔦 लेजर बीम: बंद')}
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-2">
            <svg viewBox="0 0 380 155" className="w-full h-44">
              <rect x="20" y="72" width="54" height="18" rx="4" fill="#334155" stroke="#64748b" />
              <circle cx="74" cy="81" r="4" fill={laserOn ? '#ef4444' : '#475569'} />
              <rect x="135" y="25" width="130" height="110" rx="6" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
              <rect
                x="137"
                y="45"
                width="126"
                height="88"
                fill={solMedium === 'true' ? '#38bdf822' : solMedium === 'starch' ? '#fef3c735' : '#b4530965'}
              />
              {laserOn && (
                <>
                  <line x1="78" y1="81" x2="135" y2="81" stroke="#ef4444" strokeWidth="3" />
                  {solMedium !== 'true' ? (
                    <polygon points="137,77 263,70 263,92 137,85" fill="#ef4444" fillOpacity="0.48" />
                  ) : (
                    <line x1="137" y1="81" x2="263" y2="81" stroke="#ef4444" strokeWidth="1" strokeOpacity="0.2" />
                  )}
                  <line x1="265" y1="81" x2="345" y2="81" stroke="#ef4444" strokeWidth="3" />
                </>
              )}
              {solMedium !== 'true' &&
                [
                  [160, 79], [185, 83], [210, 77], [235, 84], [250, 78],
                ].map(([cx, cy], idx) => (
                  <circle key={idx} cx={cx} cy={cy} r="2.5" fill="#fde047" />
                ))}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-slate-200">
              {solMedium === 'true'
                ? tr('સાચા દ્રાવણમાં પ્રકાશનો માર્ગ દેખાતો નથી (No Tyndall Effect).', 'No light path visible inside True Solution.', 'वास्तविक विलयन में टिंडल प्रभाव नहीं दिखता।')
                : tr('✨ કલીલ કણો દ્વારા પ્રકાશનું પ્રકીર્ણન — સ્પષ્ટ ટિન્ડલ શંકુ દેખાય છે!', '✨ Tyndall Effect Visible! Colloidal particles scatter the laser beam.', '✨ टिंडल प्रभाव! कोलॉइडी कण प्रकाश का प्रकीर्णन करते हैं।')}
            </span>
            <button
              type="button"
              onClick={() => onRecordReading({ Sol: solMedium, 'Tyndall Effect': solMedium === 'true' ? 'Negative' : 'Positive' })}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{tr('અવલોકન નોંધો', 'Record Observation', 'दर्ज करें')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // RENDER D: CHEMICAL KINETICS CLOCK REACTION + LIVE RATE GRAPH
  // -------------------------------------------------------------------------
  const currentSec = Number((kineticsTicks * 0.1).toFixed(1));
  const turbidityRatio = kineticsDone ? 1 : Math.min(1, currentSec / Math.max(0.5, expectedTimeSec));
  const crossOpacity = Math.max(0, 1 - turbidityRatio);

  return (
    <div className="space-y-5">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="space-y-1">
          <div className="flex justify-between font-bold text-slate-200">
            <span>{tr('Na₂S₂O₃ દ્રાવણનું કદ:', 'Volume of Na₂S₂O₃:', 'Na₂S₂O₃ का आयतन:')}</span>
            <span className="font-mono text-sky-300 tabular-nums">{kineticsVol} ml</span>
          </div>
          <input
            type="range"
            min="10"
            max="50"
            step="10"
            value={kineticsVol}
            onChange={(e) => {
              setKineticsVol(Number(e.target.value));
              setKineticsRunning(false);
              setKineticsTicks(0);
              setKineticsDone(false);
            }}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-sky-400"
          />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between font-bold text-slate-200">
            <span>{tr('તાપમાન (Temperature):', 'Temperature:', 'तापमान:')}</span>
            <span className="font-mono text-amber-300 tabular-nums">{kineticsTemp} °C</span>
          </div>
          <input
            type="range"
            min="25"
            max="60"
            step="5"
            value={kineticsTemp}
            onChange={(e) => {
              setKineticsTemp(Number(e.target.value));
              setKineticsRunning(false);
              setKineticsTicks(0);
              setKineticsDone(false);
            }}
            className="w-full h-2 bg-slate-800 rounded-lg cursor-pointer accent-amber-400"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col items-center space-y-3">
          <span className="text-xs font-bold text-slate-200">
            {tr('ફ્લાસ્કની ઉપરથી દ્રશ્ય (✕ નિશાની અદૃશ્ય થવી)', 'Top-Down Flask View (Cross Mark Turbidity)', 'फ्लास्क का ऊपरी दृश्य (✕ चिन्ह)')}
          </span>

          <div
            className="w-32 h-32 rounded-full border-4 border-slate-600 flex items-center justify-center relative shadow-inner transition-colors"
            style={{ backgroundColor: `rgba(254, 240, 138, ${0.12 + turbidityRatio * 0.85})` }}
          >
            <span className="text-4xl font-black text-slate-950 select-none" style={{ opacity: crossOpacity }}>
              ✕
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono font-black text-2xl text-amber-300 tabular-nums">{currentSec.toFixed(1)} s</span>
            <button
              type="button"
              onClick={() => {
                setKineticsTicks(0);
                setKineticsDone(false);
                setKineticsRunning(true);
              }}
              disabled={kineticsRunning}
              className="px-4 py-2 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              {kineticsRunning ? tr('ટાઈમર ચાલુ...', 'Running...', 'चालू...') : tr('HCl ઉમેરો & શરૂ કરો', 'Add HCl & Start', 'HCl डालें व शुरू करें')}
            </button>
          </div>
        </div>

        <div className="md:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200">{tr('લાઈવ આલેખ: કદ (ml) વિરુદ્ધ વેગ (1/t)', 'Live Rate Graph: Volume vs Rate (1/t)', 'लाइव ग्राफ: आयतन बनाम वेग (1/t)')}</span>
            <span className="font-mono text-emerald-300">Rate ∝ [Na₂S₂O₃]</span>
          </div>

          <div className="w-full bg-slate-950 rounded-xl border border-slate-800 p-2">
            <svg viewBox="0 0 240 130" className="w-full h-32">
              <line x1="30" y1="12" x2="30" y2="108" stroke="#475569" strokeWidth="1.5" />
              <line x1="30" y1="108" x2="225" y2="108" stroke="#475569" strokeWidth="1.5" />
              <text x="128" y="124" fill="#94a3b8" fontSize="9" textAnchor="middle">Na₂S₂O₃ (10–50 ml)</text>
              <text x="10" y="60" fill="#94a3b8" fontSize="9" transform="rotate(-90 10 60)" textAnchor="middle">1/t (s⁻¹)</text>

              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2"
                points={kineticsHistory
                  .map((p) => `${30 + (p.vol / 55) * 185},${108 - Math.min(90, p.rate * 420)}`)
                  .join(' ')}
              />
              {kineticsHistory.map((p, idx) => (
                <circle
                  key={idx}
                  cx={30 + (p.vol / 55) * 185}
                  cy={108 - Math.min(90, p.rate * 420)}
                  r="4"
                  fill="#10b981"
                />
              ))}
            </svg>
          </div>

          <button
            type="button"
            onClick={() =>
              onRecordReading({
                'Na₂S₂O₃ (ml)': kineticsVol,
                'Temp (°C)': kineticsTemp,
                't (s)': currentSec || expectedTimeSec,
                'Rate 1/t': Number((1 / Math.max(0.5, currentSec || expectedTimeSec)).toFixed(3)),
              })
            }
            className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{tr('વેગ રીડિંગ નોંધો', 'Record Kinetics Reading', 'वेग रीडिंग दर्ज करें')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
