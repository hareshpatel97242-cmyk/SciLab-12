import { LocalizedPracticalFields } from './practicalsTranslationsPhysicsA';

export interface LocalizedColorTestFields {
  name: string;
  reagents: string[];
  initialColor: string;
  finalColor: string;
  resultDescription: string;
  equation: string;
}

export interface LocalizedTopicFields {
  name: string;
  description: string;
  keyPoints: string[];
  vivaPrompt: string;
}

export const CHEMISTRY_TRANSLATIONS: Record<'en' | 'hi', Record<string, LocalizedPracticalFields>> = {
  en: {
    titration_acid_base: {
      title: '19. Volumetric Analysis - Acid-Base Titration (HCl vs NaOH)',
      section: 'Volumetric',
      aim: 'To determine the molarity and strength of a given unknown hydrochloric acid (HCl) solution by titrating it against a standard 0.1 M sodium hydroxide (NaOH) solution.',
      apparatus: [
        'Burette (50 mL) and burette stand',
        'Pipette (10 mL)',
        'Conical flask (100 mL)',
        'Dropper, funnel, and white tile',
      ],
      chemicals: [
        'Unknown HCl solution',
        'Standard 0.1 M NaOH solution',
        'Phenolphthalein indicator',
      ],
      theory:
        'A strong acid and strong base undergo neutralization: HCl + NaOH → NaCl + H₂O. At the equivalence point, moles of acid equal moles of base (M₁V₁ = M₂V₂). Phenolphthalein stays colorless in acidic solution and turns pale pink at the alkaline end-point.',
      formula: 'M₁ · V₁ (Acid) = M₂ · V₂ (Base) ⇒ M₁ = (M₂ · V₂) / V₁ (mol/L) | Strength = M₁ × 36.5 g/L',
      procedure: [
        '1. Rinse and fill the burette with standard 0.1 M NaOH up to the 0.0 mL zero mark.',
        '2. Pipette out 10 mL of unknown HCl solution into a clean conical flask.',
        '3. Add 2–3 drops of phenolphthalein indicator (the solution remains colorless).',
        '4. Add NaOH dropwise from the burette while constantly swirling the conical flask.',
        '5. Stop immediately when one single drop produces a permanent pale pink color and note the burette reading.',
        '6. Repeat three times to obtain concordant readings.',
      ],
      observationTableHeaders: ['Sr. No.', 'Volume of HCl V1 (mL)', 'Initial Reading (mL)', 'Final Reading (mL)', 'Volume of NaOH V2 (mL)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Volume of HCl V1 (mL)': 10.0, 'Initial Reading (mL)': 0.0, 'Final Reading (mL)': 10.2, 'Volume of NaOH V2 (mL)': 10.2 },
        { 'Sr. No.': 2, 'Volume of HCl V1 (mL)': 10.0, 'Initial Reading (mL)': 0.0, 'Final Reading (mL)': 10.0, 'Volume of NaOH V2 (mL)': 10.0 },
        { 'Sr. No.': 3, 'Volume of HCl V1 (mL)': 10.0, 'Initial Reading (mL)': 0.0, 'Final Reading (mL)': 10.0, 'Volume of NaOH V2 (mL)': 10.0 },
      ],
      calculationSample: 'Concordant volume V2 = 10.0 mL. M1 = (0.1 × 10.0) / 10.0 = 0.1 M. Strength = 0.1 × 36.5 = 3.65 g/L.',
      precautions: [
        'Remove all air bubbles from the burette nozzle before setting the initial reading.',
        'Stop addition at the first permanent pale pink tinge caused by a single drop.',
      ],
      vivaQuestions: [
        {
          q: 'What is the end-point in an acid-base titration?',
          a: 'The exact stage at which the reaction reaches completion, indicated by a sharp, permanent color change of the indicator.',
        },
      ],
    },
    redox_titration_mohr: {
      title: "20. Redox Titration - KMnO4 vs Mohr's Salt",
      section: 'Volumetric',
      aim: "To determine the molarity and strength (g/L) of a given KMnO₄ solution by titrating it against a standard 0.05 M ferrous ammonium sulfate (Mohr's salt) solution.",
      apparatus: ['Burette, pipette, conical flask, test tube, burette stand, white tile'],
      chemicals: [
        'Unknown KMnO₄ solution',
        "0.05 M Mohr's salt solution FeSO₄·(NH₄)₂SO₄·6H₂O",
        'Dilute H₂SO₄ (2 N)',
      ],
      theory:
        'In acidic medium, KMnO₄ acts as a strong oxidizing agent, oxidizing Fe²⁺ to Fe³⁺ while reducing to colorless Mn²⁺. KMnO₄ serves as its own self-indicator: 2KMnO₄ + 3H₂SO₄ + 10FeSO₄ → K₂SO₄ + 2MnSO₄ + 5Fe₂(SO₄)₃ + 8H₂O.',
      formula: 'M(KMnO₄) = (M(Mohr) · V(Mohr) · 2) / (10 · V(KMnO₄)) | Strength = M × 158 g/L',
      procedure: [
        '1. Fill the burette with dark purple KMnO₄ solution and read the upper meniscus at 0.0 mL.',
        "2. Pipette 10 mL of standard 0.05 M Mohr's salt solution into a conical flask.",
        '3. Add one test tube full of dilute H₂SO₄.',
        '4. No external indicator is needed. Titrate with KMnO₄ while swirling continuously.',
        '5. Record the burette reading at the appearance of a permanent light pink color.',
      ],
      observationTableHeaders: ['Sr. No.', "Mohr's Salt Vol (mL)", 'Initial Reading (mL)', 'Final Reading (mL)', 'KMnO4 Vol (mL)'],
      precautions: [
        'Always read the upper meniscus for dark-colored KMnO₄ solutions.',
        'Never use dilute HCl or HNO₃; always use dilute H₂SO₄ to acidify the medium.',
      ],
      vivaQuestions: [
        {
          q: 'Why is dilute HCl not used to acidify KMnO4 titrations?',
          a: 'KMnO₄ oxidizes HCl into chlorine gas (Cl₂), causing excess KMnO₄ consumption and inaccurate readings.',
        },
      ],
    },
    redox_titration_oxalic: {
      title: '21. Redox Titration - KMnO4 vs Oxalic Acid',
      section: 'Volumetric',
      aim: 'To determine the molarity and strength of a given KMnO₄ solution by titrating it against standard 0.05 M oxalic acid.',
      apparatus: ['Burette, pipette, conical flask, Bunsen burner, tripod stand, wire gauze, thermometer'],
      chemicals: ['Unknown KMnO₄ solution', '0.05 M Oxalic acid (COOH)₂·2H₂O', 'Dilute H₂SO₄'],
      theory:
        'Warm oxalic acid is oxidized to CO₂ by KMnO₄ in acidic medium: 2KMnO₄ + 3H₂SO₄ + 5(COOH)₂ → K₂SO₄ + 2MnSO₄ + 10CO₂ + 8H₂O. Because the reaction is slow at room temperature, the mixture is heated to 60°C–70°C.',
      formula: 'M(KMnO₄) = (M(Oxalic) · V(Oxalic) · 2) / (5 · V(KMnO₄)) | Strength = M × 158 g/L',
      procedure: [
        '1. Pipette 10 mL of 0.05 M oxalic acid and add one test tube of dilute H₂SO₄ to the flask.',
        '2. Heat the flask to 60°C–70°C (just steaming, not boiling).',
        '3. Titrate the warm solution dropwise with KMnO₄ until a permanent pale pink color appears.',
      ],
      observationTableHeaders: ['Sr. No.', 'Oxalic Acid (mL)', 'KMnO4 Burette Reading (mL)'],
      precautions: ['Do not overheat or boil the solution above 70°C, as oxalic acid decomposes.'],
      vivaQuestions: [
        {
          q: 'Why is the oxalic acid mixture heated before titrating with KMnO4?',
          a: 'The reaction between MnO₄⁻ and oxalate ions is very slow at room temperature; heating speeds up the reaction.',
        },
      ],
    },
    salt_analysis: {
      title: '22. Inorganic Qualitative Salt Analysis (Cation & Anion)',
      section: 'Inorganic',
      aim: 'To systematically identify one cation (basic radical) and one anion (acidic radical) present in the given unknown inorganic salt.',
      apparatus: ['Test tubes, test tube stand, holder, burner, glass rod, watch glass, dropper'],
      chemicals: [
        'Unknown salt',
        'Dilute HCl, conc. H₂SO₄, AgNO₃, BaCl₂, Nessler’s reagent, NaOH, K₄[Fe(CN)₆], ammonium molybdate',
      ],
      theory:
        'Qualitative salt analysis tests anions (CO₃²⁻, S²⁻, NO₂⁻, Cl⁻, Br⁻, I⁻, NO₃⁻, CH₃COO⁻, SO₄²⁻, PO₄³⁻) and cations across Groups 0–VI (NH₄⁺, Pb²⁺, Cu²⁺, Fe³⁺/Al³⁺, Zn²⁺/Ni²⁺/Co²⁺/Mn²⁺, Ba²⁺/Sr²⁺/Ca²⁺, Mg²⁺) using preliminary and confirmatory tests.',
      formula: 'Unknown Salt = Cation + Anion (e.g., NH₄Cl, Cu(NO₃)₂, BaCl₂, FeCl₃)',
      procedure: [
        '1. Preliminary checks: observe salt color (Blue → Cu²⁺, Green → Ni²⁺/Fe²⁺, Brown → Fe³⁺) and odor (Vinegar → CH₃COO⁻, Ammonia → NH₄⁺).',
        '2. Anion group tests: Salt + dil. HCl (effervescence → CO₃²⁻); Salt + conc. H₂SO₄ (pungent fumes → Cl⁻, brown fumes → NO₃⁻).',
        '3. Confirmatory anion tests: AgNO₃ (curdy white ppt → Cl⁻), Brown ring test (→ NO₃⁻), BaCl₂ (insoluble white ppt → SO₄²⁻).',
        '4. Cation analysis: prepare original solution (O.S.), precipitate groups systematically, and run confirmatory color tests.',
      ],
      observationTableHeaders: ['Sr. No.', 'Test / Experiment', 'Observation', 'Inference / Result'],
      precautions: [
        'Keep the mouth of the test tube pointed away when heating or adding concentrated H₂SO₄.',
        'Do not shake the test tube during the brown ring test for nitrate.',
      ],
      vivaQuestions: [
        {
          q: 'What is the chemical formula of the brown ring formed in the nitrate test?',
          a: '[Fe(H₂O)₅(NO)]SO₄ (nitrosoferrous sulfate).',
        },
      ],
    },
    functional_group_test: {
      title: '23. Organic Functional Group Identification',
      section: 'Organic',
      aim: 'To identify the functional group present in a given organic compound (-OH, Ar-OH, -CHO, >C=O, -COOH, or -NH₂).',
      apparatus: ['Test tubes, water bath, burner, dropper'],
      chemicals: [
        'Tollens’ reagent, Fehling’s solutions A & B, sodium bicarbonate, neutral FeCl₃, ceric ammonium nitrate, 2,4-DNP',
      ],
      theory:
        'Each functional group exhibits characteristic chemical reactions: aldehydes produce a silver mirror with Tollens’ reagent, carboxylic acids evolve CO₂ briskly with NaHCO₃, and phenols form violet/green complexes with neutral FeCl₃.',
      formula: '-CHO (Aldehyde), >C=O (Ketone), -COOH (Carboxylic Acid), -OH (Alcohol), Ar-OH (Phenol)',
      procedure: [
        '1. Litmus test: blue litmus turns red → acidic -COOH or phenol.',
        '2. NaHCO₃ test: brisk effervescence of CO₂ → carboxylic acid (-COOH).',
        '3. Neutral FeCl₃ test: violet or green coloration → phenolic (-OH).',
        '4. Tollens’ test (Silver Mirror): silver deposit on test tube wall → aldehyde (-CHO).',
        '5. Ceric ammonium nitrate test: red coloration → alcohol (-OH).',
      ],
      observationTableHeaders: ['Sr. No.', 'Test Name', 'Observation', 'Inference'],
      precautions: [
        'Always use freshly prepared Tollens’ reagent.',
        'Heat flammable organic liquids gently in a water bath instead of directly over an open flame.',
      ],
      vivaQuestions: [
        { q: 'What is Tollens’ reagent?', a: 'Ammoniacal silver nitrate solution, [Ag(NH₃)₂]OH.' },
      ],
    },
    sol_preparation: {
      title: '24. Preparation of Colloidal Sols (Lyophilic & Lyophobic)',
      section: 'Inorganic',
      aim: 'To prepare a lyophilic sol (Starch sol) and a lyophobic sol (Ferric hydroxide Fe(OH)₃ sol).',
      apparatus: ['Beaker (250 mL), tripod stand, burner, glass rod, funnel, filter paper'],
      chemicals: ['Soluble starch powder, 2% FeCl₃ solution, distilled water'],
      theory:
        'Colloidal particles range from 1 nm to 1000 nm. Starch readily disperses in hot water as a stable lyophilic sol, whereas Fe(OH)₃ lyophobic sol is formed by hydrolysis of FeCl₃: FeCl₃ + 3H₂O → Fe(OH)₃ (sol) + 3HCl.',
      formula: 'FeCl₃ + 3H₂O ⇌ Fe(OH)₃ (Reddish-Brown Sol) + 3HCl',
      procedure: [
        '1. Starch sol: make a thin paste of 1 g starch in cold water and stir it slowly into 100 mL boiling distilled water; boil 2 minutes and cool.',
        '2. Fe(OH)₃ sol: boil 100 mL distilled water vigorously and add 2% FeCl₃ dropwise until a deep reddish-brown sol forms.',
      ],
      observationTableHeaders: ['Sol Type', 'Color', 'Stability', 'Tyndall Effect'],
      precautions: [
        'Water must be kept boiling while adding FeCl₃ dropwise.',
        'All glassware must be thoroughly clean and free from electrolytes/detergents.',
      ],
      vivaQuestions: [
        { q: 'What is the Tyndall effect?', a: 'Scattering of a light beam by colloidal particles, making the path visible.' },
      ],
    },
    chemical_kinetics: {
      title: '25. Chemical Kinetics - Reaction Rate (Na2S2O3 + HCl)',
      section: 'Volumetric',
      aim: 'To study the effect of concentration on the rate of reaction between sodium thiosulfate (Na₂S₂O₃) and hydrochloric acid (HCl).',
      apparatus: ['Conical flask (100 mL), stopwatch, measuring cylinder, white paper with cross mark (X)'],
      chemicals: ['0.1 M Na₂S₂O₃ solution', '1 M HCl solution, distilled water'],
      theory:
        'Na₂S₂O₃ + 2HCl → 2NaCl + SO₂ + S↓ + H₂O. Precipitated colloidal sulfur makes the solution turbid until the cross mark disappears. Higher concentration increases collision frequency, reducing time t and increasing reaction rate (1/t).',
      formula: 'Reaction Rate ∝ 1 / t (sec⁻¹)',
      procedure: [
        '1. Measure 10, 20, 30, 40, and 50 mL of Na₂S₂O₃ into separate flasks and dilute each to 50 mL with distilled water.',
        '2. Place the flask over an ink cross mark (X) on white paper.',
        '3. Add 5 mL of 1 M HCl and immediately start the stopwatch.',
        '4. Look vertically downward and stop the clock as soon as the cross disappears; note time t.',
        '5. Plot reaction rate 1/t versus concentration.',
      ],
      observationTableHeaders: ['Sr. No.', 'Na2S2O3 Vol (mL)', 'Water Vol (mL)', 'HCl Vol (mL)', 'Time t (sec)', 'Rate 1/t (sec⁻¹)'],
      precautions: [
        'Always view the cross vertically from above in the same lighting.',
        'Keep temperature constant throughout all trials since rate varies with temperature.',
      ],
      vivaQuestions: [
        { q: 'Why does the cross mark disappear during the reaction?', a: 'Formation of insoluble colloidal sulfur suspension turns the solution opaque.' },
      ],
    },
  },
  hi: {
    titration_acid_base: {
      title: '19. आयतनमितीय विश्लेषण - अम्ल-क्षार अनुमापन (HCl vs NaOH)',
      section: 'आयतनमितीय (Volumetric)',
      aim: 'मानक 0.1 M NaOH विलयन के विरुद्ध अनुमापन करके दिए गए अज्ञात HCl विलयन की मोलरता और सांद्रता ज्ञात करना।',
      apparatus: ['ब्यूरेट (50 mL) व ब्यूरेट स्टैंड', 'पिपेट (10 mL)', 'शंक्वाकार फ्लास्क (100 mL)', 'ड्रॉपर, कीप और सफेद टाइल'],
      chemicals: ['अज्ञात HCl विलयन', 'मानक 0.1 M NaOH विलयन', 'फ़िनॉल्फ्थेलिन सूचक (Phenolphthalein)'],
      theory:
        'प्रबल अम्ल व प्रबल क्षार के बीच उदासीनीकरण अभिक्रिया होती है: HCl + NaOH → NaCl + H₂O। तुल्यता बिंदु पर M₁V₁ = M₂V₂। फ़िनॉल्फ्थेलिन अम्ल में रंगहीन और क्षारीय अंतिम बिंदु पर हल्का गुलाबी रंग देता है।',
      formula: 'M₁ · V₁ (अम्ल) = M₂ · V₂ (क्षार) ⇒ M₁ = (M₂ · V₂) / V₁ (mol/L) | सांद्रता = M₁ × 36.5 g/L',
      procedure: [
        '1. ब्यूरेट को धोकर मानक 0.1 M NaOH से 0.0 mL तक भरें।',
        '2. पिपेट से 10 mL अज्ञात HCl शंक्वाकार फ्लास्क में लें।',
        '3. फ्लास्क में 2–3 बूंद फ़िनॉल्फ्थेलिन सूचक मिलाएँ।',
        '4. फ्लास्क को लगातार हिलाते हुए ब्यूरेट से बूंद-बूंद NaOH डालें।',
        '5. एक बूंद से स्थायी हल्का गुलाबी रंग आते ही रीडिंग नोट करें।',
        '6. सुसंगत मान हेतु प्रयोग 3 बार दोहराएँ।',
      ],
      observationTableHeaders: ['क्र.', 'HCl आयतन V1 (mL)', 'प्रारंभिक पाठ्यांक (mL)', 'अंतिम पाठ्यांक (mL)', 'प्रयुक्त NaOH V2 (mL)'],
      sampleReadings: [
        { 'क्र.': 1, 'HCl आयतन V1 (mL)': 10.0, 'प्रारंभिक पाठ्यांक (mL)': 0.0, 'अंतिम पाठ्यांक (mL)': 10.2, 'प्रयुक्त NaOH V2 (mL)': 10.2 },
        { 'क्र.': 2, 'HCl आयतन V1 (mL)': 10.0, 'प्रारंभिक पाठ्यांक (mL)': 0.0, 'अंतिम पाठ्यांक (mL)': 10.0, 'प्रयुक्त NaOH V2 (mL)': 10.0 },
        { 'क्र.': 3, 'HCl आयतन V1 (mL)': 10.0, 'प्रारंभिक पाठ्यांक (mL)': 0.0, 'अंतिम पाठ्यांक (mL)': 10.0, 'प्रयुक्त NaOH V2 (mL)': 10.0 },
      ],
      calculationSample: 'सुसंगत आयतन V2 = 10.0 mL। M1 = (0.1 × 10.0) / 10.0 = 0.1 M। सांद्रता = 0.1 × 36.5 = 3.65 g/L।',
      precautions: [
        'ब्यूरेट की नोज़ल में हवा का बुलबुला नहीं रहना चाहिए।',
        'अंतिम बिंदु पर केवल एक बूंद से हल्का गुलाबी रंग आना चाहिए।',
      ],
      vivaQuestions: [
        { q: 'अनुमापन में अंतिम बिंदु (End Point) क्या है?', a: 'वह बिंदु जिस पर अभिक्रिया पूर्ण होती है और सूचक स्पष्ट रंग परिवर्तन दिखाता है।' },
      ],
    },
    redox_titration_mohr: {
      title: '20. रेडॉक्स अनुमापन - KMnO4 बनाम मोहर लवण (Mohr’s Salt)',
      section: 'आयतनमितीय (Volumetric)',
      aim: 'मानक 0.05 M मोहर लवण विलयन के विरुद्ध अनुमापन कर अज्ञात KMnO₄ विलयन की मोलरता और सांद्रता ज्ञात करना।',
      apparatus: ['ब्यूरेट, पिपेट, शंक्वाकार फ्लास्क, परखनली, स्टैंड और सफेद टाइल'],
      chemicals: ['अज्ञात KMnO₄ विलयन', '0.05 M मोहर लवण विलयन', 'तनु H₂SO₄ (2 N)'],
      theory:
        'अम्लीय माध्यम में KMnO₄ स्वयं-सूचक (Self-indicator) के रूप में कार्य कर Fe²⁺ को Fe³⁺ में ऑक्सीकृत करता है और स्वयं रंगहीन Mn²⁺ में अपचयित होता है।',
      formula: 'M(KMnO₄) = (M(Mohr) · V(Mohr) · 2) / (10 · V(KMnO₄)) | सांद्रता = M × 158 g/L',
      procedure: [
        '1. ब्यूरेट में KMnO₄ भरकर ऊपरी मेनिस्कस 0.0 mL पर सेट करें।',
        '2. पिपेट से 10 mL मोहर लवण फ्लास्क में लें।',
        '3. इसमें 1 परखनली तनु H₂SO₄ मिलाएँ।',
        '4. बिना बाहरी सूचक के बूंद-बूंद KMnO₄ डालते हुए हिलाएँ।',
        '5. स्थायी हल्का गुलाबी रंग आने पर पाठ्यांक नोट करें।',
      ],
      observationTableHeaders: ['क्र.', 'मोहर लवण आयतन (mL)', 'प्रारंभिक पाठ्यांक (mL)', 'अंतिम पाठ्यांक (mL)', 'KMnO4 आयतन (mL)'],
      precautions: [
        'रंगीन KMnO₄ के लिए हमेशा ऊपरी मेनिस्कस पढ़ें।',
        'अम्लीय माध्यम हेतु केवल तनु H₂SO₄ का प्रयोग करें, HCl या HNO₃ का नहीं।',
      ],
      vivaQuestions: [
        { q: 'KMnO4 अनुमापन में तनु HCl क्यों नहीं उपयोग करते?', a: 'क्योंकि KMnO₄, HCl को Cl₂ गैस में ऑक्सीकृत कर देता है जिससे गलत परिणाम आता है।' },
      ],
    },
    redox_titration_oxalic: {
      title: '21. रेडॉक्स अनुमापन - KMnO4 बनाम ऑक्सैलिक अम्ल',
      section: 'आयतनमितीय (Volumetric)',
      aim: 'मानक 0.05 M ऑक्सैलिक अम्ल के विरुद्ध अनुमापन द्वारा KMnO₄ की मोलरता व सांद्रता ज्ञात करना।',
      apparatus: ['ब्यूरेट, पिपेट, फ्लास्क, बर्नर, तिपाई, जाली व थर्मामीटर'],
      chemicals: ['अज्ञात KMnO₄ विलयन', '0.05 M ऑक्सैलिक अम्ल', 'तनु H₂SO₄'],
      theory:
        'गर्म अम्लीय माध्यम में KMnO₄ ऑक्सैलिक अम्ल को CO₂ में ऑक्सीकृत करता है। कमरे के ताप पर अभिक्रिया मंद होने से विलयन को 60°C–70°C तक गर्म किया जाता है।',
      formula: 'M(KMnO₄) = (M(Oxalic) · V(Oxalic) · 2) / (5 · V(KMnO₄)) | सांद्रता = M × 158 g/L',
      procedure: [
        '1. फ्लास्क में 10 mL ऑक्सैलिक अम्ल व 1 परखनली तनु H₂SO₄ लें।',
        '2. मिश्रण को 60°C–70°C (भाप उठने तक) गर्म करें।',
        '3. गर्म विलयन में KMnO₄ डालकर स्थायी हल्का गुलाबी रंग प्राप्त करें।',
      ],
      observationTableHeaders: ['क्र.', 'ऑक्सैलिक अम्ल (mL)', 'KMnO4 ब्यूरेट पाठ्यांक (mL)'],
      precautions: ['विलयन को 70°C से अधिक न उबालें अन्यथा ऑक्सैलिक अम्ल अपघटित हो जाएगा।'],
      vivaQuestions: [
        { q: 'ऑक्सैलिक अम्ल अनुमापन में विलयन गर्म क्यों करते हैं?', a: 'कमरे के ताप पर अभिक्रिया अत्यंत धीमी होती है; गर्म करने से वेग बढ़ता है।' },
      ],
    },
    salt_analysis: {
      title: '22. अकार्बनिक अज्ञात लवण का गुणात्मक विश्लेषण (Cation & Anion)',
      section: 'अकार्बनिक (Inorganic)',
      aim: 'दिए गए अकार्बनिक लवण में उपस्थित एक धनायन (Basic Radical) और एक ऋणायन (Acidic Radical) की क्रमबद्ध पहचान करना।',
      apparatus: ['परखनली, स्टैंड, होल्डर, बर्नर, कांच की छड़, वॉच ग्लास, ड्रॉपर'],
      chemicals: ['अज्ञात लवण', 'तनु HCl, सांद्र H₂SO₄, AgNO₃, BaCl₂, नेस्लर अभिकर्मक, NaOH, K₄[Fe(CN)₆]'],
      theory:
        'लवण विश्लेषण में प्रारंभिक परीक्षणों तथा समूह अभिकर्मकों की सहायता से ऋणायनों और वर्ग 0–VI के धनायनों की निश्चयात्मक (Confirmatory) पहचान की जाती है।',
      formula: 'अज्ञात लवण = धनायन + ऋणायन (जैसे NH₄Cl, Cu(NO₃)₂, BaCl₂, FeCl₃)',
      procedure: [
        '1. प्रारंभिक जाँच: रंग व गंध देखें।',
        '2. ऋणायन परीक्षण: तनु HCl और सांद्र H₂SO₄ से अभिक्रिया जाँचें।',
        '3. निश्चयात्मक ऋणायन परीक्षण: AgNO₃, ब्राउन रिंग (NO₃⁻) व BaCl₂ परीक्षण करें।',
        '4. धनायन परीक्षण: मूल विलयन बनाकर क्रमशः समूह व निश्चयात्मक परीक्षण करें।',
      ],
      observationTableHeaders: ['क्र.', 'परीक्षण', 'प्रेक्षण', 'निष्कर्ष'],
      precautions: [
        'सांद्र H₂SO₄ मिलाते समय परखनली का मुँह स्वयं और साथियों से दूर रखें।',
        'ब्राउन रिंग परीक्षण में परखनली को हिलाएँ नहीं।',
      ],
      vivaQuestions: [
        { q: 'ब्राउन रिंग परीक्षण में बनने वाले भूरे वलय का सूत्र क्या है?', a: '[Fe(H₂O)₅(NO)]SO₄ (नाइट्रोसो फेरस सल्फेट)।' },
      ],
    },
    functional_group_test: {
      title: '23. कार्बनिक क्रियात्मक समूहों की पहचान परीक्षण',
      section: 'कार्बनिक (Organic)',
      aim: 'दिए गए कार्बनिक यौगिक में उपस्थित क्रियात्मक समूह (-OH, Ar-OH, -CHO, >C=O, -COOH, -NH₂) की पहचान करना।',
      apparatus: ['परखनली, वॉटर बाथ, बर्नर, ड्रॉपर'],
      chemicals: ['टॉलेन अभिकर्मक, फेहलिंग विलयन A व B, NaHCO₃, उदासीन FeCl₃, सेरिक अमोनियम नाइट्रेट, 2,4-DNP'],
      theory:
        'प्रत्येक क्रियात्मक समूह विशिष्ट परीक्षण देता है: ऐल्डिहाइड रजत दर्पण, कार्बोक्सिलिक अम्ल NaHCO₃ से CO₂ तथा फीनॉल उदासीन FeCl₃ से बैंगनी रंग देता है।',
      formula: '-CHO (ऐल्डिहाइड), >C=O (कीटोन), -COOH (कार्बोक्सिलिक अम्ल), -OH (ऐल्कोहॉल), Ar-OH (फीनॉल)',
      procedure: [
        '1. लिटमस परीक्षण: नीला लिटमस लाल हो तो -COOH या फीनॉल।',
        '2. NaHCO₃ परीक्षण: CO₂ के तेज बुदबुदे → कार्बोक्सिलिक अम्ल (-COOH)।',
        '3. उदासीन FeCl₃ परीक्षण: बैंगनी/हरा रंग → फीनॉल।',
        '4. टॉलेन परीक्षण: रजत दर्पण → ऐल्डिहाइड (-CHO)।',
        '5. सेरिक अमोनियम नाइट्रेट परीक्षण: लाल रंग → ऐल्कोहॉल (-OH)।',
      ],
      observationTableHeaders: ['क्र.', 'परीक्षण नाम', 'प्रेक्षण', 'निष्कर्ष'],
      precautions: [
        'टॉलेन अभिकर्मक हमेशा ताजा बनाएँ।',
        'ज्वलनशील कार्बनिक द्रवों को सीधे लौ की बजाय वॉटर बाथ में गर्म करें।',
      ],
      vivaQuestions: [
        { q: 'टॉलेन अभिकर्मक क्या है?', a: 'अमोनियामय सिल्वर नाइट्रेट विलयन [Ag(NH₃)₂]OH।' },
      ],
    },
    sol_preparation: {
      title: '24. कोलॉइडी सॉल का निर्माण (Starch Sol & Fe(OH)3 Sol)',
      section: 'अकार्बनिक (Inorganic)',
      aim: 'द्रवरागी (स्टार्च सॉल) और द्रवविरागी (फेरिक हाइड्रॉक्साइड Fe(OH)₃ सॉल) कोलॉइडी विलयन तैयार करना।',
      apparatus: ['बीकर (250 mL), तिपाई, बर्नर, कांच की छड़, कीप व फिल्टर पेपर'],
      chemicals: ['स्टार्च पाउडर, 2% FeCl₃ विलयन, आसुत जल'],
      theory:
        'कोलॉइडी कणों का आकार 1 nm से 1000 nm होता है। FeCl₃ के जल-अपघटन से Fe(OH)₃ का लाल-भूरा सॉल बनता है: FeCl₃ + 3H₂O → Fe(OH)₃ + 3HCl।',
      formula: 'FeCl₃ + 3H₂O ⇌ Fe(OH)₃ (लाल-भूरा सॉल) + 3HCl',
      procedure: [
        '1. स्टार्च सॉल: 1 g स्टार्च का पेस्ट बनाकर 100 mL उबलते पानी में चलाते हुए डालें और ठंडा करें।',
        '2. Fe(OH)₃ सॉल: 100 mL उबलते आसुत जल में 2% FeCl₃ बूंद-बूंद मिलाएँ जब तक गहरा लाल-भूरा रंग न आ जाए।',
      ],
      observationTableHeaders: ['सॉल प्रकार', 'रंग', 'स्थायित्व', 'टिंडल प्रभाव'],
      precautions: [
        'FeCl₃ मिलाते समय पानी उबलता रहना चाहिए।',
        'कांच के पात्र पूर्णतः स्वच्छ व डिटर्जेंट मुक्त हों।',
      ],
      vivaQuestions: [
        { q: 'टिंडल प्रभाव (Tyndall Effect) क्या है?', a: 'कोलॉइडी कणों द्वारा प्रकाश किरणों के प्रकीर्णन को टिंडल प्रभाव कहते हैं।' },
      ],
    },
    chemical_kinetics: {
      title: '25. रासायनिक बलगतिकी - अभिक्रिया वेग पर सांद्रता का प्रभाव',
      section: 'आयतनमितीय (Volumetric)',
      aim: 'सोडियम थायोसल्फेट (Na₂S₂O₃) और HCl की अभिक्रिया के वेग पर सांद्रता के प्रभाव का अध्ययन करना।',
      apparatus: ['शंक्वाकार फ्लास्क (100 mL), स्टॉपवॉच, मापक सिलेंडर, कागज पर क्रॉस निशान (X)'],
      chemicals: ['0.1 M Na₂S₂O₃ विलयन', '1 M HCl विलयन, आसुत जल'],
      theory:
        'Na₂S₂O₃ + 2HCl → 2NaCl + SO₂ + S↓ + H₂O। अवक्षेपित सल्फर से विलयन दूधिया होकर क्रॉस छिपा देता है। सांद्रता बढ़ने से क्रॉस गायब होने का समय t घटता है और वेग (1/t) बढ़ता है।',
      formula: 'अभिक्रिया वेग ∝ 1 / t (sec⁻¹)',
      procedure: [
        '1. फ्लास्क में 10, 20, 30, 40, 50 mL Na₂S₂O₃ लेकर पानी मिलाकर कुल आयतन 50 mL करें।',
        '2. फ्लास्क को क्रॉस (X) निशान पर रखें।',
        '3. 5 mL HCl डालकर तुरंत स्टॉपवॉच चालू करें।',
        '4. ऊपर से देखते हुए क्रॉस गायब होते ही समय t नोट करें।',
        '5. 1/t बनाम सांद्रता ग्राफ बनाएँ।',
      ],
      observationTableHeaders: ['क्र.', 'Na2S2O3 आयतन (mL)', 'जल (mL)', 'HCl (mL)', 'समय t (sec)', 'वेग 1/t (sec⁻¹)'],
      precautions: [
        'प्रत्येक बार फ्लास्क को ऊपर से लंबवत देखें।',
        'प्रयोग के दौरान ताप स्थिर रखें।',
      ],
      vivaQuestions: [
        { q: 'क्रॉस निशान क्यों गायब हो जाता है?', a: 'अभिक्रिया में बने अघुलनशील सल्फर कणों के कारण विलयन अपारदर्शी हो जाता है।' },
      ],
    },
  },
};

export const COLOR_TEST_TRANSLATIONS: Record<'en' | 'hi', Record<string, LocalizedColorTestFields>> = {
  en: {
    phenolphthalein_base: {
      name: 'Sodium Hydroxide (NaOH) + Phenolphthalein',
      reagents: ['NaOH (Base)', 'Phenolphthalein Indicator'],
      initialColor: 'Colorless',
      finalColor: 'Pale Pink',
      resultDescription: 'Phenolphthalein turns pale pink / magenta in the presence of hydroxide (OH⁻) ions.',
      equation: 'HIn (colorless) + OH⁻ ⇌ In⁻ (pink) + H₂O',
    },
    methyl_orange_acid: {
      name: 'Hydrochloric Acid (HCl) + Methyl Orange',
      reagents: ['HCl (Acid)', 'Methyl Orange Indicator'],
      initialColor: 'Orange / Yellow',
      finalColor: 'Reddish Pink',
      resultDescription: 'Methyl orange turns reddish pink in acidic medium (H⁺ ions).',
      equation: 'H⁺ + In⁻ (yellow) ⇌ HIn (red)',
    },
    fe3_ferrocyanide: {
      name: 'Ferric Ion (Fe³⁺) + Potassium Ferrocyanide',
      reagents: ['FeCl₃ Solution', 'K₄[Fe(CN)₆] Solution'],
      initialColor: 'Pale Yellow / Brownish',
      finalColor: 'Deep Prussian Blue',
      resultDescription: 'Fe³⁺ reacts with potassium ferrocyanide to form an intense Prussian blue ferriferrocyanide precipitate.',
      equation: '4Fe³⁺ + 3[Fe(CN)₆]⁴⁻ → Fe₄[Fe(CN)₆]₃ ↓ (Prussian Blue ppt)',
    },
    cu2_ammonia: {
      name: 'Copper Ion (Cu²⁺) + Excess Ammonium Hydroxide',
      reagents: ['CuSO₄ Solution', 'NH₄OH Solution'],
      initialColor: 'Light Blue',
      finalColor: 'Deep Ink Blue',
      resultDescription: 'Excess ammonia forms the tetraamminecopper(II) complex giving a deep ink-blue color.',
      equation: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺ (Deep Blue Complex)',
    },
    starch_iodine: {
      name: 'Starch Solution + Iodine Drops',
      reagents: ['Starch Solution', 'Iodine Solution'],
      initialColor: 'Milky White',
      finalColor: 'Blue-Black',
      resultDescription: 'Iodine gets trapped inside the helical amylose chain of starch, producing an intense blue-black complex.',
      equation: 'Starch + I₂/KI → Starch-Iodine Complex (Blue-Black)',
    },
    kmno4_titration_end: {
      name: "Mohr's Salt + KMnO₄ End-point",
      reagents: ["Mohr's Salt + dil. H₂SO₄", 'KMnO₄'],
      initialColor: 'Colorless',
      finalColor: 'Permanent Light Pink',
      resultDescription: 'Once all Fe²⁺ is oxidized, a single extra drop of KMnO₄ turns the solution permanent light pink.',
      equation: 'MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ (colorless) + 5Fe³⁺ + 4H₂O',
    },
    fe3_thiocyanate: {
      name: 'Ferric Ion (Fe³⁺) + Potassium Thiocyanate',
      reagents: ['FeCl₃ Solution', 'KCNS Solution'],
      initialColor: 'Pale Yellow',
      finalColor: 'Blood Red',
      resultDescription: 'Fe³⁺ ions form a deep blood-red ferric thiocyanate complex with KCNS.',
      equation: 'Fe³⁺ + 3SCN⁻ → [Fe(SCN)₃] (Blood Red)',
    },
    lead_iodide_golden: {
      name: 'Lead Ion (Pb²⁺) + Potassium Iodide',
      reagents: ['Pb(NO₃)₂ Solution', 'KI Solution'],
      initialColor: 'Colorless',
      finalColor: 'Golden Yellow Spangles',
      resultDescription: 'Pb²⁺ and I⁻ form bright golden-yellow lead iodide precipitate that crystallizes as golden spangles on cooling.',
      equation: 'Pb²⁺ + 2I⁻ → PbI₂ ↓ (Golden Yellow ppt)',
    },
  },
  hi: {
    phenolphthalein_base: {
      name: 'सोडियम हाइड्रॉक्साइड (NaOH) + फ़िनॉल्फ्थेलिन',
      reagents: ['NaOH (क्षार)', 'फ़िनॉल्फ्थेलिन सूचक'],
      initialColor: 'रंगहीन',
      finalColor: 'हल्का गुलाबी',
      resultDescription: 'फ़िनॉल्फ्थेलिन सूचक क्षार (OH⁻ आयनों) की उपस्थिति में हल्का गुलाबी रंग देता है।',
      equation: 'HIn (रंगहीन) + OH⁻ ⇌ In⁻ (गुलाबी) + H₂O',
    },
    methyl_orange_acid: {
      name: 'हाइड्रोक्लोरिक अम्ल (HCl) + मेथिल ऑरेंज',
      reagents: ['HCl (अम्ल)', 'मेथिल ऑरेंज सूचक'],
      initialColor: 'पीला / नारंगी',
      finalColor: 'लाल-गुलाबी',
      resultDescription: 'मेथिल ऑरेंज अम्लीय माध्यम (H⁺ आयन) में लाल रंग देता है।',
      equation: 'H⁺ + In⁻ (पीला) ⇌ HIn (लाल)',
    },
    fe3_ferrocyanide: {
      name: 'फेरिक आयन (Fe³⁺) + पोटैशियम फेरोसायनाइड',
      reagents: ['FeCl₃ विलयन', 'K₄[Fe(CN)₆] विलयन'],
      initialColor: 'हल्का पीला / भूरा',
      finalColor: 'गहरा प्रशियन ब्लू',
      resultDescription: 'Fe³⁺ आयन पोटैशियम फेरोसायनाइड के साथ गहरा प्रशियन नीला अवक्षेप बनाता है।',
      equation: '4Fe³⁺ + 3[Fe(CN)₆]⁴⁻ → Fe₄[Fe(CN)₆]₃ ↓ (प्रशियन ब्लू अवक्षेप)',
    },
    cu2_ammonia: {
      name: 'कॉपर आयन (Cu²⁺) + अधिक अमोनियम हाइड्रॉक्साइड',
      reagents: ['CuSO₄ विलयन', 'NH₄OH विलयन'],
      initialColor: 'हल्का नीला',
      finalColor: 'गहरा स्याही जैसा नीला',
      resultDescription: 'अधिक अमोनिया मिलाने पर टेट्राएमीन कॉपर संकुल बनने से गहरा नीला रंग प्राप्त होता है।',
      equation: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺ (गहरा नीला संकुल)',
    },
    starch_iodine: {
      name: 'स्टार्च विलयन + आयोडीन बूंदें',
      reagents: ['स्टार्च विलयन', 'आयोडीन विलयन'],
      initialColor: 'दूधिया सफेद',
      finalColor: 'नीला-काला',
      resultDescription: 'आयोडीन स्टार्च की कुंडलिनी संरचना में फँसकर गहरा नीला-काला संकुल बनाता है।',
      equation: 'Starch + I₂/KI → स्टार्च-आयोडीन संकुल (नीला-काला)',
    },
    kmno4_titration_end: {
      name: 'मोहर लवण + KMnO₄ अंतिम बिंदु',
      reagents: ['मोहर लवण + तनु H₂SO₄', 'KMnO₄'],
      initialColor: 'रंगहीन',
      finalColor: 'स्थायी हल्का गुलाबी',
      resultDescription: 'संपूर्ण Fe²⁺ का ऑक्सीकरण होने के बाद KMnO₄ की एक अतिरिक्त बूंद से विलयन हल्का गुलाबी हो जाता है।',
      equation: 'MnO₄⁻ + 8H⁺ + 5Fe²⁺ → Mn²⁺ (रंगहीन) + 5Fe³⁺ + 4H₂O',
    },
    fe3_thiocyanate: {
      name: 'फेरिक आयन (Fe³⁺) + पोटैशियम थायोसायनेट',
      reagents: ['FeCl₃ विलयन', 'KCNS विलयन'],
      initialColor: 'हल्का पीला',
      finalColor: 'खून जैसा लाल (Blood Red)',
      resultDescription: 'Fe³⁺ आयन थायोसायनेट के साथ खून जैसा गहरा लाल संकुल बनाता है।',
      equation: 'Fe³⁺ + 3SCN⁻ → [Fe(SCN)₃] (खून जैसा लाल)',
    },
    lead_iodide_golden: {
      name: 'लेड आयन (Pb²⁺) + पोटैशियम आयोडाइड',
      reagents: ['Pb(NO₃)₂ विलयन', 'KI विलयन'],
      initialColor: 'रंगहीन',
      finalColor: 'चमकीला सुनहरा पीला',
      resultDescription: 'Pb²⁺ और I⁻ की क्रिया से लेड आयोडाइड का चमकदार सुनहरा पीला अवक्षेप बनता है।',
      equation: 'Pb²⁺ + 2I⁻ → PbI₂ ↓ (सुनहरा पीला अवक्षेप)',
    },
  },
};

export const TOPIC_TRANSLATIONS: Record<'en' | 'hi', Record<string, LocalizedTopicFields>> = {
  en: {
    p12_dual_nature: {
      name: 'Dual Nature of Radiation and Matter',
      description: 'Experiment on photoelectric effect, stopping potential, and measurement of Planck’s constant.',
      keyPoints: ['Photoelectric current', 'Effect of intensity & frequency', 'Planck’s constant'],
      vivaPrompt: 'Explain the photoelectric effect experiment and dual nature of radiation.',
    },
    p12_atoms: {
      name: 'Atoms & Hydrogen Spectrum',
      description: 'Study of hydrogen spectral series and Rutherford alpha-particle scattering.',
      keyPoints: ['Bohr stationary orbits', 'Lyman and Balmer series', 'Atomic energy levels'],
      vivaPrompt: 'Explain Bohr’s atom model and the hydrogen spectrum series.',
    },
    p12_nuclei: {
      name: 'Nuclei & Radioactive Decay',
      description: 'Understanding exponential radioactive decay law and half-life calculation.',
      keyPoints: ['Radioactive decay law', 'Half-life (T1/2)', 'Nuclear binding energy'],
      vivaPrompt: 'Explain the law of radioactive decay and half-life period.',
    },
    p12_semiconductors: {
      name: 'Semiconductor Diodes & Logic Gates',
      description: 'V-I characteristics of p-n junction & Zener diodes and digital logic gate truth tables.',
      keyPoints: ['Forward & Reverse bias', 'Zener voltage regulator', 'Logic gates (AND, OR, NOT)'],
      vivaPrompt: 'Explain semiconductor diode characteristics and basic logic gates.',
    },
    p12_ohms_law: {
      name: "Ohm's Law & Resistance per cm",
      description: 'Verify the V-I relation for an unknown metallic conductor and calculate resistance per cm.',
      keyPoints: ["Ohm's law", 'V-I graph slope', 'Resistance per unit length'],
      vivaPrompt: "Explain Ohm's law and how circuit connections are made.",
    },
    p12_meter_bridge: {
      name: 'Meter Bridge Resistance & Resistivity',
      description: 'Find unknown resistance and specific resistivity using the balanced Wheatstone bridge principle.',
      keyPoints: ['Wheatstone bridge balance', 'Null point', 'Specific resistivity'],
      vivaPrompt: 'How is the null point determined on a meter bridge wire?',
    },
    p12_potentiometer: {
      name: 'Potentiometer EMF Comparison',
      description: 'Compare EMFs of two primary cells and determine internal resistance.',
      keyPoints: ['Potential gradient', 'Leclanché & Daniell cells', 'Balancing length'],
      vivaPrompt: 'Why is a potentiometer more accurate than a voltmeter?',
    },
    c12_titration_acid_base: {
      name: 'Volumetric Analysis - Acid-Base Titration',
      description: 'Determine the molarity and strength of unknown HCl against standard NaOH.',
      keyPoints: ['Neutralization end-point', 'Phenolphthalein indicator', 'Concordant reading'],
      vivaPrompt: 'Why does the solution turn light pink at the titration end-point?',
    },
    c12_redox_titration: {
      name: "Redox Titration - KMnO4 vs Mohr's Salt",
      description: "Titrate potassium permanganate against standard Mohr's salt or oxalic acid.",
      keyPoints: ['Self-indicator', 'Oxidation-reduction', 'Permanent light pink'],
      vivaPrompt: 'Why is no external indicator added in a KMnO4 titration?',
    },
  },
  hi: {
    p12_dual_nature: {
      name: 'विकिरण तथा द्रव्य की द्वैत प्रकृति (Dual Nature)',
      description: 'प्रकाश विद्युत प्रभाव, निरोधी विभव और प्लांक नियतांक मापन का प्रयोग।',
      keyPoints: ['प्रकाश विद्युत धारा', 'तीव्रता व आवृत्ति का प्रभाव', 'प्लांक नियतांक'],
      vivaPrompt: 'विकिरण और द्रव्य की द्वैत प्रकृति का प्रयोग समझाइए।',
    },
    p12_atoms: {
      name: 'परमाणु और हाइड्रोजन स्पेक्ट्रम (Atoms)',
      description: 'हाइड्रोजन स्पेक्ट्रम श्रेणियों और अल्फा कण प्रकीर्णन का अध्ययन।',
      keyPoints: ['बोर की कक्षाएँ', 'लाइमन व बामर श्रेणी', 'ऊर्जा स्तर'],
      vivaPrompt: 'बोर का परमाणु मॉडल और हाइड्रोजन स्पेक्ट्रम समझाइए।',
    },
    p12_nuclei: {
      name: 'नाभिक और रेडियोधर्मी क्षय (Nuclei)',
      description: 'रेडियोधर्मी क्षय नियम और अर्ध-आयु की समझ।',
      keyPoints: ['रेडियोधर्मी क्षय', 'अर्ध-आयु (T1/2)', 'बंधन ऊर्जा'],
      vivaPrompt: 'नाभिक और रेडियोधर्मी क्षय के प्रयोग को समझाइए।',
    },
    p12_semiconductors: {
      name: 'अर्धचालक इलेक्ट्रॉनिकी और लॉजिक गेट्स',
      description: 'p-n संधि डायोड के V-I वक्र और लॉजिक गेट्स का सत्यापन।',
      keyPoints: ['अग्र और उत्क्रम बायस', 'ज़ेनर वोल्टेज नियामक', 'लॉजिक गेट्स (AND, OR, NOT)'],
      vivaPrompt: 'अर्धचालक डायोड और लॉजिक गेट्स के प्रयोग समझाइए।',
    },
    p12_ohms_law: {
      name: 'ओम का नियम और प्रतिरोधकता (Ohm’s Law)',
      description: 'अज्ञात तार के लिए विद्युत धारा व विभवांतर का संबंध सत्यापित करना।',
      keyPoints: ['ओम का नियम', 'V-I ग्राफ ढाल', 'प्रति सेमी प्रतिरोध'],
      vivaPrompt: 'ओम का नियम और परिपथ संयोजन समझाइए।',
    },
    p12_meter_bridge: {
      name: 'मीटर ब्रिज - अज्ञात प्रतिरोध (Meter Bridge)',
      description: 'व्हीटस्टोन ब्रिज के सिद्धांत से अज्ञात प्रतिरोध व प्रतिरोधकता ज्ञात करना।',
      keyPoints: ['व्हीटस्टोन संतुलन', 'शून्य विक्षेप बिंदु', 'विशिष्ट प्रतिरोधकता'],
      vivaPrompt: 'मीटर ब्रिज में संतुलन बिंदु कैसे ज्ञात किया जाता है?',
    },
    p12_potentiometer: {
      name: 'विभवमापी - विद्युत वाहक बल (Potentiometer)',
      description: 'दो प्राथमिक सेलों के EMF की तुलना और आंतरिक प्रतिरोध ज्ञात करना।',
      keyPoints: ['विभव प्रवणता', 'लेक्लांशी व डेनियल सेल', 'संतुलन लंबाई'],
      vivaPrompt: 'वोल्टमीटर की तुलना में विभवमापी अधिक सटीक क्यों है?',
    },
    c12_titration_acid_base: {
      name: 'अम्ल-क्षार आयतनमितीय अनुमापन (Titration)',
      description: 'मानक NaOH के विरुद्ध अज्ञात HCl की मोलरता और सांद्रता ज्ञात करना।',
      keyPoints: ['उदासीनीकरण बिंदु', 'फ़िनॉल्फ्थेलिन सूचक', 'सुसंगत पाठ्यांक'],
      vivaPrompt: 'अनुमापन में अंतिम बिंदु पर रंग परिवर्तन क्यों होता है?',
    },
    c12_redox_titration: {
      name: 'रेडॉक्स अनुमापन - KMnO4 (Redox Titration)',
      description: 'पोटैशियम परमैंगनेट द्वारा मोहर लवण या ऑक्सैलिक अम्ल का अनुमापन।',
      keyPoints: ['स्वयं-सूचक', 'ऑक्सीकरण-अपचयन', 'स्थायी हल्का गुलाबी रंग'],
      vivaPrompt: 'KMnO4 अनुमापन में बाहरी सूचक क्यों नहीं मिलाया जाता?',
    },
  },
};
