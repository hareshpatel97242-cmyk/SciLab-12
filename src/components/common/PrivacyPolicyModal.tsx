import React from 'react';
import { ShieldCheck, X, ExternalLink, Lock, Camera, Mic, Database, Bot } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  if (!isOpen) return null;

  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const standaloneUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/privacy-policy?lang=${language}`
      : `/privacy-policy?lang=${language}`;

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
                {tr('ગોપનીયતા નીતિ (Privacy Policy) — SciLab 12', 'Privacy Policy — SciLab 12', 'गोपनीयता नीति (Privacy Policy) — SciLab 12')}
              </h2>
              <p className="text-[11px] text-slate-400">
                {tr(
                  'છેલ્લું અપડેટ: નવેમ્બર ૨૦૨૬ • નિર્માતા: પટેલ હરેશ (Patel Haresh)',
                  'Last Updated: November 2026 • Creator: Patel Haresh',
                  'अंतिम अपडेट: नवंबर 2026 • निर्माता: पटेल हरेश (Patel Haresh)'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 transition"
              title={tr('અલગ URL પેજ ખોલો', 'Open standalone public page', 'अलग URL पेज खोलें')}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{tr('પબ્લિક પેજ (/privacy-policy)', 'Public Page (/privacy-policy)', 'पब्लिक पेज (/privacy-policy)')}</span>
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
            <strong>SciLab 12</strong>{' '}
            {tr(
              'એ ધોરણ ૧૨ સાયન્સ (ભૌતિકવિજ્ઞાન અને રસાયણવિજ્ઞાન) ના વિદ્યાર્થીઓ માટે બનાવવામાં આવેલી એક નિઃશુલ્ક શૈક્ષણિક વર્ચ્યુઅલ લેબ એપ્લિકેશન છે. અમે વિદ્યાર્થીઓની ગોપનીયતા (Privacy) ને સર્વોચ્ચ પ્રાથમિકતા આપીએ છીએ.',
              'is a free educational virtual science lab application built for Class 12 Physics and Chemistry students. We prioritize student privacy above all else.',
              'कक्षा 12 विज्ञान (भौतिकी और रसायन विज्ञान) के छात्रों के लिए बनाया गया एक निःशुल्क शैक्षिक वर्चुअल लैब एप्लिकेशन है। हम छात्रों की गोपनीयता को सर्वोच्च प्राथमिकता देते हैं।'
            )}
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-400" />
              {tr('૧. અમે કઈ માહિતી એકત્રિત કરીએ છીએ?', '1. What Information Do We Collect?', '1. हम कौन-सी जानकारी एकत्र करते हैं?')}
            </h3>
            <p>
              {tr(
                'SciLab 12 વાપરવા માટે કોઈ લોગિન, મોબાઇલ નંબર, કે પાસવર્ડની જરૂર નથી. અમે તમારી કોઈપણ અંગત ઓળખ (Personal Identifiable Information) અમારા સર્વર પર સ્ટોર કે વેચાણ કરતા નથી.',
                'Using SciLab 12 requires no login, phone number, or password. We do not store, collect, or sell any personally identifiable information on our servers.',
                'SciLab 12 का उपयोग करने के लिए किसी लॉगिन, मोबाइल नंबर या पासवर्ड की आवश्यकता नहीं है। हम आपकी कोई भी व्यक्तिगत जानकारी अपने सर्वर पर संग्रहीत या साझा नहीं करते हैं।'
              )}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" />
              {tr('૨. લોકલ સ્ટોરેજ (તમારા ફોન/બ્રાઉઝરમાં સેવ થતો ડેટા)', '2. Local Storage (Saved Only on Your Device)', '2. लोकल स्टोरेज (केवल आपके डिवाइस पर सहेजा गया डेटा)')}
            </h3>
            <p>
              {tr(
                'તમારી પ્રેક્ટિકલ નોંધપોથી (Journal), બુકમાર્ક કરેલા પ્રયોગો અને અભ્યાસ સ્ટ્રીક ફક્ત તમારા પોતાના ઉપકરણના બ્રાઉઝર LocalStorage માં સુરક્ષિત રહે છે, જે તમે ગમે ત્યારે ડિલીટ કરી શકો છો.',
                'Your practical journal entries, bookmarked experiments, voice notes, and study streak remain strictly inside your own device browser LocalStorage, which you can clear at any time.',
                'आपकी प्रैक्टिकल नोटबुक (Journal), बुकमार्क किए गए प्रयोग और स्टडी स्ट्रीक केवल आपके अपने डिवाइस के ब्राउज़र LocalStorage में सुरक्षित रहते हैं, जिन्हें आप कभी भी हटा सकते हैं।'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Mic className="w-4 h-4" />
                {tr('૩. માઇક્રોફોન પરમિશન', '3. Microphone Permission', '3. माइक्रोफ़ोन अनुमति')}
              </div>
              <p className="text-xs text-slate-400">
                {tr(
                  "માઇક્રોફોનનો ઉપયોગ ફક્ત જ્યારે તમે 'બોલીને પૂછો' (Voice Input) બટન દબાવો ત્યારે તમારા પ્રશ્નને લખાણમાં ફેરવવા માટે જ થાય છે. કોઈપણ ઓડિયો રેકોર્ડિંગ સર્વર પર સેવ થતું નથી.",
                  'The microphone is used only when you actively tap Voice Input to transcribe your science question or voice observation. No audio recordings are stored on servers.',
                  'माइक्रोफ़ोन का उपयोग केवल तब होता है जब आप वॉइस इनपुट बटन दबाकर अपना प्रश्न बोलते हैं। कोई भी ऑडियो रिकॉर्डिंग सर्वर पर सेव नहीं की जाती है।'
                )}
              </p>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-1.5">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Camera className="w-4 h-4" />
                {tr('૪. કેમેરા અને ગેલેરી પરમિશન', '4. Camera & Gallery Access', '4. कैमरा और गैलरी अनुमति')}
              </div>
              <p className="text-xs text-slate-400">
                {tr(
                  'કેમેરા અથવા ગેલેરીનો ઉપયોગ ફક્ત તમે પોતે અપલોડ કરેલા પુસ્તક કે દાખલાના ફોટાનો ઉકેલ મેળવવા માટે થાય છે. ફોટો ક્યાંય પબ્લિશ કે સેવ થતો નથી.',
                  'Camera or image upload is used solely when you attach a textbook problem photo for instant step-by-step solving. Images are never published or archived.',
                  'कैमरा या गैलरी का उपयोग केवल आपके द्वारा अपलोड किए गए पुस्तक के प्रश्न का हल पाने के लिए होता है। कोई भी फ़ोटो सेव या प्रकाशित नहीं होती है।'
                )}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-400" />
              {tr('૫. AI ગુરુ પ્રોસેસિંગ', '5. AI Tutor Processing', '5. AI गुरु प्रोसेसिंग')}
            </h3>
            <p>
              {tr(
                'લાઇવ AI ગુરુ અને પ્રેક્ટિસ ક્વિઝ ફીચર્સમાં તમારા શૈક્ષણિક પ્રશ્નોના જવાબ આપવા માટે સુરક્ષિત સર્વર-સાઇડ મોડેલ API નો ઉપયોગ થાય છે. કૃપા કરીને AI ચેટમાં કોઈ ખાનગી કે સંવેદનશીલ અંગત માહિતી દાખલ કરવી નહીં.',
                'The Live AI Tutor and Practice Quiz features use secure server-side processing strictly to answer educational science queries. Please avoid entering private or sensitive personal details in chat.',
                'लाइव AI गुरु और प्रैक्टिस क्विज़ सुविधाओं में आपके शैक्षिक प्रश्नों के उत्तर देने के लिए सुरक्षित सर्वर-साइड प्रोसेसिंग का उपयोग होता है। कृपया चैट में कोई निजी या संवेदनशील जानकारी न डालें।'
              )}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold text-white text-sm">
              {tr('૬. બાળકો અને વિદ્યાર્થીઓની સુરક્ષા (Student Safety)', '6. Student & Youth Safety', '6. छात्रों और बच्चों की सुरक्षा')}
            </h3>
            <p>
              {tr(
                'આ એપ્લિકેશન ૧૦૦% શૈક્ષણિક હેતુ માટે છે. તેમાં કોઈ અયોગ્ય સામગ્રી કે થર્ડ-પાર્ટી ટ્રેકિંગ જાહેરાતો નથી.',
                'This application is 100% educational, containing zero inappropriate content and zero third-party ad tracking.',
                'यह एप्लिकेशन 100% शैक्षिक उद्देश्य के लिए है। इसमें कोई अनुचित सामग्री या थर्ड-पार्टी ट्रैकिंग विज्ञापन नहीं हैं।'
              )}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-1 text-xs">
            <div className="font-bold text-slate-200">{tr('૭. સંપર્ક (Contact Developer):', '7. Contact Developer:', '7. डेवलपर संपर्क (Contact):')}</div>
            <p className="text-slate-400">
              {tr('આ ગોપનીયતા નીતિ અંગે કોઈ પ્રશ્ન હોય તો સંપર્ક કરો: ', 'For privacy questions, please contact: ', 'इस गोपनीयता नीति से संबंधित किसी भी प्रश्न के लिए संपर्क करें: ')}
              <strong className="text-sky-300">{tr('પટેલ હરેશ (Patel Haresh)', 'Patel Haresh', 'पटेल हरेश (Patel Haresh)')}</strong> — Email:{' '}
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
            <span>{tr('સંપૂર્ણ લિંક: /privacy-policy', 'Standalone Link: /privacy-policy', 'सीधा लिंक: /privacy-policy')}</span>
          </a>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition cursor-pointer"
          >
            {tr('બંધ કરો', 'Close', 'बंद करें')}
          </button>
        </div>
      </div>
    </div>
  );
};
