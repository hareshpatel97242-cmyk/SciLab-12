import React, { useState } from 'react';
import { Download, Code2, Check, Copy, Sparkles, Smartphone, FileCode2 } from 'lucide-react';
import { generateStandaloneOhmsLawHTML, generateStandaloneTitrationHTML } from '../../utils/htmlExporter';

interface OfflineExporterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OfflineExporterModal: React.FC<OfflineExporterModalProps> = ({ isOpen, onClose }) => {
  const [selectedExp, setSelectedExp] = useState<'physics_master' | 'titration' | 'ohms'>('physics_master');
  const [copied, setCopied] = useState<boolean>(false);
  const [titrationHtml, setTitrationHtml] = useState<string>('');
  const [physicsMasterHtml, setPhysicsMasterHtml] = useState<string>('');

  React.useEffect(() => {
    if (isOpen) {
      fetch('/titration_experiment_standalone.html')
        .then(res => res.text())
        .then(text => {
          if (text && text.length > 500) setTitrationHtml(text);
        })
        .catch(() => {});

      fetch('/physics_master_lab.html')
        .then(res => res.text())
        .then(text => {
          if (text && text.length > 500) setPhysicsMasterHtml(text);
        })
        .catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const htmlCode = selectedExp === 'physics_master'
    ? (physicsMasterHtml || '<!-- Physics Master Lab Loading... -->')
    : selectedExp === 'titration'
    ? (titrationHtml || generateStandaloneTitrationHTML())
    : generateStandaloneOhmsLawHTML();

  const handleDownload = () => {
    if (selectedExp === 'physics_master') {
      const a = document.createElement('a');
      a.href = '/physics_master_lab.html';
      a.download = 'Physics_Practical_Master_Lab_Class12.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    if (selectedExp === 'titration') {
      const a = document.createElement('a');
      a.href = '/titration_experiment_standalone.html';
      a.download = 'SciLab12_Titration_Lab_Suite_GSEB.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    const blob = new Blob([htmlCode], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SciLab12_Ohms_Law_GSEB.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(htmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-emerald-400 to-sky-500 shadow-md flex items-center justify-center overflow-hidden shrink-0">
              <img
                src="/logo.png"
                alt="SciLab 12"
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                સ્વાયત્ત Single-File HTML ડાઉનલોડ (ઓફલાઇન વર્ઝન)
              </h3>
              <p className="text-xs text-slate-400">
                કોઈપણ ઇન્ટરનેટ વગર સીધું જ મોબાઇલ બ્રાઉઝરમાં ચલાવવા માટે
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white font-bold bg-slate-800 p-1.5 rounded-lg text-sm"
          >
            ✕
          </button>
        </div>

        {/* Experiment Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={() => setSelectedExp('physics_master')}
            className={`p-3 rounded-2xl border text-left transition ${
              selectedExp === 'physics_master'
                ? 'bg-sky-950/90 border-sky-500 ring-1 ring-sky-400/40 text-sky-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <div className="font-bold text-xs flex items-center gap-1">
              <span>⚡</span> ફિઝિક્સ માસ્ટર લેબ
            </div>
            <div className="text-[10px] opacity-80 mt-1">દ્વૈત પ્રકૃતિ, પરમાણુ, ન્યુક્લિયસ, ડાયોડ</div>
          </button>

          <button
            onClick={() => setSelectedExp('titration')}
            className={`p-3 rounded-2xl border text-left transition ${
              selectedExp === 'titration'
                ? 'bg-pink-950/90 border-pink-500 ring-1 ring-pink-400/40 text-pink-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <div className="font-bold text-xs flex items-center gap-1">
              <span>🧪</span> કેમિસ્ટ્રી ટાઇટ્રેશન
            </div>
            <div className="text-[10px] opacity-80 mt-1">બ્યુરેટ, પીપેટ, સૂચક અને કલર ચેન્જ</div>
          </button>

          <button
            onClick={() => setSelectedExp('ohms')}
            className={`p-3 rounded-2xl border text-left transition ${
              selectedExp === 'ohms'
                ? 'bg-emerald-950/90 border-emerald-500 ring-1 ring-emerald-400/40 text-emerald-200'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
            }`}
          >
            <div className="font-bold text-xs flex items-center gap-1">
              <span>🔌</span> ઓહ્મનો નિયમ
            </div>
            <div className="text-[10px] opacity-80 mt-1">પરિપથ વાયરિંગ & V-I આલેખ</div>
          </button>
        </div>

        {/* Code Preview Box */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>સંપૂર્ણ Single-File HTML / CSS / JS કોડ:</span>
            <span className="font-mono text-emerald-400">~{Math.round(htmlCode.length / 1024)} KB</span>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 h-48 overflow-y-auto font-mono text-xs text-slate-300">
            <pre className="whitespace-pre-wrap">{htmlCode.slice(0, 1200)} ... [સંપૂર્ણ સ્વાયત્ત કોડ]</pre>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <button
            onClick={handleCopy}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'કોપી થઈ ગયું!' : 'કોડ કોપી કરો'}
          </button>

          <button
            onClick={handleDownload}
            className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-2 transition shadow-lg"
          >
            <Download className="w-4 h-4" />
            .html ફાઈલ ડાઉનલોડ કરો
          </button>
        </div>
      </div>
    </div>
  );
};
