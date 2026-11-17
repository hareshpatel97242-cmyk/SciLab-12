import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X, CheckCircle2, ExternalLink } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean; fullWidth?: boolean }> = ({
  compact = false,
  fullWidth = false,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={`flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-md shadow-emerald-950/50 border border-emerald-400/50 transition cursor-pointer ${
          fullWidth ? 'w-full p-2.5 text-xs' : compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs'
        }`}
        title="SciLab 12 ને મોબાઇલ / કોમ્પ્યુટરમાં PWA એપ તરીકે ઇન્સ્ટોલ કરો"
      >
        {isIOS ? <Smartphone className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
        <span>{fullWidth ? '📲 એપ ઇન્સ્ટોલ કરો (PWA App)' : 'એપ ઇન્સ્ટોલ'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-extrabold text-white">
                  SciLab 12 — PWA એપ ઇન્સ્ટોલ કરો
                </h3>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-emerald-950/40 border border-emerald-800/60 rounded-xl p-3 space-y-1.5 text-xs text-emerald-200">
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>PWA &amp; Service Worker સક્રિય છે</span>
              </div>
              <p className="text-[11px] text-emerald-300/90">
                • manifest.json, ઓફલાઇન Service Worker અને 192×192 / 512×512 PNG આઇકન્સ તૈયાર છે.
              </p>
            </div>

            {isIOS ? (
              <div className="text-xs text-slate-300 leading-relaxed space-y-1.5">
                <p className="font-bold text-white">iPhone / iPad (Safari) માં ઇન્સ્ટોલ કરવા:</p>
                <p>૧. Safari બ્રાઉઝરની નીચે રહેલા <strong>Share</strong> બટન પર ટેપ કરો.</p>
                <p>૨. નીચે સ્ક્રોલ કરીને <strong>Add to Home Screen</strong> પસંદ કરો.</p>
                <p>૩. ઉપર જમણે <strong>Add</strong> દબાવો.</p>
              </div>
            ) : (
              <div className="text-xs text-slate-300 leading-relaxed space-y-1.5">
                <p className="font-bold text-white">Android Chrome / Desktop પર ઇન્સ્ટોલ કરવા:</p>
                <p>૧. જો તમે AI Studio ની પ્રિવ્યૂ વિંડોની અંદર હોવ, તો પહેલા લિંકને <strong>અલગ Chrome ટેબ</strong> માં ખોલો.</p>
                <p>૨. Chrome માં જમણી બાજુ ઉપર <strong>⋮ (૩ ટપકાં)</strong> મેનૂ ખોલો.</p>
                <p>૩. <strong>"Install app"</strong> અથવા <strong>"Add to Home screen"</strong> પર ક્લિક કરો.</p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <a
                href="/manifest.json"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>manifest.json જુઓ</span>
              </a>
              <button
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition cursor-pointer"
              >
                સમજાઈ ગયું
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 border border-amber-400/50 px-3 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md">
      <WifiOff className="w-3.5 h-3.5 animate-pulse shrink-0" />
      <span>ઓફલાઇન મોડ — કેશ કરેલા પ્રયોગો ચાલુ છે</span>
    </div>
  );
};
