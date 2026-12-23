import React from 'react';
import { Lightbulb, CheckCircle2 } from 'lucide-react';
import { ExperimentId } from '../../types';
import { PRACTICAL_KEY_NOTES, getFallbackKeyNotes } from '../../data/practicalKeyNotes';
import { useLanguage } from '../../context/LanguageContext';

interface QuickKeyNotesCardProps {
  practicalId: ExperimentId;
  formula?: string;
  precautions?: string[];
  compact?: boolean;
}

export const QuickKeyNotesCard: React.FC<QuickKeyNotesCardProps> = ({
  practicalId,
  formula = '',
  precautions = [],
  compact = false,
}) => {
  const { language } = useLanguage();
  const specific = PRACTICAL_KEY_NOTES[practicalId];
  const notes = specific
    ? specific[language]
    : getFallbackKeyNotes(formula, precautions, language);

  const heading =
    language === 'en'
      ? 'Quick Key Notes (Confusion Buster)'
      : language === 'hi'
      ? 'त्वरित मुख्य बिंदु (कन्फ्यूज़न सॉल्वर)'
      : 'ટૂંકા મુખ્ય મુદ્દાઓ (કન્ફ્યુઝન સોલ્વર)';

  return (
    <div
      className={`bg-gradient-to-br from-amber-950/50 via-slate-950 to-teal-950/30 border border-amber-500/40 rounded-2xl ${
        compact ? 'p-4 space-y-2.5' : 'p-5 space-y-3'
      }`}
    >
      <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs sm:text-sm">
        <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
        <span>{heading}</span>
      </div>
      <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
        {notes.map((point, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
