/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Trophy, 
  X, 
  Presentation, 
  Video, 
  UserCheck, 
  Printer, 
  Download, 
  Sparkles, 
  Mic, 
  FlaskConical, 
  Atom, 
  FileText, 
  CheckCircle2, 
  ExternalLink,
  ChevronRight,
  Play,
  RotateCcw,
  Copy,
  Check
} from 'lucide-react';

interface HackathonPitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: string) => void;
}

export const HackathonPitchModal: React.FC<HackathonPitchModalProps> = ({
  isOpen,
  onClose,
  onNavigateToTab
}) => {
  const [activeTab, setActiveTab] = useState<'ppt' | 'video' | 'solo'>('ppt');
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);

  if (!isOpen) return null;

  // PPT Print & PDF Download Handler
  const handlePrintPPT = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="gu">
      <head>
        <meta charset="UTF-8">
        <title>SciLab 12 - Smart India & Smart Gujarat Hackathon Pitch Deck</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Hind+Vadodara:wght@400;600;700&display=swap');
          body { font-family: 'Hind Vadodara', sans-serif; background: #fff; color: #0f172a; padding: 20px; line-height: 1.5; }
          .slide { page-break-after: always; min-height: 90vh; border: 3px solid #0284c7; border-radius: 20px; padding: 35px; margin-bottom: 30px; position: relative; background: #fafafa; }
          .slide-header { border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .slide-title { font-size: 24px; font-weight: 700; color: #0369a1; }
          .slide-badge { background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 20px; font-weight: 600; font-size: 13px; }
          .content-box { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 18px; margin-bottom: 15px; }
          h3 { font-size: 18px; color: #0f172a; margin-top: 0; }
          p, li { font-size: 14px; color: #334155; }
          .highlight { color: #d97706; font-weight: 700; }
          .footer { position: absolute; bottom: 20px; left: 35px; right: 35px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        </style>
      </head>
      <body>

        <!-- SLIDE 1 -->
        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">સ્લાઇડ ૧: સમસ્યા (Problem Statement)</div>
            <div class="slide-badge">Smart India & Smart Gujarat Hackathon</div>
          </div>
          <div class="content-box">
            <h3>ગ્રામીણ અને સરકારી શાળાઓમાં વિજ્ઞાન પ્રાયોગિક શિક્ષણનું સંકટ</h3>
            <ul>
              <li><strong>સાધનો અને કેમિકલ્સની તીવ્ર અછત:</strong> ૭૦% થી વધુ સરકારી અને અર્ધ-શહેરી શાળાઓમાં ભૌતિકવિજ્ઞાનના મોંઘા સાધનો (મીટર બ્રિજ, પોટેન્શિયોમીટર, સ્પેક્ટ્રોમીટર) અને રસાયણવિજ્ઞાનના કેમિકલ્સ ઉપલબ્ધ હોતા નથી.</li>
              <li><strong>સુરક્ષા જોખમો અને તૂટફૂટ:</strong> એસિડ-બેઇઝ ટાઇટ્રેશન અને કાચના સાધનો તૂટવાના ભયથી વિદ્યાર્થીઓ જાતે પ્રયોગ કરી શકતા નથી.</li>
              <li><strong>માતૃભાષામાં ડિજિટલ લેબનો અભાવ:</strong> હાલના મોટાભાગના વર્ચ્યુઅલ લેબ ટૂલ્સ માત્ર અંગ્રેજીમાં છે, જેનાથી ગુજરાતી માધ્યમના લાખો વિદ્યાર્થીઓ વંચિત રહી જાય છે.</li>
              <li><strong>ગોખણપટ્ટી આધારિત અભ્યાસ:</strong> સાધનો વગર વિદ્યાર્થીઓ રીડિંગ્સ અને કોષ્ટકો ગોખી નાખે છે જેથી બોર્ડ પ્રેક્ટિકલ પરીક્ષામાં ત્રુટિ થાય છે.</li>
            </ul>
          </div>
          <div class="footer">
            <span>SciLab 12 • Smart Education Innovation</span>
            <span>નિર્માતા: પટેલ જીગર (Solo Innovator)</span>
          </div>
        </div>

        <!-- SLIDE 2 -->
        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">સ્લાઇડ ૨: ઉકેલ (Proposed Solution - SciLab 12)</div>
            <div class="slide-badge">Zero Cost Virtual Science Lab</div>
          </div>
          <div class="content-box">
            <h3>SciLab 12: શૂન્ય ખર્ચે સ્માર્ટફોન પર સંપૂર્ણ આભાસી વિજ્ઞાન લેબ</h3>
            <ul>
              <li><strong>૧૦૦% વાસ્તવિક સિમ્યુલેશન:</strong> ઓહ્મનો નિયમ, મીટર બ્રિજ વાયરિંગ, એસિડ-બેઇઝ ટાઇટ્રેશન (ગુલાબી રંગ પરિવર્તન), અને ફોટોઇલેક્ટ્રિક ચેમ્બર.</li>
              <li><strong>ઓફલાઇન કાર્યક્ષમતા:</strong> કોઈપણ મોંઘા લેપટોપ વગર વિદ્યાર્થી પોતાના સાદા Android / OPPO સ્માર્ટફોન પર ઓફલાઇન પ્રયોગ કરી શકે છે.</li>
              <li><strong>સ્વયંસંચાલિત ગણતરી અને ત્રુટિ શોધક:</strong> રીડિંગ્સ ઉમેરતાં જ મોલારિટી, અવરોધ અને ગ્રાફ લાઈવ પ્લોટ થાય છે.</li>
              <li><strong>સ્કૂલ સ્ટાન્ડર્ડ PDF જર્નલ:</strong> એક ક્લિકથી વિદ્યાર્થીની સહી અને અવલોકન કોઠા સાથે બોર્ડ માન્ય લેબ રેકોર્ડ PDF જનરેટ થાય છે.</li>
            </ul>
          </div>
          <div class="footer">
            <span>SciLab 12 • Smart Education Innovation</span>
            <span>નિર્માતા: પટેલ જીગર (Solo Innovator)</span>
          </div>
        </div>

        <!-- SLIDE 3 -->
        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">સ્લાઇડ ૩: નવીનતા અને ટેકનોલોજી (Innovation & Architecture)</div>
            <div class="slide-badge">AI Powered & Gujarati Vernacular</div>
          </div>
          <div class="content-box">
            <h3>વિશ્વની પ્રથમ ગુજરાતી ૨-વે AI સાયન્સ ટ્યુટર સિસ્ટમ</h3>
            <ul>
              <li><strong>ગુજરાતી વૉઇસ AI ટ્યુટર (Google Gemini AI + Web Speech):</strong> વિદ્યાર્થી ગુજરાતીમાં બોલીને પ્રશ્ન પૂછે છે અને AI શાંત શિક્ષકના અવાજમાં ગુજરાતીમાં બોલીને વિજ્ઞાન સિદ્ધાંત સમજાવે છે.</li>
              <li><strong>કેમેરાથી ચોપડીના દાખલા સ્કેનિંગ:</strong> પુસ્તકનો ફોટો પાડીને અપલોડ કરતાં જ AI તાત્કાલિક ડાઉટ સોલ્વ કરી આપે છે.</li>
              <li><strong>હાઇપર-રિયાલિસ્ટિક ફિઝિક્સ એન્જિન:</strong> ફોટોઇલેક્ટ્રિક ચેમ્બરમાં આપાત પ્રકાશની તરંગલંબાઈ (રંગ) બદલાય છે અને કેથોડમાંથી ઇલેક્ટ્રોન હવામાં ઊડતા જોઈ શકાય છે.</li>
              <li><strong>ડિજિટલ લોજિક ગેટ્સ & રેડિયોએક્ટિવ ક્ષય:</strong> લાઈવ LED સ્વિચિંગ અને ૪૦૦ અણુઓનું ક્ષય પામવાનું જીવંત એનિમેશન.</li>
            </ul>
          </div>
          <div class="footer">
            <span>SciLab 12 • Smart Education Innovation</span>
            <span>નિર્માતા: પટેલ જીગર (Solo Innovator)</span>
          </div>
        </div>

        <!-- SLIDE 4 -->
        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">સ્લાઇડ ૪: સામાજિક પ્રભાવ & સ્કેલેબિલિટી (Social Impact & Future)</div>
            <div class="slide-badge">SSIP 2.0 & National Deployment Ready</div>
          </div>
          <div class="content-box">
            <h3>ગુજરાત અને ભારતના લાખો વિદ્યાર્થીઓ માટે ક્રાંતિ</h3>
            <ul>
              <li><strong>૫,૦૦,૦૦૦+ વિદ્યાર્થીઓ સુધી પહોંચ:</strong> ગુજરાતના ધોરણ ૧૧-૧૨ વિજ્ઞાન પ્રવાહના લાખો વિદ્યાર્થીઓ વિનામૂલ્યે પ્રેક્ટિકલ કરી શકશે.</li>
              <li><strong>સરકારી ખર્ચમાં કરોડોની બચત:</strong> દરેક શાળામાં લાખો રૂપિયાની લેબ બનાવવાના બદલે સ્માર્ટ ક્લાસરૂમ કે મોબાઇલ વડે લેબ સુવિધા ઉપલબ્ધ થશે.</li>
              <li><strong>SSIP 2.0 ગુજરાત સરકાર સહયોગ:</strong> શિક્ષણ વિભાગના સમર્થનથી ગુજરાતની તમામ સરકારી અને ગ્રાન્ટેડ શાળાઓમાં સત્તાવાર સ્થાપના થઈ શકે છે.</li>
              <li><strong>રાષ્ટ્રીય શિક્ષણ નીતિ (NEP 2020) સુસંગત:</strong> માતૃભાષામાં પ્રાયોગિક શિક્ષણના લક્ષ્યને પરિપૂર્ણ કરે છે.</li>
            </ul>
          </div>
          <div class="footer">
            <span>SciLab 12 • Smart Education Innovation</span>
            <span>નિર્માતા: પટેલ જીગર (Solo Innovator)</span>
          </div>
        </div>

      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

  const copyVideoScript = () => {
    const text = `
૧-૨ મિનિટ વિડીયો ડેમો સ્ક્રિપ્ટ (SciLab 12 - Hackathon Demo Script):

[00:00 - 00:25] AI વૉઇસ ટ્યુટર ગુજરાતી ડેમો:
- સ્પીકર: "નમસ્તે, આ છે SciLab 12 - ગુજરાતની પ્રથમ ગુજરાતી વર્ચ્યુઅલ સાયન્સ લેબ."
- ક્રિયા: માઇક્રોફોન બટન દબાવો અને ગુજરાતીમાં બોલો: "ઓહ્મનો નિયમ સમજાવો અને V-I આલેખ પરથી અવરોધ કેવી રીતે શોધાય?"
- પરિણામ: AI શાંત શિક્ષકના અવાજમાં ગુજરાતીમાં બોલીને સમજાવે છે.

[00:25 - 00:50] રસાયણવિજ્ઞાન ટાઇટ્રેશન લેબ ડેમો:
- સ્પીકર: "હવે જોઈએ કેમેસ્ટ્રીમાં એસિડ-બેઇઝ ટાઇટ્રેશન."
- ક્રિયા: બ્યુરેટ સ્ટેન્ડ પર સ્ટોપકોક ખોલો, ટીપું ટીપું ફ્લાસ્કમાં પડે છે.
- પરિણામ: અંતિમ બિંદુએ દ્રાવણનો રંગ રંગહીનમાંથી આછો ગુલાબી થાય છે અને તાત્કાલિક સાંદ્રતાની ગણતરી થાય છે.

[00:50 - 01:15] ભૌતિકવિજ્ઞાન ફોટોઇલેક્ટ્રિક ચેમ્બર ડેમો:
- સ્પીકર: "ફિઝિક્સમાં ફોટોઇલેક્ટ્રિક અસરનો લાઈવ ચેમ્બર પ્રયોગ."
- ક્રિયા: તરંગલંબાઈ સ્લાઇડર ખસેડો - પ્રકાશનો રંગ બદલાય છે.
- પરિણામ: કેથોડમાંથી ઇલેક્ટ્રોન મુક્ત થઈને એનોડ તરફ ઊડે છે અને રિટાર્ડિંગ વોલ્ટેજથી હવામાં પાછા વળે છે.

[01:15 - 01:30] એક ક્લિકમાં લેબ રિપોર્ટ PDF ડેમો:
- સ્પીકર: "પ્રયોગ પૂર્ણ થયા પછી વિદ્યાર્થી એક જ ક્લિકથી બોર્ડ માન્ય લેબ રેકોર્ડ PDF ડાઉનલોડ કરી શકે છે."
- ક્રિયા: "લેબ રેકોર્ડ PDF ડાઉનલોડ" બટન દબાવો અને પૂર્ણ પ્રિન્ટ તૈયાર!
    `.trim();

    navigator.clipboard.writeText(text);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div 
        className="w-full max-w-4xl bg-slate-900 border-2 border-amber-500/50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-950/90 via-slate-950 to-indigo-950/90 border-b border-amber-500/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-lg">
              <Trophy className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-amber-200">
                  હેકાથોન સબમિશન કિટ (Hackathon Kit)
                </h2>
                <span className="text-[10px] bg-amber-950 text-amber-300 font-extrabold px-2 py-0.5 rounded-full border border-amber-700">
                  SIH & Smart Gujarat
                </span>
              </div>
              <p className="text-xs text-slate-400">
                ૪-સ્લાઇડ PPT, ૧-૨ મિનિટ વિડીયો સ્ક્રિપ્ટ અને એકલા વિદ્યાર્થી માટે માર્ગદર્શિકા
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Nav Tabs */}
        <div className="grid grid-cols-3 bg-slate-950 p-2 gap-2 border-b border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('ppt')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'ppt'
                ? 'bg-amber-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>૪-સ્લાઇડ PPT ડેક</span>
          </button>

          <button
            onClick={() => setActiveTab('video')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'video'
                ? 'bg-sky-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>૧-૨ મિ. વિડીયો ડેમો ગાઈડ</span>
          </button>

          <button
            onClick={() => setActiveTab('solo')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'solo'
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>સોલો ટીમ માર્ગદર્શન (હું ૧ છું)</span>
          </button>
        </div>

        {/* Tab 1: 4-Slide PPT Deck */}
        {activeTab === 'ppt' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  ઓફિશિયલ પ્રેઝન્ટેશન સ્લાઇડ્સ
                </span>
                <p className="text-xs text-slate-300">
                  આ ૪ સ્લાઇડ્સ હેકાથોનની જ્યુરી સમક્ષ તમારી એપનો સંપૂર્ણ પ્રભાવ દર્શાવશે.
                </p>
              </div>
              <button
                onClick={handlePrintPPT}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>PPT ડાઉનલોડ / પ્રિન્ટ (PDF)</span>
              </button>
            </div>

            {/* Slide Selector Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { no: 1, title: '૧. સમસ્યા (Problem)' },
                { no: 2, title: '૨. ઉકેલ (Solution)' },
                { no: 3, title: '૩. નવીનતા (Innovation)' },
                { no: 4, title: '૪. પ્રભાવ (Impact)' }
              ].map(s => (
                <button
                  key={s.no}
                  onClick={() => setActiveSlide(s.no)}
                  className={`p-2.5 rounded-xl text-xs font-bold border transition text-left ${
                    activeSlide === s.no
                      ? 'bg-amber-950 border-amber-500 text-amber-200 shadow'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            {/* Slide Visual Display */}
            <div className="p-5 sm:p-6 rounded-3xl bg-slate-950 border border-amber-500/30 space-y-4 shadow-xl">
              {activeSlide === 1 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-rose-400">
                      સ્લાઇડ ૧: સમસ્યા (Problem Statement)
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">સ્કૂલ લેબ કટોકટી</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p>
                      <strong>૧. સાધનો અને કેમિકલ્સની તીવ્ર અછત:</strong> ગુજરાતની ૭૦% થી વધુ ગ્રામીણ અને સરકારી શાળાઓમાં ફિઝિક્સના મોંઘા સાધનો (પોટેન્શિયોમીટર, સ્પેક્ટ્રોમીટર) અને કેમેસ્ટ્રીના રસાયણો હોતા નથી.
                    </p>
                    <p>
                      <strong>૨. સુરક્ષા અને તૂટફૂટનો ભય:</strong> કાચની કસનળીઓ તૂટવી અથવા એસિડના જોખમને કારણે વિદ્યાર્થીઓને હાથથી પ્રયોગ કરવા દેવામાં આવતા નથી.
                    </p>
                    <p>
                      <strong>૩. ભાષાકીય અવરોધ:</strong> મોટાભાગના સોફ્ટવેર અંગ્રેજીમાં હોવાથી ગુજરાતી માધ્યમના લાખો વિદ્યાર્થીઓ વંચિત રહી જાય છે.
                    </p>
                    <p>
                      <strong>૪. ગોખણપટ્ટી:</strong> પ્રયોગ કર્યા વગર માત્ર રીડિંગ્સ ગોખી નાખવા પડે છે જેથી વાસ્તવિક વિજ્ઞાન સમજ શૂન્ય રહે છે.
                    </p>
                  </div>
                </div>
              )}

              {activeSlide === 2 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-sky-400">
                      સ્લાઇડ ૨: ઉકેલ (Solution - SciLab 12)
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">શૂન્ય ખર્ચે આભાસી લેબ</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p>
                      <strong>૧. ૧૦૦% વાસ્તવિક વર્ચ્યુઅલ બેન્ચ:</strong> વિદ્યાર્થી પોતાના સાદા ફોન પર ઓહ્મનો નિયમ વાયરિંગ કરી શકે છે, બ્યુરેટમાંથી ટીપાં પાડી ટાઇટ્રેશન કરી શકે છે.
                    </p>
                    <p>
                      <strong>૨. શૂન્ય ખર્ચ અને શૂન્ય જોખમ:</strong> કોઈ કેમિકલ કે સાધનની ખરીદી વિના અમર્યાદિત પ્રેક્ટિસ.
                    </p>
                    <p>
                      <strong>૩. ઓટોમેટિક કેલ્ક્યુલેટર & ત્રુટિ શોધક:</strong> વિદ્યાર્થી રીડિંગ નાખે એટલે મોલારિટી, અવરોધ અને ગ્રાફ લાઈવ બની જાય છે.
                    </p>
                    <p>
                      <strong>૪. ઇન્સ્ટન્ટ લેબ રેકોર્ડ PDF:</strong> બોર્ડ પરીક્ષાના સ્ટાન્ડર્ડ ફોર્મેટમાં હેતુ, સાધનો, કોઠો અને પરિણામ સાથેની પ્રિન્ટેબલ જર્નલ.
                    </p>
                  </div>
                </div>
              )}

              {activeSlide === 3 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-amber-400">
                      સ્લાઇડ ૩: નવીનતા અને ટેકનોલોજી (Innovation)
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">વિશ્વની પ્રથમ ગુજરાતી AI લેબ</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p>
                      <strong>૧. ગુજરાતી ૨-વે વૉઇસ AI ટ્યુટર:</strong> વિદ્યાર્થી ગુજરાતીમાં બોલીને પ્રશ્ન પૂછે છે અને AI શાંત ગુજરાતી અવાજમાં જવાબ બોલીને સમજાવે છે.
                    </p>
                    <p>
                      <strong>૨. પુસ્તકના ડાઉટનો ફોટો સ્કેનિંગ:</strong> કેમેરાથી ચોપડીના દાખલાનો ફોટો પાડીને મૂકો અને AI તરત જ સ્ટેપ-બાય-સ્ટેપ સોલ્યુશન આપે છે.
                    </p>
                    <p>
                      <strong>૩. હાઇપર-રિયાલિસ્ટિક ફિઝિક્સ એનિમેશન:</strong> ફોટોઇલેક્ટ્રિક ચેમ્બરમાં તરંગલંબાઈ બદલાતાં પ્રકાશનો રંગ બદલાય છે અને ઇલેક્ટ્રોન મુક્ત થઈને ઊડતા દેખાય છે.
                    </p>
                    <p>
                      <strong>૪. ડિજિટલ લોજિક ગેટ્સ & રેડિયોએક્ટિવ ક્ષય:</strong> લાઈવ ગ્લોઇંગ LED અને ૪૦૦ અણુઓનું જીવંત ક્ષય સિમ્યુલેશન.
                    </p>
                  </div>
                </div>
              )}

              {activeSlide === 4 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-emerald-400">
                      સ્લાઇડ ૪: સામાજિક પ્રભાવ & સ્કેલેબિલિટી (Impact)
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">સરકારી શાળાઓ માટે ક્રાંતિ</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p>
                      <strong>૧. ગુજરાતના ૫ લાખ વિદ્યાર્થીઓ સુધી પહોંચ:</strong> તમામ ગુજરાતી માધ્યમ શાળાઓમાં વિનામૂલ્યે શિક્ષણ સશક્તિકરણ.
                    </p>
                    <p>
                      <strong>૨. સરકારી લેબ બજેટમાં કરોડોની બચત:</strong> શાળાઓમાં દર વર્ષે ખર્ચાતા લાખો રૂપિયાના કેમિકલ્સ અને સાધનોનો વિકલ્પ.
                    </p>
                    <p>
                      <strong>૩. SSIP 2.0 અને શિક્ષણ વિભાગ સુસંગત:</strong> ગુજરાત સરકારના સ્ટાર્ટઅપ પોર્ટલ અને સ્માર્ટ ક્લાસરૂમ સાથે ૧૦૦% સુસંગત.
                    </p>
                    <p>
                      <strong>૪. રાષ્ટ્રીય શિક્ષણ નીતિ (NEP 2020):</strong> માતૃભાષામાં વ્યવહારુ અને પ્રાયોગિક કૌશલ્ય વિકાસનું મિશન પૂર્ણ.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: 1-2 Minute Video Demo Guide */}
        {activeTab === 'video' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider block">
                  🎥 ૧ થી ૨ મિનિટ મોબાઇલ સ્ક્રીન રેકોર્ડિંગ સ્ક્રિપ્ટ
                </span>
                <p className="text-xs text-slate-300">
                  મોબાઇલમાં સ્ક્રીન રેકોર્ડર ચાલુ કરી નીચેના ૪ તબક્કા ક્રમશઃ બતાવો.
                </p>
              </div>
              <button
                onClick={copyVideoScript}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/50 rounded-xl text-xs font-bold flex items-center gap-2 transition shrink-0"
              >
                {copiedScript ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedScript ? 'સ્ક્રિપ્ટ કોપી થઈ ગઈ!' : 'સ્ક્રિપ્ટ કોપી કરો'}</span>
              </button>
            </div>

            {/* 4 Video Steps Breakdown */}
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                  <span className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-amber-400" />
                    <span>તબક્કો ૧ (00:00 - 00:25): ગુજરાતી વૉઇસ AI ડેમો</span>
                  </span>
                  <span className="font-mono text-slate-400">૨૫ સેકન્ડ</span>
                </div>
                <p className="text-xs text-slate-300">
                  • <strong>સ્ક્રીન પર શું બતાવવું:</strong> એપમાં "AI મોડ" ખોલો. નીચે માઇકનું લાલ બટન દબાવો અને ગુજરાતીમાં બોલો: <em>"ઓહ્મનો નિયમ સમજાવો અને V-I આલેખ પરથી અવરોધ કેવી રીતે શોધાય?"</em>
                </p>
                <p className="text-xs text-slate-300">
                  • <strong>પરિણામ:</strong> AI તરત જ ગુજરાતીમાં બોલીને સમજાવશે અને લખાણ પણ આપશે.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                  <span className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-pink-400" />
                    <span>તબક્કો ૨ (00:25 - 00:50): કેમેસ્ટ્રી ટાઇટ્રેશન ગુલાબી રંગ ડેમો</span>
                  </span>
                  <span className="font-mono text-slate-400">૨૫ સેકન્ડ</span>
                </div>
                <p className="text-xs text-slate-300">
                  • <strong>સ્ક્રીન પર શું બતાવવું:</strong> "રસાયણવિજ્ઞાન" ટેબ ખોલો. બ્યુરેટનો સ્ટોપકોક દબાવો જેથી ટીપાં ફ્લાસ્કમાં પડે.
                </p>
                <p className="text-xs text-slate-300">
                  • <strong>પરિણામ:</strong> અંતબિંદુએ દ્રાવણ સ્થિર આછો ગુલાબી રંગ ધારણ કરે છે અને તાત્કાલિક સાંદ્રતા અને મોલારિટીની ગણતરી થાય છે.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-sky-300">
                  <span className="flex items-center gap-2">
                    <Atom className="w-4 h-4 text-sky-400" />
                    <span>તબક્કો ૩ (00:50 - 01:15): ફોટોઇલેક્ટ્રિક ચેમ્બર & ઇલેક્ટ્રોન ગતિ</span>
                  </span>
                  <span className="font-mono text-slate-400">૨૫ સેકન્ડ</span>
                </div>
                <p className="text-xs text-slate-300">
                  • <strong>સ્ક્રીન પર શું બતાવવું:</strong> "એક્સ્ટ્રા પ્રયોગો" મોડ ખોલો. તરંગલંબાઈ સ્લાઇડર ખસેડો.
                </p>
                <p className="text-xs text-slate-300">
                  • <strong>પરિણામ:</strong> પ્રકાશનો રંગ લાઈવ વાદળી/પીળો/લાલ બને છે, કેથોડ પ્લેટમાંથી ઇલેક્ટ્રોન મુક્ત થઈને હવામાં ઊડે છે અને મંદક વોલ્ટેજથી પાછા વળે છે.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span>તબક્કો ૪ (01:15 - 01:30): સિંગલ ક્લિક લેબ રેકોર્ડ PDF ડાઉનલોડ</span>
                  </span>
                  <span className="font-mono text-slate-400">૧૫ સેકન્ડ</span>
                </div>
                <p className="text-xs text-slate-300">
                  • <strong>સ્ક્રીન પર શું બતાવવું:</strong> "જર્નલ PDF / ફુલસ્ક્રીન" અથવા "લેબ રેકોર્ડ PDF ડાઉનલોડ" બટન દબાવો.
                </p>
                <p className="text-xs text-slate-300">
                  • <strong>પરિણામ:</strong> શાળાની બોર્ડ જર્નલ જેવો પૂર્ણ લેબ રિપોર્ટ આપમેળે પ્રિન્ટ/પીડીએફ ફોર્મેટમાં તૈયાર થઈ જાય છે.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Solo Innovator Guide */}
        {activeTab === 'solo' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="bg-emerald-950/60 border border-emerald-500/40 p-4 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                <span>"હું મારી ટીમમાં ૧ જ છું" - એકલા વિદ્યાર્થી માટે રોડમેપ</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                ચિંતા કરવાની જરૂર નથી! મોટાભાગની સરકારી ઇનોવેશન સ્પર્ધાઓ અને હેકાથોનમાં સોલો ડેવલપર્સ અને લીડર્સ જ ટોપ રેન્ક મેળવતા હોય છે.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <h4 className="font-extrabold text-amber-300 text-sm">
                  ૧. Smart Gujarat Hackathon / SSIP માટે:
                </h4>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                  <li>ગુજરાત સરકારની <strong>SSIP 2.0</strong> યોજના હેઠળ <strong>સોલો ઇનોવેટર (૧ જ વિદ્યાર્થી)</strong> સીધો ભાગ લઈ શકે છે.</li>
                  <li>તમારે તમારી શાળા કે કોલેજના આચાર્ય અથવા SSIP કો-ઓર્ડિનેટરને આ પ્રોજેક્ટ બતાવી રજીસ્ટ્રેશન કરાવવાનું રહેશે.</li>
                  <li>પ્રોજેક્ટ તમારા નામે રજીસ્ટર થશે અને ગ્રાન્ટ ફંડિંગ પણ સીધું તમારા પ્રોજેક્ટને મળશે.</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5">
                <h4 className="font-extrabold text-sky-300 text-sm">
                  ૨. Smart India Hackathon (SIH) માટે:
                </h4>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                  <li>SIH ના નિયમ મુજબ ટીમમાં <strong>૬ સભ્યો</strong> હોવા જરૂરી છે.</li>
                  <li>તમે <strong>ટીમ લીડર (Team Leader & Main Developer)</strong> બનશો.</li>
                  <li>તમારા ક્લાસના કોઈપણ ૫ મિત્રો (જેમાં ઓછામાં ઓછી ૧ વિદ્યાર્થિની બહેન) ને ટીમમાં સભ્ય તરીકે જોડી શકો છો (જેમનું કામ પ્રેઝન્ટેશન કે સપોર્ટનું રહેશે).</li>
                  <li>તમારો આ પ્રોજેક્ટ તૈયાર હોવાથી ટીમને કોડિંગની કોઈ ચિંતા રહેશે નહીં.</li>
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-200 block">પ્રોજેક્ટ નિર્માતા સત્તાવાર ક્રેડિટ:</span>
                <span className="text-amber-300 font-mono">પટેલ જીગર (Patel Jigar) - Solo Creator & Lead Architect</span>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full font-bold">
                વેરિફાઇડ
              </span>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 hidden sm:inline">
            Smart India & Smart Gujarat Hackathon 2026 Ready
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintPPT}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PPT ડાઉનલોડ કરો (PDF)</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition"
            >
              બંધ કરો
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
