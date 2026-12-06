import React, { useState, useEffect } from 'react';
import {
  Printer,
  Trash2,
  Download,
  User,
  Users,
  CheckCircle,
  Sparkles,
  Mic,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Cloud,
  RefreshCw,
  LogIn
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  OhmObservation,
  TitrationObservation,
  QuizResult,
  StudentVoiceNote
} from '../../types';
import { VoiceNoteRecorder } from './VoiceNoteRecorder';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { appStorage } from '../../lib/storage';
import { downloadHtmlSafely } from '../../utils/printHelper';
import { ClassroomHubModal } from '../classroom/ClassroomHubModal';
import {
  subscribeUserJournal,
  saveJournalRecordToCloud,
  CloudJournalRecord
} from '../../lib/firestoreSync';

export const StudentJournal: React.FC = () => {
  const { t, language } = useLanguage();
  const { user, authReady, authLoading, signInWithGoogle, syncPrivateProfile } = useAuth();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [studentName, setStudentName] = useState<string>(() => appStorage.getProfile(language).name);
  const [rollNo, setRollNo] = useState<string>(() => appStorage.getProfile(language).rollNo);
  const [schoolName, setSchoolName] = useState<string>(() => appStorage.getProfile(language).school);

  useEffect(() => {
    const p = appStorage.getProfile(language);
    setStudentName(p.name);
    setRollNo(p.rollNo);
    setSchoolName(p.school);
  }, [language]);

  const [ohmsReadings, setOhmsReadings] = useState<OhmObservation[]>([]);
  const [titrationReadings, setTitrationReadings] = useState<TitrationObservation[]>([]);
  const [peReadings, setPeReadings] = useState<any[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [voiceNotes, setVoiceNotes] = useState<StudentVoiceNote[]>([]);
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('all');
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState<boolean>(true);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [isClassroomOpen, setIsClassroomOpen] = useState<boolean>(false);
  const [cloudRecords, setCloudRecords] = useState<CloudJournalRecord[]>([]);
  const [cloudSyncing, setCloudSyncing] = useState<boolean>(false);

  useEffect(() => {
    if (!authReady || !user?.uid || !user.emailVerified) {
      setCloudRecords([]);
      return;
    }
    const unsubscribe = subscribeUserJournal(
      user.uid,
      (records) => setCloudRecords(records),
      (err) => console.error('Cloud journal subscription error:', err)
    );
    return () => unsubscribe();
  }, [authReady, user?.uid, user?.emailVerified]);

  useEffect(() => {
    try {
      const o = localStorage.getItem('scilab12_ohms_readings');
      if (o) setOhmsReadings(JSON.parse(o));

      const titr = localStorage.getItem('scilab12_titration_readings');
      if (titr) setTitrationReadings(JSON.parse(titr));

      const pe = localStorage.getItem('scilab12_photoelectric_readings');
      if (pe) {
        setPeReadings(JSON.parse(pe));
      } else {
        setPeReadings([
          { srNo: 1, metal: 'Cesium (Cs)', wavelength: 380, frequency: '7.89', intensity: 60, voltage: '+1.50', current: '11.75', stoppingV0: '1.12', planckH: '6.63 × 10⁻³⁴ J·s' },
          { srNo: 2, metal: 'Cesium (Cs)', wavelength: 450, frequency: '6.67', intensity: 60, voltage: '+1.50', current: '9.40', stoppingV0: '0.62', planckH: '6.63 × 10⁻³⁴ J·s' },
          { srNo: 3, metal: 'Potassium (K)', wavelength: 350, frequency: '8.57', intensity: 80, voltage: '+2.00', current: '15.60', stoppingV0: '1.24', planckH: '6.63 × 10⁻³⁴ J·s' }
        ]);
      }

      const q = localStorage.getItem('scilab12_quiz_history');
      if (q) setQuizResults(JSON.parse(q));

      const vn = localStorage.getItem('scilab12_student_voice_notes');
      if (vn) setVoiceNotes(JSON.parse(vn));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleNoteSaved = (newNote: StudentVoiceNote) => {
    setVoiceNotes(prev => [newNote, ...prev.filter(n => n.id !== newNote.id)]);
  };

  const handleDeleteNote = (noteId: string) => {
    const updated = voiceNotes.filter(n => n.id !== noteId);
    setVoiceNotes(updated);
    try {
      localStorage.setItem('scilab12_student_voice_notes', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handlePlayVoiceNote = (note: StudentVoiceNote) => {
    if (playingNoteId === note.id) {
      stopSpeech();
      setPlayingNoteId(null);
      return;
    }

    setPlayingNoteId(note.id);
    speakTextAloud(note.transcript, {
      language,
      rate: 0.95,
      onStart: () => setPlayingNoteId(note.id),
      onEnd: () => setPlayingNoteId(null),
      onError: () => setPlayingNoteId(null),
    });
  };

  const handleCopyNote = (note: StudentVoiceNote) => {
    navigator.clipboard.writeText(note.transcript);
    setCopiedNoteId(note.id);
    setTimeout(() => setCopiedNoteId(null), 2000);
  };

  const handleSaveProfile = async () => {
    appStorage.saveProfile({ name: studentName, rollNo, school: schoolName });
    if (user && user.emailVerified) {
      try {
        await syncPrivateProfile({ displayName: studentName, rollNo, schoolName });
      } catch (err) {
        console.error('Cloud profile save error:', err);
      }
    }
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
    setSaveMessage(
      tr(
        'વિદ્યાર્થી પ્રોફાઇલ સફળતાપૂર્વક સાચવવામાં આવી!',
        'Student profile saved successfully!',
        'छात्र प्रोफ़ाइल सफलतापूर्वक सहेजी गई!'
      )
    );
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handleCloudJournalSync = async () => {
    let activeUser = user;
    if (!activeUser) {
      activeUser = await signInWithGoogle();
      if (!activeUser) return;
    }
    if (!activeUser.emailVerified) return;

    setCloudSyncing(true);
    try {
      await syncPrivateProfile({ displayName: studentName, rollNo, schoolName });

      const meanR = ohmsReadings.length > 0
        ? (ohmsReadings.reduce((a, b) => a + b.resistance, 0) / ohmsReadings.length).toFixed(2)
        : null;
      const concV = titrationReadings.length > 0
        ? titrationReadings[titrationReadings.length - 1].volumeUsed.toFixed(1)
        : null;

      await saveJournalRecordToCloud(activeUser.uid, {
        recordId: 'ohms_law_summary',
        practicalId: 'ohms_law',
        practicalTitle: "Ohm's Law & Unknown Wire Resistance",
        verifiedResult: meanR
          ? `Mean Resistance R = ${meanR} Ω (${ohmsReadings.length} readings)`
          : 'Ohm Law Circuit Bench Ready (0 readings)',
        note: voiceNotes[0]?.transcript || `Synced by ${studentName}`,
      });

      await saveJournalRecordToCloud(activeUser.uid, {
        recordId: 'titration_summary',
        practicalId: 'titration_acid_base',
        practicalTitle: 'Volumetric Analysis — Acid-Base Titration',
        verifiedResult: concV
          ? `Concordant Volume V = ${concV} ml (${titrationReadings.length} trials)`
          : 'Titration Bench Ready (0 trials)',
      });

      if (quizResults.length > 0) {
        const latestQuiz = quizResults[0];
        await saveJournalRecordToCloud(activeUser.uid, {
          recordId: `quiz_${latestQuiz.practicalId || 'latest'}`.slice(0, 64),
          practicalId: latestQuiz.practicalId || 'ohms_law',
          practicalTitle: latestQuiz.practicalTitle || 'Practical Viva Quiz',
          verifiedResult: `Quiz Score: ${latestQuiz.score}/${latestQuiz.totalQuestions} (${latestQuiz.percentage}%)`,
        });
      }

      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
      setSaveMessage(
        tr(
          'તમારું જર્નલ Cloud Firestore માં સુરક્ષિત રીતે સિંક થઈ ગયું!',
          'Journal synced safely to Cloud Firestore!',
          'आपका जर्नल Cloud Firestore में सुरक्षित रूप से सिंक हो गया!'
        )
      );
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err) {
      console.error('Cloud journal sync failed:', err);
    } finally {
      setCloudSyncing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const meanOhmR = ohmsReadings.length > 0
    ? (ohmsReadings.reduce((a, b) => a + b.resistance, 0) / ohmsReadings.length).toFixed(2)
    : '--';

  const concordantNaOH = titrationReadings.length > 0
    ? titrationReadings[titrationReadings.length - 1].volumeUsed.toFixed(1)
    : '--';

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'observation': return tr('અવલોકન', 'Observation', 'अवलोकन');
      case 'calculation': return tr('ગણતરી', 'Calculation', 'गणना');
      case 'precaution': return tr('સાવચેતી', 'Precaution', 'सावधानी');
      case 'faculty_note': return tr('ફેકલ્ટી ટિપ', 'Faculty Tip', 'शिक्षक नोट');
      case 'doubt': return tr('શંકા', 'Doubt', 'संदेह');
      default: return cat;
    }
  };

  const handleDirectDownloadJournal = () => {
    const today = new Date().toLocaleDateString(t.speechLocale);
    const ohmRows = ohmsReadings.map((o, idx) => `
      <tr>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${o.voltage.toFixed(2)} V</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${o.current.toFixed(2)} A</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-weight:bold;">${o.resistance.toFixed(2)} Ω</td>
      </tr>
    `).join('');

    const titrationRows = titrationReadings.map((row, idx) => `
      <tr>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${row.initialReading.toFixed(1)} ml</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${row.finalReading.toFixed(1)} ml</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-weight:bold;">${row.volumeUsed.toFixed(1)} ml</td>
      </tr>
    `).join('');

    const peRows = peReadings.map((r: any, idx: number) => `
      <tr>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${r.srNo || idx + 1}</td>
        <td style="border:1px solid #94a3b8; padding:6px; font-weight:bold; color:#0284c7;">${r.metal}</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${r.wavelength} nm</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${r.frequency}</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${r.voltage} V</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-weight:bold; color:#047857;">${r.current} μA</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-weight:bold; color:#b91c1c;">-${r.stoppingV0} V</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-size:11px;">${r.planckH || '6.63 × 10⁻³⁴ J·s'}</td>
      </tr>
    `).join('');

    const htmlContent = `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <title>SciLab 12 ${tr('ધોરણ ૧૨ સાયન્સ જર્નલ', 'Class 12 Science Journal', 'कक्षा 12 विज्ञान जर्नल')} - ${studentName}</title>
  <style>
    @page { size: A4; margin: 12mm 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 20px; line-height: 1.5; }
    .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 15px; }
    .meta-box { display: flex; justify-content: space-between; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 12px; margin-bottom: 15px; font-size: 13px; }
    .exp-box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 15px; background: #ffffff; }
    .exp-title { font-size: 14px; font-weight: bold; border-bottom: 1.5px solid #0284c7; padding-bottom: 4px; margin-bottom: 8px; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 6px; }
    th { background: #e2e8f0; border: 1px solid #94a3b8; padding: 6px; font-weight: bold; }
    .signatures { margin-top: 35px; display: flex; justify-content: space-between; font-size: 13px; font-weight: bold; }
    .sig-line { border-top: 1.5px solid #0f172a; width: 180px; text-align: center; padding-top: 6px; }
  </style>
</head>
<body>
  <div class="header">
    <div style="font-size:13px; font-weight:bold; color:#0284c7;">${tr('ધોરણ ૧૨ સાયન્સ • પ્રમાણભૂત પ્રાયોગિક જર્નલ રેકોર્ડ', 'CLASS 12 SCIENCE • BOARD STANDARD PRACTICAL RECORD', 'कक्षा 12 विज्ञान • मानक प्रायोगिक जर्नल रिकॉर्ड')}</div>
    <div style="font-size:20px; font-weight:900;">${schoolName}</div>
    <div style="font-size:12px; color:#64748b;">${tr('ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ પરીક્ષા રેકોર્ડ જર્નલ', 'Senior Secondary Practical Examination Journal', 'सीनियर सेकेंडरी प्रायोगिक परीक्षा रिकॉर्ड')}</div>
  </div>
  <div class="meta-box">
    <div><strong>${tr('વિદ્યાર્થી:', 'Student:', 'छात्र:')}</strong> ${studentName}</div>
    <div><strong>${tr('રોલ નં:', 'Roll No.:', 'रोल नं.:')}</strong> ${rollNo}</div>
    <div><strong>${tr('તારીખ:', 'Date:', 'दिनांक:')}</strong> ${today}</div>
  </div>
  <div class="exp-box">
    <div class="exp-title">${tr(`પ્રયોગ ૧: ઓહ્મનો નિયમ અને અજ્ઞાત તારનો અવરોધ (સરેરાશ R = ${meanOhmR} Ω)`, `Experiment 1: Ohm's Law & Unknown Resistance (Mean R = ${meanOhmR} Ω)`, `प्रयोग 1: ओम का नियम व अज्ञात प्रतिरोध (औसत R = ${meanOhmR} Ω)`)}</div>
    <table>
      <thead><tr><th>${tr('ક્રમ', 'Sr.', 'क्र.')}</th><th>${tr('વોલ્ટેજ V', 'Voltage V', 'वोल्टेज V')}</th><th>${tr('પ્રવાહ I', 'Current I', 'धारा I')}</th><th>${tr('અવરોધ R (Ω)', 'Resistance R (Ω)', 'प्रतिरोध R (Ω)')}</th></tr></thead>
      <tbody>${ohmRows || `<tr><td colspan="4" style="text-align:center; padding:8px;">${tr('કોઈ રીડિંગ નથી', 'No readings recorded yet', 'कोई रीडिंग दर्ज नहीं')}</td></tr>`}</tbody>
    </table>
  </div>
  <div class="exp-box">
    <div class="exp-title">${tr(`પ્રયોગ ૨: કદમાપક પૃથક્કરણ - એસિડ-બેઇઝ અનુમાપન (સુસંગત V = ${concordantNaOH} ml)`, `Experiment 2: Volumetric Analysis — Acid-Base Titration (Concordant V = ${concordantNaOH} ml)`, `प्रयोग 2: आयतनमितीय विश्लेषण — अम्ल-क्षार अनुमापन (V = ${concordantNaOH} ml)`)}</div>
    <table>
      <thead><tr><th>${tr('ક્રમ', 'Sr.', 'क्र.')}</th><th>${tr('પ્રારંભિક રીડિંગ', 'Initial Reading', 'प्रारंभिक रीडिंग')}</th><th>${tr('અંતિમ રીડિંગ', 'Final Reading', 'अंतिम रीडिंग')}</th><th>${tr('વપરાયેલ NaOH V', 'NaOH Used V', 'प्रयुक्त NaOH V')}</th></tr></thead>
      <tbody>${titrationRows || `<tr><td colspan="4" style="text-align:center; padding:8px;">${tr('કોઈ રીડિંગ નથી', 'No readings recorded yet', 'कोई रीडिंग दर्ज नहीं')}</td></tr>`}</tbody>
    </table>
  </div>
  <div class="exp-box">
    <div class="exp-title">${tr('પ્રયોગ ૩: ફોટોઇલેક્ટ્રિક અસર અને પ્લાન્ક અચળાંક (h = 6.63 × 10⁻³⁴ J·s)', "Experiment 3: Photoelectric Effect & Planck's Constant (h = 6.63 × 10⁻³⁴ J·s)", 'प्रयोग 3: प्रकाश-विद्युत प्रभाव व प्लांक नियतांक (h = 6.63 × 10⁻³⁴ J·s)')}</div>
    <table>
      <thead><tr><th>${tr('ક્રમ', 'Sr.', 'क्र.')}</th><th>${tr('ધાતુ', 'Metal', 'धातु')}</th><th>λ (nm)</th><th>${tr('આવૃત્તિ ν', 'Freq ν', 'आवृत्ति ν')}</th><th>${tr('વોલ્ટેજ', 'Voltage', 'वोल्टेज')}</th><th>${tr('પ્રવાહ I', 'Current I', 'धारा I')}</th><th>${tr('સ્ટોપિંગ V₀', 'Stopping V₀', 'निरोधी V₀')}</th><th>${tr('પ્લાન્ક h', "Planck's h", 'प्लांक h')}</th></tr></thead>
      <tbody>${peRows}</tbody>
    </table>
  </div>
  <div class="signatures">
    <div class="sig-line">${tr('વિદ્યાર્થીની સહી', 'Student Signature', 'छात्र के हस्ताक्षर')}</div>
    <div class="sig-line">${tr('પરીક્ષકની સહી', 'Examiner Signature', 'परीक्षक के हस्ताक्षर')}</div>
  </div>
</body>
</html>`;

    downloadHtmlSafely(htmlContent, `SciLab12_Journal_${language}_${studentName.replace(/\s+/g, '_')}.html`);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Profile Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-950 text-sky-400 rounded-xl border border-sky-800">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">{t.journalTitle}</h3>
              <span className="text-xs text-slate-400">{t.journalSub}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => void handleCloudJournalSync()}
              disabled={cloudSyncing || authLoading}
              className={`text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition shadow cursor-pointer ${
                user
                  ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white'
              }`}
              title={tr('Cloud Firestore માં જર્નલ સિંક કરો', 'Sync Journal with Cloud Firestore', 'Cloud Firestore में जर्नल सिंक करें')}
            >
              {user ? (
                <RefreshCw className={`w-3.5 h-3.5 ${cloudSyncing ? 'animate-spin' : ''}`} />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              <span>
                {user
                  ? cloudSyncing
                    ? tr('સિંક થાય છે...', 'Syncing...', 'सिंक हो रहा है...')
                    : tr('ક્લાઉડ સિંક (Firestore)', 'Cloud Sync (Firestore)', 'क्लाउड सिंक (Firestore)')
                  : tr('Google સિંક ચાલુ કરો', 'Sign In for Cloud Sync', 'क्लाउड सिंक साइन-इन')}
              </span>
            </button>
            <button
              onClick={() => setIsClassroomOpen(true)}
              className="text-xs bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition shadow cursor-pointer"
            >
              <Users className="w-3.5 h-3.5" />
              <span>{tr('લાઈવ ક્લાસરૂમ સિંક', 'Classroom Live Sync', 'लाइव क्लासरूम सिंक')}</span>
            </button>
            <button
              onClick={() => void handleSaveProfile()}
              className="text-xs bg-sky-600 hover:bg-sky-500 text-white font-bold px-3 py-2 rounded-xl transition shadow cursor-pointer"
            >
              {tr('સાચવો', 'Save', 'सहेजें')}
            </button>
            <button
              onClick={handleDirectDownloadJournal}
              className="text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition shadow cursor-pointer"
              title={tr('સંપૂર્ણ લેબ જર્નલ ફાઇલ ૧ ક્લિકમાં ડાઉનલોડ કરો', 'Download full practical journal HTML in 1 click', '1-क्लिक में पूरा लैब जर्नल डाउनलोड करें')}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{tr('૧-ક્લિક PDF ડાઉનલોડ', '1-Click Export', '1-क्लिक डाउनलोड')}</span>
            </button>
            <button
              onClick={handlePrint}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{tr('પ્રિન્ટ / PDF', 'Print / PDF', 'प्रिंट / PDF')}</span>
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="mb-4 bg-emerald-950/80 border border-emerald-600 text-emerald-300 px-3 py-2 rounded-xl text-xs flex items-center gap-2 animate-bounce">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">{tr('વિદ્યાર્થીનું નામ:', 'Student Name:', 'छात्र का नाम:')}</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">{tr('રોલ નંબર / પરીક્ષા નંબર:', 'Roll / Exam Number:', 'रोल नंबर / परीक्षा संख्या:')}</label>
            <input
              type="text"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">{tr('શાળાનું નામ:', 'School / Institution Name:', 'विद्यालय का नाम:')}</label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {user && cloudRecords.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
              <Cloud className="w-3.5 h-3.5 text-emerald-400" />
              {tr('ક્લાઉડ જર્નલ રેકોર્ડ:', 'Cloud Firestore Records:', 'क्लाउड जर्नल रिकॉर्ड:')}
            </span>
            {cloudRecords.map((rec) => (
              <span
                key={rec.id}
                className="px-2.5 py-1 rounded-lg bg-slate-950 border border-emerald-800/60 text-slate-200 font-mono"
                title={rec.verifiedResult}
              >
                {rec.practicalId}: {rec.verifiedResult.slice(0, 42)}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Voice-to-Text Observation Recorder Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-sky-600 to-indigo-600 text-white rounded-xl shadow-md">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-100 text-base flex items-center gap-2">
                <span>{tr('પ્રાયોગિક અવાજ નોંધો (Voice-to-Text Recorder)', 'Voice-to-Text Lab Observations', 'प्रायोगिक वॉइस नोट्स (Voice-to-Text)')}</span>
                <span className="text-xs bg-sky-950 text-sky-300 font-bold px-2 py-0.5 rounded-full border border-sky-800">
                  {voiceNotes.length} {tr('નોંધો', 'Notes', 'नोट्स')}
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {tr(
                  'માઇક્રોફોન દ્વારા પ્રયોગના અવલોકનો બોલો — સ્પીચ-ટુ-ટેક્સ્ટ દ્વારા આપમેળે લખાશે અને જર્નલમાં સેવ થશે',
                  'Dictate experiment observations aloud via microphone — automatically transcribed and saved to your journal',
                  'माइक्रोफ़ोन से प्रयोग के अवलोकन बोलें — स्वतः लिखकर आपकी जर्नल में सहेजे जाएँगे'
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl border border-slate-700 transition"
          >
            {showVoiceRecorder
              ? tr('રેકોર્ડર છુપાવો', 'Hide Recorder', 'रिकॉर्डर छिपाएँ')
              : tr('+ નવી અવાજ નોંધ બોલો', '+ Record New Voice Note', '+ नया वॉइस नोट जोड़ें')}
          </button>
        </div>

        {showVoiceRecorder && (
          <VoiceNoteRecorder onNoteSaved={handleNoteSaved} />
        )}

        {/* Recorded Voice Notes Feed */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
            <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>{tr('સાચવેલ મૌખિક અવલોકનો (Recorded Verbal Observations):', 'Saved Verbal Observations:', 'सहेजे गए मौखिक अवलोकन:')}</span>
            </h4>

            <div className="flex flex-wrap gap-1 text-xs">
              {[
                { id: 'all', label: tr('બધા', 'All', 'सभी') },
                { id: 'observation', label: tr('અવલોકન', 'Observation', 'अवलोकन') },
                { id: 'calculation', label: tr('ગણતરી', 'Calculation', 'गणना') },
                { id: 'precaution', label: tr('સાવચેતી', 'Precaution', 'सावधानी') },
                { id: 'faculty_note', label: tr('ફેકલ્ટી ટિપ', 'Faculty Tip', 'शिक्षक नोट') },
                { id: 'doubt', label: tr('શંકા', 'Doubt', 'संदेह') }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFilterCategory(f.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    selectedFilterCategory === f.id
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {voiceNotes.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              <Mic className="w-8 h-8 mx-auto mb-2 opacity-40 text-sky-400" />
              <p>{tr('હજુ સુધી કોઈ મૌખિક પ્રાયોગિક નોંધ સાચવેલ નથી.', 'No verbal observation notes saved yet.', 'अभी तक कोई मौखिक प्रयोग नोट सहेजा नहीं गया है।')}</p>
              <p className="mt-1 text-slate-400">
                {tr(
                  'ઉપરના રેકોર્ડરમાં માઇક્રોફોન બટન દબાવીને તમારા પ્રયોગના અવલોકનો બોલી શકો છો.',
                  'Use the Voice Recorder above to dictate and save lab observations.',
                  'ऊपर दिए गए रिकॉर्डर में माइक दबाकर अपने प्रयोग के अवलोकन बोलें।'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {voiceNotes
                .filter(n => selectedFilterCategory === 'all' || n.category === selectedFilterCategory)
                .map(note => (
                  <div
                    key={note.id}
                    className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full border bg-slate-900 border-slate-700 text-sky-300">
                          {getCategoryLabel(note.category)}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">{note.timestamp}</span>
                      </div>

                      <h5 className="font-bold text-xs text-slate-200 line-clamp-1 mb-1">
                        {note.practicalTitle}
                      </h5>

                      <p className="text-xs text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80 leading-relaxed font-sans">
                        "{note.transcript}"
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-xs">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handlePlayVoiceNote(note)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                            playingNoteId === note.id
                              ? 'bg-amber-950 text-amber-300 border border-amber-800 animate-pulse'
                              : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-sky-300 border border-slate-800'
                          }`}
                        >
                          {playingNoteId === note.id ? (
                            <>
                              <VolumeX className="w-3 h-3 text-amber-400" />
                              <span>{tr('રોકો', 'Stop', 'रोकें')}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3 text-sky-400" />
                              <span>{tr('🔊 સાંભળો', '🔊 Play', '🔊 सुनें')}</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleCopyNote(note)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg border border-slate-800 transition"
                          title={tr('લખાણ કૉપિ કરો', 'Copy note text', 'टेक्स्ट कॉपी करें')}
                        >
                          {copiedNoteId === note.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>

                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 hover:bg-rose-950/40 rounded-lg transition"
                        title={tr('નોંધ કાઢી નાખો', 'Delete note', 'नोट हटाएँ')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Printable Certificate/Journal Layout */}
      <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 print:bg-white print:text-black print:border-black">

        <div className="text-center border-b-2 border-slate-800 pb-4">
          <span className="text-xs uppercase tracking-widest text-sky-400 font-bold">
            {tr('ધોરણ-૧૨ સાયન્સ • પ્રાયોગિક લેબોરેટરી રેકોર્ડ', 'CLASS 12 SCIENCE • PRACTICAL LABORATORY RECORD', 'कक्षा 12 विज्ञान • प्रायोगिक परीक्षा रिकॉर्ड')}
          </span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-1">{schoolName}</h2>
          <p className="text-xs text-slate-400 mt-1">
            {tr('વિદ્યાર્થી:', 'Student:', 'छात्र:')} <strong className="text-slate-200">{studentName}</strong> | {tr('રોલ નં:', 'Roll No.:', 'रोल नं.:')} <strong className="text-slate-200">{rollNo}</strong> | {tr('તારીખ:', 'Date:', 'दिनांक:')} {new Date().toLocaleDateString(t.speechLocale)}
          </p>
        </div>

        {/* Experiment 1: Ohm's Law */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-sky-400">
              {tr("પ્રયોગ ૧: ઓહ્મનો નિયમ અને અજ્ઞાત તારનો અવરોધ (Physics)", "Experiment 1: Ohm's Law & Wire Resistance (Physics)", 'प्रयोग 1: ओम का नियम एवं अज्ञात तार का प्रतिरोध (भौतिकी)')}
            </h4>
            <span className="text-xs font-mono font-bold text-emerald-400">
              {tr(`પરિણામ: R = ${meanOhmR} Ω`, `Result: R = ${meanOhmR} Ω`, `परिणाम: R = ${meanOhmR} Ω`)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">{tr('ક્રમ', 'Sr.', 'क्र.')}</th>
                  <th className="p-2 text-center">{tr('વોલ્ટેજ V (V)', 'Voltage V (V)', 'वोल्टेज V (V)')}</th>
                  <th className="p-2 text-center">{tr('પ્રવાહ I (A)', 'Current I (A)', 'धारा I (A)')}</th>
                  <th className="p-2 text-center">{tr('અવરોધ R = V/I (Ω)', 'Resistance R = V/I (Ω)', 'प्रतिरोध R = V/I (Ω)')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {ohmsReadings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-slate-500">
                      {tr("ઓહ્મના નિયમ પ્રયોગમાં રીડિંગ ઉમેરેલ નથી.", "No readings recorded for Ohm's Law yet.", 'ओम के नियम प्रयोग में अभी कोई रीडिंग दर्ज नहीं है।')}
                    </td>
                  </tr>
                ) : (
                  ohmsReadings.map((o, idx) => (
                    <tr key={o.id}>
                      <td className="p-2 text-center text-slate-400">{idx + 1}</td>
                      <td className="p-2 text-center">{o.voltage.toFixed(2)}</td>
                      <td className="p-2 text-center">{o.current.toFixed(2)}</td>
                      <td className="p-2 text-center font-bold text-emerald-400">{o.resistance.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Experiment 2: Titration */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-pink-400">
              {tr('પ્રયોગ ૨: કદમાપક પૃથક્કરણ - એસિડ-બેઇઝ અનુમાપન (Chemistry)', 'Experiment 2: Volumetric Analysis — Acid-Base Titration (Chemistry)', 'प्रयोग 2: आयतनमितीय विश्लेषण — अम्ल-क्षार अनुमापन (रसायन)')}
            </h4>
            <span className="text-xs font-mono font-bold text-pink-400">
              {tr(`સુસંગત રીડિંગ V = ${concordantNaOH} ml`, `Concordant V = ${concordantNaOH} ml`, `समान रीडिंग V = ${concordantNaOH} ml`)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">{tr('પ્રયોગ ક્રમ', 'Trial No.', 'प्रयोग क्र.')}</th>
                  <th className="p-2 text-center">{tr('પ્રારંભિક રીડિંગ (ml)', 'Initial Reading (ml)', 'प्रारंभिक रीडिंग (ml)')}</th>
                  <th className="p-2 text-center">{tr('અંતિમ રીડિંગ (ml)', 'Final Reading (ml)', 'अंतिम रीडिंग (ml)')}</th>
                  <th className="p-2 text-center">{tr('વપરાયેલ NaOH V (ml)', 'NaOH Used V (ml)', 'प्रयुक्त NaOH V (ml)')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {titrationReadings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-slate-500">
                      {tr('ટાઇટ્રેશન પ્રયોગમાં રીડિંગ ઉમેરેલ નથી.', 'No titration readings recorded yet.', 'अनुमापन प्रयोग में अभी कोई रीडिंग दर्ज नहीं है।')}
                    </td>
                  </tr>
                ) : (
                  titrationReadings.map((row, idx) => (
                    <tr key={row.id}>
                      <td className="p-2 text-center text-slate-400">{idx + 1}</td>
                      <td className="p-2 text-center">{row.initialReading.toFixed(1)}</td>
                      <td className="p-2 text-center">{row.finalReading.toFixed(1)}</td>
                      <td className="p-2 text-center font-bold text-pink-400">{row.volumeUsed.toFixed(1)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Experiment 3: Dual Nature */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-amber-400">
              {tr("પ્રયોગ ૩: ફોટોઇલેક્ટ્રિક અસર અને પ્લાન્ક અચળાંક (Physics)", "Experiment 3: Photoelectric Effect & Planck's Constant (Physics)", 'प्रयोग 3: प्रकाश-विद्युत प्रभाव व प्लांक नियतांक (भौतिकी)')}
            </h4>
            <span className="text-xs font-mono font-bold text-amber-300">
              {tr('પ્લાન્ક h = 6.63 × 10⁻³⁴ J·s', "Planck's h = 6.63 × 10⁻³⁴ J·s", 'प्लांक h = 6.63 × 10⁻³⁴ J·s')}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">{tr('ક્રમ', 'Sr.', 'क्र.')}</th>
                  <th className="p-2">{tr('ધાતુ', 'Metal', 'धातु')}</th>
                  <th className="p-2 text-center">λ (nm)</th>
                  <th className="p-2 text-center">{tr('આવૃત્તિ ν (10¹⁴ Hz)', 'Freq ν (10¹⁴ Hz)', 'आवृत्ति ν (10¹⁴ Hz)')}</th>
                  <th className="p-2 text-center">{tr('વોલ્ટેજ V', 'Voltage V', 'वोल्टेज V')}</th>
                  <th className="p-2 text-center">{tr('પ્રવાહ (μA)', 'Current (μA)', 'धारा (μA)')}</th>
                  <th className="p-2 text-center">{tr('સ્ટોપિંગ V₀', 'Stopping V₀', 'निरोधी V₀')}</th>
                  <th className="p-2 text-center">{tr('પ્લાન્ક h', "Planck's h", 'प्लांक h')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {peReadings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-3 text-center text-slate-500">
                      {tr('ફોટોઇલેક્ટ્રિક પ્રયોગમાં રીડિંગ ઉમેરેલ નથી.', 'No photoelectric readings recorded yet.', 'प्रकाश-विद्युत प्रयोग में अभी कोई रीडिंग दर्ज नहीं है।')}
                    </td>
                  </tr>
                ) : (
                  peReadings.map((r: any, idx: number) => (
                    <tr key={idx}>
                      <td className="p-2 text-center text-slate-400">{r.srNo || idx + 1}</td>
                      <td className="p-2 font-bold text-amber-300">{r.metal}</td>
                      <td className="p-2 text-center">{r.wavelength}</td>
                      <td className="p-2 text-center font-mono">{r.frequency}</td>
                      <td className="p-2 text-center">{r.voltage} V</td>
                      <td className="p-2 text-center font-bold text-sky-400">{r.current}</td>
                      <td className="p-2 text-center font-bold text-rose-400">-{r.stoppingV0} V</td>
                      <td className="p-2 text-center text-[10px] font-mono">{r.planckH || '6.63 × 10⁻³⁴ J·s'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Practice Quiz Record Table */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{tr('પ્રેક્ટિસ ક્વિઝ પરિણામ રેકોર્ડ (Practice Quiz Record):', 'Practice Quiz Performance Record:', 'प्रैक्टिस क्विज़ परिणाम रिकॉर्ड:')}</span>
            </h4>
            <span className="text-[11px] text-amber-300 font-mono bg-amber-950/60 border border-amber-800 px-2 py-0.5 rounded-full">
              {tr('કુલ પ્રયાસો:', 'Attempts:', 'कुल प्रयास:')} {quizResults.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">{tr('તારીખ', 'Date', 'दिनांक')}</th>
                  <th className="p-2">{tr('પ્રયોગનું નામ', 'Experiment Name', 'प्रयोग का नाम')}</th>
                  <th className="p-2 text-center">{tr('વિષય', 'Subject', 'विषय')}</th>
                  <th className="p-2 text-center">{tr('મેળવેલ ગુણ', 'Score', 'अंक')}</th>
                  <th className="p-2 text-center">{tr('ટકાવારી', 'Percentage', 'प्रतिशत')}</th>
                  <th className="p-2 text-center">{tr('રેન્ક / ગ્રેડ', 'Grade', 'ग्रेड')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {quizResults.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-3 text-center text-slate-500">
                      {tr(
                        'હજુ સુધી કોઈ પ્રેક્ટિસ ક્વિઝ સ્કોર સાચવેલ નથી. પ્રયોગમાંથી ક્વિઝ આપીને અહીં સ્કોર નોંધી શકો છો.',
                        'No practice quiz scores saved yet. Complete any practical quiz to record your score.',
                        'अभी तक कोई प्रैक्टिस क्विज़ स्कोर सहेजा नहीं गया है। किसी भी प्रयोग से क्विज़ देकर स्कोर सहेजें।'
                      )}
                    </td>
                  </tr>
                ) : (
                  quizResults.map((qr) => (
                    <tr key={qr.id}>
                      <td className="p-2 text-center text-slate-400 font-mono">{qr.date}</td>
                      <td className="p-2 text-slate-200 font-medium">{qr.practicalTitle}</td>
                      <td className="p-2 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          qr.subject === 'physics' ? 'bg-sky-950 text-sky-300' : 'bg-pink-950 text-pink-300'
                        }`}>
                          {qr.subject === 'physics' ? 'Physics' : 'Chemistry'}
                        </span>
                      </td>
                      <td className="p-2 text-center font-mono font-bold text-slate-100">
                        {qr.score} / {qr.totalQuestions}
                      </td>
                      <td className="p-2 text-center font-mono font-bold">
                        <span className={qr.percentage >= 80 ? 'text-emerald-400' : qr.percentage >= 60 ? 'text-amber-400' : 'text-rose-400'}>
                          {qr.percentage}%
                        </span>
                      </td>
                      <td className="p-2 text-center">
                        {qr.percentage >= 80
                          ? tr('🌟 ઉત્કૃષ્ટ', '🌟 Excellent', '🌟 उत्कृष्ट')
                          : qr.percentage >= 60
                          ? tr('👍 સરસ', '👍 Good', '👍 अच्छा')
                          : tr('📚 અભ્યાસ', '📚 Practice', '📚 अभ्यास')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Student Voice-to-Text Verbal Observations Printable Section */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 print:bg-white print:border-black print:text-black">
          <div className="flex justify-between items-center border-b border-slate-800 print:border-black pb-2">
            <h4 className="font-bold text-xs sm:text-sm text-sky-400 print:text-black flex items-center gap-1.5">
              <Mic className="w-4 h-4 text-sky-400 print:text-black" />
              <span>{tr('વિદ્યાર્થીના પ્રાયોગિક મૌખિક અવલોકનો & તારણો', 'Student Verbal Observations & Voice Notes', 'छात्र के मौखिक अवलोकन एवं निष्कर्ष')}</span>
            </h4>
            <span className="text-[11px] text-slate-400 print:text-black font-mono">
              {tr('કુલ નોંધો:', 'Total Notes:', 'कुल नोट्स:')} {voiceNotes.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 print:bg-slate-100 text-slate-300 print:text-black">
                  <th className="p-2 text-center">{tr('ક્રમ', 'Sr.', 'क्र.')}</th>
                  <th className="p-2">{tr('પ્રયોગનું નામ', 'Experiment', 'प्रयोग का नाम')}</th>
                  <th className="p-2 text-center">{tr('તારીખ / સમય', 'Timestamp', 'दिनांक / समय')}</th>
                  <th className="p-2 text-center">{tr('પ્રકાર', 'Category', 'श्रेणी')}</th>
                  <th className="p-2">{tr('રેકોર્ડ કરેલ મૌખિક અવલોકન', 'Recorded Verbal Observation', 'रिकॉर्ड किया गया अवलोकन')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                {voiceNotes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-3 text-center text-slate-500 print:text-slate-600">
                      {tr('હજુ સુધી કોઈ મૌખિક અવલોકન રેકોર્ડ કરવામાં આવેલ નથી.', 'No verbal observations recorded yet.', 'अभी तक कोई मौखिक अवलोकन रिकॉर्ड नहीं किया गया है।')}
                    </td>
                  </tr>
                ) : (
                  voiceNotes.map((vn, idx) => (
                    <tr key={vn.id}>
                      <td className="p-2 text-center text-slate-400 print:text-black font-mono">{idx + 1}</td>
                      <td className="p-2 text-slate-200 print:text-black font-medium">{vn.practicalTitle}</td>
                      <td className="p-2 text-center text-slate-400 print:text-black font-mono text-[11px]">{vn.timestamp}</td>
                      <td className="p-2 text-center">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-900 print:bg-slate-200 text-slate-300 print:text-black border border-slate-800 print:border-black">
                          {getCategoryLabel(vn.category)}
                        </span>
                      </td>
                      <td className="p-2 text-slate-300 print:text-black leading-relaxed font-sans text-xs">
                        {vn.transcript}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Teacher Signature Space */}
        <div className="pt-6 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
          <div>
            <span>{tr('વિદ્યાર્થીની સહી:', 'Student Signature:', 'छात्र के हस्ताक्षर:')} __________________</span>
          </div>
          <div>
            <span>{tr('લેબ શિક્ષકની સહી:', 'Lab Instructor Signature:', 'लैब शिक्षक के हस्ताक्षर:')} __________________</span>
          </div>
        </div>

      </div>

      <ClassroomHubModal
        isOpen={isClassroomOpen}
        onClose={() => setIsClassroomOpen(false)}
        defaultStudentName={studentName}
        defaultRollNo={rollNo}
        defaultVerifiedSummary={
          meanOhmR !== '--'
            ? `Ohm's Law Mean R = ${meanOhmR} Ω | Concordant Titration V = ${concordantNaOH} mL`
            : `SciLab 12 Journal Record — ${studentName}`
        }
      />
    </div>
  );
};
