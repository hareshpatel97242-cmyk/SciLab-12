import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X, CheckCircle2, ExternalLink } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../../hooks/usePWAInstall';
import { useLanguage } from '../../context/LanguageContext';

export const PWAInstallButton: React.FC<{ compact?: boolean; fullWidth?: boolean }> = ({
  compact = false,
  fullWidth = false,
}) => {
  const { t, language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;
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
        title={t.pwaInstallFull}
      >
        {isIOS ? <Smartphone className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
        <span>{fullWidth ? t.pwaInstallFull : t.pwaInstallShort}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-extrabold text-white">
                  {tr('SciLab 12 — PWA એપ ઇન્સ્ટોલ કરો', 'SciLab 12 — Install PWA App', 'SciLab 12 — PWA ऐप इंस्टॉल करें')}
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
                <span>{tr('PWA & Service Worker સક્રિય છે', 'PWA & Service Worker Active', 'PWA और Service Worker सक्रिय हैं')}</span>
              </div>
              <p className="text-[11px] text-emerald-300/90">
                {tr(
                  '• manifest.json, ઓફલાઇન Service Worker અને 192×192 / 512×512 PNG આઇકન્સ તૈયાર છે.',
                  '• manifest.json, offline Service Worker, and 192×192 / 512×512 PNG icons are ready.',
                  '• manifest.json, ऑफलाइन Service Worker और 192×192 / 512×512 PNG आइकन तैयार हैं।'
                )}
              </p>
            </div>

            {isIOS ? (
              <div className="text-xs text-slate-300 leading-relaxed space-y-1.5">
                <p className="font-bold text-white">{tr('iPhone / iPad (Safari) માં ઇન્સ્ટોલ કરવા:', 'To install on iPhone / iPad (Safari):', 'iPhone / iPad (Safari) पर इंस्टॉल करने के लिए:')}</p>
                <p>{tr('૧. Safari બ્રાઉઝરની નીચે રહેલા ', '1. Tap the ', '1. Safari ब्राउज़र के नीचे दिए गए ')}<strong>Share</strong>{tr(' બટન પર ટેપ કરો.', ' button at the bottom of Safari.', ' बटन पर टैप करें।')}</p>
                <p>{tr('૨. નીચે સ્ક્રોલ કરીને ', '2. Scroll down and select ', '2. नीचे स्क्रॉल करके ')}<strong>Add to Home Screen</strong>{tr(' પસંદ કરો.', '.', ' चुनें।')}</p>
                <p>{tr('૩. ઉપર જમણે ', '3. Tap ', '3. ऊपर दाईं ओर ')}<strong>Add</strong>{tr(' દબાવો.', ' in the top-right corner.', ' दबाएँ।')}</p>
              </div>
            ) : (
              <div className="text-xs text-slate-300 leading-relaxed space-y-1.5">
                <p className="font-bold text-white">{tr('Android Chrome / Desktop પર ઇન્સ્ટોલ કરવા:', 'To install on Android Chrome / Desktop:', 'Android Chrome / Desktop पर इंस्टॉल करने के लिए:')}</p>
                <p>{tr('૧. જો તમે પ્રિવ્યૂ વિંડોની અંદર હોવ, તો પહેલા લિંકને ', '1. Open the app in a ', '1. यदि आप प्रीव्यू विंडो में हैं, तो पहले लिंक को ')}<strong>{tr('અલગ Chrome ટેબ', 'dedicated browser tab', 'अलग Chrome टैब')}</strong>{tr(' માં ખોલો.', ' if inside an embedded preview.', ' में खोलें।')}</p>
                <p>{tr('૨. Chrome માં જમણી બાજુ ઉપર ', '2. Open the top-right ', '2. Chrome में ऊपर दाईं ओर ')}<strong>⋮</strong>{tr(' મેનૂ ખોલો.', ' menu in Chrome.', ' मेनू खोलें।')}</p>
                <p>{tr('૩. ', '3. Click ', '3. ')}<strong>"Install app"</strong>{tr(' અથવા ', ' or ', ' या ')}<strong>"Add to Home screen"</strong>{tr(' પર ક્લિક કરો.', '.', ' पर क्लिक करें।')}</p>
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
                <span>{tr('manifest.json જુઓ', 'View manifest.json', 'manifest.json देखें')}</span>
              </a>
              <button
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition cursor-pointer"
              >
                {tr('સમજાઈ ગયું', 'Got It', 'समझ गया')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const { t } = useLanguage();
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 border border-amber-400/50 px-3 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md">
      <WifiOff className="w-3.5 h-3.5 animate-pulse shrink-0" />
      <span>{t.offlineBanner}</span>
    </div>
  );
};
