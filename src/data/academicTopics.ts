import { AcademicTopic } from '../types';

export const ACADEMIC_TOPICS: AcademicTopic[] = [
  // 1. Chapter 11: Dual Nature of Radiation and Matter
  {
    id: "p12_dual_nature",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિ (Dual Nature)",
    englishName: "Dual Nature of Radiation and Matter",
    description: "ફોટોઇલેક્ટ્રિક અસર અને સ્ટોપિંગ પોટેન્શિયલ માપવાનો પ્રયોગ.",
    keyPoints: ["ફોટોઇલેક્ટ્રિક પ્રવાહ", "તીવ્રતા અને આવૃત્તિની અસર", "પ્લાન્કનો અચળાંક"],
    formulasOrConcepts: ["e V0 = hν - W0", "Kmax = e V0"],
    vivaPrompt: "વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિના પ્રયોગ વિશે સમજાવો.",
    practicalId: "p12_dual_nature",
    directLabUrl: "/physics_master_lab.html"
  },

  // 2. Chapter 12: Atoms
  {
    id: "p12_atoms",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "પરમાણુઓ (Atoms)",
    englishName: "Atoms & Hydrogen Spectrum",
    description: "હાઇડ્રોજન વર્ણપટ અને આલ્ફા કણોના પ્રકીર્ણનનો અભ્યાસ.",
    keyPoints: ["બહોરની કક્ષાઓ", "લાઇમન અને બાલ્મર શ્રેણી", "ઊર્જા સ્તર"],
    formulasOrConcepts: ["1/λ = R (1/n1^2 - 1/n2^2)"],
    vivaPrompt: "પરમાણુઓના પ્રયોગ અને હાઇડ્રોજન સ્પેક્ટ્રમ વિશે સમજાવો.",
    practicalId: "p12_atoms",
    directLabUrl: "/physics_master_lab.html"
  },

  // 3. Chapter 13: Nuclei
  {
    id: "p12_nuclei",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "ન્યુક્લિયસ (Nuclei)",
    englishName: "Nuclei & Radioactive Decay",
    description: "રેડિયોએક્ટિવ ક્ષય નિયમ અને અર્ધઆયુષ્ય સમયની સમજ.",
    keyPoints: ["રેડિયોએક્ટિવ ક્ષય", "અર્ધઆયુષ્ય (T1/2)", "બંધારણીય ઊર્જા"],
    formulasOrConcepts: ["N(t) = N0 e^(-λt)", "T1/2 = 0.693 / λ"],
    vivaPrompt: "ન્યુક્લિયસ અને રેડિયોએક્ટિવ ક્ષયના પ્રયોગ વિશે સમજાવો.",
    practicalId: "p12_nuclei",
    directLabUrl: "/physics_master_lab.html"
  },

  // 4. Chapter 14: Semiconductor Electronics
  {
    id: "p12_semiconductors",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "સેમિકન્ડક્ટર ઇલેક્ટ્રોનિક્સ (Semiconductors)",
    englishName: "Semiconductor Diodes & Logic Gates",
    description: "p-n જંક્શન ડાયોડના V-I કેરેક્ટરીસ્ટીક્સ અને લોજિક ગેટ્સ.",
    keyPoints: ["ફોરવર્ડ અને રિવર્સ બાયસ", "ઝેનર ડાયોડ વોલ્ટેજ રેગ્યુલેટર", "લોજિક ગેટ્સ (AND, OR, NOT)"],
    formulasOrConcepts: ["Rf = ΔV / ΔIf", "Boolean Logic: Y = A.B"],
    vivaPrompt: "સેમિકન્ડક્ટર ડાયોડ અને લોજિક ગેટ્સના પ્રયોગ વિશે સમજાવો.",
    practicalId: "p12_semiconductors",
    directLabUrl: "/physics_master_lab.html"
  },

  // Additional Foundation GSEB Class 12 Science Practical Topics
  {
    id: "p12_ohms_law",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "ઓહ્મનો નિયમ અને અવરોધકતા (Ohm's Law)",
    englishName: "Ohm's Law & Resistance per cm",
    description: "અજ્ઞાત તાર માટે વિદ્યુતપ્રવાહ અને વોલ્ટેજ વચ્ચેનો સંબંધ ચકાસવો.",
    keyPoints: ["ઓહ્મનો નિયમ", "V-I આલેખ ઢાળ", "એકમ લંબાઈ દીઠ અવરોધ"],
    formulasOrConcepts: ["V = I · R", "r = R / L"],
    vivaPrompt: "ઓહ્મનો નિયમ અને તેના પરિપથનું જોડાણ સમજાવો.",
    practicalId: "ohms_law",
    directLabUrl: "/physics_master_lab.html"
  },
  {
    id: "p12_meter_bridge",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "મીટર બ્રિજ - અજ્ઞાત અવરોધ (Meter Bridge)",
    englishName: "Meter Bridge Resistance & Resistivity",
    description: "વ્હીટસ્ટન બ્રિજના સિદ્ધાંતથી અજ્ઞાત અવરોધ અને વિશિષ્ટ અવરોધકતા શોધવી.",
    keyPoints: ["વ્હીટસ્ટન બ્રિજ સંતુલન", "તટસ્થ બિંદુ (Null Point)", "વિશિષ્ટ અવરોધકતા"],
    formulasOrConcepts: ["S = R (100 - l) / l", "ρ = (S · π · r²) / L"],
    vivaPrompt: "મીટર બ્રિજમાં તટસ્થ બિંદુ કેવી રીતે શોધવામાં આવે છે?",
    practicalId: "meter_bridge"
  },
  {
    id: "p12_potentiometer",
    stream: "science",
    classNum: "12",
    subject: "physics",
    name: "પોટેન્શિયોમીટર - વિદ્યુતચાલક બળ (Potentiometer)",
    englishName: "Potentiometer EMF Comparison",
    description: "બે પ્રાથમિક કોષોના EMF ની સરખામણી અને આંતરિક અવરોધ નક્કી કરવો.",
    keyPoints: ["સ્થિતિમાન પ્રચલન (Potential Gradient)", "લેક્લાન્સે અને ડેનિયલ કોષ", "સંતુલન લંબાઈ"],
    formulasOrConcepts: ["E1 / E2 = l1 / l2", "r = R (l1 / l2 - 1)"],
    vivaPrompt: "વોલ્ટમીટર કરતાં પોટેન્શિયોમીટર શા માટે વધુ ચોક્કસ છે?",
    practicalId: "potentiometer_emf"
  },
  {
    id: "c12_titration_acid_base",
    stream: "science",
    classNum: "12",
    subject: "chemistry",
    name: "એસિડ-બેઇઝ કદમાપક અનુમાપન (Acid-Base Titration)",
    englishName: "Volumetric Analysis - Acid-Base Titration",
    description: "પ્રમાણિત NaOH સામે અજ્ઞાત HCl ની સાંદ્રતા અને મોલારિટી શોધવી.",
    keyPoints: ["તટસ્થીકરણ બિંદુ", "ફેનોલ્ફથેલીન સૂચક", "સુસંગત આંક (Concordant Reading)"],
    formulasOrConcepts: ["M1 · V1 = M2 · V2", "Strength = Molarity × Molar Mass"],
    vivaPrompt: "ટાઇટ્રેશનમાં અંતિમ બિંદુએ રંગ પરિવર્તન કેમ થાય છે?",
    practicalId: "titration_acid_base",
    directLabUrl: "/titration_experiment_standalone.html"
  },
  {
    id: "c12_redox_titration",
    stream: "science",
    classNum: "12",
    subject: "chemistry",
    name: "રેડોક્સ અનુમાપન - KMnO4 (Redox Titration)",
    englishName: "Redox Titration - KMnO4 vs Mohr's Salt",
    description: "પોટેશિયમ પરમેંગેનેટ વડે મોહર ક્ષાર અથવા ઓક્ઝેલિક એસિડનું અનુમાપન.",
    keyPoints: ["સ્વયં-સૂચક (Self-Indicator)", "ઓક્સિડેશન-રિડક્શન", "કાયમી આછો ગુલાબી રંગ"],
    formulasOrConcepts: ["a1 · M1 · V1 = a2 · M2 · V2"],
    vivaPrompt: "KMnO4 ટાઇટ્રેશનમાં બહારથી સૂચક કેમ ઉમેરવો પડતો નથી?",
    practicalId: "redox_titration_mohr",
    directLabUrl: "/titration_experiment_standalone.html"
  }
];

export function searchAcademicTopics(query: string): AcademicTopic[] {
  const q = query.trim().toLowerCase();
  if (!q) return ACADEMIC_TOPICS;

  return ACADEMIC_TOPICS.filter(topic => {
    return (
      topic.name.toLowerCase().includes(q) ||
      topic.englishName.toLowerCase().includes(q) ||
      topic.description.toLowerCase().includes(q) ||
      topic.keyPoints.some(kp => kp.toLowerCase().includes(q)) ||
      topic.formulasOrConcepts.some(f => f.toLowerCase().includes(q)) ||
      topic.subject.toLowerCase().includes(q) ||
      topic.vivaPrompt.toLowerCase().includes(q)
    );
  });
}
