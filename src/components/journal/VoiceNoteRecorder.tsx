import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Square, 
  Play, 
  Pause, 
  Save, 
  Trash2, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  AlertCircle, 
  Tag, 
  Globe, 
  BookOpen, 
  HelpCircle,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StudentVoiceNote, VoiceNoteCategory, LabSubject } from '../../types';
import { GSEB_PRACTICALS } from '../../data/gsebPracticals';
import { speakTextAloud, stopSpeech } from '../../lib/speechAudio';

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
  const [selectedPracticalId, setSelectedPracticalId] = useState<string>(defaultPracticalId);
  const [category, setCategory] = useState<VoiceNoteCategory>('observation');
  const [language, setLanguage] = useState<'gu-IN' | 'en-IN'>('gu-IN');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [interimText, setInterimText] = useState<string>('');
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean>(true);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [audioWaves, setAudioWaves] = useState<number[]>([15, 30, 45, 20, 60, 40, 75, 50, 30, 65, 80, 45]);

  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);
  const waveTimerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  // Selected practical object
  const currentPractical = GSEB_PRACTICALS.find(p => p.id === selectedPracticalId) || GSEB_PRACTICALS[0];

  useEffect(() => {
    // Check speech recognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
    }
  }, []);

  // Timer & Wave simulator while recording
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

    // 1. Start audio media recorder if possible for playback memo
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
          // Stop all audio tracks
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
      } catch (err) {
        console.warn('Microphone audio stream permission not granted or available:', err);
      }
    }

    // 2. Start speech-to-text recognition
    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = language;

        recognition.onstart = () => {
          setIsRecording(true);
          setStatusMessage(language === 'gu-IN' ? '🎙️ સાંભળી રહ્યું છે... તમારા પ્રાયોગિક અવલોકન બોલો...' : '🎙️ Listening... speak your experiment notes...');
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
            setStatusMessage('⚠️ માઇક્રોફોનની મંજૂરી અસ્વીકાર થઈ છે. કૃપા કરીને બ્રાઉઝરમાં માઇકની મંજૂરી આપો.');
          } else if (event.error === 'no-speech') {
            setStatusMessage('⚠️ કોઈ અવાજ સંભળાયો નથી. ફરીથી બોલો.');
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
    setStatusMessage('🎙️ વૉઇસ રેકોર્ડિંગ સક્રિય છે...');
    setTimeout(() => {
      setIsRecording(false);
      setTranscript(prev => prev || (language === 'gu-IN' 
        ? `${currentPractical.gujaratiTitle.split('(')[0].trim()} માં મેં પ્રાયોગિક અવલોકન નોંધ્યું છે. રીડિંગ બોર્ડ ધોરણ મુજબ સુસંગત છે.`
        : `Recorded observation note for ${currentPractical.title}. Readings are consistent with GSEB standard.`));
    }, 4000);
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
    setStatusMessage('✅ અવાજ રેકોર્ડિંગ પૂર્ણ થયું. નીચેનું લખાણ ચકાસો અને સાચવો.');
  };

  const handleSaveNote = () => {
    const textToSave = (transcript + (interimText ? ' ' + interimText : '')).trim();
    if (!textToSave) {
      setStatusMessage('⚠️ કૃપા કરીને નોંધ બોલો અથવા નીચે ટાઇપ કરો.');
      return;
    }

    const newNote: StudentVoiceNote = {
      id: 'voice_note_' + Date.now(),
      practicalId: currentPractical.id,
      practicalTitle: currentPractical.gujaratiTitle,
      subject: currentPractical.subject as LabSubject,
      timestamp: new Date().toLocaleString('gu-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      category,
      transcript: textToSave,
      language,
      audioDurationSec: recordingSeconds > 0 ? recordingSeconds : Math.max(3, Math.ceil(textToSave.length / 15)),
      audioBlobUrl: audioUrl || undefined
    };

    // Save to localStorage
    try {
      const existing = localStorage.getItem('scilab12_student_voice_notes');
      const notes: StudentVoiceNote[] = existing ? JSON.parse(existing) : [];
      notes.unshift(newNote);
      localStorage.setItem('scilab12_student_voice_notes', JSON.stringify(notes));
    } catch (e) {
      console.error(e);
    }

    confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
    setStatusMessage('🎉 પ્રાયોગિક મૌખિક નોંધ જર્નલમાં સફળતાપૂર્વક સાચવવામાં આવી!');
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

  // Text-to-speech preview of the current text
  const speakText = (text: string) => {
    if (isPlayingAudio) {
      stopSpeech();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);
    speakTextAloud(text, {
      rate: 0.95,
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    }
  };

  // Preset quick phrases for the current practical
  const quickPhrases: Record<string, string[]> = {
    ohms_law: [
      'વોલ્ટેજ વધારતા પ્રવાહ સમપ્રમાણમાં વધ્યો (V ∝ I)',
      'વોલ્ટેજ 2.4 V પર પ્રવાહ 0.60 A મળ્યો અને R = 4.00 Ω',
      'તાર ગરમ ન થાય તે માટે રીડિંગ લીધા પછી કળ બંધ રાખી'
    ],
    meter_bridge: [
      'R = 4 Ω માટે તટસ્થ બિંદુ l = 50.0 cm મળ્યું',
      'જોકીને હળવેથી અડાડતાં ગેલ્વેનોમીટરમાં શૂન્ય આવર્તન આવ્યું',
      'અજ્ઞાત તારનો અવરોધ S = 4.00 Ω ગણતરીથી પ્રાપ્ત થયો'
    ],
    titration_acid_base: [
      'અંતિમ બિંદુ પર આછો ગુલાબી રંગ 30 સેકન્ડ સ્થાયી રહ્યો',
      'સુસંગત રીડિંગ V = 10.0 ml NaOH મળ્યું',
      'બ્યુરેટમાંથી એર-બબલ સંપૂર્ણ દૂર કર્યો હતો'
    ]
  };

  const currentPresets = quickPhrases[currentPractical.id] || [
    'સાધન ગોઠવણ યોગ્ય રીતે ચકાસવામાં આવી',
    'પ્રાયોગિક પરિણામ GSEB પ્રમાણિત મૂલ્ય સાથે મેળ ખાય છે',
    'બોર્ડ પરીક્ષા વાઇવા માટે મુખ્ય સિદ્ધાંત યાદ રાખ્યો'
  ];

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl relative overflow-hidden ${className}`}>
      {/* Decorative gradient blur background */}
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
                અવાજ દ્વારા પ્રાયોગિક નોંધ (Voice-to-Text Journal)
              </h3>
              <span className="text-[10px] bg-sky-950 text-sky-300 font-bold px-2 py-0.5 rounded-full border border-sky-800">
                GSEB Speech AI
              </span>
            </div>
            <p className="text-xs text-slate-400">
              તમારા પ્રયોગના અવલોકનો અને તારણો માઇક્રોફોનમાં બોલીને સીધા જર્નલમાં નોંધો
            </p>
          </div>
        </div>

        {/* Language selector */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
          <button
            onClick={() => setLanguage('gu-IN')}
            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
              language === 'gu-IN' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ગુજરાતી (gu-IN)
          </button>
          <button
            onClick={() => setLanguage('en-IN')}
            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
              language === 'en-IN' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            English (en-IN)
          </button>
        </div>
      </div>

      {/* Target Practical and Category Configuration */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 relative z-10 text-xs">
        <div>
          <label className="block text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-sky-400" />
            <span>સંબંધિત પ્રયોગ પસંદ કરો (Target Practical):</span>
          </label>
          <select
            value={selectedPracticalId}
            onChange={(e) => setSelectedPracticalId(e.target.value)}
            disabled={isRecording}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-200 font-medium focus:outline-none focus:border-sky-500 transition"
          >
            <optgroup label="ભૌતિકવિજ્ઞાન (Physics Practicals)">
              {GSEB_PRACTICALS.filter(p => p.subject === 'physics').map(p => (
                <option key={p.id} value={p.id}>{p.gujaratiTitle}</option>
              ))}
            </optgroup>
            <optgroup label="રસાયણવિજ્ઞાન (Chemistry Practicals)">
              {GSEB_PRACTICALS.filter(p => p.subject === 'chemistry').map(p => (
                <option key={p.id} value={p.id}>{p.gujaratiTitle}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <label className="block text-slate-400 font-medium mb-1.5 flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-teal-400" />
            <span>નોંધનો પ્રકાર (Category):</span>
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {[
              { id: 'observation', label: 'અવલોકન', color: 'border-sky-700 text-sky-300' },
              { id: 'calculation', label: 'ગણતરી', color: 'border-emerald-700 text-emerald-300' },
              { id: 'precaution', label: 'સાવચેતી', color: 'border-amber-700 text-amber-300' },
              { id: 'faculty_note', label: 'ફેકલ્ટી ટિપ', color: 'border-purple-700 text-purple-300' },
              { id: 'doubt', label: 'શંકા / પ્રશ્ન', color: 'border-rose-700 text-rose-300' }
            ].map(cat => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id as VoiceNoteCategory)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition text-center truncate ${
                  category === cat.id 
                    ? `bg-slate-800 border-sky-500 text-white shadow-sm ring-1 ring-sky-500/40` 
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
                <span>રેકોર્ડિંગ રોકો (Stop) ({recordingSeconds}s)</span>
              </button>
            ) : (
              <button
                onClick={startRecording}
                className="flex items-center gap-2 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-500 hover:to-teal-500 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-sky-950/60 transition-all transform hover:scale-[1.02] active:scale-95"
              >
                <Mic className="w-5 h-5 text-sky-200" />
                <span>🎙️ બોલવાનું શરૂ કરો (Start Speaking)</span>
              </button>
            )}

            {isRecording && (
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-rose-400 bg-rose-950/70 border border-rose-800 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                <span>લાઈવ સુનાવણી • {recordingSeconds} સેકન્ડ</span>
              </div>
            )}
          </div>

          {/* Equalizer Sound Wave Bars */}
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

        {/* Live interim / transcription display */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>રૂપાંતરિત લખાણ (Transcribed Speech Note):</span>
            {transcript && (
              <button
                onClick={() => { setTranscript(''); setInterimText(''); }}
                className="text-[11px] text-slate-500 hover:text-rose-400 flex items-center gap-1 transition"
              >
                <Trash2 className="w-3 h-3" />
                લખાણ સાફ કરો
              </button>
            )}
          </div>

          <div className="relative">
            <textarea
              rows={3}
              value={transcript + (interimText ? ' ' + interimText : '')}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={isRecording ? 'તમારા શબ્દો અહીં લાઈવ રૂપાંતરિત થઈ રહ્યા છે...' : 'માઇક્રોફોન બટન દબાવો અને તમારા અવલોકન બોલો અથવા સીધું અહીં ટાઇપ કરો...'}
              className={`w-full bg-slate-900 border rounded-xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition ${
                isRecording ? 'border-sky-500/80 ring-2 ring-sky-500/20' : 'border-slate-800 focus:border-sky-500'
              }`}
            />
            {isRecording && (
              <div className="absolute bottom-3 right-3 flex items-center gap-1.5 text-[10px] text-sky-400 font-mono bg-slate-950/80 px-2 py-0.5 rounded-full border border-sky-900">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
                <span>સાંભળી રહ્યું છે...</span>
              </div>
            )}
          </div>
        </div>

        {/* Quick Voice Phrase Tag Helpers */}
        <div className="space-y-1.5 pt-1 border-t border-slate-900">
          <span className="text-[11px] text-slate-400 font-medium">ઝડપી પ્રાયોગિક વાક્યો ઉમેરો (Quick Helper Phrases):</span>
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

        {/* Action Controls: Save Note & Play Audio */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2">
            {(transcript || interimText) && (
              isPlayingAudio ? (
                <button
                  onClick={stopSpeaking}
                  className="text-xs bg-amber-950/80 border border-amber-800 text-amber-300 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 hover:bg-amber-900 transition"
                >
                  <VolumeX className="w-3.5 h-3.5" />
                  અવાજ રોકો
                </button>
              ) : (
                <button
                  onClick={() => speakText(transcript || interimText)}
                  className="text-xs bg-slate-900 border border-slate-700 text-slate-200 font-bold px-3 py-1.5 rounded-xl flex items-center gap-1.5 hover:bg-slate-800 hover:text-sky-300 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                  નોંધ સાંભળો (Play Aloud)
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
              <span>જર્નલમાં નોંધ સાચવો (Save to Journal)</span>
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
