export interface PartnerAppItem {
  id: string;
  name: string;
  shortName: string;
  url: string;
  creator: string;
  description: {
    en: string;
    gu: string;
    hi: string;
  };
  accentClass: string;
}

export const PARTNER_APPS: PartnerAppItem[] = [
  {
    id: 'a1-neet-cbt',
    name: 'A1 NEET Mastery CBT',
    shortName: 'A1 NEET CBT',
    url: 'https://a1-neet-mastery-cbt.ai.studio/',
    creator: 'Patel Haresh',
    description: {
      en: '72-chapter Physics, Chemistry & Biology NEET CBT (23 languages)',
      gu: '72 ચેપ્ટર Physics, Chemistry અને Biology NEET CBT (23 ભાષાઓ)',
      hi: '72 अध्याय Physics, Chemistry और Biology NEET CBT (23 भाषाएँ)',
    },
    accentClass: 'bg-sky-950/80 hover:bg-sky-900/80 border-sky-500/50 text-sky-200',
  },
  {
    id: 'study-ai',
    name: 'Study AI',
    shortName: 'Study AI',
    url: 'https://study-ai-3195.ai.studio/',
    creator: 'Patel Jigar',
    description: {
      en: 'Trilingual AI tutor, Doubt Solver, Mind Map & Feynman Mentor',
      gu: 'ગુજરાતી/હિન્દી/અંગ્રેજી AI ટ્યુટર, ડાઉટ સોલ્વર અને માઇન્ડ મેપ',
      hi: 'त्रिभाषी AI ट्यूटर, डाउट सॉल्वर, माइंड मैप और अध्ययन योजना',
    },
    accentClass: 'bg-indigo-950/80 hover:bg-indigo-900/80 border-indigo-500/50 text-indigo-200',
  },
  {
    id: 'pranayoga-specialist',
    name: 'PranaYoga Specialist',
    shortName: 'PranaYoga',
    url: 'https://pranayoga-specialist.ai.studio/',
    creator: 'Patel Haresh',
    description: {
      en: 'Yoga, Pranayama & Class 12 exam-focus breathwork routines',
      gu: 'યોગ, પ્રાણાયામ અને પરીક્ષાના ફોકસ/તણાવ મુક્તિ માટે બ્રીધિંગ',
      hi: 'योग, प्राणायाम और परीक्षा फ़ोकस व तनाव मुक्ति ब्रीदिंग',
    },
    accentClass: 'bg-emerald-950/80 hover:bg-emerald-900/80 border-emerald-500/50 text-emerald-200',
  },
];
