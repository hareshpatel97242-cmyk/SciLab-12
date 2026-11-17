import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Trash2, 
  Download, 
  User, 
  School, 
  Calendar, 
  Award,
  CheckCircle,
  Sparkles,
  BrainCircuit
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  OhmObservation, 
  TitrationObservation, 
  MeterBridgeObservation, 
  QuizResult,
  StudentVoiceNote,
  VoiceNoteCategory 
} from '../../types';
import { VoiceNoteRecorder } from './VoiceNoteRecorder';
import { Mic, Volume2, VolumeX, Copy, Check, Filter } from 'lucide-react';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';

export const StudentJournal: React.FC = () => {
  const [studentName, setStudentName] = useState<string>(() => {
    return localStorage.getItem('scilab12_student_name') || 'વિદ્યાર્થી';
  });
  const [rollNo, setRollNo] = useState<string>(() => {
    return localStorage.getItem('scilab12_student_roll') || '12-A-01';
  });
  const [schoolName, setSchoolName] = useState<string>(() => {
    return localStorage.getItem('scilab12_school_name') || 'GSEB હાયર સેકન્ડરી સ્કૂલ';
  });

  const [ohmsReadings, setOhmsReadings] = useState<OhmObservation[]>([]);
  const [titrationReadings, setTitrationReadings] = useState<TitrationObservation[]>([]);
  const [meterBridgeReadings, setMeterBridgeReadings] = useState<MeterBridgeObservation[]>([]);
  const [peReadings, setPeReadings] = useState<any[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);
  const [voiceNotes, setVoiceNotes] = useState<StudentVoiceNote[]>([]);
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('all');
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [showVoiceRecorder, setShowVoiceRecorder] = useState<boolean>(true);

  useEffect(() => {
    try {
      const o = localStorage.getItem('scilab12_ohms_readings');
      if (o) setOhmsReadings(JSON.parse(o));

      const t = localStorage.getItem('scilab12_titration_readings');
      if (t) setTitrationReadings(JSON.parse(t));

      const m = localStorage.getItem('scilab12_meterbridge_readings');
      if (m) setMeterBridgeReadings(JSON.parse(m));

      const pe = localStorage.getItem('scilab12_photoelectric_readings');
      if (pe) {
        setPeReadings(JSON.parse(pe));
      } else {
        // Default standard GSEB readings for Dual Nature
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

  const [saveMessage, setSaveMessage] = useState<string | null>(null);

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

  const handleSaveProfile = () => {
    localStorage.setItem('scilab12_student_name', studentName);
    localStorage.setItem('scilab12_student_roll', rollNo);
    localStorage.setItem('scilab12_school_name', schoolName);
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
    setSaveMessage('વિદ્યાર્થી પ્રોફાઇલ સફળતાપૂર્વક સાચવવામાં આવી!');
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDirectDownloadJournal = () => {
    const today = new Date().toLocaleDateString('gu-IN');
    const ohmRows = ohmsReadings.map((o, idx) => `
      <tr>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${o.voltage.toFixed(2)} V</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${o.current.toFixed(2)} A</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-weight:bold;">${o.resistance.toFixed(2)} Ω</td>
      </tr>
    `).join('');

    const titrationRows = titrationReadings.map((t, idx) => `
      <tr>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${t.initialReading.toFixed(1)} ml</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center;">${t.finalReading.toFixed(1)} ml</td>
        <td style="border:1px solid #94a3b8; padding:6px; text-align:center; font-weight:bold;">${t.volumeUsed.toFixed(1)} ml</td>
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
<html lang="gu">
<head>
  <meta charset="UTF-8">
  <title>GSEB ધોરણ ૧૨ સાયન્સ જર્નલ - ${studentName}</title>
  <style>
    @page { size: A4; margin: 12mm 15mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Shruti", sans-serif; color: #0f172a; margin: 0; padding: 20px; line-height: 1.5; }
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
    <div style="font-size:13px; font-weight:bold; color:#0284c7;">ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ (GSEB)</div>
    <div style="font-size:20px; font-weight:900;">${schoolName}</div>
    <div style="font-size:12px; color:#64748b;">ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ પરીક્ષા રેકોર્ડ જર્નલ</div>
  </div>
  <div class="meta-box">
    <div><strong>વિદ્યાર્થી:</strong> ${studentName}</div>
    <div><strong>રોલ નં:</strong> ${rollNo}</div>
    <div><strong>તારીખ:</strong> ${today}</div>
  </div>
  <div class="exp-box">
    <div class="exp-title">પ્રયોગ ૧: ઓહ્મનો નિયમ અને અજ્ઞાત તારનો અવરોધ (સરેરાશ R = ${meanOhmR} Ω)</div>
    <table>
      <thead><tr><th>ક્રમ</th><th>વોલ્ટેજ V</th><th>પ્રવાહ I</th><th>અવરોધ R (Ω)</th></tr></thead>
      <tbody>${ohmRows || '<tr><td colspan="4" style="text-align:center; padding:8px;">કોઈ રીડિંગ નથી</td></tr>'}</tbody>
    </table>
  </div>
  <div class="exp-box">
    <div class="exp-title">પ્રયોગ ૨: કદમાપક પૃથક્કરણ - એસિડ-બેઇઝ અનુમાપન (સુસંગત V = ${concordantNaOH} ml)</div>
    <table>
      <thead><tr><th>ક્રમ</th><th>પ્રારંભિક રીડિંગ</th><th>અંતિમ રીડિંગ</th><th>વપરાયેલ NaOH V</th></tr></thead>
      <tbody>${titrationRows || '<tr><td colspan="4" style="text-align:center; padding:8px;">કોઈ રીડિંગ નથી</td></tr>'}</tbody>
    </table>
  </div>
  <div class="exp-box">
    <div class="exp-title">પ્રયોગ ૩: વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિ - ફોટોઇલેક્ટ્રિક અસર અને પ્લાન્ક અચળાંક (h = 6.63 × 10⁻³⁴ J·s)</div>
    <table>
      <thead><tr><th>ક્રમ</th><th>ધાતુ</th><th>λ (nm)</th><th>આવૃત્તિ ν</th><th>વોલ્ટેજ</th><th>પ્રવાહ I</th><th>સ્ટોપિંગ V₀</th><th>પ્લાન્ક h</th></tr></thead>
      <tbody>${peRows}</tbody>
    </table>
  </div>
  <div class="signatures">
    <div class="sig-line">વિદ્યાર્થીની સહી</div>
    <div class="sig-line">પરીક્ષકની સહી</div>
  </div>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 500); };</script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GSEB_12_Science_Journal_${studentName.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const meanOhmR = ohmsReadings.length > 0 
    ? (ohmsReadings.reduce((a, b) => a + b.resistance, 0) / ohmsReadings.length).toFixed(2)
    : '--';

  const concordantNaOH = titrationReadings.length > 0
    ? titrationReadings[titrationReadings.length - 1].volumeUsed.toFixed(1)
    : '--';

  return (
    <div className="space-y-6 pb-12">
      {/* Profile Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-950 text-sky-400 rounded-xl border border-sky-800">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">વિદ્યાર્થી પ્રોફાઇલ અને જર્નલ (Student Journal)</h3>
              <span className="text-xs text-slate-400">ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ રેકોર્ડ બુક</span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleSaveProfile}
              className="text-xs bg-sky-600 hover:bg-sky-500 text-white font-bold px-3 py-2 rounded-xl transition shadow cursor-pointer"
            >
              સાચવો
            </button>
            <button
              onClick={handleDirectDownloadJournal}
              className="text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition shadow cursor-pointer"
              title="સંપૂર્ણ લેબ જર્નલ ફાઇલ ૧ ક્લિકમાં ડાઉનલોડ કરો"
            >
              <Download className="w-3.5 h-3.5" />
              <span>૧-ક્લિક PDF ડાઉનલોડ</span>
            </button>
            <button
              onClick={handlePrint}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>પ્રિન્ટ / PDF</span>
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
            <label className="block text-slate-400 mb-1">વિદ્યાર્થીનું નામ:</label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">રોલ નંબર / પરીક્ષા નંબર:</label>
            <input
              type="text"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">શાળાનું નામ:</label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>
      </div>

      {/* Voice-to-Text Observation Recorder Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-sky-600 to-indigo-600 text-white rounded-xl shadow-md">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-100 text-base flex items-center gap-2">
                <span>પ્રાયોગિક અવાજ નોંધો (Voice-to-Text Observation Recorder)</span>
                <span className="text-xs bg-sky-950 text-sky-300 font-bold px-2 py-0.5 rounded-full border border-sky-800">
                  {voiceNotes.length} નોંધો
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                માઇક્રોફોન દ્વારા પ્રયોગના અવલોકનો બોલો — સ્પીચ-ટુ-ટેક્સ્ટ દ્વારા આપમેળે લખાશે અને જર્નલમાં સેવ થશે
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowVoiceRecorder(!showVoiceRecorder)}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl border border-slate-700 transition"
          >
            {showVoiceRecorder ? 'રેકોર્ડર છુપાવો' : '+ નવી અવાજ નોંધ બોલો'}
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
              <span>સાચવેલ મૌખિક અવલોકનો (Recorded Verbal Observations):</span>
            </h4>

            {/* Filter buttons */}
            <div className="flex flex-wrap gap-1 text-xs">
              {[
                { id: 'all', label: 'બધા' },
                { id: 'observation', label: 'અવલોકન' },
                { id: 'calculation', label: 'ગણતરી' },
                { id: 'precaution', label: 'સાવચેતી' },
                { id: 'faculty_note', label: 'ફેકલ્ટી ટિપ' },
                { id: 'doubt', label: 'શંકા' }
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
              <p>હજુ સુધી કોઈ મૌખિક પ્રાયોગિક નોંધ સાચવેલ નથી.</p>
              <p className="mt-1 text-slate-400">ઉપરના રેકોર્ડરમાં માઇક્રોફોન બટન દબાવીને તમારા પ્રયોગના અવલોકનો બોલી શકો છો.</p>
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
                          {note.category === 'observation' && '🔬 અવલોકન'}
                          {note.category === 'calculation' && '📐 ગણતરી'}
                          {note.category === 'precaution' && '⚠️ સાવચેતી'}
                          {note.category === 'faculty_note' && '💡 ફેકલ્ટી ટિપ'}
                          {note.category === 'doubt' && '❓ શંકા'}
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
                              <span>રોકો</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3 text-sky-400" />
                              <span>🔊 સાંભળો</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleCopyNote(note)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg border border-slate-800 transition"
                          title="લખાણ કૉપિ કરો"
                        >
                          {copiedNoteId === note.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>

                      <button
                        onClick={() => handleDeleteNote(note.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 hover:bg-rose-950/40 rounded-lg transition"
                        title="નોંધ કાઢી નાખો"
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
        
        {/* Certificate Header */}
        <div className="text-center border-b-2 border-slate-800 pb-4">
          <span className="text-xs uppercase tracking-widest text-sky-400 font-bold">GSEB ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ પરીક્ષા રેકોર્ડ</span>
          <h2 className="text-xl font-extrabold text-slate-100 mt-1">{schoolName}</h2>
          <p className="text-xs text-slate-400 mt-1">
            વિદ્યાર્થી: <strong className="text-slate-200">{studentName}</strong> | રોલ નં: <strong className="text-slate-200">{rollNo}</strong> | તારીખ: {new Date().toLocaleDateString('gu-IN')}
          </p>
        </div>

        {/* Experiment 1: Ohm's Law */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-sky-400">
              પ્રયોગ ૧: ઓહ્મનો નિયમ અને અજ્ઞાત તારનો અવરોધ (Physics)
            </h4>
            <span className="text-xs font-mono font-bold text-emerald-400">
              પરિણામ: R = {meanOhmR} Ω
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">ક્રમ</th>
                  <th className="p-2 text-center">વોલ્ટેજ V (V)</th>
                  <th className="p-2 text-center">પ્રવાહ I (A)</th>
                  <th className="p-2 text-center">અવરોધ R = V/I (Ω)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {ohmsReadings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-slate-500">ઓહ્મના નિયમ પ્રયોગમાં રીડિંગ ઉમેરેલ નથી.</td>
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
              પ્રયોગ ૨: કદમાપક પૃથક્કરણ - એસિડ-બેઇઝ અનુમાપન (Chemistry)
            </h4>
            <span className="text-xs font-mono font-bold text-pink-400">
              સુસંગત રીડિંગ V = {concordantNaOH} ml
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">પ્રયોગ ક્રમ</th>
                  <th className="p-2 text-center">પ્રારંભિક રીડિંગ (ml)</th>
                  <th className="p-2 text-center">અંતિમ રીડિંગ (ml)</th>
                  <th className="p-2 text-center">વપરાયેલ NaOH V (ml)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {titrationReadings.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-slate-500">ટાઇટ્રેશન પ્રયોગમાં રીડિંગ ઉમેરેલ નથી.</td>
                  </tr>
                ) : (
                  titrationReadings.map((t, idx) => (
                    <tr key={t.id}>
                      <td className="p-2 text-center text-slate-400">{idx + 1}</td>
                      <td className="p-2 text-center">{t.initialReading.toFixed(1)}</td>
                      <td className="p-2 text-center">{t.finalReading.toFixed(1)}</td>
                      <td className="p-2 text-center font-bold text-pink-400">{t.volumeUsed.toFixed(1)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Experiment 3: Dual Nature & Photoelectric Effect */}
        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex justify-between items-center border-b border-slate-800 pb-2">
            <h4 className="font-bold text-sm text-amber-400">
              પ્રયોગ ૩: વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિ - ફોટોઇલેક્ટ્રિક અસર અને પ્લાન્ક અચળાંક (Physics)
            </h4>
            <span className="text-xs font-mono font-bold text-amber-300">
              પ્લાન્ક h = 6.63 × 10⁻³⁴ J·s
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">ક્રમ</th>
                  <th className="p-2">ધાતુ</th>
                  <th className="p-2 text-center">λ (nm)</th>
                  <th className="p-2 text-center">આવૃત્તિ ν (10¹⁴ Hz)</th>
                  <th className="p-2 text-center">વોલ્ટેજ V</th>
                  <th className="p-2 text-center">પ્રવાહ (μA)</th>
                  <th className="p-2 text-center">સ્ટોપિંગ V₀</th>
                  <th className="p-2 text-center">પ્લાન્ક h</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {peReadings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-3 text-center text-slate-500">ફોટોઇલેક્ટ્રિક પ્રયોગમાં રીડિંગ ઉમેરેલ નથી.</td>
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
              <span>પ્રેક્ટિસ ક્વિઝ પરિણામ રેકોર્ડ (Practice Quiz Performance Record):</span>
            </h4>
            <span className="text-[11px] text-amber-300 font-mono bg-amber-950/60 border border-amber-800 px-2 py-0.5 rounded-full">
              કુલ પ્રયાસો: {quizResults.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 text-slate-300">
                  <th className="p-2 text-center">તારીખ</th>
                  <th className="p-2">પ્રયોગનું નામ</th>
                  <th className="p-2 text-center">વિષય</th>
                  <th className="p-2 text-center">મેળવેલ ગુણ</th>
                  <th className="p-2 text-center">ટકાવારી</th>
                  <th className="p-2 text-center">રેન્ક / ગ્રેડ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {quizResults.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-3 text-center text-slate-500">હજુ સુધી કોઈ પ્રેક્ટિસ ક્વિઝ સ્કોર સાચવેલ નથી. પ્રયોગમાંથી ક્વિઝ આપીને અહીં સ્કોર નોંધી શકો છો.</td>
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
                        {qr.percentage >= 80 ? '🌟 ઉત્કૃષ્ટ' : qr.percentage >= 60 ? '👍 સરસ' : '📚 અભ્યાસ'}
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
              <span>વિદ્યાર્થીના પ્રાયોગિક મૌખિક અવલોકનો & તારણો (Student Verbal Observations & Voice Notes)</span>
            </h4>
            <span className="text-[11px] text-slate-400 print:text-black font-mono">
              કુલ નોંધો: {voiceNotes.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-slate-900 print:bg-slate-100 text-slate-300 print:text-black">
                  <th className="p-2 text-center">ક્રમ</th>
                  <th className="p-2">પ્રયોગનું નામ</th>
                  <th className="p-2 text-center">તારીખ / સમય</th>
                  <th className="p-2 text-center">પ્રકાર</th>
                  <th className="p-2">રેકોર્ડ કરેલ મૌખિક અવલોકન (Verbal Observation)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 print:divide-slate-200">
                {voiceNotes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-3 text-center text-slate-500 print:text-slate-600">
                      હજુ સુધી કોઈ મૌખિક અવલોકન રેકોર્ડ કરવામાં આવેલ નથી.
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
                          {vn.category === 'observation' && 'અવલોકન'}
                          {vn.category === 'calculation' && 'ગણતરી'}
                          {vn.category === 'precaution' && 'સાવચેતી'}
                          {vn.category === 'faculty_note' && 'ફેકલ્ટી ટિપ'}
                          {vn.category === 'doubt' && 'શંકા'}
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
            <span>વિદ્યાર્થીની સહી: __________________</span>
          </div>
          <div>
            <span>લેબ શિક્ષકની સહી: __________________</span>
          </div>
        </div>

      </div>
    </div>
  );
};
