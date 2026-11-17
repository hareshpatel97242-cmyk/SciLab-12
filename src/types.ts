export type LabSubject = 'physics' | 'chemistry';

export type MainTab = 'physics' | 'chemistry' | 'extra_practicals' | 'assistant' | 'ai_mode' | 'journal';

export type PhysicsExperimentId = 
  | 'ohms_law'
  | 'meter_bridge'
  | 'meter_bridge_series_parallel'
  | 'galvanometer_resistance'
  | 'galvanometer_to_voltmeter'
  | 'galvanometer_to_ammeter'
  | 'potentiometer_emf'
  | 'potentiometer_internal_res'
  | 'sonometer_frequency'
  | 'prism_deviation'
  | 'convex_lens_focal_length'
  | 'concave_mirror_focal_length'
  | 'convex_mirror_focal_length'
  | 'concave_lens_focal_length'
  | 'glass_slab_refractive_index'
  | 'liquid_refractive_index'
  | 'pn_junction_diode'
  | 'zener_diode'
  | 'p12_dual_nature'
  | 'p12_atoms'
  | 'p12_nuclei'
  | 'p12_semiconductors'
  | 'dual_nature'
  | 'atoms'
  | 'nuclei'
  | 'logic_gates';

export type ChemistryExperimentId = 
  | 'titration_acid_base'
  | 'redox_titration_mohr'
  | 'redox_titration_oxalic'
  | 'salt_analysis'
  | 'functional_group_test'
  | 'sol_preparation'
  | 'chemical_kinetics';

export type ExperimentId = PhysicsExperimentId | ChemistryExperimentId;

export interface PracticalInfo {
  id: ExperimentId;
  subject: LabSubject;
  section?: 'Section-A (વિભાગ-અ)' | 'Section-B (વિભાગ-બ)' | 'Inorganic (અકાર્બનિક)' | 'Volumetric (કદમાપક)' | 'Organic (કાર્બનિક)';
  title: string;
  gujaratiTitle: string;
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
  defaultCalculations?: Record<string, number>;
}

export interface AcademicTopic {
  id: string;
  stream: string;
  classNum: string;
  subject: string;
  name: string;
  englishName: string;
  description: string;
  keyPoints: string[];
  formulasOrConcepts: string[];
  vivaPrompt: string;
  practicalId?: string;
  directLabUrl?: string;
}

export interface Terminal {
  id: string;
  apparatusId: string;
  name: string;
  type: 'positive' | 'negative' | 'neutral' | 'input' | 'output';
  x: number;
  y: number;
  label: string;
}

export interface Wire {
  id: string;
  fromTerminalId: string;
  toTerminalId: string;
  color?: string;
}

export interface Apparatus {
  id: string;
  name: string;
  gujaratiName: string;
  x: number;
  y: number;
  width: number;
  height: number;
  terminals: Terminal[];
}

export interface OhmObservation {
  id: string;
  srNo: number;
  voltage: number;
  current: number;
  resistance: number;
  timestamp: string;
}

export interface TitrationObservation {
  id: string;
  trialNo: number;
  initialReading: number;
  finalReading: number;
  volumeUsed: number;
  isConcordant?: boolean;
}

export interface MeterBridgeObservation {
  id: string;
  srNo: number;
  knownResistanceR: number;
  balancingLengthL: number;
  remainingLength: number;
  unknownResistanceS: number;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  structuredExperiment?: {
    title: string;
    aim: string;
    apparatus: string[];
    theoryAndFormula: string;
    procedure: string[];
    observationTableTemplate: string;
    calculationAndResult: string;
    precautions: string[];
  };
}

export interface ChemistryColorTest {
  id: string;
  name: string;
  gujaratiName: string;
  reagents: string[];
  initialColor: string;
  finalColor: string;
  colorHex: string;
  resultDescription: string;
  equation: string;
}

export interface QuizQuestion {
  id: string | number;
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  conceptKey?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface QuizResult {
  id: string;
  practicalId: string;
  practicalTitle: string;
  subject: LabSubject;
  totalQuestions: number;
  score: number;
  percentage: number;
  date: string;
  answers: Record<number, number>;
}

export type VoiceNoteCategory = 'observation' | 'calculation' | 'precaution' | 'faculty_note' | 'doubt';

export interface StudentVoiceNote {
  id: string;
  practicalId: string;
  practicalTitle: string;
  subject: LabSubject;
  timestamp: string;
  category: VoiceNoteCategory;
  transcript: string;
  language: 'gu-IN' | 'en-IN';
  audioDurationSec?: number;
  audioBlobUrl?: string;
  readingsSummary?: string;
}
