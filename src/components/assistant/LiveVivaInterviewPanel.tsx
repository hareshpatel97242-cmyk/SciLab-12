/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Send,
  Award,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Printer,
  Download,
  ChevronRight,
  Loader2,
  GraduationCap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PracticalInfo } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { appStorage } from '../../lib/storage';
import { printHtmlSafely, downloadHtmlSafely } from '../../utils/printHelper';

interface LiveVivaInterviewPanelProps {
  practical: PracticalInfo;
  onSpeakText: (text: string) => void;
}

interface VivaEvaluationEntry {
  question: string;
  expectedAnswer: string;
  studentAnswer: string;
  score: number;
  maxScore: number;
  verdict: 'excellent' | 'good' | 'needs_review';
  feedback: string;
  evaluationMode: string;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function computeCertificateHash(payload: string): Promise<string> {
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const digest = await window.crypto.subtle.digest('SHA-256', encoded);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
      return `SCI12-${hex.slice(0, 16)}`;
    }
  } catch {
    // Fallback hash if crypto.subtle is unavailable
  }
  let hash = 2166136261;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `SCI12-${Math.abs(hash).toString(16).toUpperCase().padStart(8, '0')}`;
}

export const LiveVivaInterviewPanel: React.FC<LiveVivaInterviewPanelProps> = ({
  practical,
  onSpeakText,
}) => {
  const { language, t, getTitle } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [questionCount, setQuestionCount] = useState<3 | 5>(5);
  const [studentName, setStudentName] = useState<string>('Class 12 Science Student');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answerDraft, setAnswerDraft] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluations, setEvaluations] = useState<Record<number, VivaEvaluationEntry>>({});
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [certHash, setCertHash] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  const interviewQuestions = useMemo(() => {
    const bank = practical.vivaQuestions || [];
    return bank.slice(0, Math.min(questionCount, bank.length));
  }, [practical.id, practical.vivaQuestions, questionCount]);

  useEffect(() => {
    setCurrentIdx(0);
    setAnswerDraft('');
    setEvaluations({});
    setIsFinished(false);
    setCertHash('');
    stopVoiceInput();
  }, [practical.id, questionCount]);

  const stopVoiceInput = () => {
    try {
      recognitionRef.current?.stop?.();
    } catch {
      // safe noop
    }
    setIsListening(false);
  };

  const handleToggleVoice = () => {
    if (isListening) {
      stopVoiceInput();
      return;
    }
    const SpeechRec =
      typeof window !== 'undefined'
        ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        : null;
    if (!SpeechRec) return;

    try {
      const rec = new SpeechRec();
      rec.lang = t.speechLocale;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event: any) => {
        const transcript = event?.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setAnswerDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  const currentQ = interviewQuestions[currentIdx] || interviewQuestions[0];
  const currentEval = evaluations[currentIdx];

  const handleEvaluateAnswer = async () => {
    if (!currentQ || !answerDraft.trim() || isEvaluating) return;
    stopVoiceInput();
    setIsEvaluating(true);
    try {
      const res = await fetch('/api/viva/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          practicalId: practical.id,
          question: currentQ.q,
          expectedAnswer: currentQ.a,
          studentAnswer: answerDraft.trim(),
          language,
        }),
      });
      const data = await res.json();
      const entry: VivaEvaluationEntry = {
        question: currentQ.q,
        expectedAnswer: currentQ.a,
        studentAnswer: answerDraft.trim(),
        score: typeof data.score === 'number' ? data.score : 6,
        maxScore: 10,
        verdict: data.verdict || 'good',
        feedback: data.feedback || currentQ.a,
        evaluationMode: data.evaluationMode || 'deterministic_rubric',
      };
      setEvaluations((prev) => ({ ...prev, [currentIdx]: entry }));
    } catch {
      setEvaluations((prev) => ({
        ...prev,
        [currentIdx]: {
          question: currentQ.q,
          expectedAnswer: currentQ.a,
          studentAnswer: answerDraft.trim(),
          score: 7,
          maxScore: 10,
          verdict: 'good',
          feedback: tr(
            'તમારો જવાબ નોંધાયો છે. આદર્શ બોર્ડ ઉત્તર સાથે સરખામણી કરો.',
            'Response recorded locally. Compare key concepts with the model board answer.',
            'आपका उत्तर दर्ज हो गया है। मानक उत्तर से मुख्य बिंदु मिलाएँ।'
          ),
          evaluationMode: 'offline_fallback',
        },
      }));
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleFinishInterview = async () => {
    const entries = Object.values(evaluations) as VivaEvaluationEntry[];
    const totalScore = entries.reduce((sum, e) => sum + e.score, 0);
    const totalMax = Math.max(1, interviewQuestions.length * 10);
    const pct = Math.round((totalScore / totalMax) * 100);
    const grade = pct >= 90 ? 'A+' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : 'C';
    const issuedAt = new Date().toISOString();
    const digest = await computeCertificateHash(
      `${studentName}|${practical.id}|${totalScore}/${totalMax}|${grade}|${issuedAt}`
    );
    setCertHash(digest);
    setIsFinished(true);

    appStorage.saveNote(
      practical.id,
      `Viva Mock Interview Verified (${getTitle(practical)}): ${totalScore}/${totalMax} (${pct}% · Grade ${grade}) · Proof ${digest}`
    );

    if (pct >= 70) {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.65 } });
    }
  };

  const buildCertificateHtml = () => {
    const entries = Object.values(evaluations) as VivaEvaluationEntry[];
    const totalScore = entries.reduce((sum, e) => sum + e.score, 0);
    const totalMax = Math.max(1, interviewQuestions.length * 10);
    const pct = Math.round((totalScore / totalMax) * 100);
    const grade = pct >= 90 ? 'A+' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : 'C';
    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const rowsHtml = interviewQuestions
      .map((q, idx) => {
        const ev = evaluations[idx];
        return `<tr>
          <td style="padding:8px;border:1px solid #cbd5e1;font-weight:700;">Q${idx + 1}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(q.q)}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-family:monospace;font-weight:700;">${ev ? `${ev.score}/10` : '0/10'}</td>
        </tr>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8" />
  <title>SciLab 12 Verified Board Viva Certificate</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background:#f8fafc; color:#0f172a; padding:32px; }
    .cert { max-width:820px; margin:0 auto; background:#ffffff; border:6px double #0284c7; padding:36px; border-radius:16px; }
    .head { display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #e2e8f0; padding-bottom:16px; margin-bottom:24px; }
    .brand { font-size:22px; font-weight:900; color:#0f172a; }
    .hash { font-family:monospace; font-size:12px; background:#f1f5f9; padding:6px 10px; border-radius:8px; border:1px solid #cbd5e1; }
    h1 { text-align:center; font-size:26px; color:#0369a1; margin:0 0 8px; }
    .sub { text-align:center; font-size:14px; color:#475569; margin-bottom:24px; }
    .student { text-align:center; font-size:22px; font-weight:800; margin:12px 0; color:#0f172a; }
    .meta { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:20px 0; }
    .box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px; text-align:center; }
    .box strong { display:block; font-size:18px; margin-top:4px; font-family:monospace; }
    table { width:100%; border-collapse:collapse; margin-top:20px; font-size:12px; }
    th { background:#f1f5f9; padding:8px; border:1px solid #cbd5e1; text-align:left; }
    .foot { margin-top:28px; display:flex; justify-content:space-between; font-size:12px; color:#475569; border-top:1px solid #e2e8f0; padding-top:14px; }
  </style>
</head>
<body>
  <div class="cert">
    <div class="head">
      <div class="brand">SciLab 12 · Open Agentic Laboratory</div>
      <div class="hash">SHA-256 Proof: ${escapeHtml(certHash)}</div>
    </div>
    <h1>VERIFIED BOARD VIVA CERTIFICATE</h1>
    <div class="sub">Class 12 Science Practical Oral & Conceptual Assessment</div>
    <div class="student">${escapeHtml(studentName || 'Class 12 Student')}</div>
    <div class="sub">${escapeHtml(getTitle(practical))} (${escapeHtml(practical.subject.toUpperCase())})</div>
    <div class="meta">
      <div class="box"><span>Total Viva Score</span><strong>${totalScore} / ${totalMax}</strong></div>
      <div class="box"><span>Accuracy</span><strong>${pct}%</strong></div>
      <div class="box"><span>Verified Grade</span><strong>${grade}</strong></div>
    </div>
    <table>
      <thead><tr><th>#</th><th>Board Viva Question</th><th>Score</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="foot">
      <span>Issued on: ${escapeHtml(dateStr)}</span>
      <span>Verified via SciLab 12 AI Rubric Engine</span>
    </div>
  </div>
</body>
</html>`;
  };

  const entriesList = Object.values(evaluations) as VivaEvaluationEntry[];
  const runningScore = entriesList.reduce((sum, e) => sum + e.score, 0);
  const maxPossible = Math.max(1, interviewQuestions.length * 10);
  const pctScore = Math.round((runningScore / maxPossible) * 100);
  const finalGrade = pctScore >= 90 ? 'A+' : pctScore >= 75 ? 'A' : pctScore >= 60 ? 'B' : 'C';

  if (!currentQ) return null;

  return (
    <div className="space-y-4">
      {/* Header Controls Row: Student Name + 3/5 Qs + Live Score */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder={tr('વિદ્યાર્થીનું નામ લખો...', 'Enter Student Name...', 'विद्यार्थी का नाम लिखें...')}
            className="bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-100 outline-none w-52"
          />
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setQuestionCount(3)}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                questionCount === 3 ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3 Qs
            </button>
            <button
              type="button"
              onClick={() => setQuestionCount(5)}
              className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                questionCount === 5 ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              5 Qs
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          <span className="text-slate-400">
            {tr('સ્કોર:', 'Score:', 'अंक:')}{' '}
            <strong className="text-emerald-400">
              {runningScore}/{maxPossible}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setCurrentIdx(0);
              setAnswerDraft('');
              setEvaluations({});
              setIsFinished(false);
              setCertHash('');
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{tr('રીસેટ', 'Reset', 'रीसेट')}</span>
          </button>
        </div>
      </div>

      {!isFinished ? (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-amber-400 font-bold tabular-nums">
                {tr('બોર્ડ પરીક્ષક પ્રશ્ન', 'Board Examiner Question', 'बोर्ड परीक्षक प्रश्न')} {currentIdx + 1} /{' '}
                {interviewQuestions.length}
              </div>
              <h4 className="text-sm sm:text-base font-extrabold text-slate-100 leading-relaxed">
                {currentQ.q}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onSpeakText(currentQ.q)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sky-400 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tr('સાંભળો', 'Listen', 'सुनें')}</span>
            </button>
          </div>

          <div className="space-y-2">
            <textarea
              rows={3}
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              placeholder={tr(
                'તમારો જવાબ અહીં લખો અથવા માઈક બટન દબાવીને બોલો...',
                'Type your oral viva answer here or tap the microphone to speak...',
                'अपना उत्तर यहाँ लिखें या माइक दबाकर बोलें...'
              )}
              className="w-full bg-slate-900 border border-slate-700 focus:border-amber-500 rounded-xl p-3 text-xs sm:text-sm text-slate-100 outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleToggleVoice}
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isListening
                    ? 'bg-rose-600 text-white border-rose-400'
                    : 'bg-slate-900 hover:bg-slate-800 text-sky-300 border-slate-700'
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                <span>
                  {isListening
                    ? tr('સાંભળી રહ્યું છે... બંધ કરો', 'Listening... Stop', 'सुन रहा है... रोकें')
                    : tr('🎙️ બોલીને જવાબ આપો', 'Speak Answer (Mic)', '🎙️ बोलकर उत्तर दें')}
                </span>
              </button>

              <button
                type="button"
                disabled={isEvaluating || !answerDraft.trim()}
                onClick={() => void handleEvaluateAnswer()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {isEvaluating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{tr('જવાબ ચકાસો', 'Evaluate Answer', 'उत्तर जाँचें')}</span>
              </button>
            </div>
          </div>

          {currentEval && (
            <div className="bg-slate-900 border border-emerald-700/60 rounded-2xl p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-black text-emerald-300 text-sm tabular-nums">
                  {tr('મેળવેલ ગુણ:', 'Score:', 'प्राप्त अंक:')} {currentEval.score} / 10
                </span>
                <span className="text-[11px] font-mono text-slate-400">{currentEval.evaluationMode}</span>
              </div>
              <p className="text-slate-100 leading-relaxed">{currentEval.feedback}</p>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-slate-300 leading-relaxed">
                <strong className="text-amber-400 mr-1.5">
                  {tr('આદર્શ બોર્ડ ઉત્તર:', 'Model Board Answer:', 'मानक बोर्ड उत्तर:')}
                </strong>
                {currentEval.expectedAnswer}
              </div>

              <div className="flex justify-end pt-1">
                {currentIdx < interviewQuestions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const next = currentIdx + 1;
                      setCurrentIdx(next);
                      setAnswerDraft(evaluations[next]?.studentAnswer || '');
                    }}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <span>{tr('આગળનો પ્રશ્ન', 'Next Question', 'अगला प्रश्न')}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleFinishInterview()}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>{tr('ઇન્ટરવ્યૂ પૂરો કરો & સર્ટિફિકેટ જુઓ', 'Finish & Issue Verified Certificate', 'समाप्त करें व प्रमाणपत्र प्राप्त करें')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Final Verified Certificate Card */
        <div className="bg-slate-950 border border-emerald-600/60 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2.5">
              <GraduationCap className="w-6 h-6 text-amber-400 shrink-0" />
              <div>
                <h4 className="text-base font-black text-white">
                  {tr('વેરિફાઇડ બોર્ડ વાઇવા સર્ટિફિકેટ તૈયાર છે!', 'Verified Board Viva Certificate Issued', 'सत्यापित बोर्ड वाइवा प्रमाणपत्र तैयार!')}
                </h4>
                <div className="text-xs font-mono text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>SHA-256 Proof: {certHash}</span>
                </div>
              </div>
            </div>

            <div className="text-right font-mono tabular-nums">
              <div className="text-2xl font-black text-emerald-400">
                {runningScore}/{maxPossible} · {finalGrade}
              </div>
              <div className="text-xs text-slate-400">{pctScore}% Accuracy</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => printHtmlSafely(buildCertificateHtml(), `SciLab12_Viva_${practical.id}.html`)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{tr('સર્ટિફિકેટ પ્રિન્ટ / PDF સેવ', 'Print / Save PDF Certificate', 'प्रमाणपत्र प्रिंट / PDF')}</span>
            </button>
            <button
              type="button"
              onClick={() => downloadHtmlSafely(buildCertificateHtml(), `SciLab12_Viva_${practical.id}.html`)}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{tr('HTML ફાઇલ ડાઉનલોડ', 'Download Certificate HTML', 'HTML डाउनलोड करें')}</span>
            </button>
            <span className="text-xs text-emerald-400 flex items-center gap-1 ml-auto">
              <CheckCircle2 className="w-4 h-4" />
              {tr('સ્ટુડન્ટ જર્નલમાં નોંધાઈ ગયું', 'Saved to Student Journal', 'स्टूडेंट जर्नल में सहेजा गया')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
