import { PracticalInfo, ChemistryColorTest, AcademicTopic } from '../types';
import { AppLanguage } from '../context/LanguageContext';
import { GSEB_PRACTICALS, CHEMISTRY_COLOR_TESTS } from './gsebPracticals';
import { ACADEMIC_TOPICS } from './academicTopics';
import { PHYSICS_A_TRANSLATIONS } from './practicalsTranslationsPhysicsA';
import { PHYSICS_B_TRANSLATIONS } from './practicalsTranslationsPhysicsB';
import { CHEMISTRY_TRANSLATIONS, COLOR_TEST_TRANSLATIONS, TOPIC_TRANSLATIONS } from './practicalsTranslationsChemistry';
import { getRichVivaQuestionsForPractical } from './vivaQuestionsBank';

export function getLocalizedPractical(p: PracticalInfo, lang: AppLanguage): PracticalInfo {
  if (lang === 'gu') {
    return {
      ...p,
      vivaQuestions: getRichVivaQuestionsForPractical(p, 'gu'),
    };
  }

  const tr =
    PHYSICS_A_TRANSLATIONS[lang][p.id] ||
    PHYSICS_B_TRANSLATIONS[lang][p.id] ||
    CHEMISTRY_TRANSLATIONS[lang][p.id];

  const merged: PracticalInfo = !tr
    ? p
    : {
        ...p,
        title: tr.title,
        gujaratiTitle: tr.title,
        section: tr.section as PracticalInfo['section'],
        aim: tr.aim,
        apparatus: tr.apparatus,
        chemicals: tr.chemicals ?? p.chemicals,
        theory: tr.theory,
        formula: tr.formula,
        procedure: tr.procedure,
        observationTableHeaders: tr.observationTableHeaders ?? p.observationTableHeaders,
        sampleReadings: tr.sampleReadings ?? p.sampleReadings,
        calculationSample: tr.calculationSample ?? p.calculationSample,
        precautions: tr.precautions,
        vivaQuestions: tr.vivaQuestions ?? p.vivaQuestions,
      };

  return {
    ...merged,
    vivaQuestions: getRichVivaQuestionsForPractical(merged, lang),
  };
}

export function getLocalizedPracticals(lang: AppLanguage): PracticalInfo[] {
  return GSEB_PRACTICALS.map((p) => getLocalizedPractical(p, lang));
}

export function getLocalizedColorTest(test: ChemistryColorTest, lang: AppLanguage): ChemistryColorTest {
  if (lang === 'gu') return test;
  const tr = COLOR_TEST_TRANSLATIONS[lang][test.id];
  if (!tr) return test;
  return {
    ...test,
    name: tr.name,
    gujaratiName: tr.name,
    reagents: tr.reagents,
    initialColor: tr.initialColor,
    finalColor: tr.finalColor,
    resultDescription: tr.resultDescription,
    equation: tr.equation,
  };
}

export function getLocalizedColorTests(lang: AppLanguage): ChemistryColorTest[] {
  return CHEMISTRY_COLOR_TESTS.map((t) => getLocalizedColorTest(t, lang));
}

export function getLocalizedAcademicTopic(topic: AcademicTopic, lang: AppLanguage): AcademicTopic {
  if (lang === 'gu') return topic;
  const tr = TOPIC_TRANSLATIONS[lang][topic.id];
  if (!tr) return topic;
  return {
    ...topic,
    name: tr.name,
    description: tr.description,
    keyPoints: tr.keyPoints,
    vivaPrompt: tr.vivaPrompt,
  };
}

export function getLocalizedAcademicTopics(lang: AppLanguage): AcademicTopic[] {
  return ACADEMIC_TOPICS.map((t) => getLocalizedAcademicTopic(t, lang));
}

export function searchLocalizedAcademicTopics(query: string, lang: AppLanguage): AcademicTopic[] {
  const topics = getLocalizedAcademicTopics(lang);
  const q = query.trim().toLowerCase();
  if (!q) return topics;
  return topics.filter((topic) =>
    topic.name.toLowerCase().includes(q) ||
    topic.englishName.toLowerCase().includes(q) ||
    topic.description.toLowerCase().includes(q) ||
    topic.keyPoints.some((kp) => kp.toLowerCase().includes(q)) ||
    topic.formulasOrConcepts.some((f) => f.toLowerCase().includes(q)) ||
    topic.subject.toLowerCase().includes(q) ||
    topic.vivaPrompt.toLowerCase().includes(q)
  );
}
