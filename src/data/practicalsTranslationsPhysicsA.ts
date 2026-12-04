export interface LocalizedPracticalFields {
  title: string;
  section: string;
  aim: string;
  apparatus: string[];
  chemicals?: string[];
  theory: string;
  formula: string;
  procedure: string[];
  observationTableHeaders?: string[];
  sampleReadings?: Record<string, string | number>[];
  calculationSample?: string;
  precautions: string[];
  vivaQuestions?: { q: string; a: string }[];
}

export const PHYSICS_A_TRANSLATIONS: Record<'en' | 'hi', Record<string, LocalizedPracticalFields>> = {
  en: {
    ohms_law: {
      title: "1. Ohm's Law & Resistance per cm",
      section: 'Section-A',
      aim: "To verify Ohm's law by studying the relationship between electric current (I) and potential difference (V) across a given unknown resistance wire, and to determine its resistance and resistance per unit length.",
      apparatus: [
        'DC Battery Eliminator (0–6 V)',
        'DC Ammeter (0–1.5 A)',
        'DC Voltmeter (0–3 V)',
        'Rheostat (Variable resistor, 0–100 Ω)',
        'Unknown resistance wire (Manganin / Constantan)',
        'One-way plug key',
        'Meter scale and connecting wires',
      ],
      theory:
        "At constant temperature and fixed physical conditions, the current (I) flowing through a metallic conductor is directly proportional to the potential difference (V) across its ends: V ∝ I, so V = I · R, where R is the electrical resistance. The graph of V versus I is a straight line passing through the origin whose slope (ΔV / ΔI) equals the resistance R.",
      formula: 'Resistance R = V / I (Ω) | Resistance per cm r = R / L (Ω/cm)',
      procedure: [
        '1. Connect the battery positive terminal to the ammeter positive, ammeter negative to the unknown wire, the other end of the wire to the lower terminal of the rheostat, the upper slider terminal to the plug key, and the key back to the battery negative in series.',
        '2. Connect the voltmeter in parallel across the two ends of the unknown resistance wire.',
        '3. Insert the plug key and adjust the rheostat slider to vary the current and potential difference starting near zero.',
        '4. Record the steady readings of the ammeter (I) and voltmeter (V) in the observation table.',
        '5. Take 5 to 6 sets of readings and calculate R = V / I for each observation.',
        '6. Plot a graph of V (Y-axis) versus I (X-axis) and find the mean resistance R from its slope.',
        '7. Measure the wire length L using a meter scale and calculate resistance per unit length r = R / L.',
      ],
      observationTableHeaders: ['Sr. No.', 'Voltmeter V (Volt)', 'Ammeter I (Ampere)', 'R = V/I (Ω)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Voltmeter V (Volt)': 0.8, 'Ammeter I (Ampere)': 0.20, 'R = V/I (Ω)': 4.0 },
        { 'Sr. No.': 2, 'Voltmeter V (Volt)': 1.6, 'Ammeter I (Ampere)': 0.40, 'R = V/I (Ω)': 4.0 },
        { 'Sr. No.': 3, 'Voltmeter V (Volt)': 2.4, 'Ammeter I (Ampere)': 0.60, 'R = V/I (Ω)': 4.0 },
        { 'Sr. No.': 4, 'Voltmeter V (Volt)': 3.2, 'Ammeter I (Ampere)': 0.80, 'R = V/I (Ω)': 4.0 },
      ],
      calculationSample:
        'Mean resistance R = 4.0 Ω. Wire length L = 100 cm. Resistance per cm r = R / L = 4.0 / 100 = 0.04 Ω/cm.',
      precautions: [
        'All electrical connections must be tight and wire ends cleaned with sandpaper.',
        'Always connect the ammeter in series and the voltmeter in parallel.',
        'Close the plug key only while taking readings to avoid Joule heating of the wire.',
      ],
      vivaQuestions: [
        {
          q: "Under what condition is Ohm's law valid?",
          a: "Ohm's law holds only when physical conditions like temperature, pressure, and mechanical strain of the conductor remain constant.",
        },
        {
          q: 'Why is a voltmeter always connected in parallel?',
          a: 'A voltmeter has very high resistance. Connecting it in series would drastically reduce the main circuit current.',
        },
      ],
    },
    meter_bridge: {
      title: '2. Meter Bridge - Unknown Resistance & Resistivity',
      section: 'Section-A',
      aim: 'To determine the unknown resistance (S) and specific resistance (resistivity ρ) of the material of a given wire using a Meter Bridge based on Wheatstone bridge principle.',
      apparatus: [
        'Meter Bridge board (1 m Eureka / Manganin wire)',
        'Leclanché cell or DC power supply (2 V)',
        'Center-zero Galvanometer',
        'Resistance Box (0–100 Ω)',
        'Unknown resistance wire',
        'Jockey, one-way key, and screw gauge',
      ],
      theory:
        'At the balanced condition of a Wheatstone bridge, when zero current flows through the galvanometer (Ig = 0), R / S = l / (100 - l), where R is the known resistance, S is the unknown resistance, and l is the balancing length in cm. Resistivity ρ = (S · π · r²) / L.',
      formula: 'Unknown Resistance S = R · (100 - l) / l (Ω) | Resistivity ρ = (S · π · r²) / L (Ω·m)',
      procedure: [
        '1. Connect the resistance box (R) in the left gap and the unknown wire (S) in the right gap of the meter bridge.',
        '2. Connect the galvanometer and jockey to the middle brass terminal.',
        '3. Take out a 2 Ω or 5 Ω plug from R. Touch the jockey at 0 cm and 100 cm to verify opposite deflections in the galvanometer.',
        '4. Gently tap the jockey along the wire to locate the null point l where the galvanometer shows zero deflection.',
        '5. Repeat for several values of R and compute S = R(100 - l) / l.',
        '6. Measure wire radius r with a screw gauge and length L with a meter scale to compute resistivity ρ.',
      ],
      observationTableHeaders: ['Sr. No.', 'R (Ω)', 'Null Length l (cm)', '(100 - l) cm', 'S = R(100-l)/l (Ω)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'R (Ω)': 3.0, 'Null Length l (cm)': 42.8, '(100 - l) cm': 57.2, 'S = R(100-l)/l (Ω)': 4.01 },
        { 'Sr. No.': 2, 'R (Ω)': 4.0, 'Null Length l (cm)': 50.0, '(100 - l) cm': 50.0, 'S = R(100-l)/l (Ω)': 4.00 },
        { 'Sr. No.': 3, 'R (Ω)': 5.0, 'Null Length l (cm)': 55.6, '(100 - l) cm': 44.4, 'S = R(100-l)/l (Ω)': 3.99 },
      ],
      calculationSample:
        'Mean S = 4.00 Ω. r = 0.02 cm, L = 50 cm. ρ = (4.00 × 3.1416 × (0.0002)²) / 0.5 = 1.005 × 10⁻⁶ Ω·m.',
      precautions: [
        'Never slide the jockey forcefully along the wire; tap it gently to preserve uniform wire cross-section.',
        'Choose R so that the balancing length l stays near the center (40 cm to 60 cm) to minimize end errors.',
      ],
      vivaQuestions: [
        {
          q: 'Which alloy is used for the meter bridge wire?',
          a: 'Manganin or Constantan, because they have a very low temperature coefficient of resistance and high resistivity.',
        },
        {
          q: 'When is a Wheatstone bridge most sensitive?',
          a: 'When the resistances of all four arms are of comparable magnitude (P ≈ Q ≈ R ≈ S).',
        },
      ],
    },
    meter_bridge_series_parallel: {
      title: '3. Meter Bridge - Laws of Series & Parallel Resistances',
      section: 'Section-A',
      aim: 'To verify the laws of combination of resistances in series and parallel using a Meter Bridge.',
      apparatus: [
        'Meter Bridge, DC power supply, galvanometer, resistance box, jockey',
        'Two unknown resistance coils (r1 and r2), plug key, connecting wires',
      ],
      theory:
        'In series combination, the equivalent resistance is Rs = r1 + r2. In parallel combination, 1/Rp = 1/r1 + 1/r2, which gives Rp = (r1 · r2) / (r1 + r2). Comparing experimental values with theoretical values verifies both laws.',
      formula: 'Rs = r1 + r2 (Series) | Rp = (r1 · r2) / (r1 + r2) (Parallel)',
      procedure: [
        '1. Connect the first coil r1 in the right gap and measure its resistance r1.',
        '2. Replace r1 with r2 and measure its resistance r2.',
        '3. Connect r1 and r2 in series and measure Rs experimentally; compare with r1 + r2.',
        '4. Connect r1 and r2 in parallel and measure Rp experimentally; compare with (r1·r2)/(r1+r2).',
      ],
      observationTableHeaders: ['Combination', 'R (Ω)', 'l (cm)', 'Experimental Value (Ω)', 'Theoretical Value (Ω)'],
      precautions: [
        'Tighten all binding screws firmly so contact resistance remains negligible.',
        'Select R such that the balance point lies between 40 cm and 60 cm.',
      ],
      vivaQuestions: [
        {
          q: 'Are household appliances connected in series or parallel?',
          a: 'In parallel, so every appliance receives the full rated voltage (e.g., 230 V) and operates independently.',
        },
      ],
    },
    galvanometer_resistance: {
      title: '4. Galvanometer Resistance & Figure of Merit (Half Deflection)',
      section: 'Section-A',
      aim: 'To determine the resistance (G) of a moving-coil galvanometer by the half-deflection method and find its figure of merit (k).',
      apparatus: [
        'Moving-coil galvanometer (Center-zero, 0–30 divisions)',
        'Battery / Daniell cell (2 V)',
        'High Resistance Box R (0–10,000 Ω)',
        'Low Resistance Box S (Shunt, 0–500 Ω)',
        'Two one-way plug keys (K1 and K2), connecting wires',
      ],
      theory:
        'With K1 closed and K2 open, the deflection is θ: I = E / (R + G) = k · θ. Closing K2 and adjusting shunt S to halve the deflection to θ/2 yields galvanometer resistance G = (R · S) / (R - S). Figure of merit k = E / ((R + G) · θ).',
      formula: 'G = (R · S) / (R - S) (Ω) | k = E / ((R + G) · θ) (A/div)',
      procedure: [
        '1. Connect the battery, high resistance box R, key K1, and galvanometer in series.',
        '2. Connect shunt box S and key K2 in parallel across the galvanometer.',
        '3. Keep K2 open, close K1, and adjust R (e.g., 4000 Ω) to get an even deflection such as θ = 30 divisions.',
        '4. Close K2 and adjust S until the deflection drops to exactly half (θ/2 = 15 divisions).',
        '5. Record R and S, then calculate G = (R·S)/(R-S) and k = E/((R+G)·θ).',
      ],
      observationTableHeaders: ['Sr. No.', 'R (Ω)', 'Deflection θ', 'Shunt S (Ω)', 'Half Deflection θ/2', 'G (Ω)', 'k (A/div)'],
      precautions: [
        'Always close K1 with a high value of R before closing K2.',
        'Ensure R is large enough to prevent damage to the delicate galvanometer coil.',
      ],
      vivaQuestions: [
        {
          q: 'What is meant by Figure of Merit of a galvanometer?',
          a: 'It is the current required to produce a deflection of one scale division in the galvanometer (k = I / θ).',
        },
        {
          q: 'How do you find full-scale deflection current Ig?',
          a: 'Ig = n · k, where n is the total number of divisions on either side of zero (typically 30).',
        },
      ],
    },
    galvanometer_to_voltmeter: {
      title: '5. Conversion of Galvanometer into Voltmeter',
      section: 'Section-A',
      aim: 'To convert a given galvanometer (of known G and figure of merit k) into a voltmeter of desired range (0–3 V) and verify it against a standard voltmeter.',
      apparatus: [
        'Galvanometer (known G and k)',
        'High Resistance Box (for series multiplier R)',
        'Standard DC Voltmeter (0–3 V)',
        'Battery eliminator, rheostat (as potential divider)',
        'Plug key and connecting wires',
      ],
      theory:
        'To convert a galvanometer into a voltmeter of range V, a high resistance R must be connected in series with it. Full-scale current Ig = n · k. Since V = Ig · (G + R), the required series resistance is R = (V / Ig) - G.',
      formula: 'Series Resistance R = (V / Ig) - G (Ω), where Ig = n · k',
      procedure: [
        '1. Calculate the full-scale deflection current Ig = n · k (e.g., 30 × 20 μA = 0.6 mA).',
        '2. Compute the series resistance R = (3 / Ig) - G for a 3 V range.',
        '3. Unplug resistance R from the high resistance box and connect it in series with the galvanometer.',
        '4. Connect this converted voltmeter in parallel with a standard voltmeter across a rheostat divider and verify readings.',
      ],
      observationTableHeaders: ['Sr. No.', 'Standard Voltmeter V (V)', 'Galvanometer Div (θ)', "Converted V' = θ·(V/n)", "Error ΔV = V - V'"],
      precautions: [
        'Compute the series resistance R accurately before connecting power.',
        'Use the rheostat properly as a potential divider for smooth voltage steps.',
      ],
      vivaQuestions: [
        {
          q: 'What should be the resistance of an ideal voltmeter?',
          a: 'Infinite, so that it draws zero current from the circuit under measurement.',
        },
      ],
    },
    galvanometer_to_ammeter: {
      title: '6. Conversion of Galvanometer into Ammeter',
      section: 'Section-A',
      aim: 'To convert a given galvanometer into an ammeter of desired range (0–1.5 A) and verify it against a standard ammeter.',
      apparatus: [
        'Galvanometer, shunt wire / low resistance box (S)',
        'Standard DC Ammeter (0–1.5 A)',
        'Battery, rheostat, plug key, connecting wires',
      ],
      theory:
        'To convert a galvanometer into an ammeter of range I, a very low resistance (Shunt S) is connected in parallel across the galvanometer coil so most current bypasses the coil: S = (Ig · G) / (I - Ig).',
      formula: 'Shunt Resistance S = (Ig · G) / (I - Ig) (Ω)',
      procedure: [
        '1. Compute full-scale deflection current Ig = n · k.',
        '2. Calculate the shunt resistance S = (Ig · G) / (I - Ig) for range I = 1.5 A.',
        '3. Connect the calculated shunt wire tightly in parallel across the galvanometer terminals.',
        '4. Connect the converted ammeter in series with a standard ammeter and verify readings at multiple currents.',
      ],
      observationTableHeaders: ['Sr. No.', 'Standard Ammeter I (A)', 'Galvanometer Div (θ)', "Converted I' = θ·(I/n)", "Error ΔI = I - I'"],
      precautions: [
        'Ensure shunt wire connections are extremely tight with zero loose contact.',
        'Measure the length of the shunt wire accurately as its resistance is very small.',
      ],
      vivaQuestions: [
        {
          q: 'What is the resistance of an ideal ammeter?',
          a: 'Zero, so it does not alter the current in the circuit.',
        },
      ],
    },
    potentiometer_emf: {
      title: '7. Potentiometer - Comparison of EMF of Two Cells',
      section: 'Section-A',
      aim: 'To compare the electromotive forces (EMFs) of two given primary cells (Leclanché cell E1 and Daniell cell E2) using a potentiometer.',
      apparatus: [
        'Potentiometer (4-wire or 10-wire board)',
        'Primary driver battery (2.5 V – 4 V)',
        'Leclanché cell (E1 ≈ 1.45 V)',
        'Daniell cell (E2 ≈ 1.08 V)',
        'Two-way key, one-way key',
        'Galvanometer, jockey, and rheostat',
      ],
      theory:
        'When a steady current flows through a potentiometer wire of uniform cross-section, the potential drop across any segment is directly proportional to its length (V ∝ l). Thus at null balance, E1 ∝ l1 and E2 ∝ l2, giving E1 / E2 = l1 / l2.',
      formula: 'E₁ / E₂ = l₁ / l₂ (where l1 and l2 are balancing lengths for E1 and E2)',
      procedure: [
        '1. Primary circuit: Connect the driver battery positive to terminal A and negative via key and rheostat to terminal B.',
        '2. Secondary circuit: Connect positive terminals of E1 and E2 to A, and their negative terminals to terminals 1 and 3 of the two-way key. Connect central terminal 2 through the galvanometer to the jockey.',
        '3. Insert plug 1-2 to connect E1 and find its balancing length l1.',
        '4. Shift plug to 2-3 to connect E2 and find its balancing length l2.',
        '5. Repeat for 4 to 5 rheostat settings and compute the mean ratio E1 / E2.',
      ],
      observationTableHeaders: ['Sr. No.', 'Leclanché Cell l1 (cm)', 'Daniell Cell l2 (cm)', 'Ratio E1/E2 = l1/l2'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Leclanché Cell l1 (cm)': 65.4, 'Daniell Cell l2 (cm)': 48.8, 'Ratio E1/E2 = l1/l2': 1.34 },
        { 'Sr. No.': 2, 'Leclanché Cell l1 (cm)': 72.1, 'Daniell Cell l2 (cm)': 53.8, 'Ratio E1/E2 = l1/l2': 1.34 },
        { 'Sr. No.': 3, 'Leclanché Cell l1 (cm)': 80.5, 'Daniell Cell l2 (cm)': 60.1, 'Ratio E1/E2 = l1/l2': 1.34 },
      ],
      calculationSample: 'Mean E1/E2 = 1.34. The EMF of the Leclanché cell is 1.34 times that of the Daniell cell.',
      precautions: [
        'The EMF of the driver battery must exceed the EMFs of both test cells.',
        'Positive terminals of all cells must meet at the same end A of the potentiometer wire.',
      ],
      vivaQuestions: [
        {
          q: 'Why is a potentiometer preferred over a voltmeter for measuring EMF?',
          a: 'A potentiometer works on the null-deflection principle and draws zero current from the cell at balance, giving the true EMF (like an ideal voltmeter of infinite resistance).',
        },
      ],
    },
    potentiometer_internal_res: {
      title: '8. Potentiometer - Internal Resistance of Primary Cell',
      section: 'Section-A',
      aim: 'To determine the internal resistance (r) of a given primary cell (Leclanché or Daniell cell) using a potentiometer.',
      apparatus: [
        'Potentiometer, driver battery, primary test cell, galvanometer',
        'Resistance box R (0–50 Ω), jockey, two one-way keys (K1 and K2), rheostat',
      ],
      theory:
        'In open circuit (K2 open), cell EMF E = k · l1. When shunt resistance R is connected across the cell by closing K2, terminal voltage V = k · l2. Internal resistance r = R · ((E - V) / V) = R · ((l1 - l2) / l2).',
      formula: 'Internal Resistance r = R · ((l₁ - l₂) / l₂) (Ω)',
      procedure: [
        '1. Set up the primary potentiometer circuit normally.',
        '2. Connect resistance box R and key K2 in parallel across the test cell.',
        '3. Keeping K2 open, locate the null point length l1 corresponding to open-circuit EMF.',
        '4. Take out 2 Ω to 5 Ω from R, close K2, and quickly find the new balancing length l2.',
        '5. Calculate internal resistance using r = R(l1 - l2) / l2.',
      ],
      observationTableHeaders: ['Sr. No.', 'Open Length l1 (cm)', 'Shunt R (Ω)', 'Closed Length l2 (cm)', 'Internal Resistance r (Ω)'],
      precautions: [
        'Do not keep K2 closed for long periods to avoid polarizing/discharging the cell.',
        'Touch the jockey lightly without scraping the wire.',
      ],
      vivaQuestions: [
        {
          q: 'On what factors does the internal resistance of a cell depend?',
          a: 'Concentration of the electrolyte, distance between electrodes, submerged electrode area, and temperature.',
        },
      ],
    },
    sonometer_frequency: {
      title: '9. Sonometer - Frequency of AC Mains',
      section: 'Section-A',
      aim: 'To determine the frequency (f) of AC mains supply using a sonometer and an electromagnet.',
      apparatus: [
        'Sonometer board with soft iron wire',
        'Electromagnet connected to step-down AC transformer (6 V AC)',
        'Slotted weights and hanger (500 g steps)',
        'Two wooden knife-edge bridges and a V-shaped paper rider',
      ],
      theory:
        'A stretched string vibrates with fundamental frequency ν = (1 / 2l) · √(T / m), where T = M·g is tension and m is linear mass density. Because the electromagnet attracts the soft iron wire twice in every AC cycle, the AC mains frequency is f = ν / 2.',
      formula: 'Wire Frequency ν = (1 / 2l) · √(T / m) | AC Frequency f = ν / 2 (Hz)',
      procedure: [
        '1. Suspend a load M (500 g to 1500 g) on the sonometer wire to create tension T = M·g.',
        '2. Position the energized electromagnet slightly above the center of the wire.',
        '3. Place a small folded paper rider on the wire midway between the two bridges.',
        '4. Adjust the distance l between bridges until resonance occurs and the paper rider flutters and falls off.',
        '5. Record resonant length l and compute f = (1 / 4l) · √(T / m).',
      ],
      observationTableHeaders: ['Sr. No.', 'Load M (kg)', 'Tension T = Mg (N)', 'Resonant Length l (m)', 'Frequency f (Hz)'],
      precautions: [
        'The wire must be free of kinks and have uniform cross-section.',
        'The electromagnet pole must not touch the vibrating wire.',
      ],
      vivaQuestions: [
        {
          q: 'What is the standard AC mains frequency in India (and Europe/Asia)?',
          a: '50 Hz (60 Hz in North America).',
        },
      ],
    },
  },
  hi: {
    ohms_law: {
      title: '1. ओम का नियम और प्रति इकाई लंबाई प्रतिरोध (Ohm’s Law)',
      section: 'भाग-अ (Section-A)',
      aim: 'दिए गए अज्ञात प्रतिरोध तार के लिए विद्युत धारा (I) और विभवांतर (V) के बीच संबंध ज्ञात कर ओम के नियम का सत्यापन करना तथा तार का प्रतिरोध व प्रति सेमी प्रतिरोध ज्ञात करना।',
      apparatus: [
        'डीसी बैटरी एलिमिनेटर (0–6 V)',
        'डीसी अमीटर (0–1.5 A)',
        'डीसी वोल्टमीटर (0–3 V)',
        'धारा नियंत्रक / रिओस्टैट (0–100 Ω)',
        'अज्ञात प्रतिरोध तार (मैंगनीन / कॉन्सटैंटन)',
        'एक-मार्गी प्लग कुंजी',
        'मीटर पैमाना एवं संयोजक तार',
      ],
      theory:
        'नियत ताप और भौतिक परिस्थितियों में किसी चालक से प्रवाहित विद्युत धारा (I) उसके सिरों के बीच आरोपित विभवांतर (V) के अनुक्रमानुपाती होती है: V ∝ I ⇒ V = I · R, जहाँ R चालक का प्रतिरोध है। V और I के बीच ग्राफ मूल बिंदु से गुजरने वाली सरल रेखा मिलता है, जिसकी ढाल (Slope = ΔV/ΔI) प्रतिरोध R दर्शाती है।',
      formula: 'प्रतिरोध R = V / I (Ω) | प्रति इकाई लंबाई प्रतिरोध r = R / L (Ω/cm)',
      procedure: [
        '1. बैटरी का धन टर्मिनल अमीटर(+), अमीटर(-) को प्रतिरोध तार, तार के दूसरे सिरे को रिओस्टैट के निचले सिरे से, स्लाइडर को कुंजी और कुंजी को बैटरी(-) से श्रेणीक्रम में जोड़ें।',
        '2. वोल्टमीटर को अज्ञात प्रतिरोध तार के दोनों सिरों के समानांतर (Parallel) जोड़ें।',
        '3. कुंजी लगाकर रिओस्टैट स्लाइडर को खिसकाएँ और अमीटर व वोल्टमीटर के मान शून्य से प्रारंभ कर विभिन्न स्थितियों पर लें।',
        '4. अमीटर (I) और वोल्टमीटर (V) की रीडिंग प्रेक्षण तालिका में नोट करें।',
        '5. 5 से 6 अलग-अलग रीडिंग लेकर प्रत्येक के लिए R = V / I ज्ञात करें।',
        '6. V और I के बीच ग्राफ खींचें और ढाल से औसत प्रतिरोध R निकालें।',
        '7. मीटर पैमाने से तार की लंबाई L मापकर r = R / L ज्ञात करें।',
      ],
      observationTableHeaders: ['क्र.', 'वोल्टमीटर V (Volt)', 'अमीटर I (Ampere)', 'R = V/I (Ω)'],
      sampleReadings: [
        { 'क्र.': 1, 'वोल्टमीटर V (Volt)': 0.8, 'अमीटर I (Ampere)': 0.20, 'R = V/I (Ω)': 4.0 },
        { 'क्र.': 2, 'वोल्टमीटर V (Volt)': 1.6, 'अमीटर I (Ampere)': 0.40, 'R = V/I (Ω)': 4.0 },
        { 'क्र.': 3, 'वोल्टमीटर V (Volt)': 2.4, 'अमीटर I (Ampere)': 0.60, 'R = V/I (Ω)': 4.0 },
        { 'क्र.': 4, 'वोल्टमीटर V (Volt)': 3.2, 'अमीटर I (Ampere)': 0.80, 'R = V/I (Ω)': 4.0 },
      ],
      calculationSample:
        'औसत प्रतिरोध R = 4.0 Ω। तार की लंबाई L = 100 cm। प्रति सेमी प्रतिरोध r = R / L = 4.0 / 100 = 0.04 Ω/cm।',
      precautions: [
        'सभी संयोजन कसे हुए होने चाहिए और तार के सिरे रेगमाल से साफ़ होने चाहिए।',
        'अमीटर को हमेशा श्रेणीक्रम में और वोल्टमीटर को समानांतर क्रम में जोड़ें।',
        'केवल रीडिंग लेते समय ही कुंजी लगाएँ ताकि तार गर्म न हो।',
      ],
      vivaQuestions: [
        {
          q: 'ओम का नियम किस स्थिति में लागू होता है?',
          a: 'जब चालक का ताप, दाब और यांत्रिक विकृति जैसी भौतिक अवस्थाएँ नियत रहती हैं तब ही ओम का नियम लागू होता है।',
        },
        {
          q: 'वोल्टमीटर को हमेशा समानांतर में क्यों जोड़ा जाता है?',
          a: 'वोल्टमीटर का प्रतिरोध बहुत अधिक होता है। इसे श्रेणी में जोड़ने पर परिपथ की मुख्य धारा बहुत कम हो जाएगी।',
        },
      ],
    },
    meter_bridge: {
      title: '2. मीटर ब्रिज - अज्ञात तार का प्रतिरोध और प्रतिरोधकता',
      section: 'भाग-अ (Section-A)',
      aim: 'व्हीटस्टोन सेतु के सिद्धांत पर आधारित मीटर ब्रिज की सहायता से अज्ञात तार का प्रतिरोध (S) और उसके पदार्थ की विशिष्ट प्रतिरोधकता (ρ) ज्ञात करना।',
      apparatus: [
        'मीटर ब्रिज (1 मीटर यूरेका/मैंगनीन तार)',
        'लेक्लांशी सेल या डीसी सप्लाई (2 V)',
        'गैल्वेनोमीटर (शून्य मध्य)',
        'प्रतिरोध बॉक्स (0–100 Ω)',
        'अज्ञात प्रतिरोध तार',
        'जॉकी, कुंजी और स्क्रूगेज',
      ],
      theory:
        'व्हीटस्टोन ब्रिज के संतुलन की स्थिति में जब गैल्वेनोमीटर में कोई धारा नहीं बहती (Ig = 0), तब R / S = l / (100 - l) होता है, जहाँ R = ज्ञात प्रतिरोध, S = अज्ञात प्रतिरोध और l = संतुलन लंबाई (cm)। विशिष्ट प्रतिरोध ρ = (S · π · r²) / L होता है।',
      formula: 'अज्ञात प्रतिरोध S = R · (100 - l) / l (Ω) | प्रतिरोधकता ρ = (S · π · r²) / L (Ω·m)',
      procedure: [
        '1. बाएँ अंतराल में प्रतिरोध बॉक्स (R) और दाएँ अंतराल में अज्ञात तार (S) जोड़ें।',
        '2. मध्य पीतल पट्टी के बीच वाले टर्मिनल से गैल्वेनोमीटर और जॉकी जोड़ें।',
        '3. R से 2 Ω या 5 Ω का प्लग निकालें। जॉकी को 0 cm और 100 cm पर स्पर्श कर विपरीत विक्षेप की जाँच करें।',
        '4. जॉकी को तार पर हल्के से स्पर्श कर शून्य विक्षेप बिंदु (Null Point) l ज्ञात करें।',
        '5. R के विभिन्न मानों के लिए l नोट करें और S = R(100-l)/l की गणना करें।',
        '6. स्क्रूगेज से त्रिज्या r और पैमाने से लंबाई L मापकर प्रतिरोधकता ρ ज्ञात करें।',
      ],
      observationTableHeaders: ['क्र.', 'R (Ω)', 'संतुलन लंबाई l (cm)', '(100 - l) cm', 'S = R(100-l)/l (Ω)'],
      sampleReadings: [
        { 'क्र.': 1, 'R (Ω)': 3.0, 'संतुलन लंबाई l (cm)': 42.8, '(100 - l) cm': 57.2, 'S = R(100-l)/l (Ω)': 4.01 },
        { 'क्र.': 2, 'R (Ω)': 4.0, 'संतुलन लंबाई l (cm)': 50.0, '(100 - l) cm': 50.0, 'S = R(100-l)/l (Ω)': 4.00 },
        { 'क्र.': 3, 'R (Ω)': 5.0, 'संतुलन लंबाई l (cm)': 55.6, '(100 - l) cm': 44.4, 'S = R(100-l)/l (Ω)': 3.99 },
      ],
      calculationSample:
        'औसत S = 4.00 Ω। r = 0.02 cm, L = 50 cm। ρ = (4.00 × 3.1416 × (0.0002)²) / 0.5 = 1.005 × 10⁻⁶ Ω·m।',
      precautions: [
        'जॉकी को तार पर रगड़ें नहीं, केवल हल्के से स्पर्श कराएँ।',
        'संतुलन लंबाई l यथासंभव 40 cm से 60 cm के बीच प्राप्त करें।',
      ],
      vivaQuestions: [
        {
          q: 'मीटर ब्रिज का तार किस मिश्रधातु का बना होता है?',
          a: 'मैंगनीन या कॉन्सटैंटन का, क्योंकि इनका प्रतिरोध ताप गुणांक बहुत कम और प्रतिरोधकता अधिक होती है।',
        },
        {
          q: 'व्हीटस्टोन ब्रिज सबसे अधिक सुग्राही कब होता है?',
          a: 'जब चारों भुजाओं के प्रतिरोध लगभग समान कोटि के (P ≈ Q ≈ R ≈ S) हों।',
        },
      ],
    },
    meter_bridge_series_parallel: {
      title: '3. मीटर ब्रिज - श्रेणी एवं समानांतर संयोजन के नियमों का सत्यापन',
      section: 'भाग-अ (Section-A)',
      aim: 'मीटर ब्रिज की सहायता से दो प्रतिरोधों के श्रेणी और समानांतर संयोजन के नियमों का सत्यापन करना।',
      apparatus: [
        'मीटर ब्रिज, पावर सप्लाई, गैल्वेनोमीटर, प्रतिरोध बॉक्स, जॉकी',
        'दो अज्ञात प्रतिरोध तार (r1 और r2), कुंजी, संयोजक तार',
      ],
      theory:
        'श्रेणी संयोजन में तुल्य प्रतिरोध Rs = r1 + r2 होता है। समानांतर संयोजन में 1/Rp = 1/r1 + 1/r2 ⇒ Rp = (r1 · r2) / (r1 + r2)। प्रायोगिक और सैद्धांतिक मानों की तुलना कर नियमों की पुष्टि की जाती है।',
      formula: 'Rs = r1 + r2 (श्रेणी) | Rp = (r1 · r2) / (r1 + r2) (समानांतर)',
      procedure: [
        '1. पहले तार r1 को दाएँ अंतराल में जोड़कर उसका प्रतिरोध r1 ज्ञात करें।',
        '2. अब दूसरे तार r2 का प्रतिरोध r2 ज्ञात करें।',
        '3. दोनों को श्रेणीक्रम में जोड़कर Rs निकालें और r1 + r2 से तुलना करें।',
        '4. दोनों को समानांतर में जोड़कर Rp निकालें और (r1·r2)/(r1+r2) से तुलना करें।',
      ],
      observationTableHeaders: ['संयोजन', 'R (Ω)', 'l (cm)', 'प्रायोगिक मान (Ω)', 'सैद्धांतिक मान (Ω)'],
      precautions: [
        'संपर्क प्रतिरोध शून्य रखने के लिए सभी पेंच अच्छी तरह कसें।',
        'संतुलन बिंदु मध्य भाग (40–60 cm) में रखने योग्य R चुनें।',
      ],
      vivaQuestions: [
        {
          q: 'घरों में विद्युत उपकरण किस क्रम में जोड़े जाते हैं?',
          a: 'समानांतर क्रम में, ताकि प्रत्येक उपकरण को समान वोल्टेज (230 V) मिले और वे स्वतंत्र रूप से कार्य करें।',
        },
      ],
    },
    galvanometer_resistance: {
      title: '4. गैल्वेनोमीटर का प्रतिरोध (अर्ध-विक्षेप विधि) और दक्षतांक',
      section: 'भाग-अ (Section-A)',
      aim: 'अर्ध-विक्षेप विधि (Half Deflection Method) द्वारा गैल्वेनोमीटर का प्रतिरोध (G) और दक्षतांक (Figure of Merit k) ज्ञात करना।',
      apparatus: [
        'चल-कुंडली गैल्वेनोमीटर (0–30 भाग)',
        'बैटरी / डेनियल सेल (2 V)',
        'उच्च प्रतिरोध बॉक्स R (0–10,000 Ω)',
        'निम्न प्रतिरोध बॉक्स S (शंट 0–500 Ω)',
        'दो एक-मार्गी कुंजी (K1 व K2), संयोजक तार',
      ],
      theory:
        'जब K1 बंद और K2 खुली हो तब विक्षेप θ मिलता है: I = E / (R + G) = k·θ। अब K2 बंद कर शंट S से विक्षेप आधा (θ/2) करने पर G = (R · S) / (R - S) तथा दक्षतांक k = E / ((R + G) · θ) प्राप्त होता है।',
      formula: 'G = (R · S) / (R - S) (Ω) | k = E / ((R + G) · θ) (A/भाग)',
      procedure: [
        '1. बैटरी, उच्च प्रतिरोध बॉक्स R, कुंजी K1 और गैल्वेनोमीटर को श्रेणीक्रम में जोड़ें।',
        '2. गैल्वेनोमीटर के समानांतर में शंट बॉक्स S और कुंजी K2 जोड़ें।',
        '3. K2 खुला रखकर K1 बंद करें और R से उच्च मान (जैसे 4000 Ω) चुनकर सम विक्षेप θ = 30 भाग प्राप्त करें।',
        '4. अब K2 बंद करें और S का मान इस प्रकार चुनें कि विक्षेप ठीक आधा (θ/2 = 15 भाग) हो जाए।',
        '5. R और S नोट कर G तथा k की गणना करें।',
      ],
      observationTableHeaders: ['क्र.', 'R (Ω)', 'विक्षेप θ', 'शंट S (Ω)', 'अर्ध विक्षेप θ/2', 'G (Ω)', 'k (A/div)'],
      precautions: [
        'पहले उच्च प्रतिरोध R लगाकर K1 बंद करें, उसके बाद ही K2 बंद करें।',
        'R का मान अधिक रखें ताकि गैल्वेनोमीटर की कुंडली सुरक्षित रहे।',
      ],
      vivaQuestions: [
        {
          q: 'गैल्वेनोमीटर का दक्षतांक (Figure of Merit) क्या होता है?',
          a: 'गैल्वेनोमीटर में 1 भाग का विक्षेप उत्पन्न करने के लिए आवश्यक धारा को दक्षतांक (k) कहते हैं।',
        },
        {
          q: 'पूर्ण स्केल धारा Ig कैसे निकाली जाती है?',
          a: 'Ig = n · k, जहाँ n गैल्वेनोमीटर स्केल पर कुल भागों की संख्या (प्रायः 30) है।',
        },
      ],
    },
    galvanometer_to_voltmeter: {
      title: '5. गैल्वेनोमीटर का वांछित परास के वोल्टमीटर में रूपांतरण',
      section: 'भाग-अ (Section-A)',
      aim: 'दिए गए गैल्वेनोमीटर (G और k ज्ञात) को 0–3 V परास के वोल्टमीटर में रूपांतरित करना तथा मानक वोल्टमीटर से सत्यापन करना।',
      apparatus: [
        'गैल्वेनोमीटर (G व k ज्ञात)',
        'उच्च प्रतिरोध बॉक्स (श्रेणी प्रतिरोध R हेतु)',
        'मानक डीसी वोल्टमीटर (0–3 V)',
        'बैटरी एलिमिनेटर, रिओस्टैट (विभव विभाजक के रूप में)',
        'कुंजी और संयोजक तार',
      ],
      theory:
        'गैल्वेनोमीटर को V वोल्ट के वोल्टमीटर में बदलने के लिए उसके श्रेणीक्रम में उच्च प्रतिरोध R जोड़ना पड़ता है। Ig = n · k। चूँकि V = Ig · (G + R), अतः आवश्यक श्रेणी प्रतिरोध R = (V / Ig) - G।',
      formula: 'श्रेणी प्रतिरोध R = (V / Ig) - G (Ω), जहाँ Ig = n · k',
      procedure: [
        '1. गैल्वेनोमीटर की पूर्ण स्केल धारा Ig = n · k की गणना करें।',
        '2. 3 V परास के लिए आवश्यक श्रेणी प्रतिरोध R = (3 / Ig) - G निकालें।',
        '3. प्रतिरोध बॉक्स से R मान निकालकर गैल्वेनोमीटर के श्रेणीक्रम में जोड़ें।',
        '4. रूपांतरित वोल्टमीटर को मानक वोल्टमीटर के समानांतर जोड़कर विभिन्न वोल्टेज पर जाँचें।',
      ],
      observationTableHeaders: ['क्र.', 'मानक वोल्टमीटर V (V)', 'गैल्वेनोमीटर भाग (θ)', "रूपांतरित V' = θ·(V/n)", "त्रुटि ΔV = V - V'"],
      precautions: [
        'श्रेणी प्रतिरोध R की गणना अत्यंत सटीकता से करें।',
        'रिओस्टैट को विभव विभाजक की भाँति ठीक से जोड़ें।',
      ],
      vivaQuestions: [
        {
          q: 'आदर्श वोल्टमीटर का प्रतिरोध कितना होना चाहिए?',
          a: 'अनंत (Infinite), ताकि वह परिपथ से कोई धारा न खींचे।',
        },
      ],
    },
    galvanometer_to_ammeter: {
      title: '6. गैल्वेनोमीटर का वांछित परास के अमीटर में रूपांतरण',
      section: 'भाग-अ (Section-A)',
      aim: 'दिए गए गैल्वेनोमीटर को 0–1.5 A परास के अमीटर में रूपांतरित करना और मानक अमीटर से तुलना कर जाँच करना।',
      apparatus: [
        'गैल्वेनोमीटर, शंट तार / निम्न प्रतिरोध बॉक्स (S)',
        'मानक डीसी अमीटर (0–1.5 A)',
        'बैटरी, रिओस्टैट, कुंजी और संयोजक तार',
      ],
      theory:
        'गैल्वेनोमीटर को अधिक धारा I मापने योग्य अमीटर में बदलने के लिए उसके समानांतर बहुत कम प्रतिरोध (शंट S) जोड़ा जाता है: S = (Ig · G) / (I - Ig)।',
      formula: 'शंट प्रतिरोध S = (Ig · G) / (I - Ig) (Ω)',
      procedure: [
        '1. दिए गए गैल्वेनोमीटर के लिए Ig = n · k ज्ञात करें।',
        '2. I = 1.5 A परास के लिए शंट प्रतिरोध S = (Ig·G)/(I-Ig) निकालें।',
        '3. उपयुक्त लंबाई का शंट तार काटकर गैल्वेनोमीटर के समानांतर कसकर जोड़ें।',
        '4. रूपांतरित अमीटर को मानक अमीटर के श्रेणीक्रम में जोड़कर सत्यापित करें।',
      ],
      observationTableHeaders: ['क्र.', 'मानक अमीटर I (A)', 'गैल्वेनोमीटर भाग (θ)', "रूपांतरित धारा I' = θ·(I/n)", "त्रुटि ΔI = I - I'"],
      precautions: [
        'शंट तार का संयोजन अत्यंत मज़बूत होना चाहिए।',
        'शंट का मान बहुत कम होने से तार की लंबाई सावधानी से नापें।',
      ],
      vivaQuestions: [
        {
          q: 'आदर्श अमीटर का प्रतिरोध कितना होता है?',
          a: 'शून्य (Zero), ताकि परिपथ के कुल प्रतिरोध पर कोई प्रभाव न पड़े।',
        },
      ],
    },
    potentiometer_emf: {
      title: '7. विभवमापी (Potentiometer) - दो प्राथमिक सेलों के EMF की तुलना',
      section: 'भाग-अ (Section-A)',
      aim: 'विभवमापी की सहायता से लेक्लांशी सेल (E1) और डेनियल सेल (E2) के विद्युत वाहक बल (EMF) की तुलना करना।',
      apparatus: [
        'विभवमापी (4 या 10 तार वाला बोर्ड)',
        'मुख्य ड्राइवर बैटरी (2.5 V – 4 V)',
        'लेक्लांशी सेल (E1 ≈ 1.45 V)',
        'डेनियल सेल (E2 ≈ 1.08 V)',
        'द्वि-मार्गी कुंजी, एक-मार्गी कुंजी',
        'गैल्वेनोमीटर, जॉकी, रिओस्टैट',
      ],
      theory:
        'विभवमापी के सिद्धांत के अनुसार, एकसमान अनुप्रस्थ काट वाले तार में नियत धारा प्रवाहित होने पर उसके किसी भाग के बीच विभव पतन लंबाई के समानुपाती होता है (V ∝ l)। संतुलन पर E1 ∝ l1 और E2 ∝ l2 ⇒ E1 / E2 = l1 / l2।',
      formula: 'E₁ / E₂ = l₁ / l₂ (जहाँ l1 और l2 क्रमशः E1 व E2 के लिए संतुलन लंबाइयाँ हैं)',
      procedure: [
        '1. मुख्य परिपथ में ड्राइवर बैटरी का धन सिरा A पर और ऋण सिरा कुंजी व रिओस्टैट द्वारा B पर जोड़ें।',
        '2. द्वितीयक परिपथ में दोनों सेलों के धन सिरे A पर और ऋण सिरे द्वि-मार्गी कुंजी के टर्मिनल 1 व 3 से जोड़ें; मध्य टर्मिनल 2 को गैल्वेनोमीटर व जॉकी से जोड़ें।',
        '3. प्लग 1-2 लगाकर लेक्लांशी सेल (E1) के लिए संतुलन लंबाई l1 ज्ञात करें।',
        '4. प्लग 2-3 में रखकर डेनियल सेल (E2) के लिए संतुलन लंबाई l2 ज्ञात करें।',
        '5. रिओस्टैट बदलकर 4–5 प्रेक्षण लें और औसत E1/E2 निकालें।',
      ],
      observationTableHeaders: ['क्र.', 'लेक्लांशी सेल l1 (cm)', 'डेनियल सेल l2 (cm)', 'अनुपात E1/E2 = l1/l2'],
      sampleReadings: [
        { 'क्र.': 1, 'लेक्लांशी सेल l1 (cm)': 65.4, 'डेनियल सेल l2 (cm)': 48.8, 'अनुपात E1/E2 = l1/l2': 1.34 },
        { 'क्र.': 2, 'लेक्लांशी सेल l1 (cm)': 72.1, 'डेनियल सेल l2 (cm)': 53.8, 'अनुपात E1/E2 = l1/l2': 1.34 },
        { 'क्र.': 3, 'लेक्लांशी सेल l1 (cm)': 80.5, 'डेनियल सेल l2 (cm)': 60.1, 'अनुपात E1/E2 = l1/l2': 1.34 },
      ],
      calculationSample: 'औसत E1/E2 = 1.34। लेक्लांशी सेल का EMF डेनियल सेल से 1.34 गुना अधिक है।',
      precautions: [
        'ड्राइवर बैटरी का EMF दोनों परीक्षण सेलों के EMF से अधिक होना अनिवार्य है।',
        'सभी सेलों के धन ध्रुव एक ही बिंदु A से जुड़े होने चाहिए।',
      ],
      vivaQuestions: [
        {
          q: 'वोल्टमीटर की तुलना में विभवमापी को श्रेष्ठ क्यों माना जाता है?',
          a: 'क्योंकि विभवमापी शून्य विक्षेप विधि पर कार्य करता है और सेल से कोई धारा लिए बिना वास्तविक EMF मापता है।',
        },
      ],
    },
    potentiometer_internal_res: {
      title: '8. विभवमापी - प्राथमिक सेल का आंतरिक प्रतिरोध (r) ज्ञात करना',
      section: 'भाग-अ (Section-A)',
      aim: 'विभवमापी की सहायता से दिए गए प्राथमिक सेल का आंतरिक प्रतिरोध (r) ज्ञात करना।',
      apparatus: [
        'विभवमापी, ड्राइवर बैटरी, लेक्लांशी सेल, गैल्वेनोमीटर',
        'प्रतिरोध बॉक्स R (0–50 Ω), जॉकी, दो कुंजियाँ (K1 व K2), रिओस्टैट',
      ],
      theory:
        'खुले परिपथ में सेल का EMF E = k · l1 और शंट R जोड़कर K2 बंद करने पर टर्मिनल विभवांतर V = k · l2 होता है। अतः आंतरिक प्रतिरोध r = R · ((l1 - l2) / l2)।',
      formula: 'आंतरिक प्रतिरोध r = R · ((l₁ - l₂) / l₂) (Ω)',
      procedure: [
        '1. मुख्य परिपथ सामान्य रूप से जोड़ें।',
        '2. परीक्षण सेल के समानांतर प्रतिरोध बॉक्स R व कुंजी K2 जोड़ें।',
        '3. K2 खुला रखकर संतुलन लंबाई l1 ज्ञात करें।',
        '4. R से 2–5 Ω निकालकर K2 बंद करें और संतुलन लंबाई l2 ज्ञात करें।',
        '5. सूत्र r = R(l1 - l2)/l2 से आंतरिक प्रतिरोध की गणना करें।',
      ],
      observationTableHeaders: ['क्र.', 'EMF लंबाई l1 (cm)', 'R (Ω)', 'वोल्टेज लंबाई l2 (cm)', 'आंतरिक प्रतिरोध r (Ω)'],
      precautions: [
        'K2 बंद करने के बाद अधिक देर तक धारा प्रवाहित न होने दें।',
        'जॉकी को तार पर घसीटें नहीं।',
      ],
      vivaQuestions: [
        {
          q: 'सेल का आंतरिक प्रतिरोध किन कारकों पर निर्भर करता है?',
          a: 'विद्युत अपघट्य की सांद्रता, इलेक्ट्रोडों के बीच की दूरी, डूबे हुए क्षेत्रफल और तापमान पर।',
        },
      ],
    },
    sonometer_frequency: {
      title: '9. सोनोमीटर - प्रत्यावर्ती धारा (AC Mains) की आवृत्ति ज्ञात करना',
      section: 'भाग-अ (Section-A)',
      aim: 'सोनोमीटर और विद्युत चुंबक की सहायता से AC मेंस आपूर्ति की आवृत्ति (f) ज्ञात करना।',
      apparatus: [
        'सोनोमीटर बोर्ड (नरम लोहे के तार सहित)',
        'विद्युत चुंबक एवं स्टेप-डाउन ट्रांसफॉर्मर (6 V AC)',
        'भार हैंगर एवं 50 g के बाट',
        'दो लकड़ी के सेतु (Bridges), V-आकार का कागज राइडर',
      ],
      theory:
        'तने हुए तार की मूल आवृत्ति ν = (1 / 2l) · √(T / m) होती है। चूँकि विद्युत चुंबक एक पूर्ण AC चक्र में तार को दो बार आकर्षित करता है, इसलिए AC मेंस की आवृत्ति f = ν / 2 होती है।',
      formula: 'तार की आवृत्ति ν = (1 / 2l) · √(T / m) | AC आवृत्ति f = ν / 2 (Hz)',
      procedure: [
        '1. तार पर उपयुक्त भार M (500 g से 1500 g) लटकाकर तनाव T = M·g उत्पन्न करें।',
        '2. विद्युत चुंबक को तार के मध्य भाग के निकट रखकर AC आपूर्ति चालू करें।',
        '3. दोनों सेतुओं के बीच कागज का छोटा राइडर रखें।',
        '4. सेतुओं के बीच की दूरी l बदलें जब तक अनुनाद पर राइडर कंपन से गिर न जाए।',
        '5. अनुनादी लंबाई l मापकर f = (1 / 4l) · √(T / m) से आवृत्ति निकालें।',
      ],
      observationTableHeaders: ['क्र.', 'द्रव्यमान M (kg)', 'तनाव T = Mg (N)', 'अनुनादी लंबाई l (m)', 'आवृत्ति f (Hz)'],
      precautions: [
        'तार गांठ रहित और एकसमान व्यास का होना चाहिए।',
        'विद्युत चुंबक को तार से स्पर्श नहीं करना चाहिए।',
      ],
      vivaQuestions: [
        {
          q: 'भारत में AC मेंस की मानक आवृत्ति कितनी होती है?',
          a: '50 Hz (हर्ट्ज़)।',
        },
      ],
    },
  },
};
