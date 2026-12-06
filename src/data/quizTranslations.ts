import { PracticalInfo, QuizQuestion } from '../types';
import { AppLanguage } from '../context/LanguageContext';
import { GSEB_DEFAULT_QUIZZES } from './gsebQuizData';
import { getLocalizedPracticals } from './localizedData';

export const QUIZ_TRANSLATIONS: Record<'en' | 'hi', Record<string, QuizQuestion[]>> = {
  en: {
    ohms_law: [
      {
        id: 'ohm_1',
        question: "According to Ohm's law at constant temperature, what is the shape of the V versus I graph for an ohmic conductor?",
        options: [
          'A straight line passing through the origin',
          'A parabolic curve',
          'A line parallel to the horizontal axis',
          'A rectangular hyperbola',
        ],
        correctAnswerIndex: 0,
        explanation: "By Ohm's law V = I · R, so V ∝ I. Hence the V vs I graph is a straight line passing through the origin whose slope gives resistance R.",
        conceptKey: 'Graph & Slope',
      },
      {
        id: 'ohm_2',
        question: "In the Ohm's law circuit, how are the voltmeter and ammeter connected respectively?",
        options: [
          'Voltmeter in parallel and ammeter in series',
          'Voltmeter in series and ammeter in parallel',
          'Both instruments in series',
          'Both instruments in parallel',
        ],
        correctAnswerIndex: 0,
        explanation: 'A voltmeter has very high resistance so it is connected in parallel across the resistor; an ammeter has very low resistance so it is placed in series to measure total current.',
        conceptKey: 'Circuit & Apparatus',
      },
      {
        id: 'ohm_3',
        question: 'If a 100 cm wire has a total resistance of 4.0 Ω, what is its resistance per unit length (r)?',
        options: ['0.04 Ω/cm', '0.4 Ω/cm', '400 Ω/cm', '25 Ω/cm'],
        correctAnswerIndex: 0,
        explanation: 'Resistance per unit length r = R / L = 4.0 Ω / 100 cm = 0.04 Ω/cm.',
        conceptKey: 'Formula & Calculation',
      },
      {
        id: 'ohm_4',
        question: "What error occurs if current flows continuously for a long time during Ohm's law verification?",
        options: [
          'Joule heating raises wire temperature and increases its resistance',
          'Wire resistance drops automatically to zero',
          'Voltmeter reading falls to zero',
          'No physical change occurs',
        ],
        correctAnswerIndex: 0,
        explanation: 'Metallic resistance increases with temperature (H = I²Rt). Keep the plug key closed only while recording readings so temperature remains constant.',
        conceptKey: 'Precaution & Error',
      },
      {
        id: 'ohm_5',
        question: 'If the length of a wire is doubled and its cross-sectional area is halved, its new resistance becomes:',
        options: ['4 times', '2 times', 'Half', 'Unchanged'],
        correctAnswerIndex: 0,
        explanation: "R = ρ(L/A). With L' = 2L and A' = A/2, R' = ρ(2L / (A/2)) = 4R.",
        conceptKey: 'Principle & Law',
      },
    ],
    meter_bridge: [
      {
        id: 'mb_1',
        question: 'On which fundamental electrical principle does a Meter Bridge operate?',
        options: [
          'Balanced Wheatstone Bridge Principle',
          'Faraday’s Law of Electromagnetic Induction',
          'Lenz’s Law',
          'Joule’s Heating Law',
        ],
        correctAnswerIndex: 0,
        explanation: 'A meter bridge is a practical form of a Wheatstone bridge (P/Q = R/S) where wire lengths l and (100 - l) provide the ratio arms.',
        conceptKey: 'Principle & Law',
      },
      {
        id: 'mb_2',
        question: 'In a meter bridge, with R = 3 Ω in the left gap, the null point is at l = 40 cm. What is the unknown resistance S?',
        options: ['4.5 Ω', '2.0 Ω', '6.0 Ω', '3.0 Ω'],
        correctAnswerIndex: 0,
        explanation: 'S = R · (100 - l) / l = 3 · (100 - 40) / 40 = 3 · (60 / 40) = 4.5 Ω.',
        conceptKey: 'Formula & Calculation',
      },
      {
        id: 'mb_3',
        question: 'Where should the null point ideally lie on the meter bridge wire for maximum accuracy?',
        options: [
          'Near the middle (between 40 cm and 60 cm)',
          'Near the start end (0 to 10 cm)',
          'Near the far end (90 to 100 cm)',
          'Accuracy does not depend on position',
        ],
        correctAnswerIndex: 0,
        explanation: 'Balancing near 50 cm maximizes Wheatstone bridge sensitivity and minimizes percentage and end errors.',
        conceptKey: 'Precaution & Error',
      },
      {
        id: 'mb_4',
        question: 'Why should the jockey never be slid roughly across the meter bridge wire?',
        options: [
          'Scraping makes the wire cross-section non-uniform and alters resistance per unit length',
          'The galvanometer burns out immediately',
          'The driver battery discharges instantly',
          'The brass strips melt',
        ],
        correctAnswerIndex: 0,
        explanation: 'Dragging the jockey wears the wire unevenly, ruining uniform resistance per unit length. Always tap gently.',
        conceptKey: 'Precaution & Error',
      },
    ],
    meter_bridge_series_parallel: [
      {
        id: 'mbsp_1',
        question: 'What is the equivalent resistance Rs when two resistors R₁ and R₂ are connected in series?',
        options: ['Rs = R₁ + R₂', 'Rs = (R₁ · R₂) / (R₁ + R₂)', 'Rs = R₁ - R₂', 'Rs = 1/R₁ + 1/R₂'],
        correctAnswerIndex: 0,
        explanation: 'In series, the same current passes through both resistors and potential differences add, giving Rs = R₁ + R₂.',
        conceptKey: 'Principle & Law',
      },
      {
        id: 'mbsp_2',
        question: 'If R₁ = 6 Ω and R₂ = 3 Ω are connected in parallel, what is the equivalent resistance Rp?',
        options: ['2.0 Ω', '9.0 Ω', '4.5 Ω', '18.0 Ω'],
        correctAnswerIndex: 0,
        explanation: 'Rp = (R₁ · R₂) / (R₁ + R₂) = (6 × 3) / (6 + 3) = 18 / 9 = 2.0 Ω.',
        conceptKey: 'Formula & Calculation',
      },
    ],
    galvanometer_resistance: [
      {
        id: 'galv_1',
        question: 'In the half-deflection method, connecting shunt resistance S reduces the deflection θ to:',
        options: ['θ / 2 (Half)', 'θ (Same)', '2θ (Double)', 'Zero'],
        correctAnswerIndex: 0,
        explanation: 'Shunt S is adjusted with key K2 closed until the galvanometer deflection becomes half (θ/2).',
        conceptKey: 'Principle & Law',
      },
      {
        id: 'galv_2',
        question: 'What is the SI unit of the figure of merit (k) of a galvanometer?',
        options: ['Ampere / division (A/div)', 'Volt / division', 'Ohm / division', 'Henry / division'],
        correctAnswerIndex: 0,
        explanation: 'Figure of merit k = I / θ represents the current required per scale division, measured in A/div.',
        conceptKey: 'Formula & Calculation',
      },
    ],
    potentiometer_emf: [
      {
        id: 'pot_emf_1',
        question: 'Why is a potentiometer superior to a voltmeter for measuring cell EMF?',
        options: [
          'It draws zero current from the cell at null balance (behaves like infinite resistance)',
          'It is smaller in physical size',
          'It contains no metallic wire',
          'It measures only AC voltage',
        ],
        correctAnswerIndex: 0,
        explanation: 'At the null point no current is drawn from the test cell, so it measures true EMF rather than terminal potential difference.',
        conceptKey: 'Principle & Law',
      },
      {
        id: 'pot_emf_2',
        question: 'Balancing lengths for Leclanché cell (E₁) and Daniell cell (E₂) are 360 cm and 240 cm. What is E₁ / E₂?',
        options: ['1.5 (3/2)', '0.67 (2/3)', '2.0', '1.0'],
        correctAnswerIndex: 0,
        explanation: 'E₁ / E₂ = l₁ / l₂ = 360 / 240 = 1.5.',
        conceptKey: 'Formula & Calculation',
      },
    ],
    prism_deviation: [
      {
        id: 'prism_1',
        question: 'What is the shape of the graph between angle of incidence (i) and angle of deviation (δ) for a glass prism?',
        options: ['U-shaped curve', 'Straight line', 'Circle', 'Zigzag line'],
        correctAnswerIndex: 0,
        explanation: 'As incidence angle i rises, deviation δ decreases to a minimum Dm and then rises again, yielding a U-shaped curve.',
        conceptKey: 'Graph & Slope',
      },
      {
        id: 'prism_2',
        question: 'Which formula gives the refractive index (n) of a prism from prism angle A and minimum deviation Dm?',
        options: [
          'n = sin((A + Dm)/2) / sin(A/2)',
          'n = sin(A/2) / sin((A + Dm)/2)',
          'n = (A + Dm) / A',
          'n = sin(i) · sin(r)',
        ],
        correctAnswerIndex: 0,
        explanation: 'The standard prism formula is n = sin((A + Dm)/2) / sin(A/2).',
        conceptKey: 'Formula & Calculation',
      },
    ],
    convex_lens_focal_length: [
      {
        id: 'lens_1',
        question: 'What is the thin lens equation used in the u-v focal length experiment?',
        options: [
          '1/f = 1/v - 1/u',
          '1/f = 1/v + 1/u',
          'f = u + v',
          'f = u / v',
        ],
        correctAnswerIndex: 0,
        explanation: 'With Cartesian signs, 1/f = 1/v - 1/u, giving f = (u · v) / (u + v) using magnitudes for a real image.',
        conceptKey: 'Formula & Calculation',
      },
      {
        id: 'lens_2',
        question: 'Which condition confirms that parallax has been completely removed on an optical bench?',
        options: [
          'Moving the eye sideways causes no relative shift between the pin tip and inverted image',
          'The object pin disappears completely',
          'The lens moves away from the bench',
          'The image turns erect',
        ],
        correctAnswerIndex: 0,
        explanation: 'Zero relative motion between the needle tip and image when moving the eye laterally confirms zero parallax.',
        conceptKey: 'Precaution & Error',
      },
    ],
    pn_junction_diode: [
      {
        id: 'pn_1',
        question: 'How should the battery terminals be connected to forward-bias a p-n junction diode?',
        options: [
          'p-side to battery positive (+) and n-side to negative (-)',
          'p-side to negative (-) and n-side to positive (+)',
          'Both sides to positive (+)',
          'Both sides grounded',
        ],
        correctAnswerIndex: 0,
        explanation: 'Connecting p to + and n to - narrows the depletion layer so forward current conducts easily.',
        conceptKey: 'Circuit & Apparatus',
      },
      {
        id: 'pn_2',
        question: 'What is the approximate knee (threshold) voltage for a Silicon (Si) diode?',
        options: ['0.7 V', '0.3 V', '1.5 V', '5.0 V'],
        correctAnswerIndex: 0,
        explanation: 'Silicon diodes have a knee voltage around 0.7 V (while Germanium is around 0.3 V).',
        conceptKey: 'Principle & Law',
      },
    ],
    titration_acid_base: [
      {
        id: 'titr_1',
        question: 'Which indicator is used when titrating a weak acid against NaOH, and what color change occurs at the end-point?',
        options: [
          'Phenolphthalein — Colorless to permanent light pink',
          'Methyl orange — Yellow to red',
          'Litmus — Blue to red',
          'Starch — Blue to colorless',
        ],
        correctAnswerIndex: 0,
        explanation: 'Phenolphthalein transitions sharply from colorless to permanent faint pink with one extra drop of NaOH.',
        conceptKey: 'Indicator & Color Change',
      },
      {
        id: 'titr_2',
        question: 'Which meniscus level should be read for colorless NaOH in a burette?',
        options: ['Lower concave meniscus', 'Upper convex meniscus', 'Middle wall mark', 'Any arbitrary point'],
        correctAnswerIndex: 0,
        explanation: 'For clear/colorless solutions in a glass burette, always read the bottom of the lower concave meniscus at eye level.',
        conceptKey: 'Precaution & Error',
      },
      {
        id: 'titr_3',
        question: 'If three successive burette readings are 9.8 mL, 9.6 mL, and 9.6 mL, what is the concordant volume?',
        options: ['9.6 mL', '9.8 mL', '9.67 mL', '10.0 mL'],
        correctAnswerIndex: 0,
        explanation: 'Two identical consecutive readings give the concordant volume, which is 9.6 mL.',
        conceptKey: 'Formula & Calculation',
      },
    ],
    redox_titration_mohr: [
      {
        id: 'mohr_1',
        question: 'Why is no external indicator added during KMnO₄ redox titrations?',
        options: [
          'KMnO₄ acts as its own self-indicator',
          "Mohr's salt acts as the indicator",
          'No color change takes place',
          'H₂SO₄ turns purple',
        ],
        correctAnswerIndex: 0,
        explanation: 'Deep purple MnO₄⁻ turns colorless Mn²⁺ during reaction; the first excess drop yields permanent light pink.',
        conceptKey: 'Principle & Law',
      },
      {
        id: 'mohr_2',
        question: 'Why is dilute HCl NOT used to acidify KMnO₄ titrations?',
        options: [
          'KMnO₄ oxidizes HCl to chlorine gas (Cl₂)',
          'HCl freezes the solution',
          'HCl prevents pink color formation',
          'HCl turns solid',
        ],
        correctAnswerIndex: 0,
        explanation: 'KMnO₄ oxidizes Cl⁻ to Cl₂, causing extra titrant consumption and false high readings.',
        conceptKey: 'Precaution & Error',
      },
    ],
    functional_group_test: [
      {
        id: 'func_1',
        question: 'Which gas evolves with brisk effervescence when saturated NaHCO₃ is added to a carboxylic acid (-COOH)?',
        options: ['Carbon dioxide (CO₂)', 'Hydrogen (H₂)', 'Oxygen (O₂)', 'Chlorine (Cl₂)'],
        correctAnswerIndex: 0,
        explanation: 'R-COOH + NaHCO₃ → R-COONa + H₂O + CO₂↑, which turns limewater milky.',
        conceptKey: 'Indicator & Color Change',
      },
      {
        id: 'func_2',
        question: 'Which classic test confirms an alcoholic (-OH) functional group by turning red?',
        options: [
          'Ceric ammonium nitrate test',
          'Tollens’ test',
          'Fehling’s test',
          'Biuret test',
        ],
        correctAnswerIndex: 0,
        explanation: 'Alcohols form a red complex with ceric ammonium nitrate reagent.',
        conceptKey: 'Principle & Law',
      },
    ],
  },
  hi: {
    ohms_law: [
      {
        id: 'ohm_1',
        question: 'ओम के नियम के अनुसार नियत ताप पर किसी चालक के लिए V और I के बीच का ग्राफ कैसा होता है?',
        options: [
          'मूल बिंदु से गुजरने वाली सरल रेखा (Straight Line)',
          'परवलयाकार वक्र',
          'क्षैतिज अक्ष के समानांतर रेखा',
          'अतिपरवलयाकार वक्र',
        ],
        correctAnswerIndex: 0,
        explanation: 'ओम के नियम V = I · R के अनुसार V ∝ I होता है, अतः ग्राफ मूल बिंदु से गुजरने वाली सरल रेखा मिलता है जिसकी ढाल प्रतिरोध R होती है।',
        conceptKey: 'ग्राफ और ढाल',
      },
      {
        id: 'ohm_2',
        question: 'ओम के नियम के परिपथ में वोल्टमीटर और अमीटर को क्रमशः किस क्रम में जोड़ा जाता है?',
        options: [
          'वोल्टमीटर समानांतर में और अमीटर श्रेणीक्रम में',
          'वोल्टमीटर श्रेणी में और अमीटर समानांतर में',
          'दोनों श्रेणीक्रम में',
          'दोनों समानांतर क्रम में',
        ],
        correctAnswerIndex: 0,
        explanation: 'उच्च प्रतिरोध के कारण वोल्टमीटर समानांतर में तथा न्यूनतम प्रतिरोध के कारण अमीटर श्रेणीक्रम में जोड़ा जाता है।',
        conceptKey: 'परिपथ एवं उपकरण',
      },
      {
        id: 'ohm_3',
        question: 'यदि 100 cm लंबे तार का कुल प्रतिरोध 4.0 Ω है, तो इसका प्रति सेमी प्रतिरोध (r) कितना होगा?',
        options: ['0.04 Ω/cm', '0.4 Ω/cm', '400 Ω/cm', '25 Ω/cm'],
        correctAnswerIndex: 0,
        explanation: 'प्रति इकाई लंबाई प्रतिरोध r = R / L = 4.0 / 100 = 0.04 Ω/cm।',
        conceptKey: 'सूत्र और गणना',
      },
      {
        id: 'ohm_4',
        question: 'प्रयोग के दौरान परिपथ में लंबे समय तक धारा प्रवाहित रखने पर क्या त्रुटि होती है?',
        options: [
          'जूल ऊष्मा से तार गर्म होने के कारण उसका प्रतिरोध बढ़ जाता है',
          'तार का प्रतिरोध शून्य हो जाता है',
          'वोल्टमीटर की रीडिंग शून्य हो जाती है',
          'कोई परिवर्तन नहीं होता',
        ],
        correctAnswerIndex: 0,
        explanation: 'धातुओं का प्रतिरोध ताप बढ़ने पर बढ़ता है; इसलिए केवल रीडिंग लेते समय ही कुंजी चालू रखें।',
        conceptKey: 'सावधानी व त्रुटि',
      },
      {
        id: 'ohm_5',
        question: 'यदि तार की लंबाई दोगुनी और अनुप्रस्थ काट का क्षेत्रफल आधा कर दिया जाए, तो नया प्रतिरोध कितना होगा?',
        options: ['4 गुना', '2 गुना', 'आधा', 'अपरिवर्तित'],
        correctAnswerIndex: 0,
        explanation: "R = ρ(L/A)। अतः L' = 2L और A' = A/2 रखने पर R' = 4R प्राप्त होता है।",
        conceptKey: 'सिद्धांत और नियम',
      },
    ],
    meter_bridge: [
      {
        id: 'mb_1',
        question: 'मीटर ब्रिज किस मूल विद्युत सिद्धांत पर कार्य करता है?',
        options: [
          'व्हीटस्टोन सेतु का संतुलन सिद्धांत',
          'फैराडे का विद्युतचुंबकीय प्रेरण नियम',
          'लेन्ज़ का नियम',
          'जूल का ऊष्मीय नियम',
        ],
        correctAnswerIndex: 0,
        explanation: 'मीटर ब्रिज संतुलित व्हीटस्टोन ब्रिज (P/Q = R/S) पर आधारित है।',
        conceptKey: 'सिद्धांत और नियम',
      },
      {
        id: 'mb_2',
        question: 'यदि मीटर ब्रिज में R = 3 Ω के लिए संतुलन लंबाई l = 40 cm हो, तो अज्ञात प्रतिरोध S कितना होगा?',
        options: ['4.5 Ω', '2.0 Ω', '6.0 Ω', '3.0 Ω'],
        correctAnswerIndex: 0,
        explanation: 'S = R · (100 - l) / l = 3 · (60 / 40) = 4.5 Ω।',
        conceptKey: 'सूत्र और गणना',
      },
      {
        id: 'mb_3',
        question: 'अधिकतम सटीकता हेतु मीटर ब्रिज में संतुलन बिंदु कहाँ मिलना सबसे आदर्श है?',
        options: [
          'तार के मध्य भाग में (40 cm से 60 cm के बीच)',
          'प्रारंभिक सिरे पर (0–10 cm)',
          'अंतिम सिरे पर (90–100 cm)',
          'स्थान से कोई फर्क नहीं पड़ता',
        ],
        correctAnswerIndex: 0,
        explanation: 'मध्य भाग (लगभग 50 cm) में ब्रिज की सुग्राहिता अधिकतम और अंत-त्रुटि न्यूनतम होती है।',
        conceptKey: 'सावधानी व त्रुटि',
      },
      {
        id: 'mb_4',
        question: 'मीटर ब्रिज के तार पर जॉकी को रगड़कर क्यों नहीं चलाना चाहिए?',
        options: [
          'तार का अनुप्रस्थ काट असमान होने से प्रति सेमी प्रतिरोध बदल जाता है',
          'गैल्वेनोमीटर तुरंत जल जाता है',
          'बैटरी डिस्चार्ज हो जाती है',
          'तार पिघल जाता है',
        ],
        correctAnswerIndex: 0,
        explanation: 'जॉकी रगड़ने से तार की मोटाई असमान हो जाती है, इसलिए हमेशा हल्के से स्पर्श कराएँ।',
        conceptKey: 'सावधानी व त्रुटि',
      },
    ],
    meter_bridge_series_parallel: [
      {
        id: 'mbsp_1',
        question: 'दो प्रतिरोधों R₁ और R₂ के श्रेणी संयोजन का तुल्य प्रतिरोध Rs क्या होता है?',
        options: ['Rs = R₁ + R₂', 'Rs = (R₁ · R₂) / (R₁ + R₂)', 'Rs = R₁ - R₂', 'Rs = 1/R₁ + 1/R₂'],
        correctAnswerIndex: 0,
        explanation: 'श्रेणीक्रम में समान धारा बहने से तुल्य प्रतिरोध Rs = R₁ + R₂ होता है।',
        conceptKey: 'सिद्धांत और नियम',
      },
      {
        id: 'mbsp_2',
        question: 'यदि R₁ = 6 Ω और R₂ = 3 Ω समानांतर में जुड़े हों, तो तुल्य प्रतिरोध Rp क्या होगा?',
        options: ['2.0 Ω', '9.0 Ω', '4.5 Ω', '18.0 Ω'],
        correctAnswerIndex: 0,
        explanation: 'Rp = (6 × 3) / (6 + 3) = 18 / 9 = 2.0 Ω।',
        conceptKey: 'सूत्र और गणना',
      },
    ],
    galvanometer_resistance: [
      {
        id: 'galv_1',
        question: 'अर्ध-विक्षेप विधि में शंट S जोड़ने पर गैल्वेनोमीटर का विक्षेप θ से बदलकर कितना होना चाहिए?',
        options: ['θ / 2 (आधा)', 'θ (समान)', '2θ (दोगुना)', 'शून्य'],
        correctAnswerIndex: 0,
        explanation: 'शंट S को इस प्रकार समायोजित किया जाता है कि विक्षेप ठीक आधा (θ/2) रह जाए।',
        conceptKey: 'सिद्धांत और नियम',
      },
      {
        id: 'galv_2',
        question: 'गैल्वेनोमीटर के दक्षतांक (k) का मात्रक क्या है?',
        options: ['Ampere / division (A/div)', 'Volt / division', 'Ohm / division', 'Henry / division'],
        correctAnswerIndex: 0,
        explanation: 'दक्षतांक k = I / θ प्रति भाग आवश्यक धारा है, जिसका मात्रक A/div है।',
        conceptKey: 'सूत्र और गणना',
      },
    ],
    potentiometer_emf: [
      {
        id: 'pot_emf_1',
        question: 'सेल का EMF मापने के लिए विभवमापी वोल्टमीटर से श्रेष्ठ क्यों है?',
        options: [
          'संतुलन स्थिति में यह सेल से शून्य धारा खींचता है (अनंत प्रतिरोध की तरह कार्य करता है)',
          'यह आकार में छोटा होता है',
          'इसमें कोई तार नहीं होता',
          'यह केवल AC मापता है',
        ],
        correctAnswerIndex: 0,
        explanation: 'शून्य विक्षेप विधि में सेल से कोई धारा प्रवाहित नहीं होती, जिससे वास्तविक EMF प्राप्त होता है।',
        conceptKey: 'सिद्धांत और नियम',
      },
      {
        id: 'pot_emf_2',
        question: 'लेक्लांशी व डेनियल सेलों की संतुलन लंबाइयाँ 360 cm और 240 cm हैं, तो E₁ / E₂ क्या होगा?',
        options: ['1.5 (3/2)', '0.67 (2/3)', '2.0', '1.0'],
        correctAnswerIndex: 0,
        explanation: 'E₁ / E₂ = l₁ / l₂ = 360 / 240 = 1.5।',
        conceptKey: 'सूत्र और गणना',
      },
    ],
    prism_deviation: [
      {
        id: 'prism_1',
        question: 'कांच के प्रिज्म के लिए आपतन कोण (i) व विचलन कोण (δ) का ग्राफ किस आकार का होता है?',
        options: ['U-आकार का वक्र', 'सीधी रेखा', 'वृत्त', 'ज़िगज़ैग रेखा'],
        correctAnswerIndex: 0,
        explanation: 'आपतन कोण बढ़ने पर विचलन पहले घटकर न्यूनतम मान Dm पर आता है और फिर बढ़ता है (U-आकार)।',
        conceptKey: 'ग्राफ और ढाल',
      },
      {
        id: 'prism_2',
        question: 'प्रिज्म का अपवर्तनांक (n) ज्ञात करने का सही सूत्र क्या है?',
        options: [
          'n = sin((A + Dm)/2) / sin(A/2)',
          'n = sin(A/2) / sin((A + Dm)/2)',
          'n = (A + Dm) / A',
          'n = sin(i) · sin(r)',
        ],
        correctAnswerIndex: 0,
        explanation: 'प्रिज्म सूत्र n = sin((A + Dm)/2) / sin(A/2) है।',
        conceptKey: 'सूत्र और गणना',
      },
    ],
    convex_lens_focal_length: [
      {
        id: 'lens_1',
        question: 'उत्तल लेंस की फोकस दूरी ज्ञात करने का सही लेंस सूत्र क्या है?',
        options: ['1/f = 1/v - 1/u', '1/f = 1/v + 1/u', 'f = u + v', 'f = u / v'],
        correctAnswerIndex: 0,
        explanation: 'मानक लेंस सूत्र 1/f = 1/v - 1/u है।',
        conceptKey: 'सूत्र और गणना',
      },
      {
        id: 'lens_2',
        question: 'प्रकाशीय बेंच पर लंबन (Parallax) दूर होने की पहचान क्या है?',
        options: [
          'आँख हिलाने पर पिन और उल्टे प्रतिबिंब के बीच कोई सापेक्ष विस्थापन नहीं होता',
          'पिन गायब हो जाती है',
          'लेंस हिल जाता है',
          'प्रतिबिंब सीधा बन जाता है',
        ],
        correctAnswerIndex: 0,
        explanation: 'आँख दाएँ-बाएँ करने पर पिन और प्रतिबिंब एक साथ स्थिर दिखें तो लंबन शून्य है।',
        conceptKey: 'सावधानी व त्रुटि',
      },
    ],
    pn_junction_diode: [
      {
        id: 'pn_1',
        question: 'p-n संधि डायोड को अग्र बायस में जोड़ने के लिए बैटरी के ध्रुव कैसे जोड़े जाते हैं?',
        options: [
          'p-क्षेत्र को धन (+) से और n-क्षेत्र को ऋण (-) से',
          'p-क्षेत्र को ऋण (-) से और n-क्षेत्र को धन (+) से',
          'दोनों को धन (+) से',
          'दोनों को भू-संपर्कित',
        ],
        correctAnswerIndex: 0,
        explanation: 'p को + और n को - से जोड़ने पर अवक्षय परत पतली होकर धारा बहने लगती है।',
        conceptKey: 'परिपथ एवं उपकरण',
      },
      {
        id: 'pn_2',
        question: 'सिलिकॉन (Si) डायोड के लिए नी-वोल्टेज (Knee Voltage) लगभग कितना होता है?',
        options: ['0.7 V', '0.3 V', '1.5 V', '5.0 V'],
        correctAnswerIndex: 0,
        explanation: 'Si डायोड के लिए ~0.7 V और Ge के लिए ~0.3 V होता है।',
        conceptKey: 'सिद्धांत और नियम',
      },
    ],
    titration_acid_base: [
      {
        id: 'titr_1',
        question: 'अम्ल बनाम NaOH अनुमापन में कौन-सा सूचक उपयोग होता है व अंतिम बिंदु पर क्या रंग आता है?',
        options: [
          'फ़िनॉल्फ्थेलिन — रंगहीन से स्थायी हल्का गुलाबी',
          'मेथिल ऑरेंज — पीले से लाल',
          'लिटमस — नीले से लाल',
          'स्टार्च — नीले से रंगहीन',
        ],
        correctAnswerIndex: 0,
        explanation: 'फ़िनॉल्फ्थेलिन क्षारीय अंतिम बिंदु पर रंगहीन से हल्का गुलाबी हो जाता है।',
        conceptKey: 'सूचक व रंग परिवर्तन',
      },
      {
        id: 'titr_2',
        question: 'रंगहीन NaOH विलयन के लिए ब्यूरेट में कौन-सा तल पढ़ा जाता है?',
        options: ['निचला अवतल मेनिस्कस (Lower Meniscus)', 'ऊपरी तल', 'मध्य रेखा', 'कोई भी'],
        correctAnswerIndex: 0,
        explanation: 'पारदर्शी विलयन हेतु निचला अवतल मेनिस्कस आँख के स्तर से पढ़ा जाता है।',
        conceptKey: 'सावधानी व त्रुटि',
      },
      {
        id: 'titr_3',
        question: 'यदि तीन रीडिंग 9.8 mL, 9.6 mL और 9.6 mL हैं, तो सुसंगत आयतन क्या होगा?',
        options: ['9.6 mL', '9.8 mL', '9.67 mL', '10.0 mL'],
        correctAnswerIndex: 0,
        explanation: 'दो लगातार समान रीडिंग सुसंगत आयतन (9.6 mL) कहलाती हैं।',
        conceptKey: 'सूत्र और गणना',
      },
    ],
    redox_titration_mohr: [
      {
        id: 'mohr_1',
        question: 'KMnO₄ के रेडॉक्स अनुमापन में बाहरी सूचक क्यों नहीं डाला जाता?',
        options: [
          'KMnO₄ स्वयं-सूचक (Self-Indicator) का कार्य करता है',
          'मोहर लवण सूचक है',
          'रंग नहीं बदलता',
          'H₂SO₄ सूचक है',
        ],
        correctAnswerIndex: 0,
        explanation: 'बैंगनी KMnO₄ अंतिम बिंदु पर अतिरिक्त बूंद से स्थायी हल्का गुलाबी रंग दे देता है।',
        conceptKey: 'सिद्धांत और नियम',
      },
      {
        id: 'mohr_2',
        question: 'KMnO₄ अनुमापन में अम्लीय माध्यम के लिए तनु HCl क्यों नहीं उपयोग करते?',
        options: [
          'KMnO₄ द्वारा HCl का Cl₂ गैस में ऑक्सीकरण हो जाता है',
          'HCl रंग रोकता है',
          'HCl जम जाता है',
          'कोई कारण नहीं',
        ],
        correctAnswerIndex: 0,
        explanation: 'HCl का ऑक्सीकरण होने से अतिरिक्त KMnO₄ खर्च होता है और गलत मान आता है।',
        conceptKey: 'सावधानी व त्रुटि',
      },
    ],
    functional_group_test: [
      {
        id: 'func_1',
        question: 'कार्बोक्सिलिक अम्ल (-COOH) में NaHCO₃ मिलाने पर कौन-सी गैस तेज बुदबुदों के साथ निकलती है?',
        options: ['कार्बन डाइऑक्साइड (CO₂)', 'हाइड्रोजन (H₂)', 'ऑक्सीजन (O₂)', 'क्लोरीन (Cl₂)'],
        correctAnswerIndex: 0,
        explanation: 'R-COOH + NaHCO₃ → R-COONa + H₂O + CO₂↑।',
        conceptKey: 'सूचक व रंग परिवर्तन',
      },
      {
        id: 'func_2',
        question: 'ऐल्कोहॉलीय (-OH) समूह के लिए कौन-सा परीक्षण लाल रंग देता है?',
        options: [
          'सेरिक अमोनियम नाइट्रेट परीक्षण',
          'टॉलेन परीक्षण',
          'फेहलिंग परीक्षण',
          'बाययूरेट परीक्षण',
        ],
        correctAnswerIndex: 0,
        explanation: 'सेरिक अमोनियम नाइट्रेट के साथ ऐल्कोहॉल लाल रंग का संकुल बनाता है।',
        conceptKey: 'सिद्धांत और नियम',
      },
    ],
  },
};

const CONCEPT_LABELS: Record<AppLanguage, { formula: string; viva: string; aim: string; precaution: string; apparatus: string }> = {
  gu: {
    formula: 'સૂત્ર અને ગણતરી',
    viva: 'વાઇવા કોન્સેપ્ટ',
    aim: 'સિદ્ધાંત અને હેતુ',
    precaution: 'સાવચેતી અને ત્રુટિ',
    apparatus: 'સાધનો અને રસાયણો',
  },
  en: {
    formula: 'Formula & Calculation',
    viva: 'Board Viva Concept',
    aim: 'Principle & Aim',
    precaution: 'Precaution & Error',
    apparatus: 'Apparatus & Reagents',
  },
  hi: {
    formula: 'सूत्र और गणना',
    viva: 'वाइवा अवधारणा',
    aim: 'सिद्धांत व उद्देश्य',
    precaution: 'सावधानी व त्रुटि',
    apparatus: 'उपकरण एवं रसायन',
  },
};

function trimOptionText(text: string, maxLen = 155): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim() + '…';
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildOptionsWithCorrect(
  correct: string,
  candidates: string[],
  seedStr: string
): { options: string[]; correctAnswerIndex: number } | null {
  const cleanCorrect = trimOptionText(correct);
  if (!cleanCorrect) return null;

  const distractors: string[] = [];
  const seen = new Set<string>([cleanCorrect.toLowerCase()]);

  const startOffset = candidates.length > 0 ? stableHash(seedStr) % candidates.length : 0;
  for (let i = 0; i < candidates.length && distractors.length < 3; i++) {
    const raw = candidates[(startOffset + i) % candidates.length];
    const clean = trimOptionText(raw);
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key) && key.length >= 3) {
      seen.add(key);
      distractors.push(clean);
    }
  }

  if (distractors.length < 3) return null;

  const correctIdx = stableHash(seedStr + '_pos') % 4;
  const options: string[] = [];
  let dIdx = 0;
  for (let slot = 0; slot < 4; slot++) {
    if (slot === correctIdx) {
      options.push(cleanCorrect);
    } else {
      options.push(distractors[dIdx++]);
    }
  }

  return { options, correctAnswerIndex: correctIdx };
}

function getCuratedQuestionsForPractical(practicalId: string, language: AppLanguage): QuizQuestion[] {
  if (language === 'gu') {
    return GSEB_DEFAULT_QUIZZES[practicalId] ? [...GSEB_DEFAULT_QUIZZES[practicalId]] : [];
  }
  const dict = QUIZ_TRANSLATIONS[language];
  return dict?.[practicalId] ? [...dict[practicalId]] : [];
}

function synthesizePracticalMcqs(
  p: PracticalInfo,
  allPracticals: PracticalInfo[],
  language: AppLanguage,
  prefixTitleInQuestion = false
): QuizQuestion[] {
  const labels = CONCEPT_LABELS[language];
  const sameSubject = allPracticals.filter((other) => other.subject === p.subject && other.id !== p.id);
  const peers = sameSubject.length >= 3 ? sameSubject : allPracticals.filter((other) => other.id !== p.id);

  const pTitle = language === 'gu' ? p.gujaratiTitle : p.title;
  const shortTitle = pTitle.replace(/\([^)]*\)/g, '').trim();
  const titleTag = prefixTitleInQuestion ? `[${shortTitle}] ` : '';

  const out: QuizQuestion[] = [];

  // 1. Working Formula MCQ
  if (p.formula && p.formula.trim()) {
    const formulaPool = peers.map((x) => x.formula).filter(Boolean);
    const built = buildOptionsWithCorrect(p.formula, formulaPool, `${p.id}_formula`);
    if (built) {
      const qText =
        language === 'en'
          ? `${titleTag}Which working formula correctly applies to "${shortTitle}"?`
          : language === 'hi'
          ? `${titleTag}"${shortTitle}" प्रयोग के लिए सही कार्य सूत्र कौन-सा है?`
          : `${titleTag}"${shortTitle}" પ્રયોગ માટે કયું મુખ્ય ગણતરી સૂત્ર લાગુ પડે છે?`;
      const expl =
        language === 'en'
          ? `The verified working formula for ${shortTitle} is: ${p.formula}.`
          : language === 'hi'
          ? `${shortTitle} का मानक कार्य सूत्र है: ${p.formula}।`
          : `${shortTitle} માટે પ્રમાણભૂત ગણતરી સૂત્ર: ${p.formula}.`;
      out.push({
        id: `${p.id}_syn_formula`,
        question: qText,
        options: built.options,
        correctAnswerIndex: built.correctAnswerIndex,
        explanation: expl,
        conceptKey: labels.formula,
      });
    }
  }

  // 2. Experiment Aim / Identification MCQ
  if (p.aim && p.aim.trim()) {
    const titlePool = peers.map((x) => (language === 'gu' ? x.gujaratiTitle : x.title)).filter(Boolean);
    const built = buildOptionsWithCorrect(pTitle, titlePool, `${p.id}_aim`);
    if (built) {
      const aimText = trimOptionText(p.aim, 190);
      const qText =
        language === 'en'
          ? `Which Class 12 laboratory experiment matches the aim: "${aimText}"?`
          : language === 'hi'
          ? `कौन-सा कक्षा 12 प्रयोग इस उद्देश्य से संबंधित है: "${aimText}"?`
          : `નીચેનામાંથી કયા પ્રયોગનો મુખ્ય હેતુ "${aimText}" છે?`;
      out.push({
        id: `${p.id}_syn_aim`,
        question: qText,
        options: built.options,
        correctAnswerIndex: built.correctAnswerIndex,
        explanation: `${pTitle} — ${p.aim}`,
        conceptKey: labels.aim,
      });
    }
  }

  // 3. Key Precaution MCQ
  if (p.precautions && p.precautions.length > 0) {
    const precPool = peers.flatMap((x) => x.precautions || []).filter(Boolean);
    const built = buildOptionsWithCorrect(p.precautions[0], precPool, `${p.id}_prec0`);
    if (built) {
      const qText =
        language === 'en'
          ? `${titleTag}Which precaution is essential to prevent experimental errors in this lab?`
          : language === 'hi'
          ? `${titleTag}इस प्रयोग में त्रुटि से बचने के लिए कौन-सी सावधानी सबसे आवश्यक है?`
          : `${titleTag}આ પ્રયોગમાં વ્યવસ્થિત ત્રુટિ નિવારવા કઈ સાવચેતી અત્યંત જરૂરી છે?`;
      out.push({
        id: `${p.id}_syn_prec`,
        question: qText,
        options: built.options,
        correctAnswerIndex: built.correctAnswerIndex,
        explanation: p.precautions[0],
        conceptKey: labels.precaution,
      });
    }
  }

  // 4. Apparatus / Chemicals MCQ
  const reagentList = p.subject === 'chemistry' && p.chemicals && p.chemicals.length > 0
    ? p.chemicals.slice(0, 3).join(', ')
    : p.apparatus.slice(0, 3).join(', ');
  if (reagentList) {
    const appPool = peers
      .map((x) =>
        x.subject === 'chemistry' && x.chemicals && x.chemicals.length > 0
          ? x.chemicals.slice(0, 3).join(', ')
          : x.apparatus.slice(0, 3).join(', ')
      )
      .filter(Boolean);
    const built = buildOptionsWithCorrect(reagentList, appPool, `${p.id}_app`);
    if (built) {
      const qText =
        language === 'en'
          ? `${titleTag}Which set of apparatus / reagents is primarily required for "${shortTitle}"?`
          : language === 'hi'
          ? `${titleTag}"${shortTitle}" प्रयोग के लिए मुख्य रूप से किन उपकरणों / अभिकर्मकों की आवश्यकता होती है?`
          : `${titleTag}"${shortTitle}" પ્રયોગ માટે મુખ્યત્વે કયા સાધનો કે રસાયણોનો સમૂહ જરૂરી છે?`;
      out.push({
        id: `${p.id}_syn_app`,
        question: qText,
        options: built.options,
        correctAnswerIndex: built.correctAnswerIndex,
        explanation: `${p.apparatus.join(', ')}${p.chemicals?.length ? ' | ' + p.chemicals.join(', ') : ''}`,
        conceptKey: labels.apparatus,
      });
    }
  }

  // 5. Viva-Derived Domain MCQs (15–18 questions per practical!)
  const otherAnswersPool = peers.flatMap((x) => (x.vivaQuestions || []).map((v) => v.a)).filter(Boolean);
  (p.vivaQuestions || []).forEach((viva, idx) => {
    const built = buildOptionsWithCorrect(viva.a, otherAnswersPool, `${p.id}_viva_${idx}`);
    if (!built) return;
    const rawQ = viva.q.trim();
    const qText = prefixTitleInQuestion && !rawQ.toLowerCase().includes(shortTitle.slice(0, 10).toLowerCase())
      ? `[${shortTitle}] ${rawQ}`
      : rawQ;
    out.push({
      id: `${p.id}_viva_mcq_${idx}`,
      question: qText,
      options: built.options,
      correctAnswerIndex: built.correctAnswerIndex,
      explanation: viva.a,
      conceptKey: labels.viva,
    });
  });

  return out;
}

function dedupeQuestions(list: QuizQuestion[]): QuizQuestion[] {
  const seen = new Set<string>();
  const res: QuizQuestion[] = [];
  for (const q of list) {
    const norm = q.question.replace(/\s+/g, ' ').trim().toLowerCase();
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    res.push(q);
  }
  return res;
}

export function getLocalizedQuizQuestions(
  practicalId: string,
  language: AppLanguage,
  desiredCount: number = 10,
  mixAllPracticals: boolean = false
): QuizQuestion[] {
  const targetCount = Math.min(35, Math.max(1, Math.round(desiredCount || 10)));
  const allPracticals = getLocalizedPracticals(language);

  if (mixAllPracticals || practicalId === 'all_practicals') {
    // Build per-practical queues combining curated + synthesized MCQs, then round-robin across all 29 practicals
    const perPracticalQueues = allPracticals.map((p) => {
      const curated = getCuratedQuestionsForPractical(p.id, language);
      const synthesized = synthesizePracticalMcqs(p, allPracticals, language, true);
      return dedupeQuestions([...curated, ...synthesized]);
    });

    const mixed: QuizQuestion[] = [];
    const maxDepth = Math.max(...perPracticalQueues.map((q) => q.length), 0);
    for (let round = 0; round < maxDepth && mixed.length < targetCount + 10; round++) {
      for (let pIdx = 0; pIdx < perPracticalQueues.length; pIdx++) {
        const item = perPracticalQueues[pIdx][round];
        if (item) mixed.push(item);
      }
    }

    return dedupeQuestions(mixed).slice(0, targetCount);
  }

  const targetPractical = allPracticals.find((p) => p.id === practicalId) || allPracticals[0];
  const curated = getCuratedQuestionsForPractical(targetPractical.id, language);
  const synthesized = synthesizePracticalMcqs(targetPractical, allPracticals, language, false);
  let pool = dedupeQuestions([...curated, ...synthesized]);

  // If user asks for more questions than a single practical has (e.g., 25–35), top up with same-subject board practical MCQs
  if (pool.length < targetCount) {
    const peerPracticals = [
      ...allPracticals.filter((p) => p.id !== targetPractical.id && p.subject === targetPractical.subject),
      ...allPracticals.filter((p) => p.subject !== targetPractical.subject),
    ];
    for (const peer of peerPracticals) {
      if (pool.length >= targetCount + 5) break;
      const peerItems = [
        ...getCuratedQuestionsForPractical(peer.id, language),
        ...synthesizePracticalMcqs(peer, allPracticals, language, true).slice(0, 3),
      ];
      pool = dedupeQuestions([...pool, ...peerItems]);
    }
  }

  return pool.slice(0, targetCount);
}

