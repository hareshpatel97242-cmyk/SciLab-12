import React from 'react';
import { ShieldCheck, X, ExternalLink, Lock, Camera, Mic, Database, Bot } from 'lucide-react';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const standaloneUrl = typeof window !== 'undefined' ? `${window.location.origin}/privacy-policy` : '/privacy-policy';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-950 border border-emerald-700/60 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-100 text-base">
                ગોપનીયતા નીતિ (Privacy Policy) — SciLab 12
              </h2>
              <p className="text-[11px] text-slate-400">
                છેલ્લું અપડેટ: નવેમ્બર ૨૦૨૬ • નિર્માતા: પટેલ જીગર (Patel Jigar)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition"
              title="Play Store માટે અલગ URL પેજ ખોલો"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>પબ્લિક પેજ (/privacy-policy)</span>
            </a>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
          <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-2xl p-4 text-emerald-200">
            <strong>SciLab 12</strong> એ GSEB ધોરણ ૧૨ સાયન્સ (ભૌતિકવિજ્ઞાન અને રસાયણવિજ્ઞાન) ના વિદ્યાર્થીઓ માટે બનાવવામાં આવેલી એક નિઃશુલ્ક શૈક્ષણિક વર્ચ્યુઅલ લેબ એપ્લિકેશન છે. અમે વિદ્યાર્થીઓની ગોપનીયતા (Privacy) ને સર્વોચ્ચ પ્રાથમિકતા આપીએ છીએ.
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-400" />
              ૧. અમે કઈ માહિતી એકત્રિત કરીએ છીએ?
            </h3>
            <p>
              SciLab 12 વાપરવા માટે કોઈ લોગિન, મોબાઇલ નંબર, કે પાસવર્ડની જરૂર નથી. અમે તમારી કોઈપણ અંગત ઓળખ (Personal Identifiable Information) અમારા સર્વર પર સ્ટોર કે વેચાણ કરતા નથી.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              ૨. લોકલ સ્ટોરેજ (તમારા ફોન/બ્રાઉઝરમાં સેવ થતો ડેટા)
            </h3>
            <p>
              તમારી પ્રેક્ટિકલ નોંધપોથી (Journal), બુકમાર્ક કરેલા પ્રયોગો અને અભ્યાસ સ્ટ્રીક (Study Streak) ફક્ત તમારા પોતાના ઉપકરણના બ્રાઉઝર <strong>LocalStorage</strong> માં સુરક્ષિત રહે છે, જે તમે ગમે ત્યારે ડિલીટ કરી શકો છો.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Mic className="w-4 h-4" />
                ૩. માઇક્રોફોન પરમિશન
              </div>
              <p className="text-xs text-slate-400">
                માઇક્રોફોનનો ઉપયોગ ફક્ત જ્યારે તમે 'બોલીને પૂછો' (Voice Input) બટન દબાવો ત્યારે તમારા પ્રશ્નને લખાણમાં ફેરવવા માટે જ થાય છે. કોઈપણ ઓડિયો રેકોર્ડિંગ સર્વર પર સેવ થતું નથી.
              </p>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Camera className="w-4 h-4" />
                ૪. કેમેરા અને ગેલેરી પરમિશન
              </div>
              <p className="text-xs text-slate-400">
                કેમેરા અથવા ગેલેરીનો ઉપયોગ ફક્ત તમે પોતે અપલોડ કરેલા પુસ્તક કે દાખલાના ફોટાનો ઉકેલ મેળવવા માટે થાય છે. ફોટો ક્યાંય પબ્લિશ કે સેવ થતો નથી.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-400" />
              ૫. AI ગુરુ (Google Gemini API) પ્રોસેસિંગ
            </h3>
            <p>
              લાઇવ AI ગુરુ અને પ્રેક્ટિસ ક્વિઝ ફીચર્સમાં તમારા શૈક્ષણિક પ્રશ્નોના જવાબ આપવા માટે Google Gemini API નો સુરક્ષિત સર્વર-સાઇડ ઉપયોગ થાય છે. કૃપા કરીને AI ચેટમાં કોઈ ખાનગી કે સંવેદનશીલ અંગત માહિતી દાખલ કરવી નહીં.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm">
              ૬. બાળકો અને વિદ્યાર્થીઓની સુરક્ષા (Children & Student Safety)
            </h3>
            <p>
              આ એપ્લિકેશન ૧૦૦% શૈક્ષણિક હેતુ માટે છે. તેમાં કોઈ અયોગ્ય સામગ્રી કે થર્ડ-પાર્ટી ટ્રેકિંગ જાહેરાતો નથી.
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-1 text-xs">
            <div className="font-bold text-slate-200">૭. સંપર્ક (Contact Developer):</div>
            <p className="text-slate-400">
              આ ગોપનીયતા નીતિ અંગે કોઈ પ્રશ્ન હોય તો સંપર્ક કરો: <strong className="text-sky-300">પટેલ જીગર (Patel Jigar)</strong> — Email:{' '}
              <a href="mailto:hareshpatel97242@gmail.com" className="text-sky-400 underline">
                hareshpatel97242@gmail.com
              </a>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between gap-3">
          <a
            href={standaloneUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Play Console લિંક: /privacy-policy</span>
          </a>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            બંધ કરો
          </button>
        </div>
      </div>
    </div>
  );
};
