import { ExperimentId } from '../types';

export interface TrilingualNoteSet {
  gu: string[];
  en: string[];
  hi: string[];
}

export const PRACTICAL_KEY_NOTES: Partial<Record<ExperimentId, TrilingualNoteSet>> = {
  // ===== CHEMISTRY (Section-B / Titration / Qualitative / Kinetics) =====
  titration_acid_base: {
    gu: [
      'બ્યુરેટમાં હંમેશા H₂SO₄/HCl જેવું એસિડ અને કોનિકલ ફ્લાસ્કમાં NaOH/Na₂CO₃ જેવો બેઇઝ લો (એટલે રીડિંગ વખતે કન્ફ્યુઝન ન થાય).',
      'ફિનોલ્ફ્થેલીન બેઇઝમાં ગુલાબી હોય છે; અંતબિંદુએ એક જ ટીપે આછો ગુલાબી રંગ કાયમ માટે રંગહીન થાય છે.',
      'ક્યારેય પ્રથમ રફ રીડિંગને સરેરાશમાં ન ગણો — ફક્ત સતત બે સમાન (concordant) રીડિંગ લો.',
    ],
    en: [
      'Fill the burette with acid (or standard titrant) and pipette base into the conical flask consistently before noting initial volume.',
      'With phenolphthalein, the endpoint is the first permanent disappearance of pale pink (never overshoot with extra drops).',
      'Exclude the rough pilot reading; calculate molarity using two concordant readings (within 0.05–0.1 mL).',
    ],
    hi: [
      'ब्यूरेट में हमेशा एक समान मानक विलयन (अम्ल) और फ्लास्क में पिपेट से क्षार लें, ताकि प्रारंभिक रीडिंग में भ्रम न हो।',
      'फिनॉल्फ्थेलिन का अंतिम बिंदु वह पहली बूंद है जिस पर हल्का गुलाबी रंग स्थायी रूप से रंगहीन हो जाए।',
      'रफ़ (प्रारंभिक) रीडिंग को औसत में न जोड़ें; केवल दो समान (concordant) रीडिंग से गणना करें।',
    ],
  },
  redox_titration_mohr: {
    gu: [
      'KMnO₄ સ્વ-સૂચક (self-indicator) છે — આ ટાઇટ્રેશનમાં અલગથી ફિનોલ્ફ્થેલીન કે મિથાઇલ ઓરેન્જ ઉમેરશો નહીં!',
      'મોહર ક્ષારનું ટાઇટ્રેશન ઓરડાના તાપમાને જ થાય છે (ઓક્ઝેલિક એસિડની જેમ ગરમ કરવાની જરૂર નથી).',
      'બ્યુરેટમાં KMnO₄ ઘેરા રંગનું હોવાથી ઉપરનો મેનિસ્કસ વાંચો; H₂SO₄ હંમેશા મંદ (dilute) ઉમેરો — HCl કે HNO₃ ક્યારેય નહીં.',
    ],
    en: [
      'KMnO₄ acts as a self-indicator — do NOT add phenolphthalein or methyl orange in redox titrations.',
      "Mohr's salt titration runs at room temperature (do NOT heat it, unlike oxalic acid).",
      'Read the upper meniscus for dark KMnO₄; acidify only with dilute H₂SO₄ (never HCl or HNO₃).',
    ],
    hi: [
      'KMnO₄ स्व-सूचक (self-indicator) है — इसमें फिनॉल्फ्थेलिन या मेथिल ऑरेंज बिल्कुल न डालें।',
      'मोहर लवण का अनुमापन कमरे के तापमान पर ही होता है (ऑक्सैलिक अम्ल की तरह गर्म न करें)।',
      'गहरे KMnO₄ के लिए ऊपरी मेनिस्कस पढ़ें और केवल तनु H₂SO₄ ही मिलाएँ (HCl या HNO₃ नहीं)।',
    ],
  },
  redox_titration_oxalic: {
    gu: [
      'ટાઇટ્રેશન પહેલાં ફ્લાસ્કને 60–70°C સુધી ગરમ કરો (ઉકાળશો નહીં); ગરમી વગર પ્રક્રિયા બહુ ધીમી પડે છે.',
      'શરૂઆતના 1–2 ટીપાં ધીમેથી ઉમેરો — બનતો Mn²⁺ આયન જાતે ઉત્પ્રેરક (autocatalyst) તરીકે કામ કરીને રંગ ઝડપથી ઉડાડે છે.',
      'અંતબિંદુએ આછો ગુલાબી રંગ ઓછામાં ઓછા 30 સેકન્ડ ટકી રહેવો જોઈએ; H₂SO₄ મંદ વાપરો અને ઉપરનો મેનિસ્કસ વાંચો.',
    ],
    en: [
      'Warm the oxalic acid flask to 60–70°C before titrating (do not boil); cold solutions react too slowly.',
      'Add the first drops slowly — formed Mn²⁺ ions act as an autocatalyst and speed up decolorization.',
      'Endpoint is a faint permanent pink lasting at least 30 seconds; read the upper meniscus for KMnO₄.',
    ],
    hi: [
      'अनुमापन से पहले फ्लास्क को 60–70°C तक गर्म करें (उबालें नहीं), वरना अभिक्रिया बहुत धीमी रहती है।',
      'पहली कुछ बूंदें धीरे डालें — बनने वाले Mn²⁺ आयन स्वतः उत्प्रेरक (autocatalyst) की तरह गति बढ़ाते हैं।',
      'अंतिम बिंदु पर हल्का गुलाबी रंग कम से कम 30 सेकंड तक टिका रहना चाहिए; KMnO₄ का ऊपरी मेनिस्कस पढ़ें।',
    ],
  },
  salt_analysis: {
    gu: [
      'હંમેશા ક્રમમાં આગળ વધો: શુષ્ક કસોટી (રંગ/વાસ) → ઋણ આયન (anion) → ધન આયન (cation group order).',
      'આગલા ગ્રુપના રીએજન્ટ ઉમેરતા પહેલાં હંમેશા મૂળ દ્રાવણ (OS) ને સ્વચ્છ ટેસ્ટટ્યુબમાં લો; ગ્રુપ વચ્ચે ગરમ કરીને H₂S બહાર કાઢો.',
      'અવક્ષેપનો રંગ (સફેદ/પીળો/વાદળી/લાલ) અને તે વધુ રીએજન્ટમાં ઓગળે છે કે નહીં — બંને નોંધીને જ નિર્ણય લો.',
    ],
    en: [
      'Follow strict sequence: physical/dry tests → anion detection → cation group analysis (do not skip groups).',
      'Prepare a clear Original Solution (OS) and boil off H₂S completely when moving between cation groups.',
      'Always confirm both precipitate color AND solubility in excess reagent before finalizing an ion.',
    ],
    hi: [
      'सही क्रम का पालन करें: भौतिक/शुष्क परीक्षण → ऋणायन (anion) → धनायन समूह क्रम (cation groups)।',
      'अगले समूह में जाने से पहले H₂S को उबालकर पूरी तरह निकाल दें और स्वच्छ मूल विलयन (OS) लें।',
      'अवक्षेप के रंग के साथ अतिरिक्त अभिकर्मक में उसकी विलेयता देखकर ही आयन की पुष्टि करें।',
    ],
  },
  functional_group_test: {
    gu: [
      'પાણીમાં દ્રાવ્યતા અને લિટમસ કસોટીથી શરૂ કરો: ભૂરો લિટમસ લાલ → કાર્બોક્સિલિક એસિડ (-COOH) અથવા ફીનોલ (-OH).',
      'એલ્ડિહાઇડ (-CHO) ટોલેન્સ (ચાંદીનો અરીસો) અને ફેહલિંગ (લાલ અવક્ષેપ) આપે છે — કીટોન (>C=O) નથી આપતો!',
      'ફીનોલ માટે તટસ્થ FeCl₃ વાપરો (જાંબલી રંગ); કાર્બોક્સિલિક એસિડ NaHCO₃ સાથે CO₂ ના ઉભરા આપે છે.',
    ],
    en: [
      'Start with litmus & solubility: blue-to-red litmus hints at carboxylic acid (-COOH) or phenol (-OH).',
      'Aldehydes (-CHO) give Tollens (silver mirror) and Fehling (brick-red) tests — ketones do NOT.',
      'Use neutral FeCl₃ for phenol (violet color) and NaHCO₃ effervescence (CO₂) to confirm -COOH.',
    ],
    hi: [
      'लिटमस से शुरुआत करें: नीला लिटमस लाल हो तो कार्बोक्सिलिक अम्ल (-COOH) या फिनॉल (-OH) संभावित है।',
      'एल्डिहाइड (-CHO) टॉलेंस (रजत दर्पण) और फेहलिंग परीक्षण देते हैं, कीटोन नहीं।',
      'फिनॉल के लिए उदासीन FeCl₃ (बैंगनी रंग) और -COOH के लिए NaHCO₃ के बुदबुदे (CO₂) की पुष्टि करें।',
    ],
  },
  sol_preparation: {
    gu: [
      'સ્ટાર્ચ સોલ (lyophilic) પાણી સાથે હલાવતાં સરળતાથી બને છે; Fe(OH)₃ (lyophobic) માટે ઉકળતા પાણીમાં ટીપે-ટીપે FeCl₃ ઉમેરો.',
      'જો સોલ ગંદો કે જાડો થાય, તો ફિલ્ટર પેપરથી ગાળી લો; કાચનાં વાસણો સ્વચ્છ (distilled water) રાખો.',
      'ટિન્ડલ અસર (Tyndall effect) થી કોલોઇડલ સોલ અને સાચા દ્રાવણ વચ્ચેનો તફાવત તરત ઓળખાય છે.',
    ],
    en: [
      'Starch sol (lyophilic) forms smoothly in warm water; Fe(OH)₃ sol (lyophobic) needs dropwise FeCl₃ into boiling water.',
      'Filter out any large clumps and always rinse glassware with distilled water so the sol stays stable.',
      'Use the Tyndall effect (light beam scattering) to distinguish colloidal sol from a true solution.',
    ],
    hi: [
      'स्टार्च सॉल (द्रवस्नेही) आसानी से बनता है; Fe(OH)₃ (द्रवविरोधी) के लिए उबलते पानी में बूंद-बूंद FeCl₃ डालें।',
      'काँच के बर्तन आसुत जल (distilled water) से साफ़ रखें और बड़े कण हों तो छान लें।',
      'टिंडल प्रभाव से कोलॉइडी सॉल और वास्तविक विलयन में आसानी से अंतर पहचाना जा सकता है।',
    ],
  },
  chemical_kinetics: {
    gu: [
      'Na₂S₂O₃ + HCl પ્રયોગમાં દરેક વખતે ક્રોસ (×) વાળો કાગળ એક જ ઊંચાઈએ અને એક જ પ્રકાશમાં જુઓ.',
      'તાપમાન/સાંદ્રતા બદલતી વખતે બાકીનું બધું (કુલ કદ) સરખું રાખો — તો જ Rate ∝ 1/t ગ્રાફ સીધી રેખા આવશે.',
      'એસિડ ઉમેરતાં જ તરત સ્ટોપવોચ ચાલુ કરો અને × દેખાતો બંધ થાય ત્યારે તરત રોકો.',
    ],
    en: [
      'View the cross mark (×) from the same height and lighting in every trial for consistent endpoint timing.',
      'Keep total solution volume constant across runs so the rate graph (1/t vs concentration or T) stays accurate.',
      'Start the stopwatch the exact moment acid is poured in and stop immediately when the × disappears.',
    ],
    hi: [
      'हर बार क्रॉस (×) के निशान को एक ही ऊँचाई और समान रोशनी में देखें।',
      'अभिक्रिया दर (1/t) का सही ग्राफ पाने के लिए कुल विलयन आयतन हर परीक्षण में समान रखें।',
      'अम्ल मिलाते ही स्टॉपवॉच चालू करें और क्रॉस (×) गायब होते ही तुरंत बंद करें।',
    ],
  },

  // ===== PHYSICS =====
  ohms_law: {
    gu: [
      'એમીટર હંમેશા શ્રેણીમાં (series) અને વોલ્ટમીટર હંમેશા સમાંતર (parallel) જોડો — બંનેના + અને − ટર્મિનલ ખાસ તપાસો.',
      'રિઓસ્ટેટથી વોલ્ટેજ ધીમે-ધીમે વધારો અને રીડિંગ લીધા પછી તરત સ્વિચ (K) બંધ રાખો જેથી તાર ગરમ થઈ R ન બદલાય.',
      'V vs I ગ્રાફનો ઢાળ (ΔV/ΔI) સીધો અવરોધ R આપે છે — નાની ઝીરો એરર હોય તો રીડિંગમાંથી બાદ કરો.',
    ],
    en: [
      'Always connect Ammeter in series and Voltmeter in parallel, matching + and − terminals with the battery.',
      'Close the key only while reading to avoid Joule heating of the resistance wire (which changes R).',
      'Subtract any zero error before plotting; the slope of the straight-line V vs I graph equals R (Ω).',
    ],
    hi: [
      'ऐमीटर को हमेशा श्रेणीक्रम (series) में और वोल्टमीटर को समानांतर (parallel) में सही +/− ध्रुवों के साथ जोड़ें।',
      'तार गर्म न हो और R स्थिर रहे, इसलिए रीडिंग लेने के तुरंत बाद कुंजी (K) बंद कर दें।',
      'शून्यांक त्रुटि (zero error) घटाकर ग्राफ बनाएँ; V vs I ग्राफ की ढाल (slope) प्रतिरोध R देती है।',
    ],
  },
  meter_bridge: {
    gu: [
      'જોકી (jockey) ને તાર પર ઘસશો નહીં — ફક્ત હળવેથી અડાડીને નલ પોઇન્ટ (zero deflection) શોધો.',
      'બેલેન્સ લંબાઈ l હંમેશા 35–65 cm ની વચ્ચે આવે તેવું જાણીતું અવરોધ (R) પસંદ કરો — એનાથી ભૂલ સૌથી ઓછી થાય છે.',
      'સૂત્રમાં X = R·(100−l)/l માં R ને ઓળખવામાં ભૂલ ન કરો: જે ખાનામાં R હોય તેની સામે l લેવી.',
    ],
    en: [
      'Tap the jockey gently along the wire — never slide it, or the wire cross-section becomes uneven.',
      'Pick known resistance R so the null point l stays near the middle (35–65 cm) to minimize end error.',
      'Swap known/unknown gaps once and take the mean; match l with the gap directly opposite it.',
    ],
    hi: [
      'जॉकी को तार पर रगड़ें नहीं — हल्के से छूकर शून्य विक्षेप (null point) खोजें।',
      'अंत्य त्रुटि कम करने के लिए ज्ञात प्रतिरोध R ऐसा चुनें कि l मध्य (35–65 cm) के पास आए।',
      'दोनों गैप बदलकर औसत लें और X = R·(100−l)/l में l की दिशा सही रखें।',
    ],
  },
  potentiometer_emf: {
    gu: [
      'પ્રાઇમરી બેટરીનું EMF હંમેશા ટેસ્ટ સેલ E₁ અને E₂ કરતાં વધારે હોવું જોઈએ, નહીંતર નલ પોઇન્ટ નહીં મળે.',
      'બંને બેટરીઓના ધન (+) ટર્મિનલ એક જ છેડે (A) જોડાયેલા હોવા જોઈએ.',
      'સંતુલન લંબાઈ l₁ અને l₂ માટે E₁/E₂ = l₁/l₂ વાપરતી વખતે રિઓસ્ટેટની સ્થિતિ બદલશો નહીં.',
    ],
    en: [
      'The driver battery EMF must exceed both test cells (E₁, E₂), otherwise no null point will appear.',
      'Connect the positive (+) terminals of all cells together to the same starting end (A).',
      'Keep the rheostat setting fixed while taking both l₁ and l₂ so potential gradient stays constant.',
    ],
    hi: [
      'प्राथमिक बैटरी का EMF दोनों परीक्षण सेलों से अधिक होना चाहिए, तभी संतुलन बिंदु मिलेगा।',
      'सभी सेलों के धनात्मक (+) टर्मिनल एक ही प्रारंभिक सिरे (A) पर जोड़ें।',
      'l₁ और l₂ लेते समय रियोस्टैट की स्थिति न बदलें, ताकि विभव प्रवणता समान रहे।',
    ],
  },
  prism_deviation: {
    gu: [
      'પ્રિઝમની આઉટલાઇન હંમેશા પેન્સિલથી કાગળ પર દોરી લો, જેથી જો પ્રિઝમ સહેજ ખસે તો તરત પાછો મૂકી શકાય.',
      'આપાતકોણ i હંમેશા 35° થી 60° વચ્ચે 5° ના અંતરે લો અને બધી પિન સીધી ઊભી રાખો.',
      'i vs δ ગ્રાફના સૌથી નીચા બિંદુએ ન્યૂનતમ વિચલન Dm મળે છે; ત્યાં i = e થાય છે.',
    ],
    en: [
      'Trace the prism outline firmly on paper so you can align it back accurately if bumped.',
      'Measure incidence angles from 35° to 60° in 5° steps, keeping all four pins vertical.',
      'Minimum deviation (Dm) sits at the lowest trough of the smooth i vs δ curve (where i = e).',
    ],
    hi: [
      'कागज पर प्रिज्म की बाहरी रेखा बना लें, ताकि हिलने पर उसे ठीक उसी स्थान पर रखा जा सके।',
      'आपतन कोण (i) 35° से 60° के बीच 5° के अंतर से लें और सभी पिन सीधे ऊर्ध्वाधर रखें।',
      'i vs δ ग्राफ के सबसे निचले बिंदु पर न्यूनतम विचलन (Dm) मिलता है, जहाँ i = e होता है।',
    ],
  },
  pn_junction_diode: {
    gu: [
      'ફોરવર્ડ બાયસમાં (p→+, n→−) મિલી-એમીટર (mA) અને રિવર્સ બાયસમાં માઇક્રો-એમીટર (µA) વાપરો — એમાં સૌથી વધુ કન્ફ્યુઝન થાય છે!',
      'સિલિકોન ડાયોડ માટે knee voltage ~0.7V અને જર્મેનિયમ માટે ~0.3V આવે છે.',
      'વોલ્ટમીટરની રેન્જ ફોરવર્ડમાં 0–1V/3V અને રિવર્સમાં 0–10V/30V રાખો.',
    ],
    en: [
      'Use a milliammeter (mA) for Forward Bias and a microammeter (µA) for Reverse Bias — do not swap them!',
      'Expect knee voltage near ~0.7 V for Silicon and ~0.3 V for Germanium diodes.',
      'Always double-check polarity: Forward is p→+ / n→−; Reverse is p→− / n→+.',
    ],
    hi: [
      'अग्र बायस (Forward) में मिली-ऐमीटर (mA) और पश्च बायस (Reverse) में माइक्रो-ऐमीटर (µA) का उपयोग करें।',
      'सिलिकॉन डायोड का नी-वोल्टेज (knee voltage) ~0.7 V और जर्मेनियम का ~0.3 V होता है।',
      'ध्रुवता हमेशा जांचें: Forward में p→+/n→− और Reverse में p→−/n→+।',
    ],
  },
  meter_bridge_series_parallel: {
    gu: [
      'પહેલાં બંને કોઇલ r₁ અને r₂ ના અલગ-અલગ અવરોધ માપો, પછી જ તેમને શ્રેણી (r₁+r₂) કે સમાંતર (r₁r₂/(r₁+r₂)) માં જોડો.',
      'શ્રેણી જોડાણમાં કુલ અવરોધ વધે છે અને સમાંતર જોડાણમાં સૌથી નાના અવરોધ કરતાં પણ ઓછો થાય છે — તરત જવાબ તપાસી શકો છો.',
      'જોકી તાર પર ઘસશો નહીં અને બંને વખતે નલ પોઇન્ટ 35–65 cm વચ્ચે રહે તેવો જાણીતો અવરોધ R પસંદ કરો.',
    ],
    en: [
      'Measure r₁ and r₂ individually first, then connect them in series (Rs = r₁ + r₂) or parallel (Rp = r₁r₂ / (r₁ + r₂)).',
      'Quick sanity check: Rs must be greater than both coils, while Rp must be smaller than the smallest coil.',
      'Never drag the jockey along the wire; pick known R so the balance length stays within 35–65 cm.',
    ],
    hi: [
      'पहले दोनों तारों r₁ व r₂ का अलग-अलग प्रतिरोध निकालें, फिर श्रेणी (r₁+r₂) या समानांतर (r₁r₂/(r₁+r₂)) संयोजन जोड़ें।',
      'त्वरित जाँच: Rs दोनों से बड़ा और Rp सबसे छोटे प्रतिरोध से भी कम आना चाहिए।',
      'जॉकी को तार पर न रगड़ें और संतुलन लंबाई 35–65 cm के बीच रखें।',
    ],
  },
  galvanometer_resistance: {
    gu: [
      'અર્ધ-વિકેપન (half-deflection) રીતમાં પહેલાં શંટ S ખુલ્લો રાખીને મોટા R થી સમગ્ર ડિફ્લેક્શન θ મેળવો (જેમ કે 20 કે 30 કાપા).',
      'પછી S બંધ કરી ફક્ત S બદલીને ડિફ્લેક્શન બરાબર θ/2 લાવો — ત્યારે G ≈ R·S / (R − S) થાય છે.',
      'જો R ≫ S હોય તો G લગભગ S બરાબર જ આવે છે; ધ્યાન રાખો કે આ પ્રયોગમાં θ બેકી સંખ્યામાં લો તો θ/2 સરળ પડે.',
    ],
    en: [
      'In the half-deflection method, keep shunt key K₂ open first and adjust high resistance R to get an even full-scale reading θ.',
      'Close K₂ and tune shunt S (without touching R) until deflection drops exactly to θ/2, then compute G = RS / (R − S).',
      'When R ≫ S, G is very close to S — use that as a fast error check during the practical.',
    ],
    hi: [
      'अर्ध-विक्षेप विधि में पहले कुंजी K₂ खुली रखकर उच्च प्रतिरोध R से सम संख्या वाला विक्षेप θ (जैसे 20 या 30) प्राप्त करें।',
      'अब R को बिना बदले K₂ बंद करें और शंट S से विक्षेप ठीक θ/2 लाएँ; सूत्र G = RS / (R − S) से गणना करें।',
      'यदि R ≫ S हो तो G का मान लगभग S के बराबर आता है — यह त्वरित जाँच है।',
    ],
  },
  galvanometer_to_voltmeter: {
    gu: [
      'ગેલ્વેનોમીટરને વોલ્ટમીટર બનાવવા માટે મોટો અવરોધ R હંમેશા તેની સાથે શ્રેણીમાં (series) જોડાય છે.',
      'સૂત્ર R = (V / Ig) − G માં Ig = n·k (કુલ કાપા × figure of merit) હંમેશા એમ્પિયરમાં (A) મૂકો.',
      'ચકાસણી વખતે બનાવેલું વોલ્ટમીટર અને સ્ટાન્ડર્ડ વોલ્ટમીટર બંને સમાંતરમાં જોડીને તફાવત (V₁ − V₂) નોંધો.',
    ],
    en: [
      'To convert a galvanometer into a voltmeter, always connect a HIGH resistance R in SERIES: R = (V / Ig) − G.',
      'Convert full-scale current Ig = n·k strictly into amperes (A) before substituting into the formula.',
      'For verification, connect your converted voltmeter and the standard voltmeter in parallel across the same supply.',
    ],
    hi: [
      'गैल्वेनोमीटर को वोल्टमीटर बनाने के लिए हमेशा उच्च प्रतिरोध R श्रेणीक्रम (series) में जोड़ें: R = (V / Ig) − G।',
      'सूत्र में पूर्ण स्केल धारा Ig = n·k को हमेशा ऐम्पियर (A) में बदलकर रखें।',
      'सत्यापन के लिए निर्मित वोल्टमीटर और मानक वोल्टमीटर को समानांतर में जोड़कर तुलना करें।',
    ],
  },
  galvanometer_to_ammeter: {
    gu: [
      'ગેલ્વેનોમીટરને એમીટર બનાવવા માટે બહુ નાનો અવરોધ (શંટ S) તેની સાથે સમાંતરમાં (parallel) જોડાય છે — વોલ્ટમીટરથી ઊલટું!',
      'સૂત્ર S = (Ig · G) / (I − Ig) માં I (નવી રેન્જ) અને Ig બંને એક જ એકમમાં (A અથવા mA) રાખો.',
      'શંટ તારની લંબાઈ l = (S · πr²) / ρ ગણીને તારના છેડા કડક રીતે બાંધો જેથી કોન્ટેક્ટ એરર ન આવે.',
    ],
    en: [
      'To convert a galvanometer into an ammeter, connect a very LOW shunt resistance S in PARALLEL: S = (Ig · G) / (I − Ig).',
      'Keep I (target range) and Ig in identical units (both A or both mA) — mixing them is the #1 mistake.',
      'Tighten the shunt wire clamps firmly because loose contacts easily exceed the tiny shunt value S.',
    ],
    hi: [
      'गैल्वेनोमीटर को ऐमीटर बनाने के लिए अत्यंत कम प्रतिरोध वाला शंट S समानांतर (parallel) में जोड़ें।',
      'सूत्र S = (Ig · G) / (I − Ig) में I और Ig दोनों एक ही मात्रक (A या mA) में रखें।',
      'शंट तार के सिरे मजबूती से कसें, क्योंकि ढीला संपर्क छोटे S मान में बड़ी त्रुटि पैदा करता है।',
    ],
  },
  potentiometer_internal_res: {
    gu: [
      'l₁ હંમેશા ખુલ્લા પરિપથ (open circuit, K₂ open) માટે અને l₂ બંધ પરિપથ (K₂ closed with R) માટે લો — એટલે l₁ હંમેશા l₂ કરતાં મોટી જ આવશે.',
      'સૂત્ર r = R · (l₁ − l₂) / l₂ માં ક્યારેય l₁ અને l₂ અદલાબદલી ન કરો.',
      'ટેસ્ટ સેલ બહુ વાર બંધ રાખશો તો તેનું EMF ઘટી જાય છે — K₂ ફક્ત રીડિંગ લેતી વખતે જ થોડી સેકન્ડ માટે બંધ કરો.',
    ],
    en: [
      'Always record l₁ with K₂ open (open circuit) and l₂ with K₂ closed across R — so l₁ must always be greater than l₂.',
      'Double-check the ratio r = R · (l₁ − l₂) / l₂ so you do not swap l₁ and l₂.',
      'Close K₂ only briefly while locating l₂ so the test cell does not polarize or drain.',
    ],
    hi: [
      'K₂ खुला रखकर l₁ और R के साथ K₂ बंद रखकर l₂ मापें — इसलिए l₁ हमेशा l₂ से बड़ा आना चाहिए।',
      'सूत्र r = R · (l₁ − l₂) / l₂ में l₁ व l₂ को आपस में न बदलें।',
      'सेल का EMF स्थिर रखने के लिए K₂ को केवल रीडिंग लेते समय थोड़ी देर ही बंद करें।',
    ],
  },
  sonometer_frequency: {
    gu: [
      'કાગળનો નાનો ટુકડો (rider) બંને બ્રિજની બરાબર વચ્ચે મૂકો; જ્યારે ટ્યૂનિંગ ફોર્ક સાથે અનુનાદ (resonance) થાય ત્યારે rider કૂદીને નીચે પડી જાય છે.',
      'તાર પર તણાવ T = M·g બરાબર મૂકો (દળ M ને kg માં લેવાનું ભૂલશો નહીં!).',
      'દરેક વખતે ચકાસો કે l × f અથવા l²/M અચળ આવે છે કે નહીં — તેનાથી તરત રીડિંગની ચોકસાઈ ખબર પડે છે.',
    ],
    en: [
      'Place a tiny V-shaped paper rider exactly midway between the two bridges; resonance occurs when it flutters and falls off.',
      'Convert hanging mass M into kilograms before computing tension T = M·g.',
      'Verify constancy: l² / M (constant frequency) or f × l (constant tension) should stay nearly the same across trials.',
    ],
    hi: [
      'दोनों ब्रिजों के ठीक बीच कागज़ की छोटी राइडर रखें; अनुनाद (resonance) पर वह हिलकर नीचे गिर जाती है।',
      'तनाव T = M·g निकालने से पहले द्रव्यमान M को किलोग्राम (kg) में अवश्य बदलें।',
      'जाँच के लिए देखें कि l² / M (या स्थिर तनाव पर f × l) हर रीडिंग में लगभग समान आए।',
    ],
  },
  convex_lens_focal_length: {
    gu: [
      'કાર્ટેઝિયન સાઇન કન્વેન્શન ખાસ યાદ રાખો: વસ્તુ-અંતર u હંમેશા ઋણ (−) અને સાચા પ્રતિબિંબનું v ધન (+) લેવું.',
      'લેન્સની કેન્દ્રલંબાઈ f ધન (+) આવશે; જો બહિર્ગોળ લેન્સ માટે ઋણ આવે તો તરત સમજી લો કે સાઇનમાં ભૂલ છે.',
      'લંબન (parallax) દૂર કરતી વખતે આંખને ડાબે-જમણે હલાવી જુઓ — જો બંને સોય એકસાથે ખસે તો જ સાચું સ્થાન મળ્યું છે.',
    ],
    en: [
      'Follow Cartesian sign convention strictly: object distance u is negative (−) and real image distance v is positive (+).',
      'A convex lens always gives a POSITIVE focal length f from 1/f = 1/v − 1/u; a negative result means a sign error.',
      'Remove parallax carefully by shifting your eye left and right — tip of image and needle must stay locked together.',
    ],
    hi: [
      'चिह्न परिपाटी याद रखें: वस्तु दूरी u हमेशा ऋणात्मक (−) और वास्तविक प्रतिबिंब दूरी v धनात्मक (+) होती है।',
      'उत्तल लेंस की फोकस दूरी f हमेशा धनात्मक (+) आती है (1/f = 1/v − 1/u)।',
      'आँख को दाएँ-बाएँ हिलाकर लंबन (parallax) पूरी तरह दूर करने के बाद ही स्थिति नोट करें।',
    ],
  },
  concave_mirror_focal_length: {
    gu: [
      'અંતર્ગોળ અરીસામાં u અને v બંને ઋણ (−) આવે છે (સાચું પ્રતિબિંબ અરીસાની સામે જ બને છે), એટલે f પણ ઋણ (−) આવશે!',
      'સૂત્ર 1/f = 1/v + 1/u છે — અહીં પ્લસ (+) આવે છે, લેન્સની જેમ માઇનસ (−) નહીં! એમાં સૌથી વધુ કન્ફ્યુઝન થાય છે.',
      'પહેલાં દૂરની બારી/વૃક્ષનું સ્પષ્ટ પ્રતિબિંબ મેળવીને અંદાજિત f જાણી લો, પછી u > 2f થી રીડિંગ શરૂ કરો.',
    ],
    en: [
      'Use the MIRROR formula 1/f = 1/v + 1/u (PLUS sign, unlike the lens formula!) — the #1 exam confusion.',
      'For a real inverted image, u, v, and f are ALL negative (−) under Cartesian sign convention.',
      'First estimate rough f using a distant window/object, then start bench readings beyond 2f.',
    ],
    hi: [
      'दर्पण सूत्र 1/f = 1/v + 1/u लगाएँ (इसमें + चिह्न होता है, लेंस की तरह − नहीं!)।',
      'वास्तविक प्रतिबिंब के लिए u, v और f तीनों ऋणात्मक (−) होते हैं।',
      'पहले दूर की वस्तु से अनुमानित f निकाल लें, फिर 2f से अधिक दूरी पर रीडिंग शुरू करें।',
    ],
  },
  convex_mirror_focal_length: {
    gu: [
      'બહિર્ગોળ અરીસો હંમેશા આભાસી પ્રતિબિંબ બનાવે છે, એટલે તેનું f સીધું નથી મપાતું — તેની આગળ બહિર્ગોળ લેન્સ મૂકીને પ્રયોગ થાય છે.',
      'જ્યારે લેન્સથી બનતું પ્રતિબિંબ અરીસાના વક્રતાકેન્દ્ર C પર પડે ત્યારે જ કિરણો પાછા ફરે છે અને વસ્તુ પાસે ઊલટું પ્રતિબિંબ મળે છે.',
      'અરીસો અને પ્રતિબિંબ-સોય વચ્ચેનું અંતર = વક્રતાત્રિજ્યા R; પછી f = R / 2 (ધન +).',
    ],
    en: [
      'A convex mirror forms only virtual images, so you need an auxiliary convex lens to find its radius of curvature R.',
      'When rays hit the mirror normally, an inverted image forms right on the object needle — distance from mirror to screen position equals R.',
      'Compute f = R / 2 (positive for a convex mirror); never measure R from the lens instead of the mirror!',
    ],
    hi: [
      'उत्तल दर्पण केवल आभासी प्रतिबिंब बनाता है, इसलिए इसकी फोकस दूरी सहायक उत्तल लेंस की मदद से निकाली जाती है।',
      'जब उल्टा प्रतिबिंब वस्तु पर ही बने, तो दर्पण से प्रतिबिंब-स्थिति की दूरी R होती है (लेंस से नहीं)।',
      'अंत में f = R / 2 (धनात्मक) निकालें।',
    ],
  },
  concave_lens_focal_length: {
    gu: [
      'અંતર્ગોળ લેન્સ આભાસી પ્રતિબિંબ બનાવે છે, એટલે પહેલાં બહિર્ગોળ લેન્સ L₁ થી સાચું પ્રતિબિંબ I₁ મેળવો (તે L₂ માટે આભાસી વસ્તુ બને છે).',
      'L₂ મૂક્યા પછી પ્રતિબિંબ દૂર ખસે છે (I₂); અંતર્ગોળ લેન્સ માટે u = +d(L₂, I₁) અને v = +d(L₂, I₂) બંને ધન (+) થાય છે!',
      '1/f = 1/v − 1/u પરથી અંતર્ગોળ લેન્સની કેન્દ્રલંબાઈ f હંમેશા ઋણ (−) જ આવવી જોઈએ.',
    ],
    en: [
      'Because a concave lens diverges light, form a real image I₁ with a convex lens first — I₁ acts as the virtual object for L₂.',
      'With L₂ placed between L₁ and I₁, BOTH u (L₂→I₁) and v (L₂→I₂) are positive (+) in the direction of incident light.',
      'Apply 1/f = 1/v − 1/u — the focal length f of a concave lens must always come out NEGATIVE (−).',
    ],
    hi: [
      'अवतल लेंस अपसारी है, इसलिए पहले उत्तल लेंस से वास्तविक प्रतिबिंब I₁ बनाएँ जो L₂ के लिए आभासी वस्तु बनता है।',
      'अवतल लेंस L₂ के लिए u (L₂→I₁) और v (L₂→I₂) दोनों धनात्मक (+) होते हैं।',
      '1/f = 1/v − 1/u से अवतल लेंस की फोकस दूरी f हमेशा ऋणात्मक (−) आनी चाहिए।',
    ],
  },
  glass_slab_refractive_index: {
    gu: [
      'ટ્રાવેલિંગ માઇક્રોસ્કોપથી હંમેશા એક જ દિશામાં સ્ક્રૂ ફેરવીને રીડિંગ લો જેથી backlash error ટાળી શકાય.',
      'ત્રણેય રીડિંગ યાદ રાખો: R₁ (સીધું નિશાન), R₂ (સ્લેબ મૂકીને નિશાન), R₃ (સ્લેબની ઉપર લાકડાનો ભૂકો/લાયકોપોડિયમ).',
      'સૂત્ર μ = (R₃ − R₁) / (R₃ − R₂) વાપરો — હંમેશા μ ≈ 1.48 થી 1.55 (કાચ માટે) આવવું જોઈએ.',
    ],
    en: [
      'Turn the traveling microscope screw in ONE direction only when approaching focus to avoid backlash error.',
      'Keep the three readings straight: R₁ (bare mark), R₂ (mark viewed through slab), R₃ (powder/lycopodium on top surface).',
      'Calculate μ = (R₃ − R₁) / (R₃ − R₂); for ordinary glass expect μ around 1.48–1.55.',
    ],
    hi: [
      'बैकलैश त्रुटि से बचने के लिए ट्रैवलिंग माइक्रोस्कोप के स्क्रू को हमेशा एक ही दिशा में घुमाएँ।',
      'तीनों रीडिंग याद रखें: R₁ (सीधा निशान), R₂ (स्लैब के भीतर से निशान), R₃ (ऊपरी सतह पर पाउडर)।',
      'सूत्र μ = (R₃ − R₁) / (R₃ − R₂) से काँच के लिए μ लगभग 1.48–1.55 आना चाहिए।',
    ],
  },
  liquid_refractive_index: {
    gu: [
      'પહેલાં ફક્ત બહિર્ગોળ લેન્સ અરીસા પર મૂકીને તેની કેન્દ્રલંબાઈ f મેળવો, પછી લેન્સ-અરીસા વચ્ચે પ્રવાહીનું ટીપું મૂકીને સંયુક્ત F માપો.',
      'સંયુક્ત લેન્સમાંથી પ્રવાહીના સમતલ-અંતર્ગોળ લેન્સની 1/f_liq = 1/F − 1/f પરથી f_liq (ઋણ) મળશે.',
      'સૂત્ર μ = 1 + (R / |f_liq|) અથવા μ = 1 + |R / f_liq| માં R એ લેન્સની નીચેની સપાટીની વક્રતાત્રિજ્યા છે; પાણી માટે μ ≈ 1.33 આવે છે.',
    ],
    en: [
      'First measure focal length f of the convex lens alone on the plane mirror, then add a few drops of liquid underneath to measure combined F.',
      'Find liquid lens focal length from 1/f_liq = 1/F − 1/f (f_liq comes out negative since it is plano-concave).',
      'Use μ = 1 + R / |f_liq| where R is the lens radius of curvature; for water expect μ ≈ 1.33.',
    ],
    hi: [
      'पहले समतल दर्पण पर केवल उत्तल लेंस की फोकस दूरी f निकालें, फिर नीचे द्रव डालकर संयुक्त F मापें।',
      '1/f_liq = 1/F − 1/f से समतल-अवतल द्रव लेंस की ऋणात्मक फोकस दूरी f_liq निकालें।',
      'सूत्र μ = 1 + R / |f_liq| से पानी का अपवर्तनांक लगभग 1.33 आना चाहिए।',
    ],
  },
  zener_diode: {
    gu: [
      'ઝેનર ડાયોડ હંમેશા રિવર્સ બાયસમાં (p→−, n→+) જ વોલ્ટેજ રેગ્યુલેટર તરીકે વપરાય છે — એમાં ખાસ ધ્યાન રાખો!',
      'બ્રેકડાઉન વોલ્ટેજ (Vz) પછી કરંટ ઝડપથી વધે છતાં વોલ્ટેજ લગભગ અચળ રહે છે — એ જ ઝેનરનો મુખ્ય ગુણ છે.',
      'સિરીઝમાં સુરક્ષા અવરોધ (Rs) મૂક્યા વગર સીધો સપ્લાય ક્યારેય ન આપો, નહીંતર ડાયોડ બળી શકે છે.',
    ],
    en: [
      'A Zener diode always operates as a voltage regulator in REVERSE bias (p→−, n→+) — do not reverse this!',
      'Beyond Zener breakdown voltage Vz, voltage across the diode stays nearly constant even as reverse current rises sharply.',
      'Always keep a current-limiting series resistor Rs in the circuit to prevent overheating the diode.',
    ],
    hi: [
      'जेनर डायोड हमेशा पश्च बायस (Reverse: p→−, n→+) में ही वोल्टेज नियामक (regulator) की तरह कार्य करता है।',
      'ब्रेकडाउन वोल्टेज Vz के बाद धारा तेजी से बढ़ती है लेकिन वोल्टेज लगभग स्थिर रहता है।',
      'डायोड की सुरक्षा के लिए श्रेणीक्रम में सीमित प्रतिरोध Rs अवश्य लगाए रखें।',
    ],
  },
  logic_gates: {
    gu: [
      'AND, OR, NOT મૂળભૂત ગેટ છે; NAND અને NOR ને સાર્વત્રિક (universal) ગેટ કહેવાય છે કારણ કે તેમનાથી કોઈપણ ગેટ બનાવી શકાય.',
      'ટ્રુથ ટેબલ લખતી વખતે 1 = HIGH (+5V / LED ચાલુ) અને 0 = LOW (0V / LED બંધ) સતત એકસરખું રાખો.',
      'XOR માં બંને ઇનપુટ અલગ હોય ત્યારે જ 1 મળે છે; XNOR માં બંને સરખા હોય ત્યારે 1 મળે છે — બંનેમાં કન્ફ્યુઝ ન થાઓ.',
    ],
    en: [
      'AND, OR, and NOT are basic gates; NAND and NOR are universal gates that can implement any Boolean function.',
      'Stay consistent with logic levels: 1 = HIGH (+5V / LED ON) and 0 = LOW (0V / LED OFF) across the truth table.',
      'Quick distinction: XOR outputs 1 when inputs DIFFER; XNOR outputs 1 when inputs MATCH.',
    ],
    hi: [
      'AND, OR और NOT मूल गेट हैं; NAND व NOR सार्वत्रिक (universal) गेट कहलाते हैं।',
      'सत्यता सारणी (truth table) में 1 = HIGH (+5V / LED चालू) और 0 = LOW (0V / LED बंद) एकसमान रखें।',
      'सरल पहचान: XOR में अलग इनपुट पर 1 और XNOR में समान इनपुट पर 1 मिलता है।',
    ],
  },
  p12_semiconductors: {
    gu: [
      'N-type માં બહુમતી વાહક ઇલેક્ટ્રોન (પંચસંયોજક અશુદ્ધિ: P/As/Sb) અને P-type માં હોલ (ત્રિસંયોજક: B/Al/Ga) હોય છે.',
      'તાપમાન વધતાં અર્ધવાહકનો અવરોધ ઘટે છે અને વાહકતા વધે છે — ધાતુઓથી બરાબર ઊલટું!',
      'રેક્ટિફાયરમાં હાફ-વેવમાં 1 ડાયોડ (ripple વધારે) અને ફૂલ-વેવમાં 2 કે 4 (બ્રિજ) ડાયોડ વપરાય છે.',
    ],
    en: [
      'N-type uses pentavalent dopants (P, As, Sb; majority = electrons); P-type uses trivalent dopants (B, Al, Ga; majority = holes).',
      'As temperature rises, semiconductor resistance DROPS and conductivity rises — opposite to metals.',
      'Remember rectifier basics: half-wave uses 1 diode (output freq = f), full-wave uses 2/4 diodes (output freq = 2f).',
    ],
    hi: [
      'N-प्रकार में पंचसंयोजी अशुद्धि (P, As, Sb; बहुसंख्यक इलेक्ट्रॉन) और P-प्रकार में त्रिसंयोजी (B, Al, Ga; बहुसंख्यक होल) होती है।',
      'तापमान बढ़ने पर अर्धचालक का प्रतिरोध घटता और चालकता बढ़ती है (धातुओं के विपरीत)।',
      'अर्ध-तरंग दिष्टकारी में 1 डायोड (आउटपुट आवृत्ति f) और पूर्ण-तरंग में 2 या 4 डायोड (2f) लगते हैं।',
    ],
  },
};

const DUAL_NATURE_NOTES: TrilingualNoteSet = {
  gu: [
    'આઇન્સ્ટાઇન સમીકરણ: K_max = eV₀ = hν − φ₀ — ફક્ત આવૃત્તિ (ν) વધારવાથી stopping potential V₀ વધે છે, તીવ્રતા (intensity) થી નહીં!',
    'તીવ્રતા વધારવાથી ફક્ત ફોટોઇલેક્ટ્રિક કરંટ (સંતૃપ્ત પ્રવાહ) વધે છે; V₀ અને K_max બદલાતા નથી.',
    'ગણતરી કરતી વખતે eV ને જૂલમાં ફેરવવા 1.6×10⁻¹⁹ વડે ગુણો; h·c ≈ 1240 eV·nm શોર્ટકટ બહુ ઉપયોગી છે.',
  ],
  en: [
    "Einstein's equation: K_max = eV₀ = hν − φ₀ — stopping potential V₀ depends on frequency (ν), NOT intensity.",
    'Increasing light intensity increases only the photoelectric (saturation) current, leaving V₀ unchanged.',
    'Use shortcut hc ≈ 1240 eV·nm for quick checks and convert eV ↔ J using 1.6 × 10⁻¹⁹.',
  ],
  hi: [
    'आइंस्टीन समीकरण: K_max = eV₀ = hν − φ₀ — निरोधी विभव V₀ केवल आवृत्ति (ν) पर निर्भर करता है, तीव्रता पर नहीं।',
    'तीव्रता बढ़ाने से केवल संतृप्त प्रकाश-विद्युत धारा बढ़ती है; V₀ वही रहता है।',
    'त्वरित गणना के लिए hc ≈ 1240 eV·nm और 1 eV = 1.6×10⁻¹⁹ J याद रखें।',
  ],
};

const ATOMS_NOTES: TrilingualNoteSet = {
  gu: [
    'બોહ્રના મોડેલમાં ઊર્જા Eₙ = −13.6 / n² eV (ઋણ ચિહ્ન એટલે ઇલેક્ટ્રોન ન્યુક્લિયસ સાથે બંધાયેલો છે).',
    'શ્રેણીઓ યાદ રાખો: Lyman (UV, n₁=1), Balmer (દૃશ્ય/Visible, n₁=2), Paschen (IR, n₁=3).',
    '1/λ = R·(1/n₁² − 1/n₂²) માં હંમેશા n₁ < n₂ મૂકો — નહીંતર λ ઋણ આવશે!',
  ],
  en: [
    'In the Bohr model, energy Eₙ = −13.6 / n² eV (negative sign means the electron is bound to the nucleus).',
    'Keep spectral series clear: Lyman (UV, n₁=1), Balmer (Visible, n₁=2), Paschen (IR, n₁=3).',
    'In Rydberg formula 1/λ = R(1/n₁² − 1/n₂²), always place the lower level as n₁ so λ stays positive.',
  ],
  hi: [
    'बोहर मॉडल में Eₙ = −13.6 / n² eV होती है (ऋण चिह्न बंधन को दर्शाता है)।',
    'स्पेक्ट्रल श्रेणियाँ: लाइमन (UV, n₁=1), बामर (दृश्य, n₁=2), पाश्चन (IR, n₁=3)।',
    'रिडबर्ग सूत्र 1/λ = R(1/n₁² − 1/n₂²) में हमेशा निम्न स्तर n₁ < n₂ रखें।',
  ],
};

const NUCLEI_NOTES: TrilingualNoteSet = {
  gu: [
    'દળ ક્ષતિ Δm = [Z·m_p + (A−Z)·m_n] − M_nucleus હંમેશા ધન (+) આવે છે; 1 u ≈ 931.5 MeV/c².',
    'બંધન ઊર્જા પ્રતિ ન્યુક્લિયોન (BE/A) ની મહત્તમ કિંમત Fe-56 (~8.75 MeV) પાસે હોય છે — એટલે તે સૌથી સ્થિર ન્યુક્લિયસ છે.',
    'અર્ધઆયુષ્ય T½ = 0.693 / λ અને સરેરાશ આયુષ્ય τ = 1 / λ — બંનેમાં 0.693 નો તફાવત ખાસ યાદ રાખો!',
  ],
  en: [
    'Mass defect Δm = [Z·m_p + (A−Z)·m_n] − M_nucleus is always positive; multiply by 931.5 MeV/u to get binding energy.',
    'Binding energy per nucleon (BE/A) peaks near Fe-56 (~8.75 MeV), making it the most stable nucleus.',
    'Do not confuse half-life T½ = 0.693 / λ with mean life τ = 1 / λ.',
  ],
  hi: [
    'द्रव्यमान क्षति Δm = [Z·m_p + (A−Z)·m_n] − M_nucleus हमेशा धनात्मक होती है; 1 u ≈ 931.5 MeV/c²।',
    'प्रति न्यूक्लिऑन बंधन ऊर्जा (BE/A) Fe-56 (~8.75 MeV) के पास अधिकतम होती है।',
    'अर्धआयु T½ = 0.693 / λ और माध्य आयु τ = 1 / λ में भ्रम न करें।',
  ],
};

PRACTICAL_KEY_NOTES.dual_nature = DUAL_NATURE_NOTES;
PRACTICAL_KEY_NOTES.p12_dual_nature = DUAL_NATURE_NOTES;
PRACTICAL_KEY_NOTES.atoms = ATOMS_NOTES;
PRACTICAL_KEY_NOTES.p12_atoms = ATOMS_NOTES;
PRACTICAL_KEY_NOTES.nuclei = NUCLEI_NOTES;
PRACTICAL_KEY_NOTES.p12_nuclei = NUCLEI_NOTES;


export function getFallbackKeyNotes(
  formula: string,
  precautions: string[],
  lang: 'gu' | 'en' | 'hi'
): string[] {
  const firstPrecaution = precautions[0] || '';
  const secondPrecaution = precautions[1] || '';
  if (lang === 'en') {
    return [
      formula ? `Verify formula & SI units before plugging values: ${formula}` : 'Check all SI units before calculating.',
      firstPrecaution ? `Avoid common mistake: ${firstPrecaution}` : 'Keep apparatus calibration and zero error checked first.',
      secondPrecaution ? `Remember during viva: ${secondPrecaution}` : 'Take at least 3 consistent readings and average them.',
    ];
  }
  if (lang === 'hi') {
    return [
      formula ? `मान रखने से पहले सूत्र व SI मात्रक जाँचें: ${formula}` : 'गणना से पहले सभी SI मात्रक अवश्य जाँचें।',
      firstPrecaution ? `आम गलती से बचें: ${firstPrecaution}` : 'प्रयोग शुरू करने से पहले शून्यांक त्रुटि (zero error) जाँचें।',
      secondPrecaution ? `वायवा के लिए याद रखें: ${secondPrecaution}` : 'कम से कम 3 एक समान रीडिंग लेकर औसत निकालें।',
    ];
  }
  return [
    formula ? `ગણતરી પહેલાં સૂત્ર અને SI એકમ ખાસ તપાસો: ${formula}` : 'ગણતરી પહેલાં બધા SI એકમો તપાસો.',
    firstPrecaution ? `સામાન્ય ભૂલ ટાળો: ${firstPrecaution}` : 'શરૂઆતમાં સાધનની ઝીરો એરર (zero error) જરૂર તપાસો.',
    secondPrecaution ? `વાઇવા માટે યાદ રાખો: ${secondPrecaution}` : 'ઓછામાં ઓછા 3 સમાન રીડિંગ લઈને સરેરાશ ગણો.',
  ];
}
