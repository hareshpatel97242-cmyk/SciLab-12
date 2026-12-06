import React, { useState, useEffect, useRef } from 'react';
import {
  Pipette,
  Droplet,
  RotateCcw,
  Plus,
  Trash2,
  Sparkles,
  BookOpen,
  CheckCircle2,
  Play,
  Square,
  Calculator,
  RefreshCw,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { TitrationObservation } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { consumePendingSimulatorCommand, SimulatorControlCommand } from '../../lib/webMcpBridge';
import { appStorage } from '../../lib/storage';

export type TitrationPracticalId =
  | 'titration_acid_base'
  | 'redox_titration_mohr'
  | 'redox_titration_oxalic';

interface TitrationLabProps {
  practicalId?: string;
}

export const TitrationLab: React.FC<TitrationLabProps> = ({ practicalId = 'titration_acid_base' }) => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const mode: TitrationPracticalId =
    practicalId === 'redox_titration_mohr' || practicalId === 'redox_titration_oxalic'
      ? practicalId
      : 'titration_acid_base';

  const isRedox = mode !== 'titration_acid_base';

  const modeConfig = (() => {
    if (mode === 'redox_titration_mohr') {
      return {
        title: tr(
          'રેડોક્ષ અનુમાપન (KMnO₄ vs મોહર ક્ષાર)',
          "Redox Volumetric Titration (KMnO₄ vs Mohr's Salt)",
          'रेडॉक्स अनुमापन (KMnO₄ बनाम मोहर लवण)'
        ),
        badge: tr('KMnO₄ vs 0.05 M મોહર ક્ષાર', "KMnO₄ vs 0.05 M Mohr's Salt", 'KMnO₄ बनाम 0.05 M मोहर लवण'),
        subtitle: tr(
          'સ્વયં સૂચક: KMnO₄ | માધ્યમ: મંદ H₂SO₄ | રંગ પરિવર્તન: રંગહીન → કાયમી આછો ગુલાબી',
          'Self-Indicator: KMnO₄ | Medium: dil. H₂SO₄ | Color Change: Colorless → Permanent Faint Pink',
          'स्व-सूचक: KMnO₄ | माध्यम: तनु H₂SO₄ | रंग परिवर्तन: रंगहीन → स्थायी हल्का गुलाबी'
        ),
        pipetteShort: '10 ml Mohr',
        flaskSampleLabel: tr('10 ml 0.05 M મોહર ક્ષાર', "10 ml 0.05 M Mohr's Salt", '10 ml 0.05 M मोहर लवण'),
        step1Title: tr('પગલું ૧: મોહર ક્ષાર લો', "Step 1: Pipette Mohr's Salt", 'चरण 1: मोहर लवण लें'),
        step1Desc: tr(
          'પીપેટ વડે ચોક્કસ 10 ml 0.05 M મોહર ક્ષાર (FAS) દ્રાવણ કોનિકલ ફ્લાસ્કમાં ઉમેરો.',
          "Pipette exactly 10 ml of 0.05 M Mohr's Salt (FAS) solution into the conical flask.",
          'पिपेट से ठीक 10 ml 0.05 M मोहर लवण (FAS) विलयन कोनिकल फ्लास्क में डालें।'
        ),
        step1BtnAdded: tr('✓ 10 ml મોહર ક્ષાર ઉમેરાયો', "✓ 10 ml Mohr's Salt Added", '✓ 10 ml मोहर लवण डाला गया'),
        step1BtnIdle: tr('પીપેટ વડે 10 ml મોહર ક્ષાર ઉમેરો', "Add 10 ml Mohr's Salt via Pipette", 'पिपेट से 10 ml मोहर लवण डालें'),
        step2Title: tr('પગલું ૨: મંદ H₂SO₄ ઉમેરો', 'Step 2: Add dil. H₂SO₄', 'चरण 2: तनु H₂SO₄ डालें'),
        step2Desc: tr(
          '૧ ટેસ્ટ ટ્યુબ મંદ H₂SO₄ ઉમેરો. અહીં KMnO₄ પોતે જ સ્વયં સૂચક (Self-indicator) છે.',
          'Add 1 test tube of dilute H₂SO₄. No external indicator is needed — KMnO₄ is a self-indicator.',
          '1 टेस्ट ट्यूब तनु H₂SO₄ डालें। यहाँ KMnO₄ स्वयं एक स्व-सूचक (Self-indicator) है।'
        ),
        step2BtnAdded: tr('✓ મંદ H₂SO₄ ઉમેરાયો (Self-Indicator)', '✓ dil. H₂SO₄ Added (Self-Indicator)', '✓ तनु H₂SO₄ डाला गया (स्व-सूचक)'),
        step2BtnLoading: tr('મંદ H₂SO₄ ઉમેરાય છે...', 'Adding dil. H₂SO₄...', 'तनु H₂SO₄ डाला जा रहा है...'),
        step2BtnIdle: tr('મંદ H₂SO₄ ઉમેરો (અમ્લીય માધ્યમ)', 'Add dil. H₂SO₄ (Acidic Medium)', 'तनु H₂SO₄ डालें (अम्लीय माध्यम)'),
        step2InfoLabel: tr('માધ્યમ અને સૂચક:', 'Medium & Indicator:', 'माध्यम एवं सूचक:'),
        step2InfoAdded: tr('મંદ H₂SO₄ + KMnO₄ સ્વયં સૂચક', 'dil. H₂SO₄ + KMnO₄ Self-Indicator', 'तनु H₂SO₄ + KMnO₄ स्व-सूचक'),
        step3Title: tr('પગલું ૩: બ્યુરેટ વાલ્વ નિયંત્રણ (KMnO₄)', 'Step 3: Burette Stopcock (KMnO₄)', 'चरण 3: ब्यूरेट वाल्व नियंत्रण (KMnO₄)'),
        step3Desc: tr(
          'વાલ્વ ખોલી બુંદ-બુંદ અજ્ઞાત KMnO₄ ઉમેરો અને ફ્લાસ્ક હલાવતા રહો.',
          'Open stopcock to add KMnO₄ drop-by-drop and swirl the flask continuously.',
          'वाल्व खोलकर बूंद-बूंद KMnO₄ डालें और फ्लास्क लगातार हिलाते रहें।'
        ),
        buretteSolution: tr('અજ્ઞાત KMnO₄ દ્રાવણ (જાંબલી)', 'Unknown KMnO₄ (Deep Purple)', 'अज्ञात KMnO₄ विलयन (बैंगनी)'),
        buretteShortName: 'KMnO₄',
        tableSubtitle: tr('બ્યુરેટ રીડિંગ્સ અને વપરાયેલ KMnO₄ નું કદ', 'Burette readings and volume of KMnO₄ used', 'ब्यूरेट रीडिंग और प्रयुक्त KMnO₄ का आयतन'),
        tableVolHeader: tr('વપરાયેલ KMnO₄ V (ml)', 'KMnO₄ Used V (ml)', 'प्रयुक्त KMnO₄ V (ml)'),
        emptyTableHint: tr(
          'હજુ સુધી કોઈ ટ્રાયલ નોંધાયેલ નથી. મોહર ક્ષાર અને મંદ H₂SO₄ ઉમેરી KMnO₄ વડે ટાઇટ્રેશન કરી રીડિંગ નોંધો.',
          "No trials recorded yet. Add Mohr's Salt & dil. H₂SO₄, titrate with KMnO₄ to end-point, and record.",
          'अभी तक कोई परीक्षण दर्ज नहीं है। मोहर लवण और तनु H₂SO₄ डालकर KMnO₄ से अनुमापन करें।'
        ),
        buretteFillColor: 'rgba(147, 51, 234, 0.72)',
        buretteDropColor: '#c026d3',
        buretteStrokeColor: '#a855f7',
        meniscusLabel: tr('મેનિસ્કસ રીડિંગ (ઉપલી સપાટી - KMnO₄)', 'Meniscus Reading (Upper Meniscus)', 'मेनिस्कस रीडिंग (ऊपरी सतह - KMnO₄)'),
        expectedHint: tr('અપેક્ષિત કદ: ~10.0 ml KMnO₄', 'Expected Volume: ~10.0 ml KMnO₄', 'अपेक्षित आयतन: ~10.0 ml KMnO₄'),
        unknownDesc: tr('અજ્ઞાત KMnO₄ ની મોલારિટી (M)', 'Molarity of Unknown KMnO₄ (M)', 'अज्ञात KMnO₄ की मोलरता (M)'),
        formulaHeading: tr('રેડોક્ષ મોલારિટી સૂત્ર:', 'Redox Molarity Formula:', 'रेडॉक्स मोलरता सूत्र:'),
        formulaExpr: 'M(KMnO₄) = (M(Mohr) · V(Mohr)) / (5 · V(KMnO₄))',
        knownVolLabel: tr('V₁ (મોહર ક્ષાર કદ):', "V₁ (Mohr's Salt Vol):", 'V₁ (मोहर लवण आयतन):'),
        knownMolLabel: tr('M₁ (મોહર ક્ષાર મોલારિટી):', "M₁ (Mohr's Salt Molarity):", 'M₁ (मोहर लवण मोलरता):'),
        knownMolValue: '0.05 M',
        buretteVolLabel: tr('V₂ (વપરાયેલ KMnO₄):', 'V₂ (KMnO₄ Used):', 'V₂ (प्रयुक्त KMnO₄):'),
        unknownMolLabel: tr('M₂ (KMnO₄ ની મોલારિટી):', 'M₂ (Molarity of KMnO₄):', 'M₂ (KMnO₄ की मोलरता):'),
        computeUnknownMolarity: (v2: number) => (v2 > 0 ? (0.05 * 10.0) / (5 * v2) : 0),
        defaultResultMolarity: '0.010',
        resultPrefix: tr(
          '✓ પરિણામ: આપેલા અજ્ઞાત KMnO₄ દ્રાવણની મોલારિટી = ',
          '✓ Result: Molarity of the given KMnO₄ solution is ',
          '✓ परिणाम: दिए गए अज्ञात KMnO₄ विलयन की मोलरता = '
        ),
        theoryTitle: tr(
          'રેડોક્ષ પૃથક્કરણ: KMnO₄ વિરુદ્ધ મોહર ક્ષાર',
          "Redox Titration: KMnO₄ vs Mohr's Salt",
          'रेडॉक्स अनुमापन: KMnO₄ बनाम मोहर लवण'
        ),
        aimText: tr(
          'પ્રમાણિત 0.05 M ફેરસ એમોનિયમ સલ્ફેટ (મોહર ક્ષાર) ના દ્રાવણ સામે અનુમાપન કરી અજ્ઞાત KMnO₄ દ્રાવણની મોલારિટી અને સાંદ્રતા (g/L) નક્કી કરવી.',
          "To determine the molarity and strength (g/L) of a given unknown KMnO₄ solution by titrating it against standard 0.05 M Ferrous Ammonium Sulphate (Mohr's Salt).",
          '0.05 M मानक फेरस अमोनियम सल्फेट (मोहर लवण) के विलयन के साथ अनुमापन करके अज्ञात KMnO₄ विलयन की मोलरता (M) ज्ञात करना।'
        ),
        reactionText: tr(
          '2KMnO₄ + 3H₂SO₄ + 10FeSO₄ → K₂SO₄ + 2MnSO₄ + 5Fe₂(SO₄)₃ + 8H₂O',
          '2KMnO₄ + 3H₂SO₄ + 10FeSO₄ → K₂SO₄ + 2MnSO₄ + 5Fe₂(SO₄)₃ + 8H₂O',
          '2KMnO₄ + 3H₂SO₄ + 10FeSO₄ → K₂SO₄ + 2MnSO₄ + 5Fe₂(SO₄)₃ + 8H₂O'
        ),
        chemicalsText: tr(
          '- અજ્ઞાત KMnO₄ દ્રાવણ, 0.05 M મોહર ક્ષાર, મંદ H₂SO₄ (સ્વયં સૂચક).',
          "- Unknown KMnO₄ solution, 0.05 M Mohr's Salt solution, dilute H₂SO₄ (Self-indicator).",
          '- अज्ञात KMnO₄ विलयन, 0.05 M मोहर लवण विलयन, तनु H₂SO₄ (स्व-सूचक)।'
        ),
        colorRule1: tr(
          '- એસિડિક માધ્યમમાં MnO₄⁻ આયન Fe²⁺ નું ઓક્સિડેશન કરી પોતે રંગહીન Mn²⁺ માં ફેરવાય છે.',
          '- In acidic medium, purple MnO₄⁻ oxidizes Fe²⁺ to Fe³⁺ and reduces to colorless Mn²⁺.',
          '- अम्लीय माध्यम में बैंगनी MnO₄⁻ आयन Fe²⁺ को ऑक्सीकृत कर स्वयं रंगहीन Mn²⁺ में बदल जाता है।'
        ),
        colorRule2: tr(
          '- બધા જ Fe²⁺ વપરાઈ ગયા બાદ KMnO₄ નું એક વધારાનું ટીપું કાયમી ',
          '- Once all Fe²⁺ is oxidized, one extra drop of KMnO₄ gives a permanent ',
          '- सभी Fe²⁺ के ऑक्सीकरण के बाद KMnO₄ की एक अतिरिक्त बूंद स्थायी '
        )
      };
    }

    if (mode === 'redox_titration_oxalic') {
      return {
        title: tr(
          'રેડોક્ષ અનુમાપન (KMnO₄ vs ઓક્ઝેલિક એસિડ)',
          'Redox Volumetric Titration (KMnO₄ vs Oxalic Acid)',
          'रेडॉक्स अनुमापन (KMnO₄ बनाम ऑक्सैलिक अम्ल)'
        ),
        badge: tr('KMnO₄ vs 0.05 M ઓક્ઝેલિક એસિડ (60°C)', 'KMnO₄ vs 0.05 M Oxalic Acid (60°C)', 'KMnO₄ बनाम 0.05 M ऑक्सैलिक अम्ल (60°C)'),
        subtitle: tr(
          'સ્વયં સૂચક: KMnO₄ | માધ્યમ: મંદ H₂SO₄ + 60°C તાપમાન | રંગ પરિવર્તન: રંગહીન → કાયમી આછો ગુલાબી',
          'Self-Indicator: KMnO₄ | Medium: dil. H₂SO₄ + 60°C Warm | Color Change: Colorless → Permanent Faint Pink',
          'स्व-सूचक: KMnO₄ | माध्यम: तनु H₂SO₄ + 60°C गर्म | रंग परिवर्तन: रंगहीन → स्थायी हल्का गुलाबी'
        ),
        pipetteShort: '10 ml Oxalic',
        flaskSampleLabel: tr('10 ml 0.05 M ઓક્ઝેલિક એસિડ', '10 ml 0.05 M Oxalic Acid', '10 ml 0.05 M ऑक्सैलिक अम्ल'),
        step1Title: tr('પગલું ૧: ઓક્ઝેલિક એસિડ લો', 'Step 1: Pipette Oxalic Acid', 'चरण 1: ऑक्सैलिक अम्ल लें'),
        step1Desc: tr(
          'પીપેટ વડે ચોક્કસ 10 ml 0.05 M ઓક્ઝેલિક એસિડ કોનિકલ ફ્લાસ્કમાં ઉમેરો.',
          'Pipette exactly 10 ml of 0.05 M Oxalic Acid into the conical flask.',
          'पिपेट से ठीक 10 ml 0.05 M ऑक्सैलिक अम्ल कोनिकल फ्लास्क में डालें।'
        ),
        step1BtnAdded: tr('✓ 10 ml ઓક્ઝેલિક એસિડ ઉમેરાયો', '✓ 10 ml Oxalic Acid Added', '✓ 10 ml ऑक्सैलिक अम्ल डाला गया'),
        step1BtnIdle: tr('પીપેટ વડે 10 ml ઓક્ઝેલિક એસિડ ઉમેરો', 'Add 10 ml Oxalic Acid via Pipette', 'पिपेट से 10 ml ऑक्सैलिक अम्ल डालें'),
        step2Title: tr('પગલું ૨: મંદ H₂SO₄ + 60°C ગરમ કરો', 'Step 2: Add dil. H₂SO₄ & Warm (60°C)', 'चरण 2: तनु H₂SO₄ डालें व 60°C गर्म करें'),
        step2Desc: tr(
          'મંદ H₂SO₄ ઉમેરી ફ્લાસ્કને 60°C સુધી ગરમ કરો જેથી KMnO₄ સાથેની પ્રક્રિયા ઝડપી બને.',
          'Add dilute H₂SO₄ and warm to ~60°C to speed up reaction rate (KMnO₄ acts as self-indicator).',
          'तनु H₂SO₄ डालें और ~60°C तक गर्म करें ताकि KMnO₄ के साथ अभिक्रिया तेज हो।'
        ),
        step2BtnAdded: tr('✓ મંદ H₂SO₄ ઉમેરાયો અને 60°C ગરમ થયું', '✓ dil. H₂SO₄ Added & Warmed (60°C)', '✓ तनु H₂SO₄ डाला और 60°C गर्म किया'),
        step2BtnLoading: tr('H₂SO₄ ઉમેરી 60°C ગરમ થાય છે...', 'Adding H₂SO₄ & Warming...', 'H₂SO₄ डालकर गर्म किया जा रहा है...'),
        step2BtnIdle: tr('મંદ H₂SO₄ ઉમેરો અને 60°C ગરમ કરો', 'Add dil. H₂SO₄ & Warm Flask', 'तनु H₂SO₄ डालें व गर्म करें'),
        step2InfoLabel: tr('માધ્યમ અને તાપમાન:', 'Medium & Temp:', 'माध्यम एवं तापमान:'),
        step2InfoAdded: tr('મંદ H₂SO₄ + 60°C (સ્વયં સૂચક)', 'dil. H₂SO₄ + 60°C (Self-Indicator)', 'तनु H₂SO₄ + 60°C (स्व-सूचक)'),
        step3Title: tr('પગલું ૩: બ્યુરેટ વાલ્વ નિયંત્રણ (KMnO₄)', 'Step 3: Burette Stopcock (KMnO₄)', 'चरण 3: ब्यूरेट वाल्व नियंत्रण (KMnO₄)'),
        step3Desc: tr(
          'ગરમ ફ્લાસ્કમાં બુંદ-બુંદ અજ્ઞાત KMnO₄ ઉમેરો અને સતત હલાવતા રહો.',
          'Add KMnO₄ drop-by-drop into the warm flask and swirl until permanent light pink.',
          'गर्म फ्लास्क में बूंद-बूंद KMnO₄ डालें और स्थायी हल्का गुलाबी रंग आने तक हिलाएं।'
        ),
        buretteSolution: tr('અજ્ઞાત KMnO₄ દ્રાવણ (જાંબલી)', 'Unknown KMnO₄ (Deep Purple)', 'अज्ञात KMnO₄ विलयन (बैंगनी)'),
        buretteShortName: 'KMnO₄',
        tableSubtitle: tr('બ્યુરેટ રીડિંગ્સ અને વપરાયેલ KMnO₄ નું કદ', 'Burette readings and volume of KMnO₄ used', 'ब्यूरेट रीडिंग और प्रयुक्त KMnO₄ का आयतन'),
        tableVolHeader: tr('વપરાયેલ KMnO₄ V (ml)', 'KMnO₄ Used V (ml)', 'प्रयुक्त KMnO₄ V (ml)'),
        emptyTableHint: tr(
          'હજુ સુધી કોઈ ટ્રાયલ નોંધાયેલ નથી. ઓક્ઝેલિક એસિડ અને મંદ H₂SO₄ ઉમેરી KMnO₄ વડે ટાઇટ્રેશન કરો.',
          'No trials recorded yet. Add Oxalic Acid & dil. H₂SO₄, warm to 60°C, and titrate with KMnO₄.',
          'अभी तक कोई परीक्षण दर्ज नहीं है। ऑक्सैलिक अम्ल व तनु H₂SO₄ डालकर KMnO₄ से अनुमापन करें।'
        ),
        buretteFillColor: 'rgba(147, 51, 234, 0.72)',
        buretteDropColor: '#c026d3',
        buretteStrokeColor: '#a855f7',
        meniscusLabel: tr('મેનિસ્કસ રીડિંગ (ઉપલી સપાટી - KMnO₄)', 'Meniscus Reading (Upper Meniscus)', 'मेनिस्कस रीडिंग (ऊपरी सतह - KMnO₄)'),
        expectedHint: tr('અપેક્ષિત કદ: ~10.0 ml KMnO₄', 'Expected Volume: ~10.0 ml KMnO₄', 'अपेक्षित आयतन: ~10.0 ml KMnO₄'),
        unknownDesc: tr('અજ્ઞાત KMnO₄ ની મોલારિટી (M)', 'Molarity of Unknown KMnO₄ (M)', 'अज्ञात KMnO₄ की मोलरता (M)'),
        formulaHeading: tr('રેડોક્ષ મોલારિટી સૂત્ર:', 'Redox Molarity Formula:', 'रेडॉक्स मोलरता सूत्र:'),
        formulaExpr: 'M(KMnO₄) = (M(Oxalic) · V(Oxalic) · 2) / (5 · V(KMnO₄))',
        knownVolLabel: tr('V₁ (ઓક્ઝેલિક એસિડ કદ):', 'V₁ (Oxalic Acid Vol):', 'V₁ (ऑक्सैलिक अम्ल आयतन):'),
        knownMolLabel: tr('M₁ (ઓક્ઝેલિક મોલારિટી):', 'M₁ (Oxalic Molarity):', 'M₁ (ऑक्सैलिक मोलरता):'),
        knownMolValue: '0.05 M',
        buretteVolLabel: tr('V₂ (વપરાયેલ KMnO₄):', 'V₂ (KMnO₄ Used):', 'V₂ (प्रयुक्त KMnO₄):'),
        unknownMolLabel: tr('M₂ (KMnO₄ ની મોલારિટી):', 'M₂ (Molarity of KMnO₄):', 'M₂ (KMnO₄ की मोलरता):'),
        computeUnknownMolarity: (v2: number) => (v2 > 0 ? (0.05 * 10.0 * 2) / (5 * v2) : 0),
        defaultResultMolarity: '0.020',
        resultPrefix: tr(
          '✓ પરિણામ: આપેલા અજ્ઞાત KMnO₄ દ્રાવણની મોલારિટી = ',
          '✓ Result: Molarity of the given KMnO₄ solution is ',
          '✓ परिणाम: दिए गए अज्ञात KMnO₄ विलयन की मोलरता = '
        ),
        theoryTitle: tr(
          'રેડોક્ષ પૃથક્કરણ: KMnO₄ વિરુદ્ધ ઓક્ઝેલિક એસિડ',
          'Redox Titration: KMnO₄ vs Oxalic Acid',
          'रेडॉक्स अनुमापन: KMnO₄ बनाम ऑक्सैलिक अम्ल'
        ),
        aimText: tr(
          'પ્રમાણિત 0.05 M ઓક્ઝેલિક એસિડના દ્રાવણ સામે અનુમાપન કરી અજ્ઞાત KMnO₄ દ્રાવણની મોલારિટી અને સાંદ્રતા (g/L) નક્કી કરવી.',
          'To determine the molarity and strength (g/L) of a given unknown KMnO₄ solution by titrating it against standard 0.05 M Oxalic Acid at 60°C.',
          '0.05 M मानक ऑक्सैलिक अम्ल विलयन के साथ 60°C पर अनुमापन करके अज्ञात KMnO₄ विलयन की मोलरता (M) ज्ञात करना।'
        ),
        reactionText: tr(
          '2KMnO₄ + 3H₂SO₄ + 5(COOH)₂ → K₂SO₄ + 2MnSO₄ + 10CO₂ + 8H₂O',
          '2KMnO₄ + 3H₂SO₄ + 5(COOH)₂ → K₂SO₄ + 2MnSO₄ + 10CO₂ + 8H₂O',
          '2KMnO₄ + 3H₂SO₄ + 5(COOH)₂ → K₂SO₄ + 2MnSO₄ + 10CO₂ + 8H₂O'
        ),
        chemicalsText: tr(
          '- અજ્ઞાત KMnO₄ દ્રાવણ, 0.05 M ઓક્ઝેલિક એસિડ, મંદ H₂SO₄, બર્નર (60°C).',
          '- Unknown KMnO₄ solution, 0.05 M Oxalic Acid solution, dilute H₂SO₄, heating to 60°C.',
          '- अज्ञात KMnO₄ विलयन, 0.05 M ऑक्सैलिक अम्ल, तनु H₂SO₄, 60°C ताप।'
        ),
        colorRule1: tr(
          '- 60°C તાપમાને એસિડિક માધ્યમમાં MnO₄⁻ આયન ઓક્ઝેલેટનું CO₂ માં ઓક્સિડેશન કરી પોતે રંગહીન Mn²⁺ બને છે.',
          '- At 60°C in acidic medium, purple MnO₄⁻ oxidizes oxalate to CO₂ and reduces to colorless Mn²⁺.',
          '- 60°C पर अम्लीय माध्यम में MnO₄⁻ ऑक्सैलेट को CO₂ में ऑक्सीकृत कर स्वयं रंगहीन Mn²⁺ बन जाता है।'
        ),
        colorRule2: tr(
          '- ઓક્ઝેલિક એસિડ પૂર્ણ થતાં જ KMnO₄ નું એક વધારાનું ટીપું કાયમી ',
          '- Upon complete oxidation of oxalic acid, one extra drop of KMnO₄ yields a permanent ',
          '- ऑक्सैलिक अम्ल समाप्त होते ही KMnO₄ की एक अतिरिक्त बूंद स्थायी '
        )
      };
    }

    return {
      title: tr('એસિડ-બેઇઝ અનુમાપન (Acid-Base Titration)', 'Acid-Base Volumetric Titration', 'अम्ल-क्षार अनुमापन (Acid-Base Titration)'),
      badge: '0.1 M HCl vs 0.1 M NaOH',
      subtitle: tr(
        'સૂચક: ફેનોલ્ફથેલીન (Phenolphthalein) | રંગ પરિવર્તન: રંગહીન → આછો ગુલાબી',
        'Indicator: Phenolphthalein | Color Change: Colorless → Faint Permanent Pink',
        'सूचक: फिनोलफ्थेलिन (Phenolphthalein) | रंग परिवर्तन: रंगहीन → हल्का गुलाबी'
      ),
      pipetteShort: '10 ml HCl',
      flaskSampleLabel: '10 ml 0.1 M HCl',
      step1Title: tr('પગલું ૧: એસિડ લો', 'Step 1: Pipette Acid', 'चरण 1: अम्ल लें'),
      step1Desc: tr(
        'પીપેટ વડે ચોક્કસ 10 ml 0.1M HCl એસિડ કોનિકલ ફ્લાસ્કમાં ઉમેરો.',
        'Pipette exactly 10 ml of 0.1M HCl solution into the conical flask.',
        'पिपेट से ठीक 10 ml 0.1M HCl अम्ल कोनिकल फ्लास्क में डालें।'
      ),
      step1BtnAdded: tr('✓ 10 ml HCl ઉમેરાઈ ગયું', '✓ 10 ml HCl Added', '✓ 10 ml HCl डाला गया'),
      step1BtnIdle: tr('પીપેટ વડે 10 ml HCl ઉમેરો', 'Add 10 ml HCl via Pipette', 'पिपेट से 10 ml HCl डालें'),
      step2Title: tr('પગલું ૨: સૂચક ઉમેરો', 'Step 2: Add Indicator', 'चरण 2: सूचक डालें'),
      step2Desc: tr(
        'ડ્રોપર વડે ૨-૩ ટીપાં ફેનોલ્ફથેલીન (Phenolphthalein) સૂચક ઉમેરો.',
        'Add 2–3 drops of Phenolphthalein indicator using the dropper.',
        'ड्रॉपर से 2–3 बूंद फिनोलफ्थेलिन (Phenolphthalein) सूचक डालें।'
      ),
      step2BtnAdded: tr('✓ સૂચકના ટીપાં ઉમેરાયા', '✓ Indicator Drops Added', '✓ सूचक की बूंदें डाली गईं'),
      step2BtnLoading: tr('સૂચક ઉમેરાય છે...', 'Adding Indicator...', 'सूचक डाला जा रहा है...'),
      step2BtnIdle: tr('ફેનોલ્ફથેલીનના ૨-૩ ટીપાં ઉમેરો', 'Add 2–3 Drops Phenolphthalein', 'फिनोलफ्थेलिन की 2–3 बूंदें डालें'),
      step2InfoLabel: tr('સૂચક (Indicator):', 'Indicator:', 'सूचक (Indicator):'),
      step2InfoAdded: '',
      step3Title: tr('પગલું ૩: બ્યુરેટ વાલ્વ નિયંત્રણ (NaOH)', 'Step 3: Burette Stopcock (NaOH)', 'चरण 3: ब्यूरेट वाल्व नियंत्रण (NaOH)'),
      step3Desc: tr(
        'વાલ્વ ખોલી બુંદ-બુંદ 0.1M NaOH ઉમેરો અને ફ્લાસ્ક હલાવતા રહો.',
        'Open stopcock to add 0.1M NaOH drop-by-drop and swirl the flask.',
        'वाल्व खोलकर बूंद-बूंद 0.1M NaOH डालें और फ्लास्क हिलाते रहें।'
      ),
      buretteSolution: '0.1 M NaOH',
      buretteShortName: 'NaOH',
      tableSubtitle: tr('બ્યુરેટ રીડિંગ્સ અને વપરાયેલ NaOH નું કદ', 'Burette readings and volume of NaOH used', 'ब्यूरेट रीडिंग और प्रयुक्त NaOH का आयतन'),
      tableVolHeader: tr('વપરાયેલ NaOH V (ml)', 'Volume Used V (ml)', 'प्रयुक्त NaOH V (ml)'),
      emptyTableHint: tr(
        'હજુ સુધી કોઈ ટ્રાયલ નોંધાયેલ નથી. એસિડ અને સૂચક ઉમેરી ટાઇટ્રેશન કરી રીડિંગ નોંધો.',
        'No trials recorded yet. Add acid & indicator, titrate to end-point, and record your reading.',
        'अभी तक कोई परीक्षण दर्ज नहीं है। अम्ल और सूचक डालकर अनुमापन करें और रीडिंग दर्ज करें।'
      ),
      buretteFillColor: 'rgba(56, 189, 248, 0.4)',
      buretteDropColor: '#38bdf8',
      buretteStrokeColor: '#38bdf8',
      meniscusLabel: tr('મેનિસ્કસ રીડિંગ (અંતર્ગોળ સપાટી)', 'Meniscus Reading (Lower Concave)', 'मेनिस्कस रीडिंग (अवतल सतह)'),
      expectedHint: tr('અપેક્ષિત કદ: ~10.0 ml NaOH', 'Expected Volume: ~10.0 ml NaOH', 'अपेक्षित आयतन: ~10.0 ml NaOH'),
      unknownDesc: tr('અજ્ઞાત HCl ની સાંદ્રતા (M / N)', 'Concentration of Unknown HCl (M / N)', 'अज्ञात HCl की सांद्रता (M / N)'),
      formulaHeading: tr('તટસ્થીકરણ સૂત્ર:', 'Neutralization Formula:', 'उदासीनीकरण सूत्र:'),
      formulaExpr: 'M₁ · V₁ (HCl) = M₂ · V₂ (NaOH)',
      knownVolLabel: tr('V₁ (HCl નું કદ):', 'V₁ (Volume of HCl):', 'V₁ (HCl का आयतन):'),
      knownMolLabel: tr('M₂ (NaOH ની મોલારિટી):', 'M₂ (Molarity of NaOH):', 'M₂ (NaOH की मोलरता):'),
      knownMolValue: '0.10 M',
      buretteVolLabel: tr('V₂ (વપરાયેલ NaOH):', 'V₂ (NaOH Used):', 'V₂ (प्रयुक्त NaOH):'),
      unknownMolLabel: tr('M₁ (HCl ની મોલારિટી):', 'M₁ (Molarity of HCl):', 'M₁ (HCl की मोलरता):'),
      computeUnknownMolarity: (v2: number) => (v2 > 0 ? (0.1 * v2) / 10.0 : 0),
      defaultResultMolarity: '0.100',
      resultPrefix: tr(
        '✓ પરિણામ: આપેલા હાઇડ્રોક્લોરિક એસિડ (HCl) ના દ્રાવણની મોલારિટી = ',
        '✓ Result: The molarity of the given HCl solution is ',
        '✓ परिणाम: दिए गए हाइड्रोक्लोरिक अम्ल (HCl) विलयन की मोलरता = '
      ),
      theoryTitle: tr(
        'કદમાપક પૃથક્કરણ: એસિડ-બેઇઝ અનુમાપન (Titration)',
        'Volumetric Analysis: Acid-Base Titration',
        'आयतनात्मक विश्लेषण: अम्ल-क्षार अनुमापन (Titration)'
      ),
      aimText: tr(
        '0.1 M સોડિયમ હાઇડ્રોક્સાઇડ (NaOH) ના પ્રમાણિત દ્રાવણનો ઉપયોગ કરીને આપેલા અજ્ઞાત હાઇડ્રોક્લોરિક એસિડ (HCl) ના દ્રાવણની મોલારિટી (M) અને સાંદ્રતા (g/L) નક્કી કરવી.',
        'To determine the molarity (M) and strength (g/L) of a given unknown Hydrochloric Acid (HCl) solution by titrating it against standard 0.1 M Sodium Hydroxide (NaOH) solution.',
        '0.1 M सोडियम हाइड्रॉक्साइड (NaOH) के मानक विलयन का उपयोग करके दिए गए अज्ञात हाइड्रोक्लोरिक अम्ल (HCl) विलयन की मोलरता (M) और सांद्रता (g/L) ज्ञात करना।'
      ),
      reactionText: tr(
        'HCl + NaOH → NaCl + H₂O (તટસ્થીકરણ પ્રક્રિયા)',
        'HCl + NaOH → NaCl + H₂O (Neutralization Reaction)',
        'HCl + NaOH → NaCl + H₂O (उदासीनीकरण अभिक्रिया)'
      ),
      chemicalsText: tr(
        '- 0.1 M NaOH દ્રાવણ, HCl દ્રાવણ, ફેનોલ્ફથેલીન સૂચક.',
        '- 0.1 M NaOH solution, HCl solution, Phenolphthalein indicator.',
        '- 0.1 M NaOH विलयन, HCl विलयन, फिनोलफ्थेलिन सूचक।'
      ),
      colorRule1: tr(
        '- ફેનોલ્ફથેલીન એસિડિક માધ્યમમાં રંગહીન હોય છે.',
        '- Phenolphthalein remains colorless in acidic medium.',
        '- फिनोलफ्थेलिन अम्लीय माध्यम में रंगहीन रहता है।'
      ),
      colorRule2: tr(
        '- તટસ્થીકરણ પૂર્ણ થતાં જ NaOH નું એક વધારાનું ટીપું દ્રાવણને આલ્કલાઇન બનાવી કાયમી ',
        '- Upon complete neutralization, one extra drop of NaOH turns the solution slightly alkaline, yielding a permanent ',
        '- उदासीनीकरण पूर्ण होते ही NaOH की एक अतिरिक्त बूंद विलयन को क्षारीय बनाकर स्थायी '
      )
    };
  })();

  const storageKey = `scilab12_titration_readings_${mode}`;

  // Titration Experiment State
  const [step, setStep] = useState<number>(1);
  const [isPipetting, setIsPipetting] = useState<boolean>(false);
  const [hasAcidInFlask, setHasAcidInFlask] = useState<boolean>(false);
  const [hasIndicatorInFlask, setHasIndicatorInFlask] = useState<boolean>(false);
  const [indicatorDropCount, setIndicatorDropCount] = useState<number>(0);
  const [isDroppingIndicator, setIsDroppingIndicator] = useState<boolean>(false);

  // Burette Flow State
  const [buretteReading, setBuretteReading] = useState<number>(0.0);
  const [flowRate, setFlowRate] = useState<'off' | 'slow' | 'fast'>('off');
  const [isSwirling, setIsSwirling] = useState<boolean>(false);
  const [showMeniscusZoom, setShowMeniscusZoom] = useState<boolean>(false);

  // Target Endpoint (around 10.0 ml)
  const [endpointVolume, setEndpointVolume] = useState<number>(10.0);

  // Observations per mode
  const [trials, setTrials] = useState<TitrationObservation[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [confirmClearTrials, setConfirmClearTrials] = useState<boolean>(false);

  // Theory Modal & Toast
  const [showTheoryModal, setShowTheoryModal] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; isError?: boolean } | null>(null);

  const flowTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reload mode-specific observations and reset workbench cleanly when user switches titration practicals
  useEffect(() => {
    setFlowRate('off');
    setBuretteReading(0.0);
    setHasAcidInFlask(false);
    setHasIndicatorInFlask(false);
    setIndicatorDropCount(0);
    setStep(1);
    setConfirmClearTrials(false);
    setEndpointVolume(10.0);
    try {
      const saved = localStorage.getItem(storageKey);
      setTrials(saved ? JSON.parse(saved) : []);
    } catch {
      setTrials([]);
    }
  }, [mode, storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(trials));
    } catch (e) {
      console.error(e);
    }
  }, [trials, storageKey]);

  useEffect(() => {
    if (flowRate !== 'off') {
      const intervalMs = flowRate === 'slow' ? 400 : 150;
      const stepIncrement = flowRate === 'slow' ? 0.05 : 0.2;

      flowTimerRef.current = setInterval(() => {
        setBuretteReading((prev) => {
          if (prev >= 45.0) {
            setFlowRate('off');
            return prev;
          }
          return Number((prev + stepIncrement).toFixed(2));
        });
      }, intervalMs);
    } else if (flowTimerRef.current) {
      clearInterval(flowTimerRef.current);
    }

    return () => {
      if (flowTimerRef.current) clearInterval(flowTimerRef.current);
    };
  }, [flowRate]);

  // Color Calculation for Conical Flask
  const flaskColorState = (() => {
    if (!hasAcidInFlask) {
      return {
        fillColor: 'rgba(255, 255, 255, 0.25)',
        description: tr('ખાલી ફ્લાસ્ક (દ્રાવણ ઉમેરો)', 'Empty Flask (Add Solution)', 'खाली फ्लास्क (विलयन डालें)'),
        state: 'empty'
      };
    }
    if (!hasIndicatorInFlask) {
      return {
        fillColor: mode === 'redox_titration_mohr' ? 'rgba(220, 252, 231, 0.45)' : 'rgba(224, 242, 254, 0.45)',
        description: `${modeConfig.flaskSampleLabel} (${tr('રંગહીન', 'Colorless', 'रंगहीन')})`,
        state: 'acid_no_indicator'
      };
    }

    const diff = buretteReading - endpointVolume;

    if (diff < -0.4) {
      return {
        fillColor: 'rgba(240, 249, 255, 0.45)',
        description: isRedox
          ? tr(
              'KMnO₄ રંગહીન Mn²⁺ માં રિડ્યુસ થાય છે - દ્રાવણ રંગહીન',
              'KMnO₄ reduces to colorless Mn²⁺ - Solution Colorless',
              'KMnO₄ रंगहीन Mn²⁺ में अपचयित होता है - विलयन रंगहीन'
            )
          : tr(
              'એસિડિક માધ્યમ - સંપૂર્ણ રંગહીન (Colorless)',
              'Acidic Medium - Completely Colorless',
              'अम्लीय माध्यम - पूर्णतः रंगहीन'
            ),
        state: 'acidic'
      };
    } else if (diff >= -0.4 && diff < 0) {
      return {
        fillColor: isSwirling ? 'rgba(240, 249, 255, 0.5)' : isRedox ? 'rgba(233, 213, 255, 0.55)' : 'rgba(251, 207, 232, 0.5)',
        description: tr(
          'અંતિમ બિંદુ નજીક છે! (ટીપાં પડતાં હળવો ગુલાબી રંગ ક્ષણિક દેખાય છે)',
          'Near End-Point! (Faint pink flashes disappear upon swirling)',
          'अंतिम बिंदु के निकट! (बूंद गिरने पर हल्का गुलाबी रंग क्षणिक दिखता है)'
        ),
        state: 'near_endpoint'
      };
    } else if (diff >= 0 && diff <= 0.3) {
      return {
        fillColor: 'rgba(244, 114, 182, 0.75)',
        description: isRedox
          ? tr(
              '✨ રેડોક્ષ અંતબિંદુ (End-Point)! કાયમી આછો ગુલાબી રંગ.',
              '✨ Redox End-Point Reached! Permanent Light Pink.',
              '✨ रेडॉक्स अंतिम बिंदु (End-Point)! स्थायी हल्का गुलाबी रंग।'
            )
          : tr(
              '✨ તટસ્થીકરણ બિંદુ (End-Point)! આછો સ્થિર ગુલાબી રંગ.',
              '✨ Neutralization End-Point Reached! Permanent Light Pink.',
              '✨ उदासीनीकरण अंतिम बिंदु (End-Point)! स्थायी हल्का गुलाबी रंग।'
            ),
        state: 'perfect_endpoint'
      };
    } else {
      return {
        fillColor: isRedox ? 'rgba(147, 51, 234, 0.92)' : 'rgba(219, 39, 119, 0.95)',
        description: isRedox
          ? tr(
              '⚠️ ઓવર-ટાઇટ્રેશન! વધુ પડતો KMnO₄ ઉમેરાયો (ઘાટો જાંબલી).',
              '⚠️ Over-Titrated! Excess KMnO₄ added (Deep Purple).',
              '⚠️ ओवर-टाइट्रेशन! अतिरिक्त KMnO₄ जुड़ गया (गहरा बैंगनी)।'
            )
          : tr(
              '⚠️ ઓવર-ટાઇટ્રેશન! વધુ પડતો NaOH ઉમેરાયો (ડાર્ક ગુલાબી).',
              '⚠️ Over-Titrated! Excess NaOH added (Deep Magenta).',
              '⚠️ ओवर-टाइट्रेशन! अतिरिक्त NaOH जुड़ गया (गहरा गुलाबी)।'
            ),
        state: 'over_titrated'
      };
    }
  })();

  useEffect(() => {
    if (flaskColorState.state === 'perfect_endpoint' && hasIndicatorInFlask) {
      confetti({ particleCount: 35, spread: 55, origin: { y: 0.7 } });
    }
  }, [flaskColorState.state, hasIndicatorInFlask]);

  const handlePipette = () => {
    if (hasAcidInFlask) return;
    setIsPipetting(true);
    setTimeout(() => {
      setHasAcidInFlask(true);
      setIsPipetting(false);
      setStep(2);
    }, 1200);
  };

  const handleAddIndicator = () => {
    if (!hasAcidInFlask) {
      setToastMsg({
        text: tr('પહેલા પીપેટ વડે દ્રાવણ ફ્લાસ્કમાં ઉમેરો!', 'Pipette the solution into the flask first!', 'पहले पिपेट से विलयन फ्लास्क में डालें!'),
        isError: true
      });
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }
    setIsDroppingIndicator(true);
    setTimeout(() => {
      setIndicatorDropCount(prev => prev + 2);
      setHasIndicatorInFlask(true);
      setIsDroppingIndicator(false);
      setStep(3);
    }, 900);
  };

  const handleAddSingleDrop = () => {
    if (!hasAcidInFlask || !hasIndicatorInFlask) return;
    setBuretteReading(prev => Number((prev + 0.05).toFixed(2)));
  };

  const handleRecordTrial = () => {
    if (buretteReading === 0) {
      setToastMsg({
        text: tr(
          'કૃપા કરીને ટાઇટ્રેશન પૂર્ણ કરી બ્યુરેટ રીડિંગ મેળવો!',
          'Please perform the titration first to obtain a burette reading!',
          'कृपया पहले अनुमापन करके ब्यूरेट रीडिंग प्राप्त करें!'
        ),
        isError: true
      });
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }

    const newTrial: TitrationObservation = {
      id: `trial_${Date.now()}`,
      trialNo: trials.length + 1,
      initialReading: 0.0,
      finalReading: buretteReading,
      volumeUsed: buretteReading,
      isConcordant: false
    };

    setTrials(prev => [...prev, newTrial]);
    setToastMsg({
      text: tr(
        `ટ્રાયલ #${newTrial.trialNo} નું રીડિંગ સફળતાપૂર્વક નોંધાયું: ${buretteReading} ml`,
        `Trial #${newTrial.trialNo} reading recorded: ${buretteReading} ml`,
        `परीक्षण #${newTrial.trialNo} की रीडिंग सफलतापूर्वक दर्ज हुई: ${buretteReading} ml`
      ),
      isError: false
    });
    setTimeout(() => setToastMsg(null), 3000);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });

    handleResetForNextTrial();
  };

  const handleResetForNextTrial = () => {
    setFlowRate('off');
    setBuretteReading(0.0);
    setHasAcidInFlask(false);
    setHasIndicatorInFlask(false);
    setIndicatorDropCount(0);
    setStep(1);
    setEndpointVolume(Number((9.9 + Math.random() * 0.3).toFixed(1)));
  };

  const concordantReading = (() => {
    if (trials.length === 0) return 0;
    const vals = trials.map(t => t.volumeUsed);
    const last = vals[vals.length - 1];
    return Number(last.toFixed(1));
  })();

  const calculatedMolarity = concordantReading > 0 ? modeConfig.computeUnknownMolarity(concordantReading) : 0;

  // WebMCP Autonomous Glassware & Burette Listener (control_titration_bench)
  const autoTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => {
    const clearAutoTimers = () => {
      autoTimersRef.current.forEach((id) => clearTimeout(id));
      autoTimersRef.current = [];
    };

    const runCommand = (cmd: SimulatorControlCommand) => {
      if (cmd.target !== 'titration') return;
      clearAutoTimers();

      if (cmd.action === 'reset_trial') {
        handleResetForNextTrial();
        return;
      }

      if (cmd.action === 'pipette_sample') {
        setHasAcidInFlask(true);
        setStep(2);
        return;
      }

      if (cmd.action === 'add_indicator') {
        setHasAcidInFlask(true);
        setHasIndicatorInFlask(true);
        setIndicatorDropCount(2);
        setStep(3);
        return;
      }

      if (cmd.action === 'titrate_to_endpoint') {
        setFlowRate('off');
        setHasAcidInFlask(true);
        setStep(2);
        setToastMsg({
          text: tr(
            'WebMCP ઓટોપાઇલટ: 10ml દ્રાવણ પીપેટ કરીને આછા ગુલાબી અંતિમ બિંદુ સુધી ટાઇટ્રેશન...',
            'WebMCP Autopilot: Pipetting 10 mL sample and titrating smoothly to pale pink endpoint...',
            'WebMCP ऑटोपायलट: 10 mL विलयन लेकर हल्के गुलाबी अंतिम बिंदु तक अनुमापन...'
          ),
          isError: false,
        });

        const t1 = setTimeout(() => {
          setHasIndicatorInFlask(true);
          setIndicatorDropCount(2);
          setStep(3);
        }, 350);

        const targetEnd = endpointVolume || 10.0;
        const checkpoints = [2.5, 5.5, 8.2, 9.5, targetEnd];
        checkpoints.forEach((vol, idx) => {
          const timer = setTimeout(() => {
            setBuretteReading(Number(vol.toFixed(2)));
            if (idx === checkpoints.length - 1 && cmd.recordTrial !== false) {
              const recordTimer = setTimeout(() => {
                setTrials((prev) => [
                  ...prev,
                  {
                    id: `trial_mcp_${Date.now()}`,
                    trialNo: prev.length + 1,
                    initialReading: 0.0,
                    finalReading: Number(targetEnd.toFixed(2)),
                    volumeUsed: Number(targetEnd.toFixed(2)),
                    isConcordant: prev.length > 0,
                  },
                ]);
                const computedM = modeConfig.computeUnknownMolarity(Number(targetEnd.toFixed(2))).toFixed(4);
                appStorage.saveNote(
                  mode,
                  `[WebMCP Titration Autopilot] ${modeConfig.title}: Endpoint V = ${targetEnd.toFixed(1)} mL -> Unknown Molarity = ${computedM} M`
                );
                setToastMsg({
                  text: tr(
                    `WebMCP ટાઇટ્રેશન પૂર્ણ! અંતિમ બિંદુ ${targetEnd.toFixed(1)} ml (${computedM} M) જર્નલમાં નોંધાયું.`,
                    `WebMCP Titration Complete! Endpoint ${targetEnd.toFixed(1)} mL (${computedM} M) logged to Journal.`,
                    `WebMCP अनुमापन पूर्ण! ${targetEnd.toFixed(1)} mL (${computedM} M) जर्नल में दर्ज।`
                  ),
                  isError: false,
                });
                setTimeout(() => setToastMsg(null), 3500);
              }, 450);
              autoTimersRef.current.push(recordTimer);
            }
          }, 700 + idx * 320);
          autoTimersRef.current.push(timer);
        });
        autoTimersRef.current.push(t1);
      }
    };

    const pending = consumePendingSimulatorCommand('titration');
    if (pending) runCommand(pending);

    const onEvent = (e: Event) => {
      const detail = (e as CustomEvent<SimulatorControlCommand>).detail;
      if (detail?.target === 'titration') {
        (window as any).__SCILAB12_PENDING_SIM_CMD__ = null;
        runCommand(detail);
      }
    };
    window.addEventListener('scilab:sim-control', onEvent);
    return () => {
      clearAutoTimers();
      window.removeEventListener('scilab:sim-control', onEvent);
    };
  }, [mode, endpointVolume]);

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div
          className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg border ${
            toastMsg.isError
              ? 'bg-rose-950 border-rose-600 text-rose-200'
              : 'bg-emerald-950 border-emerald-600 text-emerald-200'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Top Guide / Status Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-2xl border flex items-center justify-center font-bold shrink-0 ${
            isRedox ? 'bg-purple-950 border-purple-700/60 text-purple-400' : 'bg-pink-950 border-pink-700/60 text-pink-400'
          }`}>
            <Droplet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 text-base flex flex-wrap items-center gap-2">
              {modeConfig.title}
              <span className={`text-xs px-2 py-0.5 rounded-full border ${
                isRedox ? 'bg-purple-950 text-purple-300 border-purple-800' : 'bg-pink-950 text-pink-300 border-pink-800'
              }`}>
                {modeConfig.badge}
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {modeConfig.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <a
            href="/titration_experiment_standalone.html"
            download="Titration_Simulation_Standalone.html"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs bg-emerald-950 hover:bg-emerald-900 text-emerald-300 font-bold px-3 py-2 rounded-xl border border-emerald-700/60 flex items-center gap-1.5 transition shadow"
            title={tr(
              'સ્વાયત્ત Single-File HTML ફાઇલ ડાઉનલોડ કરો',
              'Download Standalone Single-File HTML',
              'स्टैंडअलोन Single-File HTML फाइल डाउनलोड करें'
            )}
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            {tr('HTML ડાઉનલોડ', 'Download HTML', 'HTML डाउनलोड')}
          </a>
          <button
            onClick={() => setShowTheoryModal(true)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold px-3 py-2 rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition shadow"
          >
            <BookOpen className="w-3.5 h-3.5" />
            {tr('સિદ્ધાંત અને પદ્ધતિ', 'Theory & Procedure', 'सिद्धांत एवं विधि')}
          </button>
          <button
            onClick={handleResetForNextTrial}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {tr('નવો પ્રયોગ (Reset)', 'Reset Trial', 'रीसेट करें')}
          </button>
        </div>
      </div>

      {/* Main Interactive Lab Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Step-by-Step Interactive Tools */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 shadow-xl space-y-3">
            <h4 className="font-bold text-sm text-slate-200 border-b border-slate-800 pb-2">
              {tr('પ્રયોગના પગલાં (Step Guide)', 'Step-by-Step Procedure', 'प्रयोग के चरण (Step Guide)')}
            </h4>

            {/* Step 1: Pipette */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                step === 1
                  ? 'bg-sky-950/80 border-sky-600 ring-1 ring-sky-500/40'
                  : hasAcidInFlask
                  ? 'bg-slate-950/80 border-slate-800 opacity-80'
                  : 'bg-slate-950/40 border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
                  <Pipette className="w-3.5 h-3.5" />
                  {modeConfig.step1Title}
                </span>
                {hasAcidInFlask && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                {modeConfig.step1Desc}
              </p>
              <button
                id="pipette-action-btn"
                onClick={handlePipette}
                disabled={hasAcidInFlask || isPipetting}
                className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  hasAcidInFlask
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-default'
                    : isPipetting
                    ? 'bg-sky-700 text-white animate-pulse'
                    : 'bg-sky-600 hover:bg-sky-500 text-white shadow-md'
                }`}
              >
                <Pipette className="w-3.5 h-3.5" />
                {hasAcidInFlask
                  ? modeConfig.step1BtnAdded
                  : isPipetting
                  ? tr('પીપેટિંગ ચાલુ છે...', 'Pipetting...', 'पिपेटिंग हो रही है...')
                  : modeConfig.step1BtnIdle}
              </button>
            </div>

            {/* Step 2: Indicator or H2SO4 */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                step === 2
                  ? 'bg-pink-950/80 border-pink-600 ring-1 ring-pink-500/40'
                  : hasIndicatorInFlask
                  ? 'bg-slate-950/80 border-slate-800 opacity-80'
                  : 'bg-slate-950/40 border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-pink-400 flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5" />
                  {modeConfig.step2Title}
                </span>
                {hasIndicatorInFlask && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                {modeConfig.step2Desc}
              </p>
              <button
                id="indicator-action-btn"
                onClick={handleAddIndicator}
                disabled={!hasAcidInFlask || hasIndicatorInFlask || isDroppingIndicator}
                className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                  hasIndicatorInFlask
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800 cursor-default'
                    : isDroppingIndicator
                    ? 'bg-pink-700 text-white animate-pulse'
                    : 'bg-pink-600 hover:bg-pink-500 text-white shadow-md'
                }`}
              >
                <Droplet className="w-3.5 h-3.5" />
                {hasIndicatorInFlask
                  ? modeConfig.step2BtnAdded
                  : isDroppingIndicator
                  ? modeConfig.step2BtnLoading
                  : modeConfig.step2BtnIdle}
              </button>
            </div>

            {/* Step 3: Stopcock Burette Controls */}
            <div
              className={`p-3 rounded-2xl border transition-all ${
                step >= 3
                  ? 'bg-amber-950/60 border-amber-600/80 ring-1 ring-amber-500/30'
                  : 'bg-slate-950/40 border-slate-800/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {modeConfig.step3Title}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mb-2">
                {modeConfig.step3Desc}
              </p>

              <div className="grid grid-cols-2 gap-2 mb-2">
                <button
                  id="single-drop-btn"
                  onClick={handleAddSingleDrop}
                  disabled={!hasAcidInFlask || !hasIndicatorInFlask}
                  className="py-2 px-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 transition"
                >
                  {tr('+ ૧ ટીપું (0.05ml)', '+1 Drop (0.05ml)', '+1 बूंद (0.05ml)')}
                </button>
                <button
                  id="drip-flow-btn"
                  onClick={() => setFlowRate(prev => (prev === 'slow' ? 'off' : 'slow'))}
                  disabled={!hasAcidInFlask || !hasIndicatorInFlask}
                  className={`py-2 px-2 font-bold text-xs rounded-xl transition shadow flex items-center justify-center gap-1 ${
                    flowRate === 'slow'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 border border-amber-600/50'
                  }`}
                >
                  {flowRate === 'slow' ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {flowRate === 'slow'
                    ? tr('રોકો (Stop)', 'Stop Flow', 'रोकें (Stop)')
                    : tr('બુંદ-બુંદ પ્રવાહ', 'Slow Drip', 'बूंद-बूंद प्रवाह')}
                </button>
              </div>

              <button
                id="swirl-flask-btn"
                onClick={() => {
                  setIsSwirling(true);
                  setTimeout(() => setIsSwirling(false), 800);
                }}
                disabled={!hasAcidInFlask}
                className={`w-full py-2 px-3 rounded-xl font-bold text-xs border transition flex items-center justify-center gap-1.5 ${
                  isSwirling
                    ? 'bg-teal-600 text-white border-teal-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-teal-300 border-teal-700/40'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSwirling ? 'animate-spin' : ''}`} />
                {tr('ફ્લાસ્ક હલાવો (Swirl Flask)', 'Swirl Conical Flask', 'फ्लास्क हिलाएं (Swirl Flask)')}
              </button>
            </div>

            <button
              id="record-trial-btn"
              onClick={handleRecordTrial}
              disabled={buretteReading === 0}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition ${
                flaskColorState.state === 'perfect_endpoint'
                  ? 'bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white animate-bounce'
                  : buretteReading > 0
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
              }`}
            >
              <Plus className="w-4 h-4" />
              {tr(
                `અવલોકન કોઠામાં રીડિંગ નોંધો (${buretteReading.toFixed(2)} ml)`,
                `Record Reading in Table (${buretteReading.toFixed(2)} ml)`,
                `अवलोकन तालिका में रीडिंग दर्ज करें (${buretteReading.toFixed(2)} ml)`
              )}
            </button>
          </div>

          {/* Quick Info Box */}
          <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-4 shadow-xl text-xs space-y-2">
            <div className="flex justify-between items-center text-slate-300 gap-2">
              <span>{tr('કોનિકલ ફ્લાસ્કમાં:', 'In Conical Flask:', 'कोनिकल फ्लास्क में:')}</span>
              <strong className="text-sky-400 text-right">
                {hasAcidInFlask ? modeConfig.flaskSampleLabel : tr('ખાલી', 'Empty', 'खाली')}
              </strong>
            </div>
            <div className="flex justify-between items-center text-slate-300 gap-2">
              <span>{modeConfig.step2InfoLabel}</span>
              <strong className="text-pink-400 text-right">
                {hasIndicatorInFlask
                  ? isRedox
                    ? modeConfig.step2InfoAdded
                    : tr(
                        `${indicatorDropCount} ટીપાં Phenolphthalein`,
                        `${indicatorDropCount} drops Phenolphthalein`,
                        `${indicatorDropCount} बूंदें Phenolphthalein`
                      )
                  : tr('નથી ઉમેર્યું', 'Not Added', 'नहीं डाला गया')}
              </strong>
            </div>
            <div className="flex justify-between items-center text-slate-300 gap-2">
              <span>{tr('બ્યુરેટમાં દ્રાવણ:', 'Burette Solution:', 'ब्यूरेट में विलयन:')}</span>
              <strong className={isRedox ? 'text-purple-300 text-right' : 'text-amber-400 text-right'}>
                {modeConfig.buretteSolution}
              </strong>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center font-bold gap-2">
              <span className="text-slate-200 shrink-0">{tr('વર્તમાન સ્થિતિ:', 'Current State:', 'वर्तमान स्थिति:')}</span>
              <span className="text-pink-300 text-right">{flaskColorState.description}</span>
            </div>
          </div>
        </div>

        {/* Center/Right: Realistic Titration Bench Apparatus */}
        <div className="lg:col-span-8 bg-slate-950 rounded-3xl border-2 border-slate-800 p-4 md:p-6 shadow-2xl relative overflow-hidden flex flex-col items-center justify-between min-h-[580px]">
          <div className="w-full flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-2 gap-2">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${isRedox ? 'bg-purple-500' : 'bg-pink-500'}`} />
              <span className="font-bold text-sm text-slate-200">
                {tr('ટાઇટ્રેશન સ્ટેન્ડ અને બ્યુરેટ (Titration Bench)', 'Titration Stand & Burette Bench', 'टाइट्रेशन स्टैंड और ब्यूरेट बेंच')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="bg-slate-900 px-3 py-1 rounded-xl border border-slate-700 flex items-center gap-2">
                <span className="text-xs text-slate-400">{tr('બ્યુરેટ રીડિંગ:', 'Burette Reading:', 'ब्यूरेट रीडिंग:')}</span>
                <span className={`font-mono font-bold text-sm ${isRedox ? 'text-purple-300' : 'text-pink-400'}`}>
                  {buretteReading.toFixed(2)} ml
                </span>
              </div>
              <button
                onClick={() => setShowMeniscusZoom(!showMeniscusZoom)}
                className={`text-xs px-2.5 py-1 rounded-xl border transition ${
                  showMeniscusZoom
                    ? 'bg-sky-600 text-white border-sky-400'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {tr('🔍 મેનિસ્કસ ઝૂમ', '🔍 Meniscus Zoom', '🔍 मेनिस्कस ज़ूम')}
              </button>
            </div>
          </div>

          {showMeniscusZoom && (
            <div className="absolute top-16 right-6 z-40 bg-slate-900/95 border-2 border-sky-500/80 rounded-2xl p-3 shadow-2xl backdrop-blur flex flex-col items-center">
              <span className="text-[11px] font-bold text-sky-300 mb-1">
                {modeConfig.meniscusLabel}
              </span>
              <svg width="120" height="90" viewBox="0 0 120 90" className="bg-slate-950 rounded-xl border border-slate-800">
                {Array.from({ length: 9 }).map((_, i) => (
                  <line
                    key={`m-${i}`}
                    x1="15"
                    y1={10 + i * 8}
                    x2={i % 2 === 0 ? '45' : '30'}
                    y2={10 + i * 8}
                    stroke="#94a3b8"
                    strokeWidth={i % 2 === 0 ? '1.5' : '1'}
                  />
                ))}
                <path
                  d="M 25 45 Q 60 55 95 45 L 95 90 L 25 90 Z"
                  fill={modeConfig.buretteFillColor}
                  stroke={modeConfig.buretteStrokeColor}
                  strokeWidth="1.5"
                />
                <line x1="10" y1={isRedox ? 45 : 52} x2="110" y2={isRedox ? 45 : 52} stroke="#ef4444" strokeWidth="1" strokeDasharray="3 2" />
              </svg>
              <span className="text-[10px] text-slate-400 mt-1">
                {tr('રીડિંગ', 'Reading', 'रीडिंग')} = {buretteReading.toFixed(2)} ml
              </span>
            </div>
          )}

          {/* Main SVG Laboratory Apparatus Illustration */}
          <div className="relative w-full flex items-center justify-center my-4">
            <svg viewBox="0 0 340 450" className="w-full max-w-[340px] h-auto drop-shadow-2xl select-none">
              <rect x="50" y="420" width="240" height="16" rx="4" fill="#334155" stroke="#475569" strokeWidth="1.5" />
              <rect x="90" y="30" width="10" height="390" rx="2" fill="#64748b" stroke="#475569" strokeWidth="1" />
              <rect x="95" y="80" width="55" height="8" rx="2" fill="#475569" />
              <rect x="95" y="240" width="55" height="8" rx="2" fill="#475569" />

              <rect x="125" y="410" width="130" height="10" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="190" y="418" fontSize="7" fill="#64748b" textAnchor="middle" fontWeight="bold">
                {tr('સફેદ ટાઇલ્સ (White Tile)', 'White Ceramic Tile', 'सफेद टाइल (White Tile)')}
              </text>

              <g transform="translate(180, 20)">
                <rect x="-10" y="0" width="20" height="260" rx="3" fill="rgba(255,255,255,0.08)" stroke="#94a3b8" strokeWidth="1.8" />
                <rect
                  x="-8.5"
                  y={10 + (buretteReading / 50) * 220}
                  width="17"
                  height={Math.max(0, 240 - (buretteReading / 50) * 220)}
                  rx="1"
                  fill={modeConfig.buretteFillColor}
                />
                {Array.from({ length: 26 }).map((_, i) => (
                  <line
                    key={`bt-${i}`}
                    x1="-9"
                    y1={15 + i * 9}
                    x2={i % 5 === 0 ? '4' : '-2'}
                    y2={15 + i * 9}
                    stroke="#cbd5e1"
                    strokeWidth={i % 5 === 0 ? '1.2' : '0.7'}
                  />
                ))}
                <path d="M -8 260 L -3 290 L 3 290 L 8 260 Z" fill="rgba(255,255,255,0.15)" stroke="#94a3b8" strokeWidth="1.5" />

                <g
                  onClick={() => setFlowRate(prev => (prev === 'off' ? 'slow' : 'off'))}
                  className="cursor-pointer hover:scale-110 transition origin-center"
                >
                  <circle cx="0" cy="272" r="7" fill="#f59e0b" stroke="#b45309" strokeWidth="1.5" />
                  <line
                    x1="0"
                    y1={flowRate !== 'off' ? '265' : '272'}
                    x2={flowRate !== 'off' ? '0' : '10'}
                    y2="279"
                    stroke="#78350f"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </g>

                {flowRate !== 'off' && (
                  <g className="animate-pulse">
                    <circle cx="0" cy="305" r="2.8" fill={modeConfig.buretteDropColor} />
                    <circle cx="0" cy="325" r="2.5" fill={modeConfig.buretteDropColor} />
                  </g>
                )}
              </g>

              <g transform="translate(190, 405)" className={isSwirling ? 'animate-bounce' : ''}>
                {hasAcidInFlask && (
                  <path
                    d="M -26 -28 Q 0 -30 26 -28 L 44 -5 L -44 -5 Z"
                    fill={flaskColorState.fillColor}
                    stroke={flaskColorState.state === 'perfect_endpoint' ? '#f472b6' : 'none'}
                    strokeWidth="1"
                    className="transition-all duration-300"
                  />
                )}
                <path
                  d="M -14 -72 L 14 -72 L 14 -58 L 48 -5 Q 50 0 45 0 L -45 0 Q -50 0 -48 -5 L -14 -58 Z"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <ellipse cx="0" cy="-72" rx="14" ry="3" fill="none" stroke="#e2e8f0" strokeWidth="2" />
                <line x1="-28" y1="-20" x2="-18" y2="-20" stroke="#94a3b8" strokeWidth="1" />
                <line x1="-34" y1="-12" x2="-22" y2="-12" stroke="#94a3b8" strokeWidth="1" />
                <text x="0" y="-12" fontSize="8" fill="#cbd5e1" textAnchor="middle" opacity="0.6">
                  250 ml
                </text>
              </g>

              {isPipetting && (
                <g className="animate-pulse" transform="translate(230, 260)">
                  <rect x="0" y="0" width="6" height="90" fill="rgba(255,255,255,0.4)" stroke="#38bdf8" strokeWidth="1.5" rx="2" />
                  <circle cx="3" cy="45" r="10" fill="rgba(56, 189, 248, 0.6)" />
                  <text x="18" y="48" fill="#38bdf8" fontSize="10" fontWeight="bold">
                    {modeConfig.pipetteShort}
                  </text>
                </g>
              )}

              {isDroppingIndicator && (
                <g className="animate-bounce" transform="translate(235, 270)">
                  <rect x="0" y="0" width="6" height="50" fill={isRedox ? '#38bdf8' : '#f472b6'} rx="2" />
                  <circle cx="3" cy="0" r="8" fill={isRedox ? '#0284c7' : '#ec4899'} />
                  <circle cx="3" cy="58" r="3" fill={isRedox ? '#38bdf8' : '#f472b6'} />
                </g>
              )}

              {mode === 'redox_titration_oxalic' && hasIndicatorInFlask && (
                <text x="190" y="443" fontSize="9" fill="#fb923c" textAnchor="middle" fontWeight="bold">
                  {tr('🔥 60°C ગરમ ફ્લાસ્ક', '🔥 60°C Warm Flask', '🔥 60°C गर्म फ्लास्क')}
                </text>
              )}
            </svg>
          </div>

          {/* Color State Banner */}
          <div className="w-full bg-slate-900/90 rounded-2xl border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span
                className="w-4 h-4 rounded-full border border-white/40 shadow shrink-0"
                style={{ backgroundColor: flaskColorState.fillColor }}
              />
              <span className="font-semibold text-slate-200">
                {tr('દ્રાવણનો રંગ:', 'Solution Color:', 'विलयन का रंग:')}{' '}
                <strong className="text-pink-300">{flaskColorState.description}</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              {modeConfig.expectedHint}
            </span>
          </div>
        </div>
      </div>

      {/* Observation Table and Molarity Calculation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-3 mb-3 gap-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-pink-950 rounded-xl text-pink-400 border border-pink-800">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 text-base">
                    {tr('અવલોકન કોઠો (Observation Table)', 'Observation Table', 'अवलोकन तालिका (Observation Table)')}
                  </h4>
                  <span className="text-xs text-slate-400">
                    {modeConfig.tableSubtitle}
                  </span>
                </div>
              </div>

              {trials.length > 0 && (
                confirmClearTrials ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-rose-300 font-semibold">
                      {tr('ખાતરી કરો?', 'Clear all?', 'पुष्टि करें?')}
                    </span>
                    <button
                      onClick={() => {
                        setTrials([]);
                        setConfirmClearTrials(false);
                      }}
                      className="text-xs text-white bg-rose-600 hover:bg-rose-500 px-2.5 py-1 rounded-lg font-bold"
                    >
                      {tr('હા', 'Yes', 'हाँ')}
                    </button>
                    <button
                      onClick={() => setConfirmClearTrials(false)}
                      className="text-xs text-slate-300 bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg"
                    >
                      {tr('રદ કરો', 'Cancel', 'रद्द')}
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmClearTrials(true)}
                    className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/40 border border-rose-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {tr('સાફ કરો', 'Clear', 'साफ करें')}
                  </button>
                )
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                    <th className="p-2.5 text-center">{tr('પ્રયોગ ક્રમ', 'Trial No.', 'प्रयोग क्रम')}</th>
                    <th className="p-2.5 text-center">{tr('પ્રારંભિક રીડિંગ (ml)', 'Initial Reading (ml)', 'प्रारंभिक रीडिंग (ml)')}</th>
                    <th className="p-2.5 text-center">{tr('અંતિમ રીડિંગ (ml)', 'Final Reading (ml)', 'अंतिम रीडिंग (ml)')}</th>
                    <th className="p-2.5 text-center font-bold text-pink-400">
                      {modeConfig.tableVolHeader}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {trials.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-500">
                        {modeConfig.emptyTableHint}
                      </td>
                    </tr>
                  ) : (
                    trials.map((t, i) => (
                      <tr key={t.id} className="hover:bg-slate-800/40 transition">
                        <td className="p-2.5 text-center font-mono font-bold text-slate-400">{i + 1}</td>
                        <td className="p-2.5 text-center font-mono text-slate-300">{t.initialReading.toFixed(1)}</td>
                        <td className="p-2.5 text-center font-mono text-amber-400 font-medium">{t.finalReading.toFixed(1)}</td>
                        <td className="p-2.5 text-center font-mono text-pink-400 font-bold">{t.volumeUsed.toFixed(1)} ml</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4 p-3.5 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {tr('સુસંગત રીડિંગ (Concordant Reading):', 'Concordant Reading:', 'सुसंगत रीडिंग (Concordant Reading):')}
            </span>
            <span className="text-sm font-mono font-bold text-pink-400 bg-pink-950/60 px-3 py-1 rounded-xl border border-pink-800">
              V = {concordantReading > 0 ? `${concordantReading} ml` : '--'}
            </span>
          </div>
        </div>

        {/* Calculation Formula Card */}
        <div className="lg:col-span-5 bg-slate-900 rounded-3xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-3">
              <div className="p-2 bg-amber-950 rounded-xl text-amber-400 border border-amber-800">
                <Calculator className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-200 text-base">
                  {tr('ગણતરી (Calculations)', 'Molarity Calculations', 'गणना (Calculations)')}
                </h4>
                <span className="text-xs text-slate-400">
                  {modeConfig.unknownDesc}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 font-mono text-center">
                <span className="text-amber-400 font-bold block mb-1">
                  {modeConfig.formulaHeading}
                </span>
                <span className="text-sm text-pink-300 font-bold">{modeConfig.formulaExpr}</span>
              </div>

              <div className="space-y-1.5 p-3 bg-slate-950 rounded-2xl border border-slate-800">
                <div className="flex justify-between">
                  <span className="text-slate-400">{modeConfig.knownVolLabel}</span>
                  <span className="font-mono font-bold text-sky-400">10.0 ml</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{modeConfig.knownMolLabel}</span>
                  <span className="font-mono font-bold text-amber-400">{modeConfig.knownMolValue}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{modeConfig.buretteVolLabel}</span>
                  <span className="font-mono font-bold text-pink-400">{concordantReading.toFixed(1)} ml</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between font-bold text-sm text-emerald-400">
                  <span>{modeConfig.unknownMolLabel}</span>
                  <span className="font-mono">
                    {concordantReading > 0 ? `${calculatedMolarity.toFixed(3)} M` : '--'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-950 rounded-2xl border border-slate-800 text-[11px] text-slate-400">
            {modeConfig.resultPrefix}
            <strong className="text-emerald-400">
              {concordantReading > 0 ? calculatedMolarity.toFixed(3) : modeConfig.defaultResultMolarity} M
            </strong>
            {language === 'gu' ? ' છે.' : language === 'hi' ? ' है।' : '.'}
          </div>
        </div>
      </div>

      {/* Theory & Procedure Modal */}
      {showTheoryModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-bold text-lg text-pink-400 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                {modeConfig.theoryTitle}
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
                <h5 className="font-bold text-sky-400 mb-1">{tr('૧. હેતુ (Aim):', '1. Aim:', '1. उद्देश्य (Aim):')}</h5>
                <p>{modeConfig.aimText}</p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૨. રાસાયણિક પ્રક્રિયા (Chemical Reaction):', '2. Chemical Reaction:', '2. रासायनिक अभिक्रिया (Chemical Reaction):')}</h5>
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 font-mono text-center text-pink-300 font-bold text-xs sm:text-sm">
                  {modeConfig.reactionText}
                </div>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૩. સાધનો અને દ્રાવણો:', '3. Apparatus & Solutions:', '3. उपकरण एवं विलयन:')}</h5>
                <p className="text-xs text-slate-400">
                  {tr(
                    '- બ્યુરેટ (50 ml), પીપેટ (10 ml), કોનિકલ ફ્લાસ્ક (250 ml), બ્યુરેટ સ્ટેન્ડ, સફેદ ટાઇલ્સ.',
                    '- Burette (50 ml), Pipette (10 ml), Conical Flask (250 ml), Burette Stand, White Tile.',
                    '- ब्यूरेट (50 ml), पिपेट (10 ml), कोनिकल फ्लास्क (250 ml), ब्यूरेट स्टैंड, सफेद टाइल।'
                  )}
                  <br />
                  {modeConfig.chemicalsText}
                </p>
              </div>

              <div>
                <h5 className="font-bold text-sky-400 mb-1">{tr('૪. રંગ પરિવર્તન (Color Transition at End-Point):', '4. Color Transition at End-Point:', '4. अंतिम बिंदु पर रंग परिवर्तन:')}</h5>
                <p className="text-xs text-slate-400">
                  {modeConfig.colorRule1}
                  <br />
                  {modeConfig.colorRule2}
                  <strong className="text-pink-400">
                    {tr('આછો ગુલાબી (Light Pink)', 'Light Pink', 'हल्का गुलाबी (Light Pink)')}
                  </strong>
                  {tr(' રંગ આપે છે.', ' color.', ' रंग देती है।')}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-slate-800 text-right">
              <button
                onClick={() => setShowTheoryModal(false)}
                className="bg-pink-600 hover:bg-pink-500 text-white font-bold px-4 py-2 rounded-xl text-xs"
              >
                {tr('સમજાયું, પ્રેક્ટિકલ શરૂ કરો', 'Got it, Start Experiment', 'समझ आ गया, प्रयोग शुरू करें')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
