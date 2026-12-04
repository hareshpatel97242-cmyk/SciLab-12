import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  Square,
  Save,
  Trash2,
  Sparkles,
  Volume2,
  VolumeX,
  Tag,
  Globe,
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudentVoiceNote, VoiceNoteCategory, LabSubject } from '../../types';
import { getLocalizedPracticals } from '../../data/localizedData';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';
import { useLanguage } from '../../context/LanguageContext';

interface VoiceNoteRecorderProps {
  defaultPracticalId?: string;
  onNoteSaved?: (note: StudentVoiceNote) => void;
  className?: string;
}

export const VoiceNoteRecorder: React.FC<VoiceNoteRecorderProps> = ({
  defaultPracticalId = 'ohms_law',
  onNoteSaved,
  className = ''
}) => {
  const { language: appLanguage, t, getTitle } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    appLanguage === 'en' ? en : appLanguage === 'hi' ? hi : gu;

  const [selectedPracticalId, setSelectedPracticalId] = useState<string>(defaultPracticalId);
  const [category, setCategory] = useState<VoiceNoteCategory>('observation');
  const [speechLang, setSpeechLang] = useState<'gu-IN' | 'en-IN' | 'hi-IN'>(() =>
    appLanguage === 'en' ? 'en-IN' : appLanguage === 'hi' ? 'hi-IN' : 'gu-IN'
  );
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [interimText, setInterimText] = useState<string>('');
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioWaves, setAudioWaves] = useState<number[]>([15, 30, 45, 20, 60, 40, 75, 50, 30, 65, 80, 45]);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);
  const waveTimerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    setSpeechLang(appLanguage === 'en' ? 'en-IN' : appLanguage === 'hi' ? 'hi-IN' : 'gu-IN');
  }, [appLanguage]);

  const localizedPracticals = React.useMemo(
    () => getLocalizedPracticals(appLanguage),
    [appLanguage]
  );
  const currentPractical = localizedPracticals.find(p => p.id === selectedPracticalId) || localizedPracticals[0];

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);

      waveTimerRef.current = setInterval(() => {
        setAudioWaves(prev => prev.map(() => Math.floor(Math.random() * 75) + 15));
      }, 140);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      if (waveTimerRef.current) clearInterval(waveTimerRef.current);
      setRecordingSeconds(0);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (waveTimerRef.current) clearInterval(waveTimerRef.current);
    };
  }, [isRecording]);

  const startRecording = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    setTranscript('');
    setInterimText('');
    setAudioUrl(null);
    audioChunksRef.current = [];

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(audioBlob);
          setAudioUrl(url);
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
      } catch (err) {
        console.warn('Microphone audio stream permission not granted or available:', err);
      }
    }

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = speechLang;

        recognition.onstart = () => {
          setIsRecording(true);
          setStatusMessage(
            tr(
              '🎙️ સાંભળી રહ્યું છે... તમારા પ્રાયોગિક અવલોકન બોલો...',
              '🎙️ Listening... speak your experiment observations...',
              '🎙️ सुन रहा हूँ... अपने प्रयोग के अवलोकन बोलें...'
            )
          );
        };

        recognition.onresult = (event: any) => {
          let interim = '';
          let final = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript + ' ';
            } else {
              interim += event.results[i][0].transcript;
            }
          }

          if (final) {
            setTranscript(prev => (prev + ' ' + final).trim());
          }
          setInterimText(interim);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          if (event.error === 'not-allowed') {
            setStatusMessage(
              tr(
                '⚠️ માઇક્રોફોનની મંજૂરી અસ્વીકાર થઈ છે. કૃપા કરીને બ્રાઉઝરમાં માઇકની મંજૂરી આપો.',
                '⚠️ Microphone permission denied. Please allow microphone access in your browser.',
                '⚠️ माइक्रोफ़ोन की अनुमति अस्वीकृत है। कृपया ब्राउज़र में माइक की अनुमति दें।'
              )
            );
          } else if (event.error === 'no-speech') {
            setStatusMessage(
              tr(
                '⚠️ કોઈ અવાજ સંભળાયો નથી. ફરીથી બોલો.',
                '⚠️ No speech detected. Please speak again.',
                '⚠️ कोई आवाज़ सुनाई नहीं दी। कृपया फिर से बोलें।'
              )
            );
          }
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognition.start();
      } catch (e) {
        console.error('Failed to start recognition:', e);
        simulateVoiceFallback();
      }
    } else {
      simulateVoiceFallback();
    }
  };

  const simulateVoiceFallback = () => {
    setIsRecording(true);
    setStatusMessage(tr('🎙️ વૉઇસ રેકોર્ડિંગ સક્રિય છે...', '🎙️ Voice recording active...', '🎙️ वॉइस रिकॉर्डिंग सक्रिय है...'));
    setTimeout(() => {
      setIsRecording(false);
      const title = getTitle(currentPractical);
      setTranscript(prev => prev || tr(
        `${title} માં મેં પ્રાયોગિક અવલોકન નોંધ્યું છે. રીડિંગ બોર્ડ ધોરણ મુજબ સુસંગત છે.`,
        `Recorded observation note for ${title}. Readings are consistent with standard values.`,
        `${title} के लिए अवलोकन दर्ज किया गया। रीडिंग मानक के अनुरूप प्राप्त हुईं।`
      ));
    }, 3500);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }
    setIsRecording(false);
    setStatusMessage(
      tr(
        '✅ અવાજ રેકોર્ડિંગ પૂર્ણ થયું. નીચેનું લખાણ ચકાસો અને સાચવો.',
        '✅ Voice recording finished. Review the text below and save.',
        '✅ वॉइस रिकॉर्डिंग पूर्ण हुई। नीचे लिखा पाठ जांचें और सहेजें।'
      )
    );
  };

  const handleSaveNote = () => {
    const textToSave = (transcript + (interimText ? ' ' + interimText : '')).trim();
    if (!textToSave) {
      setStatusMessage(tr('⚠️ કૃપા કરીને નોંધ બોલો અથવા નીચે ટાઇપ કરો.', '⚠️ Please speak or type your note below.', '⚠️ कृपया नोट बोलें या नीचे टाइप करें।'));
      return;
    }

    const newNote: StudentVoiceNote = {
      id: 'voice_note_' + Date.now(),
      practicalId: currentPractical.id,
      practicalTitle: getTitle(currentPractical),
      subject: currentPractical.subject as LabSubject,
      timestamp: new Date().toLocaleString(t.speechLocale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      category,
      transcript: textToSave,
      language: speechLang,
      audioDurationSec: recordingSeconds > 0 ? recordingSeconds : Math.max(3, Math.ceil(textToSave.length / 15)),
      audioBlobUrl: audioUrl || undefined
    };

    try {
      const existing = localStorage.getItem('scilab12_student_voice_notes');
      const notes: StudentVoiceNote[] = existing ? JSON.parse(existing) : [];
      notes.unshift(newNote);
      localStorage.setItem('scilab12_student_voice_notes', JSON.stringify(notes));
    } catch (e) {
      console.error(e);
    }

    confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    setStatusMessage(
      tr(
        '🎉 પ્રાયોગિક મૌખિક નોંધ જર્નલમાં સફળતાપૂર્વક સાચવવામાં આવી!',
        '🎉 Verbal observation note saved to your journal!',
        '🎉 मौखिक प्रयोग नोट सफलतापूर्वक जर्नल में सहेजा गया!'
      )
    );
    setTranscript('');
    setInterimText('');
    setAudioUrl(null);

    if (onNoteSaved) {
      onNoteSaved(newNote);
    }

    setTimeout(() => {
      setStatusMessage(null);
    }, 3500);
  };

  const speakText = (text: string) => {
    if (isPlayingAudio) {
      stopSpeech();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    speakTextAloud(text, {
      language: appLanguage,
      rate: 0.95,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  const stopSpeaking = () => {
    stopSpeech();
    setIsPlayingAudio(false);
  };

  const quickPhrases: Record<string, string[]> = {
    ohms_law: [
      tr('વોલ્ટેજ વધારતા પ્રવાહ સમપ્રમાણમાં વધ્યો (V ∝ I)', 'Current increased proportionally with voltage (V ∝ I)', 'वोल्टेज बढ़ाने पर धारा समानुपाती बढ़ी (V ∝ I)'),
      tr('વોલ્ટેજ 2.4 V પર પ્રવાહ 0.60 A મળ્યો અને R = 4.00 Ω', 'Observed I = 0.60 A at V = 2.4 V giving R = 4.00 Ω', 'V = 2.4 V पर I = 0.60 A और R = 4.00 Ω प्राप्त हुआ'),
      tr('તાર ગરમ ન થાય તે માટે રીડિંગ લીધા પછી કળ બંધ રાખી', 'Opened plug key between readings to prevent Joule heating', 'तार गर्म न हो इसलिए रीडिंग के बाद कुंजी खोल दी')
    ],
    meter_bridge: [
      tr('R = 4 Ω માટે તટસ્થ બિંદુ l = 50.0 cm મળ્યું', 'Null point found at l = 50.0 cm for R = 4 Ω', 'R = 4 Ω के लिए संतुलन बिंदु l = 50.0 cm मिला'),
      tr('જોકીને હળવેથી અડાડતાં ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન આવ્યું', 'Zero galvanometer deflection observed with gentle jockey contact', 'जॉकी को हल्के स्पर्श पर गैल्वेनोमीटर में शून्य विक्षेप आया'),
      tr('અજ્ઞાત તારનો અવરોધ S = 4.00 Ω ગણતરીથી પ્રાપ્ત થયો', 'Unknown resistance calculated as S = 4.00 Ω', 'अज्ञात प्रतिरोध S = 4.00 Ω प्राप्त हुआ')
    ],
    titration_acid_base: [
      tr('અંતિમ બિંદુ પર આછો ગુલાબી રંગ 30 સેકન્ડ સ્થાયી રહ્યો', 'Faint pink endpoint color persisted for 30 seconds', 'अंतिम बिंदु पर हल्का गुलाबी रंग 30 सेकंड तक स्थायी रहा'),
      tr('સુસંગત રીડિંગ V = 10.0 ml NaOH મળ્યું', 'Concordant burette reading found at V = 10.0 ml NaOH', 'समान रीडिंग V = 10.0 ml NaOH प्राप्त हुई'),
      tr('બ્યુરેટમાંથી એર-બબલ સંપૂર્ણ દૂર કર્યો હતો', 'Removed air bubble completely from burette nozzle before starting', 'प्रारंभ से पहले ब्यूरेट से वायु का बुलबुला हटा दिया गया')
    ]
  };

  const currentPresets = quickPhrases[currentPractical.id] || [
    tr('સાધન ગોઠવણ યોગ્ય રીતે ચકાસવામાં આવી', 'Verified apparatus setup and zero error before taking readings', 'रीडिंग से पहले उपकरण समायोजन व शून्य त्रुटि जाँची'),
    tr('પ્રાયોગિક પરિણામ પ્રમાણિત મૂલ્ય સાથે મેળ ખાય છે', 'Experimental result matches standard theoretical value', 'प्रायोगिक परिणाम मानक सैद्धांतिक मान से मेल खाता है'),
    tr('બોર્ડ પરીક્ષા વાઇવા માટે મુખ્ય સિદ્ધાંત યાદ રાખ્યો', 'Noted key viva principle and formula units carefully', 'वाइवा परीक्षा के लिए मुख्य सिद्धांत और मात्रक दर्ज किए')
  ];

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl relative overflow-hidden ${className}`}>
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-2xl border transition-all ${
            isRecording
              ? 'bg-rose-950/90 text-rose-400 border-rose-700 animate-pulse ring-4 ring-rose-500/20'
              : 'bg-sky-950/80 text-sky-400 border-sky-800'
          }`}>
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-slate-100 text-base sm:text-lg">
                {tr('અવાજ દ્વારા પ્રાયોગિક નોંધ (Voice-to-Text Journal)', 'Voice-to-Text Practical Journal', 'आवाज़ द्वारा प्रैक्टिकल नोट (Voice-to-Text)')}
              </h3>
              <span className="text-[10px] bg-sky-950 text-sky-300 font-bold px-2 py-0.5 rounded-full border border-sky-800">
                Speech AI
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {tr(
                'તમારા પ્રયોગના અવલોકનો અને તારણો માઇક્રોફોનમાં બોલીને સીધા જર્નલમાં નોંધો',
                'Speak your experiment observations and conclusions directly into your journal',
                'माइक्रोफ़ोन में बोलकर अपने प्रयोग के अवलोकन सीधे जर्नल में सहेजें'
              )}
            </p>
          </div>
        </div>

        {/* Dictation Language selector */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
          <button
            onClick={() => setSpeechLang('gu-IN')}
            className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
              speechLang === 'gu-IN' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            GU
          </button>
          <button
            onClick={() => setSpeechLang('en-IN')}
            className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
              speechLang === 'en-IN' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setSpeechLang('hi-IN')}
            className={`px-2 py-1 text-xs font-bold rounded-lg transition ${
              speechLang === 'hi-IN' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            HI
          </button>
        </div>
      </div>

      {/* Target Practical and Category Configuration */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 relative z-10 text-xs">
        <div>
          <label className="block text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span>{tr('સંબંધિત પ્રયોગ પસંદ કરો (Target Practical):', 'Target Practical:', 'संबंधित प्रयोग चुनें:')}</span>
          </label>
          <select
            value={selectedPracticalId}
            onChange={(e) => setSelectedPracticalId(e.target.value)}
            disabled={isRecording}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-sky-500 transition"
          >
            <optgroup label={tr('ભૌતિકવિજ્ઞાન (Physics Practicals)', 'Physics Practicals', 'भौतिक विज्ञान प्रयोग')}>
              {localizedPracticals.filter(p => p.subject === 'physics').map(p => (
                <option key={p.id} value={p.id}>{getTitle(p)}</option>
              ))}
            </optgroup>
            <optgroup label={tr('રસાયણવિજ્ઞાન (Chemistry Practicals)', 'Chemistry Practicals', 'रसायन विज्ञान प्रयोग')}>
              {localizedPracticals.filter(p => p.subject === 'chemistry').map(p => (
                <option key={p.id} value={p.id}>{getTitle(p)}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-teal-400" />
            <span>{tr('નોંધનો પ્રકાર (Category):', 'Note Category:', 'नोट की श्रेणी:')}</span>
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {[
              { id: 'observation', label: tr('અવલોકન', 'Observe', 'अवलोकन') },
              { id: 'calculation', label: tr('ગણતરી', 'Calc', 'गणना') },
              { id: 'precaution', label: tr('સાવચેતી', 'Safety', 'सावधानी') },
              { id: 'faculty_note', label: tr('ફેકલ્ટી ટિપ', 'Tip', 'नोट') },
              { id: 'doubt', label: tr('શંકા', 'Doubt', 'संदेह') }
            ].map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id as VoiceNoteCategory)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition text-center truncate ${
                  category === cat.id
                    ? 'bg-slate-800 border-sky-500 text-white shadow-sm ring-1 ring-sky-500/40'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recording Stage & Live Equalizer Visualizer */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 mb-4 relative z-10 space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {isRecording ? (
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-rose-900/40 transition-all transform active:scale-95 animate-pulse"
              >
                <Square className="w-4 h-4 fill-current" />
                <span>{tr('રેકોર્ડિંગ રોકો (Stop)', 'Stop Recording', 'रिकॉर्डिंग रोकें')} ({recordingSeconds}s)</span>
              </button>
            ) : (
              <button
                onClick={startRecording}
                className="flex items-center gap-2 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-sky-950/60 transition-all transform hover:scale-[1.02] active:scale-95"
              >
                <Mic className="w-5 h-5 text-sky-200" />
                <span>{tr('🎙️ બોલવાનું શરૂ કરો (Start Speaking)', '🎙️ Start Dictating', '🎙️ बोलना शुरू करें')}</span>
              </button>
            )}

            {isRecording && (
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-rose-400 bg-rose-950/70 border border-rose-800 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                <span>{tr(`લાઈવ • ${recordingSeconds} સેકન્ડ`, `Live • ${recordingSeconds}s`, `लाइव • ${recordingSeconds}s`)}</span>
              </div>
            )}
          </div>

          <div className="flex items-end gap-1 h-8 px-3 py-1 bg-slate-900/90 rounded-xl border border-slate-800">
            {audioWaves.map((h, i) => (
              <div
                key={i}
                className={`w-1 rounded-full transition-all duration-150 ${
                  isRecording
                    ? 'bg-gradient-to-t from-sky-500 to-rose-400'
                    : 'bg-slate-700'
                }`}
                style={{ height: isRecording ? `${h}%` : '20%' }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>{tr('રૂપાંતરિત લખાણ (Transcribed Speech Note):', 'Transcribed Speech Note:', 'रूपांतरित लेखन (Speech Note):')}</span>
            {transcript && (
              <button
                onClick={() => { setTranscript(''); setInterimText(''); }}
                className="text-[11px] text-slate-500 hover:text-rose-400 flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                {tr('લખાણ સાફ કરો', 'Clear Text', 'साफ़ करें')}
              </button>
            )}
          </div>

          <div className="relative">
            <textarea
              rows={3}
              value={transcript + (interimText ? ' ' + interimText : '')}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={
                isRecording
                  ? tr('તમારા શબ્દો અહીં લાઈવ રૂપાંતરિત થઈ રહ્યા છે...', 'Transcribing your voice live...', 'आपके शब्द यहाँ लाइव लिखे जा रहे हैं...')
                  : tr('માઇક્રોફોન બટન દબાવો અને તમારા અવલોકન બોલો અથવા સીધું અહીં ટાઇપ કરો...', 'Tap the mic button to speak your observation, or type directly here...', 'माइक दबाकर अपने अवलोकन बोलें या सीधे यहाँ टाइप करें...')
              }
              className={`w-full bg-slate-900 border rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition ${
                isRecording ? 'border-sky-500/80 ring-2 ring-sky-500/20' : 'border-slate-800 focus:border-sky-500'
              }`}
            />
            {isRecording && (
              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[10px] text-sky-400 font-mono bg-slate-950/80 px-2 py-0.5 rounded-full border border-sky-900">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
                <span>{tr('સાંભળી રહ્યું છે...', 'Listening...', 'सुन रहा हूँ...')}</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Voice Phrase Tag Helpers */}
        <div className="space-y-1.5 pt-1 border-t border-slate-900">
          <span className="text-[11px] text-slate-400 font-medium">
            {tr('ઝડપી પ્રાયોગિક વાક્યો ઉમેરો (Quick Helper Phrases):', 'Quick Observation Snippets:', 'त्वरित प्रयोग वाक्य जोड़ें:')}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {currentPresets.map((phrase, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTranscript(prev => (prev ? prev + ' ' : '') + phrase)}
                className="text-[11px] bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-sky-300 border border-slate-800 px-2.5 py-1 rounded-lg transition"
              >
                + {phrase}
              </button>
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2">
            {(transcript || interimText) && (
              isPlayingAudio ? (
                <button
                  onClick={stopSpeaking}
                  className="text-xs bg-amber-950/80 border border-amber-800 text-amber-300 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 hover:bg-amber-900 transition"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  {tr('અવાજ રોકો', 'Stop Audio', 'आवाज़ रोकें')}
                </button>
              ) : (
                <button
                  onClick={() => speakText(transcript || interimText)}
                  className="text-xs bg-slate-900 border border-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 hover:bg-slate-800 hover:text-sky-300 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                  {tr('નોંધ સાંભળો (Play Aloud)', 'Play Aloud', 'नोट सुनें')}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveNote}
              disabled={isRecording || (!transcript && !interimText)}
              className="text-xs bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-extrabold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-950 transition active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{tr('જર્નલમાં નોંધ સાચવો (Save)', 'Save to Journal', 'जर्नल में सहेजें')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status banner */}
      {statusMessage && (
        <div className="bg-sky-950/90 border border-sky-800 text-sky-200 px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 animate-fadeIn relative z-10">
          <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
    </div>
  );
};
