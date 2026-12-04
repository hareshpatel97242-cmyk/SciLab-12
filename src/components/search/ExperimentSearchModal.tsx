import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Atom,
  FlaskConical,
  BookOpen,
  Calculator,
  Table,
  HelpCircle,
  Sparkles,
  Zap,
  Filter,
  Flame
} from 'lucide-react';
import { GSEB_PRACTICALS } from '../../data/gsebPracticals';
import { ACADEMIC_TOPICS } from '../../data/academicTopics';
import { getLocalizedPracticals, getLocalizedAcademicTopics } from '../../data/localizedData';
import { MainTab, LabSubject, ExperimentId } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface ExperimentSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPractical: (
    practicalId: string,
    targetTab: MainTab,
    subTab?: 'live_lab' | 'guide' | 'calc_simulator' | 'observation_table' | 'viva' | 'color_simulator' | 'quiz',
    interactiveExpId?: ExperimentId
  ) => void;
}

const SECTION_A_IDS = new Set(
  GSEB_PRACTICALS.filter(p => p.section === 'Section-A (વિભાગ-અ)').map(p => p.id)
);
const SECTION_B_IDS = new Set(
  GSEB_PRACTICALS.filter(p => p.section === 'Section-B (વિભાગ-બ)').map(p => p.id)
);

export const ExperimentSearchModal: React.FC<ExperimentSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectPractical
}) => {
  const { language, t, getTitle, getSection } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'topics' | 'section_a' | 'section_b' | 'chemistry'>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  const popularSearchTags = useMemo(
    () => [
      { label: tr('દ્વૈત પ્રકૃતિ', 'Dual Nature', 'द्वैत प्रकृति'), query: tr('દ્વૈત', 'Dual', 'द्वैत') },
      { label: tr('પરમાણુ', 'Atoms', 'परमाणु'), query: tr('પરમાણુ', 'Atoms', 'परमाणु') },
      { label: tr('ન્યુક્લિયસ', 'Nuclei', 'नाभिक'), query: tr('ન્યુક્લિયસ', 'Nuclei', 'नाभिक') },
      { label: tr('સેમિકન્ડક્ટર', 'Semiconductors', 'अर्धचालक'), query: tr('સેમિકન્ડક્ટર', 'Semiconductor', 'अर्धचालक') },
      { label: tr('ઓહ્મનો નિયમ', "Ohm's Law", 'ओम का नियम'), query: tr('ઓહ્મ', 'Ohm', 'ओम') },
      { label: tr('મીટર બ્રિજ', 'Meter Bridge', 'मीटर ब्रिज'), query: tr('મીટર બ્રિજ', 'Meter Bridge', 'मीटर ब्रिज') },
      { label: tr('પોટેન્શિયોમીટર', 'Potentiometer', 'विभवमापी'), query: tr('પોટેન્શિયોમીટર', 'Potentiometer', 'विभवमापी') },
      { label: tr('પ્રિઝમ', 'Prism', 'प्रिज्म'), query: tr('પ્રિઝમ', 'Prism', 'प्रिज्म') },
      { label: tr('બહિર્ગોળ લેન્સ', 'Convex Lens', 'उत्तल लेंस'), query: tr('લેન્સ', 'Lens', 'लेंस') },
      { label: tr('p-n ડાયોડ', 'p-n Diode', 'p-n डायोड'), query: tr('ડાયોડ', 'Diode', 'डायोड') },
      { label: tr('ટાઇટ્રેશન', 'Titration', 'अनुमापन'), query: tr('ટાઇટ્રેશન', 'Titration', 'अनुमापन') },
      { label: tr('KMnO4 રેડોક્સ', 'KMnO4 Redox', 'KMnO4 रेडॉक्स'), query: 'KMnO4' },
    ],
    [language]
  );

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const localizedTopics = useMemo(
    () => getLocalizedAcademicTopics(language),
    [language]
  );

  const localizedPracticals = useMemo(
    () => getLocalizedPracticals(language),
    [language]
  );

  const filteredAcademicTopics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return localizedTopics.filter(topic => {
      const matchesCategory =
        selectedFilter === 'all' ||
        selectedFilter === 'topics' ||
        (selectedFilter === 'chemistry' && topic.subject === 'chemistry') ||
        ((selectedFilter === 'section_a' || selectedFilter === 'section_b') && topic.subject === 'physics');

      if (!matchesCategory) return false;
      if (!query) return true;

      return (
        topic.name.toLowerCase().includes(query) ||
        topic.englishName.toLowerCase().includes(query) ||
        topic.description.toLowerCase().includes(query) ||
        topic.keyPoints.some(kp => kp.toLowerCase().includes(query)) ||
        topic.formulasOrConcepts.some(f => f.toLowerCase().includes(query)) ||
        topic.vivaPrompt.toLowerCase().includes(query)
      );
    });
  }, [localizedTopics, searchQuery, selectedFilter]);

  const searchResults = useMemo(() => {
    if (selectedFilter === 'topics') return [];
    const query = searchQuery.trim().toLowerCase();

    return localizedPracticals.filter(practical => {
      const matchesCategory =
        selectedFilter === 'all' ||
        (selectedFilter === 'section_a' && SECTION_A_IDS.has(practical.id)) ||
        (selectedFilter === 'section_b' && SECTION_B_IDS.has(practical.id)) ||
        (selectedFilter === 'chemistry' && practical.subject === 'chemistry');

      if (!matchesCategory) return false;
      if (!query) return true;

      const inLocalizedTitle = practical.gujaratiTitle.toLowerCase().includes(query);
      const inTitle = practical.title.toLowerCase().includes(query);
      const inAim = practical.aim.toLowerCase().includes(query);
      const inSection = practical.section?.toLowerCase().includes(query) || false;
      const inFormula = practical.formula.toLowerCase().includes(query);
      const inApparatus = practical.apparatus.some(a => a.toLowerCase().includes(query));
      const inChemicals = practical.chemicals?.some(c => c.toLowerCase().includes(query)) || false;

      return inLocalizedTitle || inTitle || inAim || inSection || inFormula || inApparatus || inChemicals;
    });
  }, [localizedPracticals, searchQuery, selectedFilter]);

  if (!isOpen) return null;

  const handleOpenPractical = (
    practicalId: string,
    subTab: 'live_lab' | 'guide' | 'calc_simulator' | 'observation_table' | 'viva' | 'quiz' = 'guide'
  ) => {
    onSelectPractical(practicalId, 'assistant', subTab);
    onClose();
  };

  const handleOpenInteractiveLab = (expId: ExperimentId, subject: LabSubject) => {
    onSelectPractical(expId, subject, 'live_lab', expId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-8 md:pt-16 p-3 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Header Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/90 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center shadow">
                <Search className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-100 text-base flex items-center gap-2">
                  <span>{t.searchTitle}</span>
                  <span className="text-[10px] font-bold bg-sky-950 text-sky-300 border border-sky-800 px-2 py-0.5 rounded-full">
                    {t.searchCountBadge}
                  </span>
                </h2>
                <p className="text-[11px] text-slate-400">
                  {t.searchSub}
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
              title={`${t.searchClose} (Esc)`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-400" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full bg-slate-900 border-2 border-sky-500/40 focus:border-sky-500 rounded-2xl pl-11 pr-10 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 bg-slate-800 rounded-full"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 text-xs">
            <span className="text-slate-400 font-semibold text-[11px] mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-sky-400" /> {t.filterLabel}
            </span>
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-3 py-1 rounded-xl font-bold transition shrink-0 ${
                selectedFilter === 'all'
                  ? 'bg-slate-800 text-white border border-slate-600 shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {t.filterAll} ({localizedPracticals.length})
            </button>
            <button
              onClick={() => setSelectedFilter('topics')}
              className={`px-3 py-1 rounded-xl font-bold transition shrink-0 flex items-center gap-1.5 ${
                selectedFilter === 'topics'
                  ? 'bg-amber-950 text-amber-300 border border-amber-600 shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              {t.boardClassBadge} ({ACADEMIC_TOPICS.length})
            </button>
            <button
              onClick={() => setSelectedFilter('section_a')}
              className={`px-3 py-1 rounded-xl font-bold transition shrink-0 flex items-center gap-1.5 ${
                selectedFilter === 'section_a'
                  ? 'bg-sky-950 text-sky-300 border border-sky-600 shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Atom className="w-3 h-3 text-sky-400" />
              {t.filterSecA}
            </button>
            <button
              onClick={() => setSelectedFilter('section_b')}
              className={`px-3 py-1 rounded-xl font-bold transition shrink-0 flex items-center gap-1.5 ${
                selectedFilter === 'section_b'
                  ? 'bg-indigo-950 text-indigo-300 border border-indigo-600 shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <Atom className="w-3 h-3 text-indigo-400" />
              {t.filterSecB}
            </button>
            <button
              onClick={() => setSelectedFilter('chemistry')}
              className={`px-3 py-1 rounded-xl font-bold transition shrink-0 flex items-center gap-1.5 ${
                selectedFilter === 'chemistry'
                  ? 'bg-pink-950 text-pink-300 border border-pink-600 shadow'
                  : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              <FlaskConical className="w-3 h-3 text-pink-400" />
              {t.filterChem}
            </button>
          </div>

          {/* Popular Tag suggestions */}
          {!searchQuery && (
            <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] pt-1">
              <span className="text-slate-500 shrink-0 font-medium flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" /> {tr('લોકપ્રિય:', 'Popular:', 'लोकप्रिय:')}
              </span>
              {popularSearchTags.map((tag, idx) => (
                <button
                  key={idx}
                  onClick={() => setSearchQuery(tag.query)}
                  className="bg-slate-800/80 hover:bg-slate-700 text-slate-300 px-2.5 py-0.5 rounded-lg border border-slate-700 shrink-0 transition"
                >
                  {tag.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 divide-y divide-slate-800/60">
          {/* 1. Academic Topics */}
          {filteredAcademicTopics.length > 0 && (
            <div className="space-y-3 pb-2">
              <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {tr(
                    `૧૨ સાયન્સ પ્રેક્ટિકલ પ્રકરણો (${filteredAcademicTopics.length})`,
                    `Class 12 Science Chapters & Core Topics (${filteredAcademicTopics.length})`,
                    `कक्षा 12 विज्ञान प्रमुख अध्याय (${filteredAcademicTopics.length})`
                  )}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {tr('અભ્યાસક્રમ પ્રાયોગિક વિષયો', 'Curriculum Topics', 'पाठ्यक्रम प्रायोगिक विषय')}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {filteredAcademicTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 hover:border-amber-400/70 transition shadow-lg space-y-2 group"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                            {t.boardClassBadge} • {topic.subject === 'physics' ? t.mobilePhysics : t.mobileChemistry}
                          </span>
                          <h3 className="font-extrabold text-slate-100 text-sm group-hover:text-amber-300 transition">
                            {language === 'en' ? topic.englishName : topic.name}
                          </h3>
                        </div>
                        <p className="text-xs text-slate-300">
                          {topic.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                        {topic.directLabUrl ? (
                          <a
                            href={topic.directLabUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow transition"
                            title={t.subTabLiveLab}
                          >
                            <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                            <span>{t.subTabLiveLab}</span>
                          </a>
                        ) : null}

                        <button
                          onClick={() => handleOpenPractical(topic.practicalId || topic.id, 'guide')}
                          className="px-2.5 py-1.5 bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                          title={t.ullGuideBtn}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{tr('ગાઈડ', 'Guide', 'गाइड')}</span>
                        </button>

                        <button
                          onClick={() => handleOpenPractical(topic.practicalId || topic.id, 'observation_table')}
                          className="px-2.5 py-1.5 bg-teal-950 hover:bg-teal-900 text-teal-300 border border-teal-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                          title={t.subTabTable}
                        >
                          <Table className="w-3.5 h-3.5" />
                          <span>{tr('કોઠો', 'Table', 'तालिका')}</span>
                        </button>

                        <button
                          onClick={() => handleOpenPractical(topic.practicalId || topic.id, 'viva')}
                          className="px-2.5 py-1.5 bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                          title={t.ullTabViva}
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>{tr('વાઇવા', 'Viva', 'वाइवा')}</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      {topic.formulasOrConcepts.map((formula, fIdx) => (
                        <span key={fIdx} className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-amber-300 font-mono text-[10px]">
                          {formula}
                        </span>
                      ))}
                      {topic.keyPoints.map((kp, kpIdx) => (
                        <span key={kpIdx} className="bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded text-[10px]">
                          • {kp}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Localized Practicals List */}
          {searchResults.length > 0 ? (
            searchResults.map((practical) => {
              return (
                <div
                  key={practical.id}
                  className="pt-3 first:pt-0 group hover:bg-slate-800/40 p-3 rounded-2xl transition border border-transparent hover:border-slate-800"
                >
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          practical.subject === 'physics'
                            ? SECTION_B_IDS.has(practical.id)
                              ? 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                              : 'bg-sky-950 text-sky-300 border border-sky-700'
                            : 'bg-pink-950 text-pink-300 border border-pink-700'
                        }`}>
                          {getSection(practical)}
                        </span>
                        <h3 className="font-extrabold text-slate-100 text-sm group-hover:text-sky-300 transition">
                          {getTitle(practical)}
                        </h3>
                      </div>

                      <p className="text-xs text-slate-400 line-clamp-1">
                        {practical.aim}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono flex-wrap">
                        <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-amber-300/90">
                          {practical.formula}
                        </span>
                        <span className="text-slate-500">
                          • {practical.apparatus.slice(0, 3).join(', ')}...
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                      <button
                        onClick={() => handleOpenInteractiveLab(practical.id, practical.subject)}
                        className="px-2.5 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-md shadow-emerald-950/40 transition"
                        title={t.subTabLiveLab}
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                        <span>{t.subTabLiveLab}</span>
                      </button>

                      <button
                        onClick={() => handleOpenPractical(practical.id, 'guide')}
                        className="px-2.5 py-1.5 bg-sky-950 hover:bg-sky-900 text-sky-300 border border-sky-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        title={t.ullGuideBtn}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{t.ullGuideBtn}</span>
                      </button>

                      <button
                        onClick={() => handleOpenPractical(practical.id, 'calc_simulator')}
                        className="px-2.5 py-1.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        title={t.guideCalcBtn}
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>{t.guideCalcBtn}</span>
                      </button>

                      <button
                        onClick={() => handleOpenPractical(practical.id, 'observation_table')}
                        className="px-2.5 py-1.5 bg-teal-950 hover:bg-teal-900 text-teal-300 border border-teal-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        title={t.subTabTable}
                      >
                        <Table className="w-3.5 h-3.5" />
                        <span>{t.subTabTable}</span>
                      </button>

                      <button
                        onClick={() => handleOpenPractical(practical.id, 'viva')}
                        className="px-2.5 py-1.5 bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-700/60 rounded-xl text-xs font-bold flex items-center gap-1 transition"
                        title={t.ullTabViva}
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>{t.ullTabViva}</span>
                      </button>

                      <button
                        onClick={() => handleOpenPractical(practical.id, 'quiz')}
                        className="px-2.5 py-1.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition shadow"
                        title={t.guideQuizBtn}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{t.guideQuizBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : filteredAcademicTopics.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-200 text-sm">
                {tr(
                  `"${searchQuery}" માટે કોઈ પ્રયોગ મળ્યો નથી`,
                  `No practical found matching "${searchQuery}"`,
                  `"${searchQuery}" के लिए कोई प्रयोग नहीं मिला`
                )}
              </h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {tr(
                  'કૃપા કરીને અન્ય નામ અથવા કીવર્ડ શોધો (દા.ત. ઓહ્મ, મીટર બ્રિજ, પ્રિઝમ, લેન્સ, ડાયોડ, ટાઇટ્રેશન)',
                  'Try another keyword (e.g. Ohm, Meter Bridge, Prism, Lens, Diode, Titration)',
                  'कृपया कोई अन्य कीवर्ड खोजें (जैसे ओम, मीटर ब्रिज, प्रिज्म, लेंस, डायोड, अनुमापन)'
                )}
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedFilter('all');
                }}
                className="px-4 py-1.5 bg-sky-600 text-white rounded-xl text-xs font-bold hover:bg-sky-500 transition"
              >
                {tr('બધા પ્રયોગો દર્શાવો', 'Show All Practicals', 'सभी प्रयोग दिखाएँ')}
              </button>
            </div>
          ) : null}
        </div>

        {/* Modal Footer */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>
              {tr(
                'ધોરણ-૧૨ સાયન્સ ભૌતિકવિજ્ઞાન & રસાયણવિજ્ઞાન સંપુટ',
                'Class 12 Physics & Chemistry Complete Lab Suite',
                'कक्षा 12 भौतिकी एवं रसायन विज्ञान संपूर्ण लैब संपुट'
              )}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-slate-500 font-mono text-[11px]">
              <kbd className="bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">Esc</kbd>
            </span>
            <button
              onClick={onClose}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold transition text-xs"
            >
              {t.searchClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
