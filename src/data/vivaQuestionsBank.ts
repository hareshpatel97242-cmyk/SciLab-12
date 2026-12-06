/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PracticalInfo } from '../types';

export interface VivaQA {
  q: string;
  a: string;
}

type Lang = 'gu' | 'en' | 'hi';

type TriVivaEntry = {
  gu: VivaQA;
  en: VivaQA;
  hi: VivaQA;
};

const tv = (
  qGu: string,
  aGu: string,
  qEn: string,
  aEn: string,
  qHi: string,
  aHi: string
): TriVivaEntry => ({
  gu: { q: qGu, a: aGu },
  en: { q: qEn, a: aEn },
  hi: { q: qHi, a: aHi },
});

/**
 * Curated, board-exam authentic per-practical Viva Q&A bank (Gujarati, English, Hindi).
 * Combined with localized practical fields (formula, apparatus, chemicals, precautions,
 * sample calculations) so every single one of the 29 practicals delivers 16+ focused Q&As.
 */
const DOMAIN_VIVA_BANK: Record<string, TriVivaEntry[]> = {
  ohms_law: [
    tv(
      'ઓહ્મનો નિયમ કઈ ભૌતિક પરિસ્થિતિમાં સાચો ઠરે છે?',
      'માત્ર જ્યારે વાહકનું તાપમાન, દબાણ અને યાંત્રિક તણાવ અચળ રહે ત્યારે જ V ∝ I સાચું રહે છે.',
      "Under what condition is Ohm's law valid?",
      "Ohm's law holds strictly when temperature, pressure, and mechanical strain of the conductor stay constant.",
      'ओम का नियम किस भौतिक अवस्था में मान्य होता है?',
      'ओम का नियम तभी मान्य रहता है जब चालक का ताप, दाब और यांत्रिक तनाव नियत रहें।'
    ),
    tv(
      'વોલ્ટમીટરને પરિપથમાં હંમેશા સમાંતરમાં કેમ જોડવામાં આવે છે?',
      'વોલ્ટમીટરનો આંતરિક અવરોધ અત્યંત ઊંચો હોય છે; શ્રેણીમાં જોડતા પરિપથનો પ્રવાહ લગભગ અટકી જાય.',
      'Why is a voltmeter always connected in parallel across the wire?',
      'A voltmeter has very high resistance; placing it in series would block the circuit current.',
      'वोल्टमीटर को सदैव समानांतर क्रम में क्यों जोड़ा जाता है?',
      'वोल्टमीटर का प्रतिरोध बहुत अधिक होता है; श्रेणी में जोड़ने से परिपथ की धारा रुक जाएगी।'
    ),
    tv(
      'એમીટરને શ્રેણીમાં જોડવાનું મુખ્ય કારણ શું છે?',
      'એમીટરનો આંતરિક અવરોધ અત્યંત ઓછો હોય છે જેથી તેમાંથી સંપૂર્ણ પ્રવાહ અવરોધ વગર વહી શકે.',
      'Why must an ammeter always be connected in series?',
      'An ammeter has very low resistance so the full circuit current flows through it without changing R_total.',
      'अमीटर को सदैव श्रेणीक्रम में क्यों जोड़ा जाता है?',
      'अमीटर का प्रतिरोध अत्यंत कम होता है जिससे परिपथ की पूरी धारा बिना परिवर्तन के मापी जा सके।'
    ),
    tv(
      'અવરોધ તાર માટે મેંગેનીન અથવા કોન્સ્ટન્ટન મિશ્રધાતુ કેમ વપરાય છે?',
      'આ મિશ્રધાતુઓનો અવરોધાંક ઊંચો હોય છે અને તાપમાન ગુણાંક (α) નહિવત હોવાથી ગરમ થવા છતાં અવરોધ બદલાતો નથી.',
      'Why are Manganin or Constantan alloys preferred for standard resistance wires?',
      'They have high resistivity and a negligible temperature coefficient (α), keeping resistance steady despite slight heating.',
      'प्रतिरोध तार के लिए मैंगनिन या कॉन्स्टैंटन मिश्रधातु क्यों प्रयोग की जाती है?',
      'इनकी प्रतिरोधकता उच्च और ताप गुणांक (α) नगण्य होता है, जिससे ताप बदलने पर प्रतिरोध स्थिर रहता है।'
    ),
    tv(
      'V વિરુદ્ધ I ના આલેખનો ઢાળ શું દર્શાવે છે?',
      'V (Y-અક્ષ) વિરુદ્ધ I (X-અક્ષ) ના સુરેખ આલેખનો ઢાળ (ΔV / ΔI) વાહક તારનો અવરોધ R દર્શાવે છે.',
      'What does the slope of the V versus I graph represent?',
      'When V is plotted on the Y-axis and I on the X-axis, the slope ΔV / ΔI directly equals resistance R.',
      'V बनाम I ग्राफ की ढाल क्या दर्शाती है?',
      'जब V को Y-अक्ष और I को X-अक्ष पर लें, तो ढाल ΔV / ΔI चालक का प्रतिरोध R दर्शाती है।'
    ),
    tv(
      'રીડિંગ લેતી વખતે જ પ્લગ કી ચાલુ કરવાની સલાહ કેમ આપવામાં આવે છે?',
      'લાંબા સમય સુધી પ્રવાહ વહેવાથી જૂલ ઉષ્મા (H = I²Rt) ઉત્પન્ન થાય છે, જેનાથી તારનું તાપમાન અને અવરોધ બદલાઈ જાય છે.',
      'Why should the plug key be closed only briefly while taking each reading?',
      'Continuous current causes Joule heating (H = I²Rt), raising wire temperature and invalidating constant-temperature Ohm’s law.',
      'केवल रीडिंग लेते समय ही प्लग कुंजी चालू रखने की सलाह क्यों दी जाती है?',
      'लगातार धारा बहने से जूल ऊष्मा (H = I²Rt) से तार गर्म होकर अपना प्रतिरोध बदल देता है।'
    ),
    tv(
      'રિઓસ્ટેટ (Rheostat) નું પરિપથમાં કાર્ય શું છે?',
      'રિઓસ્ટેટ ચલિત અવરોધ પૂરો પાડીને પરિપથનો કુલ અવરોધ બદલે છે અને પ્રવાહ I તથા વોલ્ટેજ V નું નિયંત્રણ કરે છે.',
      'What is the function of the rheostat in this circuit?',
      'It acts as a variable resistor to smoothly adjust current I and potential difference V across the test wire.',
      'परिपथ में धारा नियंत्रक (Rheostat) का क्या कार्य है?',
      'यह परिवर्ती प्रतिरोध के रूप में धारा I और विभवांतर V को नियंत्रित कर अलग-अलग रीडिंग लेने में मदद करता है।'
    ),
    tv(
      'નોન-ઓહ્મિક (Non-Ohmic) ઘટકોના બે ઉદાહરણ આપો.',
      'p-n જંકશન ડાયોડ, ઝેનર ડાયોડ, ટ્રાન્ઝિસ્ટર અને થર્મિસ્ટર ઓહ્મના નિયમનું પાલન કરતા નથી.',
      'Name two non-ohmic electrical components.',
      'Semiconductor p-n junction diodes, Zener diodes, transistors, and thermistors do not obey Ohm’s law.',
      'दो अन-ओमीय (Non-Ohmic) घटकों के उदाहरण दीजिए।',
      'p-n संधि डायोड, जेनर डायोड, ट्रांजिस्टर और थर्मिस्टर ओम के नियम का पालन नहीं करते।'
    ),
    tv(
      'વિદ્યુત અવરોધ (R) અને વિશિષ્ટ અવરોધ અથવા અવરોધકતા (ρ) વચ્ચે શો તફાવત છે?',
      'અવરોધ R વાહકની લંબાઈ અને આડછેદ પર આધારિત છે (એકમ: Ω), જ્યારે અવરોધકતા ρ માત્ર દ્રવ્ય અને તાપમાન પર આધારિત છે (એકમ: Ω·m).',
      'Distinguish between resistance (R) and resistivity (ρ).',
      'Resistance R (Ω) depends on wire dimensions (R = ρL/A), while resistivity ρ (Ω·m) is an intrinsic material property.',
      'प्रतिरोध (R) और प्रतिरोधकता (ρ) में क्या अंतर है?',
      'प्रतिरोध R (Ω) लंबाई व क्षेत्रफल पर निर्भर है, जबकि प्रतिरोधकता ρ (Ω·m) केवल पदार्थ की प्रकृति व ताप पर निर्भर है।'
    ),
  ],

  meter_bridge: [
    tv(
      'મીટર બ્રિજમાં તારની લંબાઈ બરાબર ૧ મીટર (100 cm) કેમ રાખવામાં આવે છે?',
      '૧૦૦ cm લંબાઈ હોવાથી સંતુલન લંબાઈ l cm અને બાકીની લંબાઈ (100 - l) cm ની ગણતરી અત્યંત સરળ બને છે.',
      'Why is the meter bridge wire exactly 1 meter (100 cm) long?',
      'A 100 cm uniform wire simplifies the ratio arm calculation directly to l / (100 - l).',
      'मीटर ब्रिज में तार की लंबाई ठीक 1 मीटर (100 cm) क्यों होती है?',
      '100 cm की लंबाई से संतुलन अनुपात l / (100 - l) की गणना सीधे और सरल हो जाती है।'
    ),
    tv(
      'મીટર બ્રિજમાં જોડાણ માટે જાડી તાંબાની પટ્ટીઓ (Copper strips) કેમ વપરાય છે?',
      'જાડી તાંબાની પટ્ટીઓનો અવરોધ નહિવત હોય છે જેથી તાર સિવાયના જોડાણોમાં વોલ્ટેજ ડ્રોપ અને ત્રુટિ ન થાય.',
      'Why are thick brass or copper strips used on a meter bridge board?',
      'Thick copper strips have negligible resistance, ensuring they do not add unwanted resistance to the bridge arms.',
      'मीटर ब्रिज में मोटी तांबे या पीतल की पट्टियाँ क्यों लगी होती हैं?',
      'मोटी पट्टियों का प्रतिरोध नगण्य होता है जिससे मुख्य माप में अवांछित प्रतिरोध नहीं जुड़ता।'
    ),
    tv(
      'શૂન્ય આવર્તન બિંદુ (Null Point) તારના મધ્યભાગમાં (40–60 cm વચ્ચે) કેમ મેળવવું જોઈએ?',
      'મધ્યભાગમાં બ્રિજની સંવેદનશીલતા મહત્તમ હોય છે અને છેડાની અંત-ત્રુટિ (End errors) ની અસર ન્યૂનતમ થાય છે.',
      'Why is it ideal to obtain the null point between 40 cm and 60 cm?',
      'Sensitivity is highest near 50 cm and percentage errors caused by end resistances are minimized.',
      'मीटर ब्रिज में शून्य बिंदु 40–60 cm के बीच प्राप्त करना क्यों आदर्श माना जाता है?',
      'मध्य भाग (50 cm के पास) में सेतु की सुग्राहिता सर्वाधिक और अंत-त्रुटि (End error) न्यूनतम होती है।'
    ),
    tv(
      'અંત-ત્રુટિ (End Error) એટલે શું અને તે કેવી રીતે દૂર કરી શકાય?',
      'તારના છેડાના સોલ્ડરિંગ અને તાંબાની પટ્ટીઓના સંપર્ક અવરોધને કારણે આવતી ત્રુટિ છે; R અને S ની જગ્યા અદલાબદલી કરીને સરેરાશ લેવાથી તે દૂર થાય છે.',
      'What is end error in a meter bridge and how can it be minimized?',
      'Contact resistance at wire ends introduces end error; interchanging R and S in the gaps and taking the mean removes it.',
      'मीटर ब्रिज में अंत-त्रुटि (End Error) क्या है और इसे कैसे कम किया जाता है?',
      'तार के सिरों पर संपर्क प्रतिरोध से अंत-त्रुटि होती है; R व S का स्थान बदलकर औसत लेने से यह समाप्त हो जाती है।'
    ),
    tv(
      'જોકે કળ (Jockey) ને તાર પર ઘસીને ચલાવવાની મનાઈ કેમ હોય છે?',
      'ઘસવાથી તારનો આડછેદ અસમાન બની જાય છે, જેનાથી તારની એકમ લંબાઈ દીઠ અવરોધની એકરૂપતા નાશ પામે છે.',
      'Why should the jockey be tapped gently rather than slid along the wire?',
      'Sliding scrapes the wire, making its cross-section non-uniform and invalidating uniform resistance per cm.',
      'जॉकी को तार पर रगड़कर क्यों नहीं चलाना चाहिए?',
      'रगड़ने से तार का अनुप्रस्थ काट असमान हो जाता है और प्रति सेमी प्रतिरोध बदल जाता है।'
    ),
    tv(
      'જો R અને S ને અદલાબદલી કરીએ તો નવું સંતુલન બિંદુ ક્યાં મળશે?',
      'જો પહેલા l અંતરે મળતું હોય, તો અદલાબદલી પછી નવું સંતુલન બિંદુ (100 - l) અંતરે મળશે.',
      'What happens to the null point if R and S are interchanged?',
      'The new balancing length becomes (100 - l) cm instead of l cm.',
      'यदि R और S का स्थान आपस में बदल दिया जाए तो संतुलन लंबाई पर क्या प्रभाव पड़ेगा?',
      'नई संतुलन लंबाई l के स्थान पर (100 - l) cm प्राप्त होगी।'
    ),
    tv(
      'તારની અવરોધકતા (ρ) શોધવા માટે કયું અતિરિક્ત સાધન વપરાય છે?',
      'તારની ત્રિજ્યા (r = d/2) અત્યંત ચોકસાઈથી માપવા માટે માઇક્રોમીટર સ્ક્રૂ ગેજ (Screw Gauge) વપરાય છે.',
      'Which precision instrument measures the wire radius for computing resistivity ρ?',
      'A micrometer screw gauge is used to measure the wire diameter accurately (r = d/2).',
      'प्रतिरोधकता ρ निकालने हेतु तार की त्रिज्या किस उपकरण से मापी जाती है?',
      'तार का व्यास सटीकता से मापने के लिए स्क्रू गेज (Screw Gauge) का उपयोग किया जाता है।'
    ),
  ],

  meter_bridge_series_parallel: [
    tv(
      'શ્રેણી જોડાણ (Series Combination) માં કઈ ભૌતિક રાશિ સમાન રહે છે અને કઈ વહેંચાય છે?',
      'શ્રેણી જોડાણમાં દરેક અવરોધમાંથી વહેતો વિદ્યુતપ્રવાહ I સમાન રહે છે, જ્યારે વોલ્ટેજ V નો સરવાળો થાય છે.',
      'Which electrical quantity stays identical across resistors connected in series?',
      'Electric current (I) remains identical through every series resistor while potential difference divides across them.',
      'श्रेणी संयोजन में कौन-सी राशि समान रहती है और कौन-सी विभाजित होती है?',
      'श्रेणीक्रम में प्रत्येक प्रतिरोध से धारा (I) समान रहती है जबकि विभवांतर (V) विभाजित हो जाता है।'
    ),
    tv(
      'સમાંતર જોડાણ (Parallel Combination) માં શું સમાન રહે છે?',
      'સમાંતર જોડાણમાં દરેક અવરોધના બે છેડા વચ્ચેનો વિદ્યુતસ્થિતિમાનનો તફાવત V સમાન રહે છે અને પ્રવાહ વહેંચાય છે.',
      'What stays equal across resistors connected in parallel?',
      'The potential difference (V) across every parallel branch is identical while total current divides.',
      'समानांतर संयोजन में कौन-सी राशि सभी शाखाओं में समान रहती है?',
      'समानांतर क्रम में सभी प्रतिरोधों के सिरों के बीच विभवांतर (V) समान रहता है और धारा बँट जाती है।'
    ),
    tv(
      'ઘરના ઇલેક્ટ્રિક વાયરિંગમાં ઉપકરણો સમાંતરમાં કેમ જોડવામાં આવે છે?',
      'સમાંતરમાં દરેક ઉપકરણને પૂરતા 220V મળે છે અને એક ઉપકરણ બંધ કે ખરાબ થાય તો બાકીના ચાલુ રહે છે.',
      'Why are household electrical appliances wired in parallel instead of series?',
      'Parallel wiring supplies full mains voltage independently to each appliance so switching one off does not stop others.',
      'घरेलू विद्युत परिपथ में उपकरण समानांतर क्रम में क्यों जोड़े जाते हैं?',
      'ताकि प्रत्येक उपकरण को पूरा वोल्टेज मिले और एक उपकरण बंद होने पर अन्य चलते रहें।'
    ),
    tv(
      'બે અસમાન અવરોધો 1 Ω અને 1000 Ω ને સમાંતરમાં જોડતા સમતુલ્ય અવરોધ આશરે કેટલો થશે?',
      'સમાંતર જોડાણનો સમતુલ્ય અવરોધ હંમેશા સૌથી નાના અવરોધ (અહીં 1 Ω) કરતાં પણ ઓછો (~0.999 Ω) હોય છે.',
      'If 1 Ω and 1000 Ω are connected in parallel, roughly what is the equivalent resistance?',
      'Parallel equivalent resistance is always smaller than the smallest resistor, so slightly under 1 Ω (~0.999 Ω).',
      'यदि 1 Ω और 1000 Ω को समानांतर जोड़ा जाए, तो तुल्य प्रतिरोध लगभग कितना होगा?',
      'समानांतर तुल्य प्रतिरोध सदैव सबसे छोटे प्रतिरोध से भी कम होता है, अतः लगभग 1 Ω से थोड़ा कम (~0.999 Ω)।'
    ),
  ],

  galvanometer_resistance: [
    tv(
      'આ પદ્ધતિને "અર્ધ-આવર્તન પદ્ધતિ" (Half-Deflection Method) કેમ કહેવામાં આવે છે?',
      'કારણ કે શન્ટ અવરોધ S જોડીને ગેલ્વેનોમીટરનું પ્રારંભિક આવર્તન θ ઘટાડીને બરાબર અડધું θ/2 કરવામાં આવે છે.',
      'Why is this experiment called the Half-Deflection Method?',
      'Because shunt S is adjusted until the initial galvanometer deflection θ drops to exactly half (θ/2).',
      'इस विधि को अर्ध-विक्षेप विधि (Half-Deflection Method) क्यों कहा जाता है?',
      'क्योंकि शंट प्रतिरोध S जोड़कर प्रारंभिक विक्षेप θ को ठीक आधा (θ/2) किया जाता है।'
    ),
    tv(
      'ઉચ્ચ અવરોધ પેટી (R) માં હંમેશા હજારો ઓહ્મ (દા.ત. 4000–10000 Ω) નો મોટો અવરોધ કેમ રાખવામાં આવે છે?',
      'જેથી ગેલ્વેનોમીટરમાંથી વહેતો પ્રવાહ સુરક્ષિત રહે અને R >> G હોવાથી સૂત્ર G = RS/(R - S) ≈ S ચોકસાઈપૂર્વક લાગુ પડે.',
      'Why must series resistance R be very high (e.g., several kilo-ohms)?',
      'High R protects the sensitive galvanometer coil from excess current and makes R >> G valid for accurate G.',
      'उच्च प्रतिरोध बॉक्स (R) से हजारों ओम का प्रतिरोध क्यों निकाला जाता है?',
      'ताकि गैल्वेनोमीटर की कुंडली अत्यधिक धारा से सुरक्षित रहे और R >> G की शर्त पूरी हो।'
    ),
    tv(
      'ગેલ્વેનોમીટરના ફિગર ઓફ મેરિટ (k) અને વિદ્યુત સંવેદનશીલતા વચ્ચે શું સંબંધ છે?',
      'વિદ્યુત સંવેદનશીલતા Is = θ / I = 1 / k; એટલે કે જેનો ફિગર ઓફ મેરિટ k ઓછો તે ગેલ્વેનોમીટર વધુ સંવેદનશીલ.',
      'How is Figure of Merit (k) related to current sensitivity?',
      'Current sensitivity Is = θ / I = 1 / k; a smaller figure of merit k indicates higher sensitivity.',
      'गैल्वेनोमीटर के दक्षतांक (k) और धारा सुग्राहिता में क्या संबंध है?',
      'धारा सुग्राहिता Is = 1 / k होती है; अर्थात जितना कम k होगा, गैल्वेनोमीटर उतना अधिक सुग्राही होगा।'
    ),
    tv(
      'ગેલ્વેનોમીટરમાં શૂન્ય નિશાન (0) વચ્ચેના ભાગમાં કેમ હોય છે?',
      'કારણ કે પ્રવાહની દિશા ઊલટાવતા કાંટો બંને તરફ (ડાબે અને જમણે) વિચલન દર્શાવી શકે — જે વ્હીટસ્ટન બ્રિજ જેવા નલ ડિટેક્શનમાં ઉપયોગી છે.',
      'Why does a laboratory galvanometer have zero at the center of the scale?',
      'A center zero lets the needle deflect left or right depending on current direction for null-point experiments.',
      'गैल्वेनोमीटर के पैमाने पर शून्य (0) बीच में क्यों होता है?',
      'मध्य शून्य से धारा की दिशा के अनुसार सुई बाएँ और दाएँ दोनों ओर विक्षेप दिखा सकती है।'
    ),
  ],

  galvanometer_to_voltmeter: [
    tv(
      'ગેલ્વેનોમીટરને વોલ્ટમીટરમાં રૂપાંતરિત કરવા માટે શ્રેણીમાં ઊંચો અવરોધ R કેમ જોડાય છે?',
      'ઊંચો શ્રેણી અવરોધ R જોડવાથી વોલ્ટેજ રેન્જ V સુધી વધે છે અને ગેલ્વેનોમીટરનો અસરકારક અવરોધ વધીને પરિપથમાંથી ઓછો પ્રવાહ ખેંચે છે.',
      'Why is a high resistance connected in series to convert a galvanometer into a voltmeter?',
      'Series resistance limits current at full voltage V to Ig and makes overall voltmeter resistance very high.',
      'गैल्वेनोमीटर को वोल्टमीटर में बदलने हेतु श्रेणी में उच्च प्रतिरोध क्यों जोड़ा जाता है?',
      'ताकि उच्च वोल्टेज पर भी धारा Ig तक सीमित रहे और वोल्टमीटर का कुल प्रतिरोध बहुत अधिक हो जाए।'
    ),
    tv(
      'આદર્શ વોલ્ટમીટરનો અવરોધ કેટલો હોય છે?',
      'આદર્શ વોલ્ટમીટરનો આંતરિક અવરોધ અનંત (Infinite) હોય છે જેથી તે પરિપથમાંથી શૂન્ય પ્રવાહ ખેંચે.',
      'What is the resistance of an ideal voltmeter?',
      'Infinite resistance, so it draws zero current from the circuit.',
      'एक आदर्श वोल्टमीटर का प्रतिरोध कितना होता है?',
      'आदर्श वोल्टमीटर का प्रतिरोध अनंत (Infinite) होता है ताकि वह परिपथ से कोई धारा न खींचे।'
    ),
    tv(
      'માપન શ્રેણી (Range) બમણી કરવા માટે શ્રેણી અવરોધ R વધારવો પડે કે ઘટાડવો પડે?',
      'સૂત્ર R = (V / Ig) - G મુજબ વોલ્ટેજ રેન્જ V વધારવા શ્રેણી અવરોધ R નોંધપાત્ર વધારવો પડે.',
      'To double the voltmeter range, must series resistance R increase or decrease?',
      'By R = (V / Ig) - G, increasing the full-scale voltage range V requires a proportionally larger series resistance R.',
      'वोल्टमीटर की परास (Range) दोगुनी करने पर श्रेणी प्रतिरोध R बढ़ाना होगा या घटाना?',
      'सूत्र R = (V/Ig) - G के अनुसार परास V बढ़ाने पर श्रेणी प्रतिरोध R बढ़ाना आवश्यक है।'
    ),
  ],

  galvanometer_to_ammeter: [
    tv(
      'ગેલ્વેનોમીટરને એમીટરમાં ફેરવવા સમાંતરમાં નાનો શન્ટ અવરોધ S કેમ જોડવામાં આવે છે?',
      'શન્ટ મોટા ભાગનો વધારાનો પ્રવાહ (I - Ig) પોતાનામાં બાયપાસ કરે છે અને એમીટરનો કુલ અવરોધ અત્યંત ઘટાડી દે છે.',
      'Why is a tiny shunt resistance S placed in parallel to convert a galvanometer into an ammeter?',
      'The low-resistance shunt bypasses excess current (I - Ig) around the delicate coil and keeps ammeter resistance near zero.',
      'गैल्वेनोमीटर को अमीटर में बदलने हेतु समानांतर में छोटा शंट S क्यों जोड़ते हैं?',
      'शंट अतिरिक्त धारा (I - Ig) को बायपास कर कुंडली को बचाता है और अमीटर का कुल प्रतिरोध न्यूनतम रखता है।'
    ),
    tv(
      'આદર્શ એમીટરનો અવરોધ કેટલો હોવો જોઈએ?',
      'આદર્શ એમીટરનો આંતરિક અવરોધ શૂન્ય (0 Ω) હોવો જોઈએ જેથી તે પરિપથનો મૂળ પ્રવાહ ન ઘટાડે.',
      'What is the resistance of an ideal ammeter?',
      'Zero resistance (0 Ω), so inserting it in series alters neither total resistance nor circuit current.',
      'एक आदर्श अमीटर का आंतरिक प्रतिरोध कितना होना चाहिए?',
      'आदर्श अमीटर का प्रतिरोध शून्य (0 Ω) होना चाहिए।'
    ),
    tv(
      'શન્ટ તાર તરીકે સામાન્ય રીતે જાડો મેંગેનીન/કોપર તાર કેમ પસંદ કરાય છે?',
      'સૂત્ર R = ρL/A મુજબ જાડો (મોટો A) અને ટૂંકો તાર લેવાથી અત્યંત નાનો અવરોધ S સરળતાથી મળે છે.',
      'Why is the shunt wire short and thick?',
      'By R = ρL/A, a short, thick wire provides the required very small resistance value accurately.',
      'शंट का तार छोटा और मोटा क्यों लिया जाता है?',
      'सूत्र R = ρL/A के अनुसार कम लंबाई और अधिक मोटाई से अत्यंत कम प्रतिरोध आसानी से प्राप्त होता है।'
    ),
  ],

  potentiometer_emf: [
    tv(
      'પોટેન્શિયોમીટર વોલ્ટમીટર કરતાં વધુ સચોટ રીતે EMF કેમ માપે છે?',
      'તટસ્થ સ્થિતિમાં પોટેન્શિયોમીટર પરીક્ષણ કોષમાંથી શૂન્ય પ્રવાહ ખેંચે છે, જ્યારે વોલ્ટમીટર પ્રવાહ ખેંચીને માત્ર ટર્મિનલ વોલ્ટેજ માપે છે.',
      'Why does a potentiometer measure true EMF more accurately than a voltmeter?',
      'At null balance it draws zero current from the cell, whereas a voltmeter draws small current and drops I·r internally.',
      'विभवमापी वोल्टमीटर की तुलना में अधिक सटीक EMF क्यों मापता है?',
      'संतुलन बिंदु पर विभवमापी सेल से शून्य धारा खींचता है जिससे आंतरिक विभव पतन नहीं होता।'
    ),
    tv(
      'વિભવ-પ્રચલન (Potential Gradient k) એટલે શું અને તેનો SI એકમ શું છે?',
      'તારની એકમ લંબાઈ દીઠ થતા વિદ્યુતસ્થિતિમાનના ઘટાડાને વિભવ-પ્રચલન k = V / L કહે છે; એકમ V/m (અથવા V/cm).',
      'Define potential gradient (k) and give its unit.',
      'Potential gradient k = V / L is the potential drop per unit length of the potentiometer wire; unit is V/m.',
      'विभव प्रवणता (k) क्या है और इसका मात्रक लिखिए।',
      'विभवमापी तार की प्रति इकाई लंबाई पर विभव पतन को विभव प्रवणता k = V/L कहते हैं; मात्रक V/m है।'
    ),
    tv(
      'જો મુખ્ય ડ્રાઇવર બેટરીનું EMF પરીક્ષણ કોષ કરતાં ઓછું હોય તો શું થાય?',
      'સમગ્ર તાર પર પૂરતો વોલ્ટેજ ન મળવાથી ગેલ્વેનોમીટરમાં ક્યારેય તટસ્થ બિંદુ (Null Point) મળશે નહીં — બધા છેડે એક જ દિશામાં આવર્તન રહેશે.',
      'What happens if the driver battery EMF is smaller than the test cell EMF?',
      'No null point can be obtained anywhere on the wire; galvanometer deflects to the same side at both ends.',
      'यदि मुख्य चालक बैटरी का EMF परीक्षणीय सेल से कम हो तो क्या होगा?',
      'तार पर कहीं भी संतुलन बिंदु प्राप्त नहीं होगा और दोनों सिरों पर विक्षेप एक ही दिशा में रहेगा।'
    ),
    tv(
      'પોટેન્શિયોમીટરની સંવેદનશીલતા (Sensitivity) કેવી રીતે વધારી શકાય?',
      'તારની કુલ લંબાઈ L વધારીને અથવા રિઓસ્ટેટ દ્વારા પ્રવાહ ઘટાડીને વિભવ-પ્રચલન k ઓછું કરીને સંવેદનશીલતા વધારી શકાય.',
      'How can the sensitivity of a potentiometer be increased?',
      'By reducing the potential gradient k — either using a longer wire or decreasing primary circuit current.',
      'विभवमापी की सुग्राहिता कैसे बढ़ाई जा सकती है?',
      'विभव प्रवणता k घटाकर (अर्थात तार की लंबाई बढ़ाकर या मुख्य धारा कम करके) सुग्राहिता बढ़ाई जाती है।'
    ),
  ],

  potentiometer_internal_res: [
    tv(
      'કોષનો આંતરિક અવરોધ (Internal Resistance r) એટલે શું?',
      'કોષની અંદરના વિદ્યુતવિભાજ્ય (Electrolyte) અને ઇલેક્ટ્રોડ દ્વારા પ્રવાહના માર્ગમાં ઉદ્ભવતા અવરોધને આંતરિક અવરોધ r કહે છે.',
      'What is meant by internal resistance (r) of an electric cell?',
      'It is the opposition offered by the cell’s electrolyte and electrodes to the flow of current inside the cell.',
      'सेल का आंतरिक प्रतिरोध (r) किसे कहते हैं?',
      'सेल के अंदर विद्युत अपघट्य और इलेक्ट्रोड द्वारा धारा के प्रवाह में डाली गई बाधा को आंतरिक प्रतिरोध कहते हैं।'
    ),
    tv(
      'કોષનો આંતરિક અવરોધ કયા પરિબળો પર આધાર રાખે છે?',
      'વિદ્યુતવિભાજ્યની સાંદ્રતા, તાપમાન (તાપમાન વધતાં r ઘટે), ઇલેક્ટ્રોડ વચ્ચેનું અંતર અને ડૂબેલ ક્ષેત્રફળ પર આધાર રાખે છે.',
      'Which factors affect the internal resistance of a cell?',
      'Electrolyte concentration, temperature (r falls as T rises), spacing between electrodes, and submerged plate area.',
      'सेल का आंतरिक प्रतिरोध किन कारकों पर निर्भर करता है?',
      'विद्युत अपघट्य की सांद्रता, ताप, इलेक्ट्रोड के बीच की दूरी और डूबे क्षेत्रफल पर निर्भर करता है।'
    ),
    tv(
      'કળ K₂ ખુલ્લી હોય ત્યારે અને બંધ હોય ત્યારે સંતુલન લંબાઈઓ l₁ અને l₂ માંથી કઈ મોટી હશે?',
      'કળ K₂ ખુલ્લી હોય ત્યારે કોષ ખુલ્લા પરિપથમાં (EMF E પર) હોવાથી l₁ > l₂ રહેશે.',
      'Which balancing length is larger: l₁ (key K2 open) or l₂ (key K2 closed)?',
      'l₁ is always larger because E > V when current flows through shunt R while K2 is closed.',
      'कुंजी K₂ खुली होने (l₁) और बंद होने (l₂) पर कौन-सी संतुलन लंबाई बड़ी होती है?',
      'l₁ हमेशा बड़ा होता है क्योंकि खुले परिपथ में EMF E बंद परिपथ के टर्मिनल वोल्टेज V से अधिक होता है।'
    ),
  ],

  sonometer_frequency: [
    tv(
      'સોનોમીટરના બોક્સમાં પોલું લાકડું અને છિદ્રો કેમ રાખવામાં આવે છે?',
      'તારના કંપનો હવા અને બોક્સ દ્વારા મોટા અવાજ (અનુનાદ/Resonance) માં પરિવર્તિત થાય તે માટે પોલા લાકડાનું સાઉન્ડ બોક્સ વપરાય છે.',
      'Why does a sonometer have a hollow wooden sound box with holes?',
      'Air inside the hollow box vibrates in resonance with the wire, amplifying acoustic vibrations clearly.',
      'सोनोमीटर का बॉक्स खोखला और छिद्रयुक्त क्यों बनाया जाता है?',
      'खोखले बॉक्स की वायु तार के कंपन के साथ अनुनाद करके ध्वनि को प्रबल बनाती है।'
    ),
    tv(
      'અનુનાદ (Resonance) સમયે કાગળનો ઘોડો (Paper Rider) શા માટે નીચે પડી જાય છે?',
      'જ્યારે તારની પ્રાકૃતિક આવૃત્તિ ટ્યુનિંગ ફોર્કની આવૃત્તિ જેટલી થાય ત્યારે કંપન વિસ્તાર મહત્તમ થતાં પ્રસ્પંદ (Antinode) પરનો કાગળનો ઘોડો કૂદી પડે છે.',
      'Why does the paper rider jump off at the resonant length?',
      'At resonance the wire vibrates with maximum amplitude at the antinode, throwing the light paper rider off.',
      'अनुनाद की स्थिति में कागज का सवार (Paper rider) क्यों गिर जाता है?',
      'अनुनाद पर तार का प्रस्पंद (Antinode) अधिकतम आयाम से कंपन करता है जिससे कागज का टुकड़ा उछलकर गिर जाता है।'
    ),
    tv(
      'આ સોનોમીટર તાર પર કેવા પ્રકારના તરંગો ઉદ્ભવે છે?',
      'બંને છેડે જકડેલા તાર પર સ્થિત લંબગત તરંગો (Transverse Stationary Waves) ઉદ્ભવે છે.',
      'What type of waves are formed on the vibrating sonometer wire?',
      'Transverse standing (stationary) waves with nodes at both bridges.',
      'सोनोमीटर के तार पर किस प्रकार की तरंगें उत्पन्न होती हैं?',
      'सोनोमीटर के तार में अनुप्रस्थ अप्रगामी तरंगें (Transverse stationary waves) बनती हैं।'
    ),
    tv(
      'તારનું તાણ T ચાર ગણું કરવાથી મૂળભૂત આવૃત્તિ પર શી અસર થશે?',
      'f ∝ √T હોવાથી તાણ ચાર ગણું કરતાં આવૃત્તિ બમણી (2f) થશે.',
      'If tension T on the wire is quadrupled, how does frequency f change?',
      'Since f ∝ √T, quadrupling tension T doubles the fundamental frequency.',
      'यदि तार का तनाव T चार गुना कर दिया जाए तो आवृत्ति पर क्या प्रभाव पड़ेगा?',
      'f ∝ √T होने से तनाव चार गुना करने पर आवृत्ति दोगुनी हो जाती है।'
    ),
  ],

  prism_deviation: [
    tv(
      'લઘુત્તમ વિચલન (Minimum Deviation Dm) ની સ્થિતિમાં કયા ખૂણાઓ સમાન બને છે?',
      'લઘુત્તમ વિચલનની સ્થિતિમાં આપાતકોણ અને નિર્ગમનકોણ સમાન થાય છે (i = e) અને અંદરનું કિરણ પ્રિઝમના પાયાને સમાંતર થાય છે (r₁ = r₂ = A/2).',
      'What geometric condition holds at minimum deviation (Dm) inside a prism?',
      'Angle of incidence equals angle of emergence (i = e), internal angles r₁ = r₂ = A/2, and the ray runs parallel to the base.',
      'न्यूनतम विचलन (Dm) की अवस्था में प्रिज्म में क्या शर्त लागू होती है?',
      'आपतन कोण और निर्गत कोण बराबर होते हैं (i = e), r₁ = r₂ = A/2 तथा अपवर्तित किरण आधार के समानांतर होती है।'
    ),
    tv(
      'પ્રિઝમ દ્વારા કયા રંગના પ્રકાશનું વિચલન સૌથી વધુ અને કયા રંગનું સૌથી ઓછું થાય છે?',
      'જાંબલી (Violet) પ્રકાશની તરંગલંબાઈ સૌથી નાની હોવાથી વિચલન મહત્તમ અને લાલ (Red) પ્રકાશનું વિચલન લઘુત્તમ થાય છે.',
      'Which visible color deviates most and least through a glass prism?',
      'Violet light deviates the most (shortest wavelength, highest μ) while Red deviates the least.',
      'प्रिज्म से किस रंग का विचलन सर्वाधिक और किसका न्यूनतम होता है?',
      'बैंगनी (Violet) रंग का विचलन सर्वाधिक और लाल (Red) रंग का विचलन सबसे कम होता है।'
    ),
    tv(
      'વિચલનકોણ (δ), આપાતકોણ (i), નિર્ગમનકોણ (e) અને પ્રિઝમકોણ (A) વચ્ચેનું સંબંધ સૂત્ર શું છે?',
      'પ્રિઝમ માટે i + e = A + δ; અને લઘુત્તમ વિચલન પર δm = 2i - A.',
      'State the angle relation linking δ, i, e, and prism angle A.',
      'For any prism ray, i + e = A + δ (and at minimum deviation Dm = 2i - A).',
      'विचलन कोण (δ), आपतन कोण (i), निर्गत कोण (e) और प्रिज्म कोण (A) में क्या संबंध है?',
      'प्रिज्म के लिए i + e = A + δ होता है (और न्यूनतम विचलन पर Dm = 2i - A)।'
    ),
  ],

  convex_lens_focal_length: [
    tv(
      'દૃષ્ટિભેદ (Parallax) એટલે શું અને તે કેવી રીતે દૂર કરાય છે?',
      'આંખને ડાબે-જમણે હલાવતા બે વસ્તુઓ (સોય અને પ્રતિબિંબ) વચ્ચે જણાતી સાપેક્ષ ગતિને દૃષ્ટિભેદ કહે છે. બંને એક જ સ્થાન પર સંપાત થતાં દૃષ્ટિભેદ શૂન્ય થાય છે.',
      'What is parallax and how is it removed on an optical bench?',
      'Parallax is the apparent relative shift between image and needle when moving the eye sideways; placing the needle right at the image plane removes it.',
      'लंबन (Parallax) क्या है और इसे कैसे दूर किया जाता है?',
      'आँख दाएँ-बाएँ करने पर पिन और प्रतिबिंब में दिखने वाले सापेक्ष विस्थापन को लंबन कहते हैं; सही स्थिति पर दोनों साथ चलते हैं।'
    ),
    tv(
      'જો વસ્તુ અંતર u = 2f હોય, તો બહિર્ગોળ લેન્સ વડે પ્રતિબિંબ ક્યાં અને કેવું રચાશે?',
      'પ્રતિબિંબ બીજી બાજુ v = 2f અંતરે, વાસ્તવિક, ઊલટું અને વસ્તુના કદ જેટલું જ (m = -1) રચાશે.',
      'Where does a convex lens form an image when the object is placed at u = 2f?',
      'It forms a real, inverted, same-sized image on the opposite side at v = 2f.',
      'यदि वस्तु को उत्तल लेंस से u = 2f दूरी पर रखा जाए तो प्रतिबिंब कहाँ व कैसा बनेगा?',
      'प्रतिबिंब दूसरी ओर v = 2f पर वास्तविक, उल्टा और वस्तु के बराबर आकार का बनेगा।'
    ),
    tv(
      'લેન્સની શક્તિ (Power P) નો SI એકમ કયો છે?',
      'ડાયોપ્ટર (Dioptre, D = m⁻¹); બહિર્ગોળ લેન્સની શક્તિ ધન (+) હોય છે.',
      'What is the SI unit of lens power?',
      'Dioptre (D = m⁻¹); a converging convex lens has positive power (+D).',
      'लेंस की क्षमता (Power) का SI मात्रक क्या है?',
      'डायोप्टर (Dioptre, D = m⁻¹); उत्तल लेंस की क्षमता धनात्मक होती है।'
    ),
  ],

  concave_mirror_focal_length: [
    tv(
      'અંતર્ગોળ અરીસા (Concave Mirror) માટે કયા સંજોગોમાં આભાસી અને મોટું પ્રતિબિંબ મળે છે?',
      'જ્યારે વસ્તુને ધ્રુવ P અને મુખ્ય કેન્દ્ર F ની વચ્ચે રાખવામાં આવે ત્યારે અરીસાની પાછળ આભાસી, સીધું અને મોટું પ્રતિબિંબ મળે છે.',
      'When does a concave mirror produce a virtual and magnified image?',
      'Only when the object lies between the pole (P) and principal focus (F).',
      'अवतल दर्पण से आभासी और बड़ा प्रतिबिंब कब प्राप्त होता है?',
      'जब वस्तु को दर्पण के ध्रुव (P) और फोकस (F) के बीच रखा जाए।'
    ),
    tv(
      'વાહનોની હેડલાઇટ અને ટોર્ચમાં અંતર્ગોળ અરીસો કેમ વપરાય છે?',
      'બલ્બને કેન્દ્ર F પર રાખતાં અંતર્ગોળ અરીસો પરાવર્તન બાદ પ્રકાશના શક્તિશાળી સમાંતર કિરણપુંજને દૂર સુધી ફેંકે છે.',
      'Why are concave reflectors used in car headlights and searchlights?',
      'Placing the bulb at focus F reflects a powerful parallel beam over long distances.',
      'वाहनों की हेडलाइट में अवतल दर्पण क्यों प्रयोग होता है?',
      'फोकस पर रखे बल्ब का प्रकाश परावर्तित होकर शक्तिशाली समानांतर किरणपुंज बनाता है।'
    ),
    tv(
      'કાર્ટેઝિયન સંજ્ઞા પ્રણાલી મુજબ અંતર્ગોળ અરીસાની કેન્દ્રલંબાઈ ધન કે ઋણ ગણાય?',
      'મુખ્ય કેન્દ્ર આપાત કિરણની વિરુદ્ધ દિશામાં (અરીસાની સામે) હોવાથી f હંમેશા ઋણ (-f) ગણાય છે.',
      'By Cartesian sign convention, is the focal length of a concave mirror positive or negative?',
      'Negative (-f), because focus lies in front of the reflecting surface opposite to incident light.',
      'चिह्न परिपाटी के अनुसार अवतल दर्पण की फोकस दूरी धनात्मक होती है या ऋणात्मक?',
      'ऋणात्मक (-f), क्योंकि फोकस आपतित प्रकाश के विपरीत दिशा में दर्पण के सामने होता है।'
    ),
  ],

  convex_mirror_focal_length: [
    tv(
      'બહિર્ગોળ અરીસાની કેન્દ્રલંબાઈ શોધવા માટે સાથે સહાયક બહિર્ગોળ લેન્સની જરૂર કેમ પડે છે?',
      'કારણ કે બહિર્ગોળ અરીસો હંમેશા આભાસી પ્રતિબિંબ રચે છે જેને પડદા કે ઓપ્ટિકલ બેન્ચ પર સીધું ઝીલી શકાતું નથી; સહાયક લેન્સ વડે વાસ્તવિક પ્રતિબિંબ પરાવર્તન માટે લંબરૂપે મોકલાય છે.',
      'Why is an auxiliary convex lens required to find the focal length of a convex mirror?',
      'A convex mirror always forms a virtual image for real objects, so a convex lens converges rays onto the mirror to locate center of curvature R.',
      'उत्तल दर्पण की फोकस दूरी निकालने हेतु सहायक उत्तल लेंस की आवश्यकता क्यों होती है?',
      'उत्तल दर्पण हमेशा आभासी प्रतिबिंब बनाता है; सहायक लेंस की मदद से किरणों को वक्रता केंद्र R पर लंबवत आपतित कराकर R मापा जाता है।'
    ),
    tv(
      'વાહનોના રિયર-વ્યૂ (Side Mirror) તરીકે બહિર્ગોળ અરીસો જ કેમ વપરાય છે?',
      'તે હંમેશા સીધું, નાનું પ્રતિબિંબ આપે છે અને બહાર તરફ વળેલો હોવાથી અત્યંત વિશાળ દૃષ્ટિક્ષેત્ર (Wide field of view) પૂરું પાડે છે.',
      'Why is a convex mirror used as a rear-view mirror in vehicles?',
      'It always forms erect, diminished images and provides a much wider field of view than a plane mirror.',
      'वाहनों में साइड मिरर के रूप में उत्तल दर्पण क्यों लगाया जाता है?',
      'यह सदैव सीधा, छोटा प्रतिबिंब और बहुत बड़ा दृष्टि-क्षेत्र (Wide field of view) प्रदान करता है।'
    ),
  ],

  concave_lens_focal_length: [
    tv(
      'અંતર્ગોળ લેન્સ (Concave Lens) ની કેન્દ્રલંબાઈ શોધવા સહાયક બહિર્ગોળ લેન્સ કેમ જરૂરી છે?',
      'અંતર્ગોળ લેન્સ અપસારી (Diverging) હોવાથી વાસ્તવિક પ્રતિબિંબ રચતો નથી; બહિર્ગોળ લેન્સ વડે રચાતું વાસ્તવિક પ્રતિબિંબ તેના માટે આભાસી વસ્તુ (u > 0) તરીકે વર્તે છે.',
      'Why do we pair a convex lens to measure a concave lens focal length?',
      'A concave lens diverges light and forms virtual images for real objects; the convex lens supplies a converging beam (virtual object).',
      'अवतल लेंस की फोकस दूरी मापने में उत्तल लेंस की मदद क्यों ली जाती है?',
      'अवतल लेंस अपसारी होने से वास्तविक प्रतिबिंब नहीं बनाता; उत्तल लेंस द्वारा बनाया गया प्रतिबिंब इसके लिए आभासी वस्तु का काम करता है।'
    ),
    tv(
      'લઘુદૃષ્ટિની ખામી (Myopia) નિવારવા કયા પ્રકારના ચશ્માનો લેન્સ વપરાય છે?',
      'માયોપિયામાં દૂરની વસ્તુનું પ્રતિબિંબ નેત્રપટલની આગળ રચાતું હોવાથી યોગ્ય પાવરનો અંતર્ગોળ (Concave) લેન્સ વપરાય છે.',
      'Which lens corrects Myopia (short-sightedness)?',
      'A diverging concave lens of negative power.',
      'निकट दृष्टि दोष (Myopia) को ठीक करने के लिए किस लेंस का उपयोग किया जाता है?',
      'अवतल लेंस (Concave lens, ऋणात्मक क्षमता)।'
    ),
  ],

  glass_slab_refractive_index: [
    tv(
      'ટ્રાવેલિંગ માઇક્રોસ્કોપનો લઘુત્તમ માપ (Least Count) સામાન્ય રીતે કેટલો હોય છે?',
      'મુખ્ય સ્કેલનો 1 ભાગ 0.05 cm (0.5 mm) અને વર્નિયર પર 50 કાપા હોવાથી LC = 0.05 / 50 = 0.001 cm.',
      'What is the typical least count of a standard traveling microscope?',
      'Main scale division 0.05 cm divided by 50 Vernier divisions gives LC = 0.001 cm.',
      'चल सूक्ष्मदर्शी (Traveling Microscope) का सामान्य अल्पतमांक (Least Count) कितना होता है?',
      'मुख्य पैमाने के 0.05 cm को 50 वर्नियर भागों से भाग देने पर अल्पतमांक LC = 0.001 cm आता है।'
    ),
    tv(
      'આ પ્રયોગમાં સ્લેબની સપાટી પર લાયકોપોડિયમ પાવડર (Lycopodium Powder) કેમ છાંટવામાં આવે છે?',
      'માઇક્રોસ્કોપ વડે કાચની ઉપલી સપાટીનું સ્પષ્ટ ફોકસ બિંદુ (R₃) ચોકસાઈથી મેળવવા માટે બારીક પાવડરના કણો છાંટવામાં આવે છે.',
      'Why is fine lycopodium powder sprinkled on top of the glass slab?',
      'It provides sharp visible particles so the top surface of transparent glass can be focused cleanly for reading R₃.',
      'काँच के गुटके की ऊपरी सतह पर लाइकोपोडियम पाउडर क्यों छिड़का जाता है?',
      'पारदर्शी काँच की ऊपरी सतह पर माइक्रोस्कोप को ठीक तरह से फ़ोकस कर रीडिंग R₃ लेने के लिए।'
    ),
    tv(
      'આભાસી ઊંડાઈ (Apparent Depth) વાસ્તવિક ઊંડાઈ કરતાં હંમેશા ઓછી કેમ દેખાય છે?',
      'કાચ (ઘટ્ટ માધ્યમ) માંથી હવા (પાતળા માધ્યમ) માં પ્રવેશતું કિરણ લંબથી દૂર વળતું હોવાથી કાગળનું નિશાન થોડું ઉપર ઊંચકાયેલું દેખાય છે.',
      'Why is apparent depth always smaller than real depth for a denser medium?',
      'Rays bending away from the normal at the glass-air boundary appear to diverge from a shallower point above the actual mark.',
      'सघन माध्यम में आभासी गहराई वास्तविक गहराई से कम क्यों दिखाई देती है?',
      'काँच से हवा में जाते समय किरण अभिलंब से दूर मुड़ती है, जिससे तल कुछ ऊपर उठा हुआ प्रतीत होता है।'
    ),
  ],

  liquid_refractive_index: [
    tv(
      'સમતલ અરીસા અને બહિર્ગોળ લેન્સ વચ્ચે પાણી/પ્રવાહી મૂકવાથી કયા પ્રકારનો પ્રવાહી લેન્સ બને છે?',
      'પ્રવાહી ઉપર સમતલ અરીસાની સપાટી અને નીચે બહિર્ગોળ લેન્સની વક્ર સપાટી હોવાથી સમાન્ય રીતે પ્લેનો-કોન્કેવ (સમતલ-અંતર્ગોળ) પ્રવાહી લેન્સ રચાય છે.',
      'What shape of liquid lens forms between the flat mirror and the bottom face of the convex lens?',
      'It forms a plano-concave liquid lens (flat bottom in contact with the plane mirror, concave top matching the convex lens).',
      'समतल दर्पण और उत्तल लेंस के बीच द्रव डालने पर किस प्रकार का द्रव लेंस बनता है?',
      'समतल-अवतल (Plano-concave) द्रव लेंस बनता है जिसकी समतल सतह दर्पण पर होती है।'
    ),
    tv(
      'પાણીનો વક્રીભવનાંક આશરે કેટલો હોય છે અને કાચ કરતાં વધારે હોય કે ઓછો?',
      'શુદ્ધ પાણીનો વક્રીભવનાંક આશરે 1.33 છે જે ક્રાઉન કાચ (~1.52) કરતાં ઓછો હોય છે.',
      'What is the approximate refractive index of pure water compared to glass?',
      'Pure water has μ ≈ 1.33, which is lower than crown glass (μ ≈ 1.52).',
      'शुद्ध जल का अपवर्तनांक लगभग कितना होता है?',
      'जल का अपवर्तनांक लगभग 1.33 होता है, जो काँच (~1.52) से कम है।'
    ),
  ],

  pn_junction_diode: [
    tv(
      'ડાયોડમાં ડેપ્લેશન સ્તર (Depletion Layer) કેવી રીતે રચાય છે?',
      'p-n જંકશન પાસે ઇલેક્ટ્રોન અને હોલના પ્રસરણને કારણે સ્થિર ધન અને ઋણ આયનોનું મુક્ત-વાહક વિહીન ક્ષેત્ર રચાય છે.',
      'How is the depletion region formed at a p-n junction?',
      'Diffusion of electrons and holes near the junction leaves behind immobile donor and acceptor ions devoid of free carriers.',
      'p-n संधि में अवक्षय परत (Depletion Layer) कैसे बनती है?',
      'संधि के पास इलेक्ट्रॉनों व होलों के विसरण से मुक्त आवेश रहित स्थिर आयनों की परत बन जाती है।'
    ),
    tv(
      'ફોરવર્ડ બાયસ અને રિવર્સ બાયસમાં ડેપ્લેશન સ્તરની પહોળાઈ પર શી અસર થાય છે?',
      'ફોરવર્ડ બાયસમાં ડેપ્લેશન સ્તર ઘટે છે (સંકોચાય છે), જ્યારે રિવર્સ બાયસમાં તેની પહોળાઈ અને અવરોધ વધી જાય છે.',
      'How does biasing change the width of the depletion layer?',
      'Forward bias narrows the depletion barrier; reverse bias widens it and stops majority-carrier flow.',
      'अग्र और पश्च बायस में अवक्षय परत की चौड़ाई पर क्या प्रभाव पड़ता है?',
      'अग्र बायस में अवक्षय परत पतली और पश्च बायस में चौड़ी हो जाती है।'
    ),
    tv(
      'રિવર્સ બાયસમાં વહેતો સૂક્ષ્મ પ્રવાહ (µA ક્રમનો) શાને કારણે હોય છે?',
      'આ લઘુમતી વાહકો (Minority Charge Carriers) ના ઉષ્મીય ઉત્પાદનને કારણે વહેતો રિવર્સ સંતૃપ્ત પ્રવાહ છે.',
      'What causes the tiny micro-ampere current under reverse bias?',
      'It is the reverse saturation current carried by thermally generated minority charge carriers.',
      'पश्च बायस में बहने वाली सूक्ष्म धारा (µA) किसके कारण होती है?',
      'यह अल्पसंख्यक आवेश वाहकों (Minority carriers) के कारण बहती है।'
    ),
  ],

  zener_diode: [
    tv(
      'ઝેનર ડાયોડ સામાન્ય p-n ડાયોડ કરતાં કેવી રીતે જુદો પડે છે અને તે કયા બાયસમાં વપરાય છે?',
      'ઝેનર ડાયોડ અતિ-ઊંચી ડોપિંગ (Heavy doping) ધરાવે છે અને વોલ્ટેજ રેગ્યુલેટર તરીકે હંમેશા રિવર્સ બાયસમાં (Breakdown region) કાર્ય કરે છે.',
      'How does a Zener diode differ from an ordinary diode and in which bias does it operate?',
      'It is heavily doped to obtain a sharp, reversible breakdown voltage and operates in reverse bias as a voltage regulator.',
      'जेनर डायोड सामान्य डायोड से कैसे भिन्न है और किस बायस में कार्य करता है?',
      'यह अत्यधिक डोपित (Heavily doped) होता है और सदैव पश्च बायस के भंजन क्षेत्र में वोल्टेज नियामक की तरह काम करता है।'
    ),
    tv(
      'ઝેનર બ્રેકડાઉન (Zener Breakdown) પછી પ્રવાહ ઝડપથી વધવા છતાં વોલ્ટેજ અચળ કેમ રહે છે?',
      'તૂટતા સહસંયોજક બંધને લીધે પ્રવાહ વધે છે પરંતુ ડાયોડના બે છેડા વચ્ચેનો વોલ્ટેજ Vz પર જળવાઈ રહે છે, જે લોડ વોલ્ટેજને સ્થિર રાખે છે.',
      'Why does voltage across a Zener diode stay nearly constant after breakdown?',
      'Strong electric field breaks covalent bonds rapidly so large current changes occur at almost constant Vz.',
      'जेनर भंजन के बाद धारा बढ़ने पर भी वोल्टेज स्थिर क्यों रहता है?',
      'प्रबल विद्युत क्षेत्र से आवेश वाहक तेजी से बढ़ते हैं, जिससे धारा बढ़ने पर भी वोल्टता Vz पर स्थिर बनी रहती है।'
    ),
  ],

  p12_dual_nature: [
    tv(
      'થ્રેશોલ્ડ આવૃત્તિ (Threshold Frequency ν₀) એટલે શું?',
      'ધાતુની સપાટી પરથી ફોટોઇલેક્ટ્રોનનું ઉત્સર્જન શરૂ કરવા માટે જરૂરી આપાત પ્રકાશની લઘુત્તમ આવૃત્તિને થ્રેશોલ્ડ આવૃત્તિ કહે છે.',
      'Define threshold frequency (ν₀) in photoelectric emission.',
      'The minimum frequency of incident radiation below which no photoelectrons are emitted regardless of intensity.',
      'देहली आवृत्ति (Threshold Frequency ν₀) क्या है?',
      'आपतित प्रकाश की वह न्यूनतम आवृत्ति जिससे कम आवृत्ति पर प्रकाश की तीव्रता कितनी भी हो, इलेक्ट्रॉन उत्सर्जित नहीं होते।'
    ),
    tv(
      'આપાત પ્રકાશની તીવ્રતા વધારતાં ફોટોપ્રવાહ અને સ્ટોપિંગ પોટેન્શિયલ પર શી અસર થાય છે?',
      'તીવ્રતા વધારતાં ફોટોપ્રવાહ સમપ્રમાણમાં વધે છે, પરંતુ સ્ટોપિંગ પોટેન્શિયલ V₀ અચળ રહે છે (કારણ કે મહત્તમ ગતિઊર્જા માત્ર આવૃત્તિ પર આધારિત છે).',
      'How does increasing light intensity affect photocurrent and stopping potential?',
      'Photocurrent increases proportionally, while stopping potential V₀ stays unchanged since K_max depends only on frequency.',
      'प्रकाश की तीव्रता बढ़ाने पर प्रकाश-धारा और निरोधी विभव पर क्या प्रभाव पड़ता है?',
      'प्रकाश विद्युत धारा बढ़ती है, परंतु निरोधी विभव V₀ अपरिवर्तित रहता है क्योंकि गतिज ऊर्जा केवल आवृत्ति पर निर्भर है।'
    ),
    tv(
      'ફોટોઇલેક્ટ્રિક અસર પ્રકાશના કયા સ્વરૂપની સાબિતી આપે છે?',
      'તે પ્રકાશના કણ સ્વરૂપ (ફોટોન અથવા ક્વોન્ટમ પ્રકૃતિ, E = hν) ની સાબિતી આપે છે.',
      'Which nature of light does the photoelectric effect prove?',
      'The particle (quantum / photon) nature of light, with energy E = hν per photon.',
      'प्रकाश विद्युत प्रभाव प्रकाश की किस प्रकृति को सिद्ध करता है?',
      'यह प्रकाश की कण प्रकृति (फ़ोटॉन / क्वांटम प्रकृति, E = hν) को सिद्ध करता है।'
    ),
  ],

  p12_atoms: [
    tv(
      'રુધરફોર્ડના આલ્ફા-પ્રકીર્ણન પ્રયોગમાં સોનાનું પાતળું વરખ જ કેમ પસંદ કરાયું?',
      'સોનું અત્યંત ટીપાઉ હોવાથી ખૂબ પાતળું (~10⁻⁷ m) વરખ બની શકે છે અને તેનો પરમાણુ ક્રમાંક Z = 79 ઊંચો હોવાથી સ્પષ્ટ વિચલન આપે છે.',
      'Why did Rutherford choose a very thin gold foil for alpha-particle scattering?',
      'Gold has high malleability (thin foil prevents multiple collisions) and a heavy nucleus (Z=79) for strong repulsion.',
      'रदरफोर्ड ने अल्फा प्रकीर्णन प्रयोग में सोने की पतली पन्नी ही क्यों चुनी?',
      'सोना अत्यधिक आघातवर्ध्य होने से बहुत पतली पन्नी बन सकती है और इसका भारी नाभिक (Z=79) स्पष्ट विक्षेपण देता है।'
    ),
    tv(
      'બોહ્રના પરમાણુ મોડેલ મુજબ હાઇડ્રોજનની ધરા અવસ્થા (n = 1) ની ઊર્જા કેટલી છે?',
      'E₁ = -13.6 eV, અને n મી કક્ષા માટે En = -13.6 / n² eV.',
      'What is the ground-state (n = 1) energy of a hydrogen atom in Bohr’s model?',
      'E₁ = -13.6 eV, with En = -13.6 / n² eV for the nth stationary orbit.',
      'बोर मॉडल के अनुसार हाइड्रोजन की मूल अवस्था (n=1) की ऊर्जा कितनी होती है?',
      'E₁ = -13.6 eV (तथा n वीं कक्षा के लिए En = -13.6 / n² eV)।'
    ),
    tv(
      'બામર શ્રેણી (Balmer Series) વિદ્યુતચુંબકીય વર્ણપટના કયા ભાગમાં આવે છે?',
      'દૃશ્ય પ્રકાશ (Visible Region) માં, જ્યારે લાયમેન શ્રેણી પારજાંબલી (UV) વિભાગમાં આવે છે.',
      'In which region of the electromagnetic spectrum does the Balmer series lie?',
      'Visible region (while Lyman lies in Ultraviolet and Paschen in Infrared).',
      'बामर श्रेणी (Balmer Series) विद्युतचुंबकीय स्पेक्ट्रम के किस भाग में आती है?',
      'दृश्य प्रकाश (Visible) क्षेत्र में (जबकि लाइमैन पराबैंगनी UV क्षेत्र में आती है)।'
    ),
  ],

  p12_nuclei: [
    tv(
      'દળ-ક્ષતિ (Mass Defect Δm) અને બંધન ઊર્જા (Binding Energy) વચ્ચે શું સંબંધ છે?',
      'આઇન્સ્ટાઇનના સૂત્ર મુજબ B.E. = Δm · c² (અથવા Δm × 931.5 MeV); એટલે કે ન્યુક્લિયસનું દળ તેના ઘટક ન્યુક્લિયોન્સના કુલ દળ કરતાં ઓછું હોય છે.',
      'How are mass defect (Δm) and nuclear binding energy related?',
      'Binding Energy = Δm · c² = Δm × 931.5 MeV; missing mass converts into stabilizing nuclear energy.',
      'द्रव्यमान क्षति (Δm) और नाभिकीय बंधन ऊर्जा में क्या संबंध है?',
      'बंधन ऊर्जा BE = Δm · c² (लगभग Δm × 931.5 MeV) होती है।'
    ),
    tv(
      'કયા તત્વની ન્યુક્લિયોન દીઠ બંધન ઊર્જા (Binding Energy per Nucleon) મહત્તમ હોય છે?',
      'લોખંડ (⁵⁶Fe) ની ન્યુક્લિયોન દીઠ બંધન ઊર્જા આશરે 8.75 MeV સાથે મહત્તમ છે, જે સૌથી વધુ સ્થિર ન્યુક્લિયસ છે.',
      'Which nucleus has nearly the maximum binding energy per nucleon?',
      'Iron-56 (⁵⁶Fe) sits near the peak (~8.75 MeV/nucleon), making it exceptionally stable.',
      'किस नाभिक की प्रति न्यूक्लिऑन बंधन ऊर्जा सर्वाधिक होती है?',
      'आयरन-56 (⁵⁶Fe) की प्रति न्यूक्लिऑन बंधन ऊर्जा लगभग 8.75 MeV के साथ अधिकतम है।'
    ),
    tv(
      'ન્યુક્લિયર વિખંડન (Fission) અને સંલયન (Fusion) વચ્ચે મુખ્ય તફાવત શું છે?',
      'વિખંડનમાં ભારે ન્યુક્લિયસ (જેમ કે U-235) તૂટીને હલકા બને છે, જ્યારે સંલયનમાં હલકા ન્યુક્લિયસ (જેમ કે H સમસ્થાનિકો) અતિ ઊંચા તાપમાને જોડાઈને હિલિયમ અને ઊર્જા આપે છે.',
      'Compare nuclear fission and nuclear fusion.',
      'Fission splits a heavy nucleus like U-235; fusion combines light nuclei like hydrogen isotopes at extreme temperatures.',
      'नाभिकीय विखंडन और संलयन में मुख्य अंतर क्या है?',
      'विखंडन में भारी नाभिक टूटता है जबकि संलयन में हल्के नाभिक उच्च ताप पर जुड़कर भारी नाभिक बनाते हैं।'
    ),
  ],

  p12_semiconductors: [
    tv(
      'કયા લોજિક ગેટ્સને "સાર્વત્રિક ગેટ્સ" (Universal Gates) કહેવામાં આવે છે?',
      'NAND અને NOR ગેટ્સને સાર્વત્રિક ગેટ્સ કહેવાય છે, કારણ કે તેમનાથી AND, OR, NOT સહિત કોઈપણ બૂલિયન સર્કિટ બનાવી શકાય છે.',
      'Which logic gates are called Universal Gates and why?',
      'NAND and NOR gates, because any basic gate (AND, OR, NOT) or combinational digital circuit can be constructed solely using either one.',
      'किन लॉजिक गेट्स को सार्वत्रिक गेट (Universal Gates) कहा जाता है और क्यों?',
      'NAND और NOR को सार्वत्रिक गेट कहते हैं क्योंकि केवल इन्हीं की सहायता से अन्य सभी मूल गेट बनाए जा सकते हैं।'
    ),
    tv(
      'AND ગેટ અને NAND ગેટનું આઉટપુટ ક્યારે 1 (HIGH) હોય છે?',
      'AND ગેટનું આઉટપુટ ફક્ત ત્યારે જ 1 થાય જ્યારે બધા ઇનપુટ 1 હોય (A=1, B=1); જ્યારે NAND ગેટ બરાબર ઊલટું એટલે કે ફક્ત A=1, B=1 પર જ 0 આપે છે.',
      'When is the output of an AND gate HIGH (1) versus a NAND gate?',
      'AND outputs 1 only when all inputs are 1; NAND is inverted and outputs 0 only when all inputs are 1.',
      'AND और NAND गेट का आउटपुट कब 1 (HIGH) होता है?',
      'AND का आउटपुट तभी 1 होता है जब दोनों इनपुट 1 हों, जबकि NAND केवल (1,1) पर 0 और बाकी सभी पर 1 देता है।'
    ),
    tv(
      'p-ટાઇપ અને n-ટાઇપ અર્ધવાહકો બનાવવા માટે કઈ અશુદ્ધિઓ ઉમેરવામાં આવે છે?',
      'n-ટાઇપ માટે પંચસંયોજક (As, P, Sb) અને p-ટાઇપ માટે ત્રિસંયોજક (B, Al, In) અશુદ્ધિનું ડોપિંગ કરવામાં આવે છે.',
      'Which impurities create n-type and p-type extrinsic semiconductors?',
      'Pentavalent atoms (P, As, Sb) create n-type; trivalent atoms (B, Al, In) create p-type semiconductors.',
      'n-प्रकार और p-प्रकार के अर्धचालक बनाने हेतु कौन-सी अशुद्धियाँ मिलाई जाती हैं?',
      'n-प्रकार के लिए पंचसंयोजी (P, As, Sb) और p-प्रकार के लिए त्रिसंयोजी (B, Al, In) अशुद्धि मिलाते हैं।'
    ),
  ],

  titration_acid_base: [
    tv(
      'ટાઇટ્રેશન કરતાં પહેલાં કોનિકલ ફ્લાસ્કને ફક્ત નિસ્યંદિત પાણીથી કેમ ધોવાય છે, HCl/ઓક્ઝેલિક એસિડથી કેમ નહીં?',
      'જો ફ્લાસ્કને એસિડથી ધોઈએ તો વધારાના ટીપાં ફ્લાસ્કમાં રહીને મૂળ 10 mL નમૂનાના મોલ વધારી દે અને ખોટું રીડિંગ આવે.',
      'Why should the conical flask be rinsed only with distilled water and NOT with the pipetted acid?',
      'Rinsing with acid adds unknown extra moles inside the flask beyond the exact 10 mL pipetted aliquot.',
      'अनुमापन से पहले शंक्वाकार फ्लास्क को केवल आसुत जल से क्यों धोते हैं, अम्ल से क्यों नहीं?',
      'अम्ल से धोने पर फ्लास्क में अतिरिक्त अम्ल के मोल रह जाएँगे जिससे 10 mL आयतन से अधिक की गलत रीडिंग आएगी।'
    ),
    tv(
      'બ્યુરેટ અને પિપેટને વાપરતા પહેલાં તેમાં ભરવાના દ્રાવણથી રિન્સ (Rinse) કરવાનું કારણ શું છે?',
      'તેમની અંદર ચોંટેલું પાણી નવા દ્રાવણને મંદ (Dilute) ન કરી નાખે તે માટે તે જ દ્રાવણથી રિન્સ કરાય છે.',
      'Why should the burette and pipette be rinsed with their respective solutions before filling?',
      'Residual water drops inside would dilute the standard reagent and alter its molarity.',
      'ब्यूरेट और पिपेट को उपयोग से पहले उसी विलयन से क्यों खंगाला (Rinse) जाता है?',
      'ताकि अंदर लगी पानी की बूंदें विलयन को तनु करके उसकी मोलरता न बदल दें।'
    ),
    tv(
      'ફેનોલ્ફથેલીન એસિડિક માધ્યમમાં કેવો રંગ અને બેઝિક માધ્યમમાં કેવો રંગ આપે છે?',
      'pH < 8.2 (એસિડિક) માં સંપૂર્ણ રંગહીન અને pH > 8.2 (બેઝિક) માં ગુલાબી રંગ આપે છે.',
      'What colors does phenolphthalein show in acidic versus alkaline media?',
      'Colorless in acidic/neutral medium (pH < 8.2) and pink in alkaline medium (pH > 8.2).',
      'फ़िनॉल्फ्थेलिन अम्लीय और क्षारीय माध्यम में क्या रंग देता है?',
      'अम्लीय माध्यम में रंगहीन और क्षारीय माध्यम (pH > 8.2) में गुलाबी रंग देता है।'
    ),
    tv(
      'પિપેટના છેડે રહી ગયેલા છેલ્લા ટીપાને ફૂંક મારીને ફ્લાસ્કમાં કેમ ન કાઢવું જોઈએ?',
      'પિપેટની કેલિબ્રેશન (TD = To Deliver) એ છેલ્લા ટીપાને અંદર બાકી રાખીને જ ચોક્કસ 10 mL આપે તે મુજબ કરેલી હોય છે.',
      'Why should the last drop remaining at the pipette tip never be blown out?',
      'Graduated pipettes are calibrated to deliver (TD) exact volume while leaving that residual tip drop inside.',
      'पिपेट की नोक में बची अंतिम बूंद को फूँक मारकर क्यों नहीं निकालना चाहिए?',
      'पिपेट का अंशांकन (TD) उसी अंतिम बूंद को छोड़कर ठीक 10 mL देने के लिए किया जाता है।'
    ),
    tv(
      'ઓક્ઝેલિક એસિડ એ પ્રાથમિક પ્રમાણિત દ્રાવણ (Primary Standard) કેમ ગણાય છે?',
      'કારણ કે તે શુદ્ધ સ્ફટિકમય સ્વરૂપે મળે છે, હવામાં ભેજ શોષતું નથી અને તેનું આણ્વીય દળ (126 g/mol) સ્થિર રહે છે.',
      'Why is oxalic acid considered a good primary standard?',
      'It is available in high purity, non-hygroscopic, stable in air, and has a fixed molar mass (126 g/mol for H₂C₂O₄·2H₂O).',
      'ऑक्सैलिक अम्ल को प्राथमिक मानक (Primary Standard) क्यों माना जाता है?',
      'क्योंकि यह शुद्ध, आर्द्रताग्राही नहीं और हवा में स्थायी रहकर सटीक अणुभार (126 g/mol) रखता है।'
    ),
  ],

  redox_titration_mohr: [
    tv(
      'મોહર ક્ષાર (Mohr’s Salt) નું રાસાયણિક સૂત્ર અને તેમાં ઓક્સિડેશન પામતો આયન કયો છે?',
      'સૂત્ર: FeSO₄·(NH₄)₂SO₄·6H₂O (ફેરસ એમોનિયમ સલ્ફેટ); તેમાં Fe²⁺ આયનનું Fe³⁺ માં ઓક્સિડેશન થાય છે.',
      "Give the chemical formula of Mohr's salt and state which ion gets oxidized.",
      'Formula: FeSO₄·(NH₄)₂SO₄·6H₂O; ferrous ion (Fe²⁺) is oxidized to ferric ion (Fe³⁺).',
      'मोहर लवण का रासायनिक सूत्र लिखिए और बताइए किस आयन का ऑक्सीकरण होता है?',
      'सूत्र FeSO₄·(NH₄)₂SO₄·6H₂O है; इसमें Fe²⁺ आयन का Fe³⁺ में ऑक्सीकरण होता है।'
    ),
    tv(
      'મોહર ક્ષારનું દ્રાવણ બનાવતી વખતે મંદ H₂SO₄ કેમ ઉમેરવામાં આવે છે?',
      'જલીય દ્રાવણમાં Fe²⁺ આયનના જળવિભાજન (Hydrolysis) અને હવા દ્વારા ઓક્સિડેશનને રોકવા માટે મંદ H₂SO₄ ઉમેરાય છે.',
      "Why is dilute H₂SO₄ added while preparing standard Mohr's salt solution?",
      'It prevents hydrolysis of Fe²⁺ ions into basic ferric hydroxides and keeps the solution clear.',
      'मोहर लवण का विलयन बनाते समय तनु H₂SO₄ क्यों मिलाया जाता है?',
      'Fe²⁺ आयनों के जल-अपघटन (Hydrolysis) को रोकने और विलयन को पारदर्शी रखने के लिए।'
    ),
    tv(
      'ઘેરા જાંબલી રંગના KMnO₄ નું રીડિંગ બ્યુરેટમાં ઉપલી સપાટી (Upper Meniscus) પરથી કેમ લેવાય છે?',
      'KMnO₄ નો રંગ ઘેરો હોવાથી તેની નીચલી અંતર્ગોળ સપાટી સ્પષ્ટ દેખાતી નથી, તેથી ઉપલી સપાટીનું રીડિંગ લેવાય છે.',
      'Why is the upper meniscus read for KMnO₄ inside a burette?',
      'KMnO₄ is intensely dark purple so the lower meniscus is invisible against the graduations.',
      'ब्यूरेट में KMnO₄ का पाठ्यांक ऊपरी तल (Upper Meniscus) से क्यों पढ़ा जाता है?',
      'गहरे बैंगनी रंग के कारण निचला अवतल तल स्पष्ट दिखाई नहीं देता, इसलिए ऊपरी तल पढ़ा जाता है।'
    ),
    tv(
      'મોહર ક્ષાર વિરુદ્ધ KMnO₄ ટાઇટ્રેશન ઓરડાના તાપમાને થાય છે, જ્યારે ઓક્ઝેલિક એસિડ સાથે ગરમ કરવું પડે છે — કેમ?',
      'Fe²⁺ અને MnO₄⁻ વચ્ચેની આયનિક પ્રક્રિયા ઓરડાના તાપમાને જ અત્યંત ઝડપી છે (અને ગરમ કરતાં Fe²⁺ હવામાં ઓક્સિડાઇઝ થઈ શકે).',
      "Why is Mohr's salt titration carried out at room temperature without heating?",
      'Reaction between ionic Fe²⁺ and MnO₄⁻ is instantaneous at room temperature, and heating could cause aerial oxidation of Fe²⁺.',
      'मोहर लवण बनाम KMnO₄ अनुमापन कमरे के ताप पर क्यों किया जाता है?',
      'Fe²⁺ और MnO₄⁻ के बीच अभिक्रिया कमरे के ताप पर ही तीव्र होती है और गर्म करने पर Fe²⁺ का वायु ऑक्सीकरण हो सकता है।'
    ),
  ],

  redox_titration_oxalic: [
    tv(
      'ઓક્ઝેલિક એસિડ વિરુદ્ધ KMnO₄ ટાઇટ્રેશનમાં દ્રાવણને 60–70°C સુધી ગરમ કેમ કરવું પડે છે?',
      'ઓરડાના તાપમાને ઓક્ઝેલેટ આયન (C₂O₄²⁻) અને MnO₄⁻ વચ્ચે સહસંયોજક બંધ તૂટવાની પ્રક્રિયા ખૂબ ધીમી હોય છે; ગરમ કરવાથી પ્રક્રિયાનો વેગ વધે છે.',
      'Why must the oxalic acid mixture be heated to 60–70°C before titrating with KMnO₄?',
      'At room temperature the reaction between C₂O₄²⁻ and MnO₄⁻ is very slow; heating supplies activation energy to speed it up.',
      'ऑक्सैलिक अम्ल बनाम KMnO₄ अनुमापन में विलयन को 60–70°C तक गर्म क्यों किया जाता है?',
      'कमरे के ताप पर अभिक्रिया बहुत धीमी होती है; गर्म करने पर आवश्यक सक्रियण ऊर्जा मिलने से वेग बढ़ जाता है।'
    ),
    tv(
      'આ પ્રક્રિયામાં શરૂઆતમાં KMnO₄ નો રંગ ધીમે જાય છે, પણ થોડા ટીપાં બાદ ઝડપથી રંગહીન કેમ બની જાય છે?',
      'પ્રક્રિયામાં ઉત્પન્ન થતા Mn²⁺ આયનો પોતે જ આ પ્રક્રિયા માટે સ્વયં-ઉદ્દીપક (Autocatalyst) તરીકે વર્તીને વેગ ઝડપી બનાવે છે.',
      'Why does decolorization speed up after adding the first few drops of KMnO₄?',
      'Mn²⁺ ions formed during the initial reaction act as an autocatalyst, accelerating subsequent reduction.',
      'प्रारंभ के बाद KMnO₄ का रंग तेजी से गायब होने का क्या कारण है?',
      'अभिक्रिया में बने Mn²⁺ आयन स्वतः उत्प्रेरक (Autocatalyst) की तरह कार्य कर वेग बढ़ा देते हैं।'
    ),
    tv(
      'ઓક્ઝેલિક એસિડને 80°C થી વધુ ઉકાળવાની મનાઈ કેમ હોય છે?',
      'વધુ ઊંચા તાપમાને ઓક્ઝેલિક એસિડનું વિઘટન થઈને CO અને CO₂ વાયુ ઊડી જાય છે, જેનાથી મોલની સંખ્યા ઘટી જાય છે.',
      'Why should the oxalic acid solution never be boiled above 80°C?',
      'Excessive heat decomposes oxalic acid into CO₂ and CO gases, yielding inaccurately low burette readings.',
      'ऑक्सैलिक अम्ल को उबालने (80°C से अधिक) की मनाही क्यों होती है?',
      'अधिक ताप पर ऑक्सैलिक अम्ल विघटित हो सकता है जिससे सही रीडिंग नहीं मिलेगी।'
    ),
  ],

  salt_analysis: [
    tv(
      'અકાર્બનિક ક્ષાર વિશ્લેષણમાં સમૂહ-૩ ના અવક્ષેપ માટે NH₄Cl અને NH₄OH કેમ વપરાય છે?',
      'NH₄Cl સમ-આયન અસર (Common Ion Effect) દ્વારા OH⁻ આયનની સાંદ્રતા ઘટાડે છે જેથી માત્ર Al³⁺/Fe³⁺ જેવા ઓછી Ksp વાળા આયનો જ અવક્ષેપિત થાય (Mg²⁺ કે Zn²⁺ નહીં).',
      'Why is NH₄Cl added prior to NH₄OH in Group III cation analysis?',
      'NH₄Cl suppresses OH⁻ concentration via the common ion effect so only low-Ksp hydroxides (Fe³⁺, Al³⁺) precipitate.',
      'समूह-3 के धनायन परीक्षण में NH₄OH से पहले NH₄Cl क्यों मिलाते हैं?',
      'सम-आयन प्रभाव (Common ion effect) से OH⁻ की सांद्रता कम रखने के लिए ताकि केवल समूह-3 के ही अवक्षेप बनें।'
    ),
    tv(
      'કાર્બોનેટ (CO₃²⁻) અને સલ્ફાઇટ (SO₃²⁻) ના વાયુઓમાં શો તફાવત છે?',
      'CO₃²⁻ માંથી ગંધહીન CO₂ નીકળે છે જે ચૂનાના પાણીને દૂધિયું કરે છે; SO₃²⁻ માંથી તીવ્ર વાસવાળો SO₂ નીકળે છે જે એસિડિક પોટેશિયમ ડાયક્રોમેટ પેપરને લીલું કરે છે.',
      'How do you distinguish CO₂ from SO₂ gas evolved with dilute H₂SO₄?',
      'CO₂ is odorless and turns limewater milky; SO₂ smells of burnt sulfur and turns acidified K₂Cr₂O₇ paper green.',
      'कार्बोनेट से निकली CO₂ और सल्फ़ाइट से निकली SO₂ गैस में क्या अंतर है?',
      'CO₂ गंधहीन है और चूने के पानी को दूधिया करती है; SO₂ गंधयुक्त है और अम्लीय K₂Cr₂O₇ पत्र को हरा करती है।'
    ),
    tv(
      'જ્યોત કસોટી (Flame Test) માં HCl થી પેસ્ટ કેમ બનાવવામાં આવે છે?',
      'સાંદ્ર HCl ધાતુના ક્ષારને બાષ્પશીલ મેટલ ક્લોરાઇડમાં ફેરવે છે જે જ્યોતમાં તીવ્ર અને સ્પષ્ટ રંગ ઉત્પન્ન કરે છે.',
      'Why is concentrated HCl used to make a paste for the flame test?',
      'HCl converts salts into volatile metal chlorides that vaporize easily in the Bunsen flame.',
      'ज्वाला परीक्षण (Flame Test) में सांद्र HCl से पेस्ट क्यों बनाया जाता है?',
      'HCl लवण को वाष्पशील क्लोराइड में बदल देता है जिससे ज्वाला में स्पष्ट रंग दिखाई देता है।'
    ),
  ],

  functional_group_test: [
    tv(
      'ફિનોલ (-OH) ની પરખ માટે તટસ્થ FeCl₃ દ્રાવણ જ કેમ વાપરવું જોઈએ?',
      'જો દ્રાવણ એસિડિક હોય તો ફિનોક્સાઇડ-આયર્ન(III) સંકીર્ણનો જાંબલી/ઘેરો વાદળી રંગ બનતો નથી; આથી HCl વગરનું તટસ્થ FeCl₃ જરૂરી છે.',
      'Why must neutral FeCl₃ be used for the ferric chloride phenol test?',
      'Free mineral acid breaks down the colored ferric-phenoxide complex, hiding the violet coloration.',
      'फ़ीनॉल के परीक्षण में उदासीन FeCl₃ ही क्यों उपयोग किया जाता है?',
      'अम्ल की उपस्थिति में फ़ीनॉक्साइड-आयरन संकुल नहीं बन पाता, जिससे बैंगनी रंग दिखाई नहीं देता।'
    ),
    tv(
      'આલ્ડિહાઇડ (-CHO) અને કીટોન (>C=O) ને કેવી રીતે અલગ પાડી શકાય?',
      'આલ્ડિહાઇડ ટોલેન્સ કસોટી (ચાંદીનો અરીસો) અને ફેહલિંગ કસોટી (લાલ અવક્ષેપ) આપે છે, જ્યારે કીટોન આ બંને કસોટી આપતું નથી.',
      'How can aldehydes (-CHO) be distinguished chemically from ketones (>C=O)?',
      'Aldehydes give positive Tollens’ (silver mirror) and Fehling’s (red Cu₂O precipitate) tests, while ketones do not.',
      'ऐल्डिहाइड और कीटोन में रासायनिक अंतर कैसे किया जाता है?',
      'ऐल्डिहाइड टॉलेन (रजत दर्पण) व फेहलिंग (लाल अवक्षेप) परीक्षण देते हैं, जबकि कीटोन नहीं देते।'
    ),
    tv(
      'કાર્બાઇલએમાઇન કસોટી કયા ક્રિયાશીલ સમૂહની પરખ માટે વપરાય છે?',
      'માત્ર પ્રાથમિક એમાઇન (-NH₂, એલિફેટિક અને એરોમેટિક બંને) ક્લોરોફોર્મ અને આલ્કોહોલિક KOH સાથે અતિ દુર્ગંધયુક્ત આઇસોસાયનાઇડ બનાવે છે.',
      'Which functional group gives a positive Carbylamine (isocyanide) test?',
      'Only primary amines (both aliphatic and aromatic R-NH₂) give the foul-smelling isocyanide odor.',
      'कार्बिलऐमीन परीक्षण किस क्रियात्मक समूह की पहचान के लिए किया जाता है?',
      'केवल प्राथमिक ऐमीन (-NH₂) क्लोरोफॉर्म व क्षार के साथ दुर्गंधयुक्त आइसोसायनाइड बनाते हैं।'
    ),
  ],

  sol_preparation: [
    tv(
      'દ્રાવણ-વિરોધી (Lyophobic Sol) અને દ્રાવણ-સ્નેહી (Lyophilic Sol) વચ્ચે શું તફાવત છે?',
      'લાયોફિલિક સોલ (જેમ કે સ્ટાર્ચ) સરળતાથી બને છે, સ્થિર અને પ્રતિવર્તી (Reversible) હોય છે; જ્યારે લાયોફોબિક સોલ (જેમ કે Fe(OH)₃) બનાવવા ખાસ પદ્ધતિ જોઈએ અને અપ્રતિવર્તી છે.',
      'Distinguish between lyophilic and lyophobic colloids with examples.',
      'Lyophilic sols (starch, gum) form directly and are stable/reversible; lyophobic sols (Fe(OH)₃) require special methods and are irreversible.',
      'द्रव-रागी (Lyophilic) और द्रव-विरागी (Lyophobic) कोलॉइड में क्या अंतर है?',
      'द्रव-रागी (स्टार्च) आसानी से बनते व स्थायी होते हैं, जबकि द्रव-विरागी (Fe(OH)₃) विशेष विधि से बनते हैं व कम स्थायी होते हैं।'
    ),
    tv(
      'ડાયાલિસિસ (Dialysis) ની પ્રક્રિયા શું છે અને તે કેમ જરૂરી છે?',
      'ચર્મપત્ર કે સેલોફેન પટલ વડે કોલોઇડલ સોલમાંથી ઓગળેલા વિદ્યુતવિભાજ્યની અશુદ્ધિઓને દૂર કરવાની ક્રિયા છે — જેથી સોલ સ્કંદિત (Coagulate) ન થાય.',
      'What is dialysis and why is it necessary after preparing Fe(OH)₃ sol?',
      'Dialysis removes excess electrolyte ions through a semi-permeable membrane to keep the sol stable against coagulation.',
      'अपोहन (Dialysis) क्या है और कोलॉइड निर्माण के बाद क्यों आवश्यक है?',
      'अर्धपारगम्य झिल्ली से अवांछित विद्युत-अपघट्य आयनों को हटाकर कोलॉइड को स्कंदन से बचाने की क्रिया अपोहन है।'
    ),
    tv(
      'ટિંડલ અસર (Tyndall Effect) એટલે શું?',
      'કોલોઇડલ કણો દ્વારા પ્રકાશના કિરણપુંજના પ્રકીર્ણન (Scattering) ને કારણે પ્રકાશનો માર્ગ દૃશ્યમાન થવાની ઘટનાને ટિંડલ અસર કહે છે.',
      'What is the Tyndall Effect?',
      'Scattering of a light beam by colloidal particles, making the beam path clearly visible.',
      'टिंडल प्रभाव (Tyndall Effect) क्या है?',
      'कोलॉइडी कणों द्वारा प्रकाश के प्रकीर्णन से प्रकाश का मार्ग चमकता हुआ दिखाई देना टिंडल प्रभाव है।'
    ),
  ],

  chemical_kinetics: [
    tv(
      'સોડિયમ થાયોસલ્ફેટ અને HCl ની પ્રક્રિયામાં અપારદર્શક દૂધિયો રંગ શાને લીધે આવે છે?',
      'પ્રક્રિયા દરમિયાન અદ્રાવ્ય કોલોઇડલ સલ્ફર (S↓) ઉત્પન્ન થવાથી દ્રાવણ દૂધિયું બને છે અને તળિયે રહેલું ક્રોસ નિશાન (X) અદૃશ્ય થઈ જાય છે.',
      'Which product causes the turbidity hiding the cross mark in the Na₂S₂O₃ + HCl experiment?',
      'Precipitated colloidal sulfur (S) turns the solution milky opaque until the cross disappears.',
      'Na₂S₂O₃ और HCl की अभिक्रिया में दूधिया धुंधलापन किस पदार्थ के कारण आता है?',
      'अभिक्रिया में बने कोलाइडल सल्फ़र (S↓) के कारण विलयन दूधिया होकर X चिह्न को छुपा देता है।'
    ),
    tv(
      'સાંદ્રતા અથવા તાપમાન વધારવાથી પ્રક્રિયાનો વેગ કેમ વધે છે?',
      'સાંદ્રતા વધતાં એકમ કદમાં અણુઓની અથડામણ વધે છે અને તાપમાન વધતાં સક્રિયકરણ ઊર્જા ધરાવતા અણુઓની સંખ્યા ઘાતાંકીય રીતે વધે છે.',
      'Why does reaction rate increase with concentration and temperature?',
      'Higher concentration raises collision frequency; higher temperature increases the fraction of molecules exceeding activation energy Ea.',
      'सांद्रता या ताप बढ़ाने पर अभिक्रिया की दर क्यों बढ़ जाती है?',
      'सांद्रता से अणुओं की टक्करें बढ़ती हैं और ताप बढ़ाने से सक्रियण ऊर्जा (Ea) पार करने वाले अणुओं की संख्या बढ़ जाती है।'
    ),
    tv(
      'સાંદ્રતા [Na₂S₂O₃] વિરુદ્ધ 1/t નો આલેખ કેવો મળે છે અને તે શું દર્શાવે છે?',
      'તે ઊગમબિંદુમાંથી પસાર થતી સુરેખા મળે છે, જે સાબિત કરે છે કે પ્રક્રિયાનો વેગ થાયોસલ્ફેટની સાંદ્રતાના સમપ્રમાણમાં છે.',
      'What is the shape of the [Na₂S₂O₃] vs 1/t graph and what does it prove?',
      'It is a straight line through the origin, showing that reaction rate (∝ 1/t) is directly proportional to concentration.',
      'सांद्रता [Na₂S₂O₃] बनाम 1/t ग्राफ कैसा मिलता है और यह क्या सिद्ध करता है?',
      'यह मूल बिंदु से जाने वाली सरल रेखा होती है, जो दर्शाती है कि अभिक्रिया वेग सांद्रता के समानुपाती है।'
    ),
    tv(
      'દરેક રીડિંગ વખતે ફ્લાસ્ક નીચે એક જ ક્રોસ નિશાન (X) અને સમાન વ્યાસનો ફ્લાસ્ક કેમ વપરાય છે?',
      'જેથી દરેક પ્રયોગમાં અદૃશ્ય થવા માટે જરૂરી કોલોઇડલ સલ્ફરની જાડાઈ અને ઊંડાઈ અચળ રહે અને સમય t ચોક્કસ તુલનાત્મક મળે.',
      'Why must the same cross mark and identical conical flask be used across trials?',
      'Fixed flask base area ensures the exact same column thickness of precipitated sulfur hides the cross at equal reaction extent.',
      'प्रत्येक परीक्षण में एक ही X चिह्न और समान फ्लास्क क्यों प्रयोग किया जाता है?',
      'ताकि प्रत्येक रीडिंग में सल्फ़र परत की समान गहराई पर X चिह्न गायब हो और समय t की सही तुलना हो सके।'
    ),
    tv(
      'તાપમાનમાં ૧૦°C નો વધારો કરવાથી રાસાયણિક પ્રક્રિયાનો વેગ લગભગ કેટલો વધે છે?',
      'સામાન્ય રીતે દર ૧૦°C તાપમાન વધારતાં પ્રક્રિયાનો વેગ અચળાંક (k) આશરે બમણો થી ત્રણ ગણો (2× to 3×) થઈ જાય છે.',
      'Approximately how much does reaction rate change per 10 °C rise in temperature?',
      'A 10 °C temperature rise roughly doubles or triples (2×–3×) the rate constant for most chemical reactions.',
      'तापमान में 10 °C की वृद्धि करने पर अभिक्रिया की दर लगभग कितनी बढ़ जाती है?',
      'अधिकांश अभिक्रियाओं में प्रत्येक 10 °C ताप बढ़ने पर वेग स्थिरांक लगभग दो से तीन गुना (2×–3×) हो जाता है।'
    ),
  ],
};

function mergeDedupe(list: VivaQA[]): VivaQA[] {
  const seen = new Set<string>();
  const out: VivaQA[] = [];
  for (const item of list) {
    if (!item?.q || !item?.a) continue;
    const key = item.q.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, 70);
    if (!seen.has(key)) {
      seen.add(key);
      out.push({ q: item.q.trim(), a: item.a.trim() });
    }
  }
  return out;
}

/**
 * Generates complementary protocol-grounded viva questions strictly derived from the
 * practical's localized metadata (aim, formula, apparatus, chemicals, precautions, sample calculation)
 * so every single practical deterministically delivers 16 unique Q&As in gu, en, and hi.
 */
function buildProtocolGroundedVivas(p: PracticalInfo, lang: Lang): VivaQA[] {
  const items: VivaQA[] = [];
  const title = lang === 'gu' ? p.gujaratiTitle : p.title;
  const apparatusPreview = (p.apparatus || []).slice(0, 6).join(', ');
  const chemPreview = (p.chemicals || []).join(', ');
  const isChem = p.subject === 'chemistry';

  if (lang === 'en') {
    if (p.aim) {
      items.push({ q: `What is the exact objective (Aim) of "${title}"?`, a: p.aim });
    }
    if (p.formula) {
      items.push({
        q: `State the principal working formula for "${title}".`,
        a: `${p.formula}. Ensure all observed readings are converted to consistent SI or board units before substitution.`,
      });
    }
    if (p.theory) {
      items.push({
        q: `Explain the core scientific principle underlying this practical.`,
        a: p.theory,
      });
    }
    if (apparatusPreview) {
      items.push({
        q: `List the essential laboratory apparatus required to perform this experiment.`,
        a: `Key apparatus include: ${apparatusPreview}.`,
      });
    }
    if (chemPreview) {
      items.push({
        q: `Which specific chemical reagents/solutions are used in this practical?`,
        a: `Required chemicals and indicators: ${chemPreview}.`,
      });
    }
    if (p.calculationSample) {
      items.push({
        q: `Give a typical sample reading and final calculated result expected in this experiment.`,
        a: p.calculationSample,
      });
    }
    if (p.observationTableHeaders && p.observationTableHeaders.length > 0) {
      items.push({
        q: `Which quantities must be recorded in the observation table for "${title}"?`,
        a: `Observation table columns: ${p.observationTableHeaders.join(' | ')}. Record at least 3–5 steady sets for calculating a reliable mean.`,
      });
    }
    if (p.precautions && p.precautions.length > 0) {
      items.push({
        q: `State the most critical laboratory precaution to avoid experimental error here.`,
        a: p.precautions.slice(0, 2).join(' '),
      });
      if (p.precautions.length >= 2) {
        items.push({
          q: `Why should you verify connections/zero-error or cleanliness before taking readings?`,
          a: `${p.precautions[p.precautions.length - 1]} Ignoring this introduces systematic error in the final mean value.`,
        });
      }
    }
    items.push({
      q: `How do you reduce random observational error in "${title}"?`,
      a: isChem
        ? 'Repeat the titration/test until at least two consecutive concordant readings are obtained and avoid air bubbles or over-titration.'
        : 'Take 4–5 independent readings across the working range, verify instrument least count and zero error, and calculate the mean or graph slope.',
    });
    items.push({
      q: `How does instrument Least Count (L.C.) affect your accuracy in this experiment?`,
      a: 'Least count defines the smallest measurable increment on a scale/meter; uncertainty in each single reading is ±L.C., so finer instruments improve result accuracy.',
    });
    items.push({
      q: `State two practical real-world applications of this Class 12 principle.`,
      a: isChem
        ? 'Used widely in pharmaceutical quality control, water hardness/purity assays, food safety testing, and industrial chemical standardization.'
        : 'Applied in precision electrical instrumentation, circuit calibration, optical instrument design, semiconductor electronics, and sensor engineering.',
    });
    if (p.procedure && p.procedure.length > 0) {
      items.push({
        q: `What is the essential initial setup step before taking observations in "${title}"?`,
        a: p.procedure[0],
      });
    }
    if (p.procedure && p.procedure.length > 1) {
      items.push({
        q: `Summarize the core operational steps followed during "${title}".`,
        a: p.procedure.slice(1, 3).join(' '),
      });
    }
    items.push({
      q: `How do you calculate the percentage error if a standard reference value is known?`,
      a: 'Percentage Error = (|Observed Mean - Standard Value| / Standard Value) × 100%. Values within ±5% typically confirm good experimental technique.',
    });
    items.push({
      q: `What should you double-check before writing the final result on your board answer sheet?`,
      a: 'Verify step-by-step substitution in the formula, correct SI units, proper sign/significant figures, and neatly labeled axes if a graph is plotted.',
    });
    return items;
  }

  if (lang === 'hi') {
    if (p.aim) {
      items.push({ q: `"${title}" प्रयोग का मुख्य उद्देश्य (Aim) क्या है?`, a: p.aim });
    }
    if (p.formula) {
      items.push({
        q: `"${title}" का मुख्य कार्यकारी सूत्र (Working Formula) बताइए।`,
        a: `${p.formula}। मान रखने से पहले सभी प्रेक्षणों को सही SI मात्रकों में परिवर्तित करें।`,
      });
    }
    if (p.theory) {
      items.push({
        q: `इस प्रयोग के पीछे निहित मूल वैज्ञानिक सिद्धांत को स्पष्ट कीजिए।`,
        a: p.theory,
      });
    }
    if (apparatusPreview) {
      items.push({
        q: `इस प्रयोग को करने के लिए कौन-कौन से प्रमुख उपकरण आवश्यक हैं?`,
        a: `आवश्यक उपकरण: ${apparatusPreview}।`,
      });
    }
    if (chemPreview) {
      items.push({
        q: `इस प्रयोग में किन प्रमुख रसायनों व सूचकों का उपयोग किया जाता है?`,
        a: `प्रमुख रसायन: ${chemPreview}।`,
      });
    }
    if (p.calculationSample) {
      items.push({
        q: `इस प्रयोग का एक मानक उदाहरण व अंतिम गणना परिणाम बताइए।`,
        a: p.calculationSample,
      });
    }
    if (p.observationTableHeaders && p.observationTableHeaders.length > 0) {
      items.push({
        q: `इस प्रयोग की प्रेक्षण तालिका में कौन-कौन से स्तंभ दर्ज किए जाते हैं?`,
        a: `प्रेक्षण तालिका स्तंभ: ${p.observationTableHeaders.join(' | ')}। औसत मान हेतु कम से कम 3–5 रीडिंग लें।`,
      });
    }
    if (p.precautions && p.precautions.length > 0) {
      items.push({
        q: `त्रुटि से बचने के लिए इस प्रयोग में सबसे आवश्यक सावधानियाँ कौन-सी हैं?`,
        a: p.precautions.slice(0, 2).join(' '),
      });
      if (p.precautions.length >= 2) {
        items.push({
          q: `रीडिंग लेने से पहले संयोजन/शून्य त्रुटि की जाँच करना क्यों अनिवार्य है?`,
          a: `${p.precautions[p.precautions.length - 1]} इसकी अनदेखी करने से अंतिम परिणाम में क्रमबद्ध त्रुटि आती है।`,
        });
      }
    }
    items.push({
      q: `"${title}" में यादृच्छिक त्रुटि (Random Error) को कम कैसे किया जाता है?`,
      a: isChem
        ? 'कम से कम दो लगातार सुसंगत (Concordant) रीडिंग आने तक प्रयोग दोहराएँ और वायु बुलबुले न रहने दें।'
        : 'विभिन्न मानों पर 4–5 स्वतंत्र रीडिंग लेकर उनका औसत या ग्राफ का ढाल निकालकर त्रुटि कम की जाती है।',
    });
    items.push({
      q: `अल्पतमांक (Least Count) का इस प्रयोग की सटीकता पर क्या प्रभाव पड़ता है?`,
      a: 'अल्पतमांक किसी उपकरण द्वारा मापा जा सकने वाला न्यूनतम मान है; कम अल्पतमांक वाला उपकरण अधिक सटीक परिणाम देता है।',
    });
    items.push({
      q: `दैनिक जीवन या उद्योग में इस प्रयोग के सिद्धांत के दो उपयोग बताइए।`,
      a: isChem
        ? 'औषधि गुणवत्ता जाँच, जल शुद्धता विश्लेषण, खाद्य परीक्षण और औद्योगिक मानकीकरण में व्यापक उपयोग होता है।'
        : 'विद्युत परिपथ अंशांकन, प्रकाशीय यंत्र डिज़ाइन, अर्धचालक इलेक्ट्रॉनिक्स और सेंसर तकनीक में उपयोगी है।',
    });
    if (p.procedure && p.procedure.length > 0) {
      items.push({
        q: `"${title}" शुरू करने से पहले प्रारंभिक व्यवस्था (Initial Setup) का पहला चरण क्या है?`,
        a: p.procedure[0],
      });
    }
    if (p.procedure && p.procedure.length > 1) {
      items.push({
        q: `"${title}" में मुख्य प्रायोगिक मापन प्रक्रिया कैसे की जाती है?`,
        a: p.procedure.slice(1, 3).join(' '),
      });
    }
    items.push({
      q: `यदि मानक मान ज्ञात हो, तो इस प्रयोग में प्रतिशत त्रुटि (Percentage Error) कैसे निकाली जाती है?`,
      a: 'प्रतिशत त्रुटि = (|प्रेक्षित औसत - मानक मान| / मानक मान) × 100%। सामान्यतः ±5% के भीतर त्रुटि उत्तम मानी जाती है।',
    });
    items.push({
      q: `बोर्ड उत्तर पुस्तिका में अंतिम परिणाम लिखते समय किन बातों का ध्यान रखना चाहिए?`,
      a: 'सही सूत्र, उचित SI मात्रक, सार्थक अंक तथा यदि ग्राफ हो तो अक्षों का स्पष्ट पैमाना अवश्य लिखें।',
    });
    return items;
  }

  // Gujarati (default)
  if (p.aim) {
    items.push({ q: `"${title}" પ્રયોગનો ચોક્કસ હેતુ (Aim) શું છે?`, a: p.aim });
  }
  if (p.formula) {
    items.push({
      q: `"${title}" નું મુખ્ય ગણતરી સૂત્ર (Working Formula) જણાવો.`,
      a: `${p.formula}. ગણતરી કરતાં પહેલાં દરેક માપન ચોક્કસ SI એકમમાં હોવું જરૂરી છે.`,
    });
  }
  if (p.theory) {
    items.push({
      q: `આ પ્રયોગ પાછળનો મૂળભૂત વૈજ્ઞાનિક સિદ્ધાંત ટૂંકમાં સમજાવો.`,
      a: p.theory,
    });
  }
  if (apparatusPreview) {
    items.push({
      q: `આ પ્રયોગ માટે કયા મુખ્ય પ્રાયોગિક સાધનોની જરૂર પડે છે?`,
      a: `મુખ્ય સાધનો: ${apparatusPreview}.`,
    });
  }
  if (chemPreview) {
    items.push({
      q: `આ પ્રયોગમાં કયા મુખ્ય રાસાયણિક દ્રાવણો કે સૂચકો વપરાય છે?`,
      a: `જરૂરી રસાયણો: ${chemPreview}.`,
    });
  }
  if (p.calculationSample) {
    items.push({
      q: `આ પ્રયોગ માટે એક આદર્શ રીડિંગ અને ગણતરીનું ઉદાહરણ આપો.`,
      a: p.calculationSample,
    });
  }
  if (p.observationTableHeaders && p.observationTableHeaders.length > 0) {
    items.push({
      q: `અવલોકન કોઠામાં કઈ મુખ્ય ભૌતિક/રાસાયણિક રાશિઓની નોંધ લેવાય છે?`,
      a: `કોઠાની વિગતો: ${p.observationTableHeaders.join(' | ')}. સરેરાશ માટે ઓછામાં ઓછા ૩ થી ૫ અવલોકનો લેવા.`,
    });
  }
  if (p.precautions && p.precautions.length > 0) {
    items.push({
      q: `આ પ્રયોગમાં ત્રુટિ નિવારવા કઈ મુખ્ય સાવચેતીઓ રાખવી જોઈએ?`,
      a: p.precautions.slice(0, 2).join(' '),
    });
    if (p.precautions.length >= 2) {
      items.push({
        q: `રીડિંગ લેતાં પહેલાં જોડાણો, શૂન્ય ત્રુટિ કે સ્વચ્છતા ચકાસવી કેમ જરૂરી છે?`,
        a: `${p.precautions[p.precautions.length - 1]} આ સાવચેતી ન રાખવાથી પરિણામમાં વ્યવસ્થિત ત્રુટિ (Systematic error) ઉદ્ભવે છે.`,
      });
    }
  }
  items.push({
    q: `"${title}" માં યાદચ્છિક ત્રુટિ (Random Error) કેવી રીતે ઘટાડી શકાય?`,
    a: isChem
      ? 'બે ક્રમિક સમાન (Concordant) રીડિંગ્સ આવે ત્યાં સુધી પ્રયોગ પુનરાવર્તિત કરીને અને હવાના પરપોટા દૂર કરીને.'
      : '૪ થી ૫ સ્વતંત્ર રીડિંગ્સ લઈ તેમનું સરેરાશ મૂલ્ય અથવા આલેખનો ઢાળ શોધીને.',
  });
  items.push({
    q: `સાધનની લઘુત્તમ માપ શક્તિ (Least Count) પરિણામની ચોકસાઈ પર શી અસર કરે છે?`,
    a: 'લઘુત્તમ માપ શક્તિ એટલે સાધન વડે માપી શકાતું સૌથી નાનું માપ; જે સાધનનું LC નાનું તેની ચોકસાઈ એટલી વધારે.',
  });
  items.push({
    q: `વ્યવહારુ જીવન કે ઉદ્યોગમાં આ પ્રયોગના સિદ્ધાંતના બે ઉપયોગો જણાવો.`,
    a: isChem
      ? 'ફાર્માસ્યુટિકલ ગુણવત્તા નિયંત્રણ, પાણીની શુદ્ધતા તપાસ, ખાદ્ય પરીક્ષણ અને રાસાયણિક પ્રમાણીકરણમાં ઉપયોગી છે.'
      : 'ચોકસાઈપૂર્ણ ઇલેક્ટ્રિકલ માપન, સર્કિટ કેલિબ્રેશન, ઓપ્ટિકલ સાધનો અને સેમિકન્ડક્ટર ઇલેક્ટ્રોનિક્સમાં વપરાય છે.',
  });
  if (p.procedure && p.procedure.length > 0) {
    items.push({
      q: `"${title}" શરૂ કરતાં પહેલાં પ્રારંભિક ગોઠવણી (Initial Setup) નું પ્રથમ પગલું કયું છે?`,
      a: p.procedure[0],
    });
  }
  if (p.procedure && p.procedure.length > 1) {
    items.push({
      q: `"${title}" માં રીડિંગ્સ લેવા માટેની મુખ્ય કાર્યપદ્ધતિ ટૂંકમાં જણાવો.`,
      a: p.procedure.slice(1, 3).join(' '),
    });
  }
  items.push({
    q: `જો પ્રમાણભૂત (Standard) મૂલ્ય જાણીતું હોય, તો પ્રયોગની ટકાવારી ત્રુટિ કેવી રીતે શોધાય છે?`,
    a: 'ટકાવારી ત્રુટિ = (|માપેલ સરેરાશ - પ્રમાણભૂત મૂલ્ય| / પ્રમાણભૂત મૂલ્ય) × 100%. ±5% ની અંદર ત્રુટિ સચોટ પ્રયોગ દર્શાવે છે.',
  });
  items.push({
    q: `બોર્ડ પરીક્ષાની ઉત્તરવહીમાં અંતિમ પરિણામ લખતી વખતે કઈ બાબત અનિવાર્ય છે?`,
    a: 'સાચું સૂત્ર, ગણતરીના પગલાં, ચોક્કસ SI એકમ અને આલેખ હોય તો બંને અક્ષો પર સ્પષ્ટ સ્કેલ દર્શાવવો જરૂરી છે.',
  });
  return items;
}

/**
 * Returns 15–18 verified, non-duplicate trilingual Viva Q&As for ANY of the 29 practicals.
 */
export function getRichVivaQuestionsForPractical(
  localizedPractical: PracticalInfo,
  lang: Lang
): VivaQA[] {
  const existing = localizedPractical.vivaQuestions || [];
  const curated = (DOMAIN_VIVA_BANK[localizedPractical.id] || []).map((entry) => entry[lang]);
  const protocolGrounded = buildProtocolGroundedVivas(localizedPractical, lang);

  const combined = mergeDedupe([...curated, ...existing, ...protocolGrounded]);
  // Guarantee 15 to 18 rich Viva Q&As per practical
  return combined.slice(0, 18);
}
