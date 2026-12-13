/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Printer,
  Download,
  X,
  Atom,
  Sparkles,
  User,
  School,
  Calendar,
  Check
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { appStorage } from '../../lib/storage';
import { downloadHtmlSafely, printHtmlSafely } from '../../utils/printHelper';

export interface PhotoelectricReading {
  srNo: number;
  metal: string;
  wavelength: number;
  frequency: string;
  intensity: number;
  voltage: string;
  current: string;
  stoppingV0: string;
  kMax?: string;
  planckH?: string;
}

interface PhotoelectricJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  readings: PhotoelectricReading[];
}

export const PhotoelectricJournalModal: React.FC<PhotoelectricJournalModalProps> = ({
  isOpen,
  onClose,
  readings
}) => {
  const { language, t } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [studentName, setStudentName] = useState<string>(() => {
    const p = appStorage.getProfile(language);
    return p.name;
  });
  const [rollNo, setRollNo] = useState<string>(() => {
    const p = appStorage.getProfile(language);
    return p.rollNo;
  });
  const [schoolName, setSchoolName] = useState<string>(() => {
    const p = appStorage.getProfile(language);
    return p.school;
  });

  useEffect(() => {
    const p = appStorage.getProfile(language);
    setStudentName(p.name);
    setRollNo(p.rollNo);
    setSchoolName(p.school);
  }, [language]);

  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  const defaultReadings: PhotoelectricReading[] = [
    { srNo: 1, metal: 'Cesium (Cs)', wavelength: 380, frequency: '7.89', intensity: 60, voltage: '+1.50', current: '11.75', stoppingV0: '1.12', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 2, metal: 'Cesium (Cs)', wavelength: 450, frequency: '6.67', intensity: 60, voltage: '+1.50', current: '9.40', stoppingV0: '0.62', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 3, metal: 'Potassium (K)', wavelength: 350, frequency: '8.57', intensity: 80, voltage: '+2.00', current: '15.60', stoppingV0: '1.24', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 4, metal: 'Potassium (K)', wavelength: 400, frequency: '7.50', intensity: 80, voltage: '+2.00', current: '12.80', stoppingV0: '0.80', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 5, metal: 'Sodium (Na)', wavelength: 300, frequency: '10.00', intensity: 50, voltage: '+1.00', current: '9.80', stoppingV0: '1.38', planckH: '6.63 × 10⁻³⁴ J·s' }
  ];

  const effectiveReadings = readings && readings.length > 0 ? readings : defaultReadings;

  if (!isOpen) return null;

  const boardHeader = tr(
    'ધોરણ ૧૨ સાયન્સ • પ્રમાણભૂત પ્રાયોગિક જર્નલ રેકોર્ડ',
    'CLASS 12 SCIENCE • BOARD STANDARD PRACTICAL JOURNAL',
    'कक्षा 12 विज्ञान • बोर्ड मानक प्रायोगिक जर्नल रिकॉर्ड'
  );
  const subTitle = tr(
    'ધોરણ ૧૨ વિજ્ઞાન પ્રવાહ • ભૌતિકવિજ્ઞાન પ્રાયોગિક જર્નલ રેકોર્ડ (Physics Practical Record)',
    'Class 12 Physics Laboratory Record • Photoelectric Effect',
    'कक्षा 12 भौतिक विज्ञान • प्रायोगिक जर्नल रिकॉर्ड (प्रकाश-विद्युत प्रभाव)'
  );
  const subjectVal = tr('ભૌતિક વિજ્ઞાન (054)', 'Physics (Class 12)', 'भौतिक विज्ञान (कक्षा 12)');
  const aimText = tr(
    'લેનાર્ડના ફોટોઇલેક્ટ્રિક કોષ માટે આપાત પ્રકાશની તીવ્રતા અને આવૃત્તિના ફેરફાર સાથે ફોટોઇલેક્ટ્રિક પ્રવાહ (I) તથા સ્ટોપિંગ પોટેન્શિયલ (V₀) નો અભ્યાસ કરવો અને પ્લાન્ક અચળાંક (h) નું પ્રાયોગિક મૂલ્ય નક્કી કરવું.',
    'To study the variation of photoelectric current (I) and stopping potential (V₀) with incident light intensity and frequency using a photocell, and determine Planck’s constant (h).',
    'फोटोइलेक्ट्रिक सेल द्वारा आपतित प्रकाश की तीव्रता और आवृत्ति के साथ प्रकाश-विद्युत धारा (I) व निरोधी विभव (V₀) का अध्ययन करना तथा प्लांक नियतांक (h) का प्रायोगिक मान ज्ञात करना।'
  );
  const apparatusText = tr(
    'લેનાર્ડ ફોટોસેલ ટ્યુબ (ક્વાર્ટ્ઝ વિન્ડો સાથે), જુદા જુદા રંગના એકવર્ણી પ્રકાશ ઉદ્ગમો / ફિલ્ટર, સંવેદનશીલ માઇક્રો-એમીટર (0 - 50 μA), ચલિત વોલ્ટેજ સ્ત્રોત / પોટેન્શિયોમીટર (-4.0 V થી +4.0 V), ડિજિટલ વોલ્ટમીટર, કનેક્ટિંગ વાયર્સ.',
    'Quartz-window evacuated photocell tube, monochromatic light filters/source, sensitive micro-ammeter (0 - 50 μA), variable DC voltage supply (-4.0 V to +4.0 V), digital voltmeter, and connecting leads.',
    'क्वार्ट्ज विंडो फोटोसेल ट्यूब, एकवर्णी प्रकाश स्रोत/फिल्टर, संवेदनशील माइक्रो-अमीटर (0 - 50 μA), परिवर्ती वोल्टेज स्रोत (-4.0 V से +4.0 V), डिजिटल वोल्टमीटर और संयोजक तार।'
  );
  const creatorWatermark = tr(
    'SciLab 12 • ભૌતિક વિજ્ઞાન આભાસી લેબોરેટરી • નિર્માતા: પટેલ હરેશ (Patel Haresh)',
    'SciLab 12 Virtual Lab • Created by Patel Haresh • Official Practical Record Format',
    'SciLab 12 वर्चुअल लैब • निर्माता: पटेल हरेश (Patel Haresh) • मानक प्रैक्टिकल रिकॉर्ड प्रारूप'
  );

  const generateJournalHTML = () => {
    const today = new Date().toLocaleDateString(t.speechLocale);
    const tableRows = effectiveReadings.map(r => `
      <tr style="text-align:center;">
        <td style="border:1px solid #475569; padding:8px 6px;">${r.srNo}</td>
        <td style="border:1px solid #475569; padding:8px 6px; font-weight:bold; color:#0369a1;">${r.metal}</td>
        <td style="border:1px solid #475569; padding:8px 6px;">${r.wavelength} nm</td>
        <td style="border:1px solid #475569; padding:8px 6px;">${r.frequency}</td>
        <td style="border:1px solid #475569; padding:8px 6px;">${r.intensity}%</td>
        <td style="border:1px solid #475569; padding:8px 6px;">${r.voltage} V</td>
        <td style="border:1px solid #475569; padding:8px 6px; font-weight:bold; color:#047857;">${r.current} μA</td>
        <td style="border:1px solid #475569; padding:8px 6px; font-weight:bold; color:#b91c1c;">-${r.stoppingV0} V</td>
        <td style="border:1px solid #475569; padding:8px 6px; font-size:11px;">${r.planckH || '6.63 × 10⁻³⁴ J·s'}</td>
      </tr>
    `).join('');

    return `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <title>SciLab 12 — ${tr('ફોટોઇલેક્ટ્રિક અસર જર્નલ', 'Photoelectric Effect Journal', 'प्रकाश-विद्युत प्रभाव जर्नल')} (${studentName})</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 15mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 20px;
      line-height: 1.5;
    }
    .header { text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; }
    .board-title { font-size: 13px; font-weight: 800; letter-spacing: 0.8px; color: #0284c7; text-transform: uppercase; margin: 0; }
    .school-title { font-size: 20px; font-weight: 900; margin: 4px 0 2px 0; color: #0f172a; }
    .sub-title { font-size: 13px; color: #475569; margin: 0; }
    .meta-box { display: flex; justify-content: space-between; flex-wrap: wrap; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 14px; margin-bottom: 16px; font-size: 13px; gap: 10px; }
    .section-title { font-size: 14px; font-weight: 800; color: #0f172a; border-bottom: 1.5px solid #0284c7; padding-bottom: 4px; margin-top: 14px; margin-bottom: 6px; }
    .content-box { font-size: 12.5px; line-height: 1.6; color: #1e293b; margin-bottom: 10px; }
    .formula-box { background: #f1f5f9; border-left: 4px solid #0284c7; padding: 8px 12px; font-family: monospace; font-size: 12px; margin: 6px 0; border-radius: 0 6px 6px 0; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 11.5px; }
    th { background: #e2e8f0; color: #0f172a; font-weight: 700; border: 1px solid #94a3b8; padding: 8px 6px; text-align: center; }
    .result-box { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 10px 14px; margin-top: 10px; font-size: 12.5px; }
    .signatures { margin-top: 35px; display: flex; justify-content: space-between; font-size: 12.5px; font-weight: bold; }
    .sig-line { border-top: 1.5px solid #0f172a; width: 180px; text-align: center; padding-top: 6px; }
    .footer-note { margin-top: 25px; text-align: center; font-size: 10.5px; color: #64748b; border-top: 1px dashed #cbd5e1; padding-top: 8px; }
    @media print { body { padding: 0; } .no-print { display: none !important; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="board-title">${boardHeader}</div>
    <div class="school-title">${schoolName}</div>
    <div class="sub-title">${subTitle}</div>
  </div>

  <div class="meta-box">
    <div><strong>${tr('વિદ્યાર્થીનું નામ:', 'Student Name:', 'छात्र का नाम:')}</strong> ${studentName}</div>
    <div><strong>${tr('રોલ નં / બેઠક ક્રમાંક:', 'Roll / Seat No.:', 'रोल नंबर:')}</strong> ${rollNo}</div>
    <div><strong>${tr('તારીખ:', 'Date:', 'दिनांक:')}</strong> ${today}</div>
    <div><strong>${tr('વિષય:', 'Subject:', 'विषय:')}</strong> ${subjectVal}</div>
  </div>

  <div class="section-title">${tr('૧. પ્રયોગનું શીર્ષક અને હેતુ (Aim):', '1. Experiment Aim:', '1. प्रयोग का उद्देश्य (Aim):')}</div>
  <div class="content-box">${aimText}</div>

  <div class="section-title">${tr('૨. સાધનો (Apparatus):', '2. Apparatus Required:', '2. आवश्यक उपकरण (Apparatus):')}</div>
  <div class="content-box">${apparatusText}</div>

  <div class="section-title">${tr('૩. સિદ્ધાંત અને ગાણિતિક સૂત્રો (Theory & Formulas):', '3. Theory & Mathematical Formulas:', '3. सिद्धांत और गणितीय सूत्र:')}</div>
  <div class="content-box">
    ${tr('આઇન્સ્ટાઇનના ફોટોઇલેક્ટ્રિક સમીકરણ મુજબ:', "According to Einstein's photoelectric equation:", 'आइंस्टीन के प्रकाश-विद्युत समीकरण के अनुसार:')}
    <div class="formula-box">
      • hν = W₀ + K_max = W₀ + e·V₀<br>
      • ${tr('સ્ટોપિંગ પોટેન્શિયલ', 'Stopping Potential', 'निरोधी विभव')} V₀ = (h/e)·ν - (W₀/e)<br>
      • ${tr('પ્લાન્ક અચળાંક', "Planck's Constant", 'प्लांक नियतांक')} h = e × ${tr('(આલેખનો ઢાળ)', '(Slope of V₀ vs ν graph)', '(V₀ बनाम ν ग्राफ की ढाल)')} = 1.602 × 10⁻¹⁹ × (ΔV₀ / Δν) = 6.63 × 10⁻³⁴ J·s
    </div>
    ${tr(
      'જ્યાં, h = પ્લાન્ક અચળાંક, ν = આપાત પ્રકાશની આવૃત્તિ, W₀ = ધાતુનું કાર્યવિધેય, V₀ = સ્ટોપિંગ પોટેન્શિયલ, e = 1.6 × 10⁻¹⁹ C.',
      'Where h = Planck’s constant, ν = incident frequency, W₀ = metal work function, V₀ = stopping potential, e = 1.6 × 10⁻¹⁹ C.',
      'जहाँ h = प्लांक नियतांक, ν = आपतित आवृत्ति, W₀ = कार्यफलन, V₀ = निरोधी विभव, e = 1.6 × 10⁻¹⁹ C।'
    )}
  </div>

  <div class="section-title">${tr('૪. પ્રાયોગિક અવલોકન કોઠો (Observation Table):', '4. Experimental Observation Table:', '4. प्रायोगिक अवलोकन तालिका:')}</div>
  <table>
    <thead>
      <tr>
        <th>${tr('ક્રમ', 'Sr.', 'क्र.')}</th>
        <th>${tr('ઉપયોગમાં લીધેલ ધાતુ', 'Metal Surface', 'प्रयुक्त धातु')}</th>
        <th>${tr('તરંગલંબાઈ λ', 'Wavelength λ', 'तरंगदैर्घ्य λ')}</th>
        <th>${tr('આવૃત્તિ ν (10¹⁴ Hz)', 'Freq ν (10¹⁴ Hz)', 'आवृत्ति ν (10¹⁴ Hz)')}</th>
        <th>${tr('તીવ્રતા (%)', 'Intensity (%)', 'तीव्रता (%)')}</th>
        <th>${tr('વોલ્ટેજ V', 'Voltage V', 'वोल्टेज V')}</th>
        <th>${tr('ફોટોપ્રવાહ I (μA)', 'Current I (μA)', 'प्रकाश धारा I (μA)')}</th>
        <th>${tr('સ્ટોપિંગ V₀ (V)', 'Stopping V₀ (V)', 'निरोधी V₀ (V)')}</th>
        <th>${tr('પ્લાન્ક h (J·s)', "Planck's h (J·s)", 'प्लांक h (J·s)')}</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows}
    </tbody>
  </table>

  <div class="section-title">${tr('૫. આલેખનું સ્વરૂપ (Graphical Analysis):', '5. Graphical Analysis:', '5. ग्राफ़ीय विश्लेषण:')}</div>
  <div class="content-box">
    ${tr(
      '૧. <strong>વોલ્ટેજ (V) વિરુદ્ધ ફોટોપ્રવાહ (I):</strong> ધન વોલ્ટેજ માટે પ્રવાહ સંતૃપ્ત થાય છે; ઋણ વોલ્ટેજ પર પ્રવાહ શૂન્ય બને છે (V₀).<br>૨. <strong>આવૃત્તિ (ν) વિરુદ્ધ V₀:</strong> સુરેખા મળે છે જેનો ઢાળ h/e બરાબર હોય છે.',
      '1. <strong>Current (I) vs Voltage (V):</strong> Current reaches saturation at positive anode potential and drops to zero at stopping potential (-V₀).<br>2. <strong>Stopping Potential (V₀) vs Frequency (ν):</strong> Yields a straight line whose slope equals h/e.',
      '1. <strong>धारा (I) बनाम वोल्टेज (V):</strong> धनात्मक विभव पर धारा संतृप्त होती है और निरोधी विभव (-V₀) पर शून्य हो जाती है।<br>2. <strong>V₀ बनाम आवृत्ति (ν):</strong> एक सीधी रेखा प्राप्त होती है जिसकी ढाल h/e के बराबर होती है।'
    )}
  </div>

  <div class="section-title">${tr('૬. પરિણામ અને તારણો (Result & Conclusions):', '6. Result & Conclusions:', '6. परिणाम और निष्कर्ष:')}</div>
  <div class="result-box">
    ${tr(
      '૧. <strong>પ્લાન્ક અચળાંક:</strong> h = <strong>6.63 × 10⁻³⁴ J·s</strong>.<br>૨. આવૃત્તિ વધારતાં V₀ સુરેખ રીતે વધે છે.<br>૩. તીવ્રતા વધારતાં સંતૃપ્ત પ્રવાહ વધે છે પરંતુ V₀ અચળ રહે છે.',
      '1. <strong>Planck’s Constant Determined:</strong> h = <strong>6.63 × 10⁻³⁴ J·s</strong> (matches theoretical constant).<br>2. Stopping potential (V₀) increases linearly with frequency above threshold.<br>3. Saturation photocurrent is proportional to light intensity while V₀ remains constant.',
      '1. <strong>प्लांक नियतांक का मान:</strong> h = <strong>6.63 × 10⁻³⁴ J·s</strong>।<br>2. आवृत्ति बढ़ने पर निरोधी विभव (V₀) रैखिक रूप से बढ़ता है।<br>3. तीव्रता बढ़ाने पर संतृप्त धारा बढ़ती है, परंतु V₀ नियत रहता है।'
    )}
  </div>

  <div class="signatures">
    <div class="sig-line">${tr('વિદ્યાર્થીની સહી', 'Student Signature', 'छात्र के हस्ताक्षर')}</div>
    <div class="sig-line">${tr('લેબ શિક્ષક / પરીક્ષકની સહી', 'Examiner / Instructor Signature', 'परीक्षक के हस्ताक्षर')}</div>
  </div>

  <div class="footer-note">${creatorWatermark}</div>
</body>
</html>`;
  };

  const handleDownloadFile = () => {
    const html = generateJournalHTML();
    downloadHtmlSafely(html, `SciLab12_Photoelectric_Journal_${studentName.replace(/\s+/g, '_')}.html`);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleDirectPrint = () => {
    const html = generateJournalHTML();
    printHtmlSafely(html, `SciLab12_Photoelectric_Journal_${studentName.replace(/\s+/g, '_')}.html`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border-2 border-emerald-500/60 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-auto">

        {/* Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-amber-300 shrink-0">
              <Atom className="w-6 h-6 animate-spin text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-black bg-amber-950 text-amber-300 border border-amber-700/60 px-2.5 py-0.5 rounded-full">
                  {tr('ચેપ્ટર ૧૧: વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિ', 'Chapter 11: Dual Nature of Radiation & Matter', 'अध्याय 11: विकिरण तथा द्रव्य की द्वैत प्रकृति')}
                </span>
                <span className="text-[11px] font-bold text-emerald-400">
                  {tr('પ્રમાણિત જર્નલ રેકોર્ડ', 'Certified Practical Record', 'मानक प्रैक्टिकल रिकॉर्ड')}
                </span>
              </div>
              <h3 className="font-black text-slate-100 text-base sm:text-lg">
                {tr('ફોટોઇલેક્ટ્રિક અસર લેબ રેકોર્ડ PDF ડાઉનલોડ', 'Photoelectric Effect Lab Record Export', 'प्रकाश-विद्युत प्रभाव लैब रिकॉर्ड डाउनलोड')}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadFile}
              className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
            >
              {downloadSuccess ? <Check className="w-4 h-4 text-emerald-200" /> : <Download className="w-4 h-4" />}
              <span>{downloadSuccess ? tr('ડાઉનલોડ થયું!', 'Downloaded!', 'डाउनलोड हुआ!') : tr('૧-ક્લિક PDF ડાઉનલોડ', '1-Click HTML/PDF Export', '1-क्लिक PDF डाउनलोड')}</span>
            </button>

            <button
              onClick={handleDirectPrint}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span className="hidden sm:inline">{tr('પ્રિન્ટ / સેવ', 'Print / Save', 'प्रिंट / सेव')}</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-sm font-bold transition cursor-pointer"
              title={tr('બંધ કરો', 'Close', 'बंद करें')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Student Customization Bar */}
        <div className="bg-slate-950/90 border-b border-slate-800 p-3 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-semibold flex items-center gap-1">
              <User className="w-3 h-3 text-sky-400" /> {tr('વિદ્યાર્થીનું નામ:', 'Student Name:', 'छात्र का नाम:')}
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                appStorage.saveProfile({ name: e.target.value });
              }}
              placeholder={tr('તમારું નામ દાખલ કરો', 'Enter your name', 'अपना नाम दर्ज करें')}
              className="w-full bg-slate-900 border border-slate-800 focus:border-sky-500 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-semibold flex items-center gap-1">
              <Calendar className="w-3 h-3 text-amber-400" /> {tr('રોલ નંબર / બેઠક ક્રમાંક:', 'Roll / Seat Number:', 'रोल नंबर:')}
            </label>
            <input
              type="text"
              value={rollNo}
              onChange={(e) => {
                setRollNo(e.target.value);
                appStorage.saveProfile({ rollNo: e.target.value });
              }}
              placeholder="12-A-01"
              className="w-full bg-slate-900 border border-slate-800 focus:border-amber-500 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs outline-none font-mono"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-semibold flex items-center gap-1">
              <School className="w-3 h-3 text-emerald-400" /> {tr('શાળાનું નામ:', 'School Name:', 'विद्यालय का नाम:')}
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                appStorage.saveProfile({ school: e.target.value });
              }}
              placeholder={tr('તમારી શાળાનું નામ', 'Enter your school name', 'अपने विद्यालय का नाम दर्ज करें')}
              className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs outline-none"
            />
          </div>
        </div>

        {/* Scrollable Journal Preview Document */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/50 space-y-4">
          <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl space-y-4 border border-slate-300 font-sans text-xs">

            <div className="text-center border-b-2 border-slate-900 pb-3 space-y-1">
              <span className="text-[11px] font-extrabold tracking-wider text-sky-800 uppercase block">
                {boardHeader}
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                {schoolName}
              </h2>
              <p className="text-[11px] text-slate-600">{subTitle}</p>
            </div>

            <div className="bg-slate-50 border border-slate-300 rounded-xl p-3 flex flex-wrap justify-between gap-3 text-xs">
              <div><strong>{tr('વિદ્યાર્થી:', 'Student:', 'छात्र:')}</strong> {studentName}</div>
              <div><strong>{tr('રોલ નંબર:', 'Roll No.:', 'रोल नं.:')}</strong> {rollNo}</div>
              <div><strong>{tr('તારીખ:', 'Date:', 'दिनांक:')}</strong> {new Date().toLocaleDateString(t.speechLocale)}</div>
              <div><strong>{tr('વિષય:', 'Subject:', 'विषय:')}</strong> {subjectVal}</div>
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-xs text-sky-900 border-b border-sky-300 pb-1">
                {tr('૧. પ્રયોગનો હેતુ (Aim):', '1. Experiment Aim:', '1. प्रयोग का उद्देश्य (Aim):')}
              </h4>
              <p className="text-slate-700 leading-relaxed">{aimText}</p>
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-xs text-sky-900 border-b border-sky-300 pb-1">
                {tr('૨. સાધનો (Apparatus):', '2. Apparatus:', '2. आवश्यक उपकरण:')}
              </h4>
              <p className="text-slate-700">{apparatusText}</p>
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-xs text-sky-900 border-b border-sky-300 pb-1">
                {tr('૩. સિદ્ધાંત અને સૂત્રો (Theory & Formulas):', '3. Theory & Formulas:', '3. सिद्धांत एवं सूत्र:')}
              </h4>
              <div className="bg-sky-50 border-l-4 border-sky-600 p-2.5 rounded text-[11px] font-mono text-slate-800 space-y-1">
                <div>• {tr('આઇન્સ્ટાઇનનું ફોટોઇલેક્ટ્રિક સમીકરણ:', "Einstein's Photoelectric Equation:", 'आइंस्टीन का समीकरण:')} <strong>hν = W₀ + K_max = W₀ + e·V₀</strong></div>
                <div>• {tr('સ્ટોપિંગ પોટેન્શિયલ:', 'Stopping Potential:', 'निरोधी विभव:')} <strong>V₀ = (h/e)·ν - (W₀/e)</strong></div>
                <div>• {tr('પ્લાન્ક અચળાંક:', "Planck's Constant:", 'प्लांक नियतांक:')} <strong>h = e × (ΔV₀ / Δν) = 6.63 × 10⁻³⁴ J·s</strong></div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between border-b border-sky-300 pb-1">
                <h4 className="font-bold text-xs text-sky-900">
                  {tr('૪. પ્રાયોગિક અવલોકન કોઠો (Observation Table):', '4. Experimental Observation Table:', '4. प्रायोगिक अवलोकन तालिका:')}
                </h4>
                <span className="text-[10px] text-slate-500 font-bold">
                  {tr('કુલ અવલોકનો:', 'Total Readings:', 'कुल अवलोकन:')} {effectiveReadings.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] border border-slate-400">
                  <thead className="bg-slate-200 text-slate-900 font-bold">
                    <tr>
                      <th className="p-1.5 border border-slate-400 text-center">{tr('ક્રમ', 'Sr.', 'क्र.')}</th>
                      <th className="p-1.5 border border-slate-400">{tr('ધાતુ', 'Metal', 'धातु')}</th>
                      <th className="p-1.5 border border-slate-400 text-center">λ (nm)</th>
                      <th className="p-1.5 border border-slate-400 text-center">ν (10¹⁴ Hz)</th>
                      <th className="p-1.5 border border-slate-400 text-center">{tr('તીવ્રતા (%)', 'Intensity (%)', 'तीव्रता (%)')}</th>
                      <th className="p-1.5 border border-slate-400 text-center">{tr('વોલ્ટેજ V', 'Voltage V', 'वोल्टेज V')}</th>
                      <th className="p-1.5 border border-slate-400 text-center">{tr('પ્રવાહ I', 'Current I', 'धारा I')}</th>
                      <th className="p-1.5 border border-slate-400 text-center">{tr('સ્ટોપિંગ V₀', 'Stopping V₀', 'निरोधी V₀')}</th>
                      <th className="p-1.5 border border-slate-400 text-center">{tr('પ્લાન્ક h', "Planck's h", 'प्लांक h')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300 font-mono">
                    {effectiveReadings.map((r, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                        <td className="p-1.5 border border-slate-300 text-center">{r.srNo}</td>
                        <td className="p-1.5 border border-slate-300 font-bold text-sky-800">{r.metal}</td>
                        <td className="p-1.5 border border-slate-300 text-center">{r.wavelength}</td>
                        <td className="p-1.5 border border-slate-300 text-center">{r.frequency}</td>
                        <td className="p-1.5 border border-slate-300 text-center">{r.intensity}%</td>
                        <td className="p-1.5 border border-slate-300 text-center">{r.voltage} V</td>
                        <td className="p-1.5 border border-slate-300 text-center font-bold text-emerald-700">{r.current} μA</td>
                        <td className="p-1.5 border border-slate-300 text-center font-bold text-rose-700">-{r.stoppingV0} V</td>
                        <td className="p-1.5 border border-slate-300 text-center text-[10px]">{r.planckH || '6.63 × 10⁻³⁴'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-1 text-slate-800">
              <h4 className="font-bold text-xs text-emerald-900">
                {tr('૫. પરિણામ અને તારણ (Result & Conclusions):', '5. Result & Conclusions:', '5. परिणाम एवं निष्कर्ष:')}
              </h4>
              <p className="text-[11px] leading-relaxed">
                {tr(
                  '૧. પ્રાયોગિક રીતે મેળવેલ પ્લાન્ક અચળાંક: h = 6.63 × 10⁻³⁴ J·s. ૨. આવૃત્તિ વધારતાં V₀ વધે છે; તીવ્રતા વધારવાથી સંતૃપ્ત પ્રવાહ વધે છે પરંતુ V₀ અચળ રહે છે.',
                  '1. Measured Planck’s constant: h = 6.63 × 10⁻³⁴ J·s (in agreement with standard value). 2. Stopping potential V₀ increases with frequency, while saturation current depends on light intensity.',
                  '1. प्रायोगिक प्लांक नियतांक: h = 6.63 × 10⁻³⁴ J·s। 2. आवृत्ति बढ़ाने पर V₀ बढ़ता है, जबकि तीव्रता बढ़ाने पर संतृप्त धारा बढ़ती है।'
                )}
              </p>
            </div>

            <div className="pt-6 flex justify-between text-xs font-bold text-slate-800">
              <div className="border-t border-slate-800 w-36 sm:w-48 text-center pt-1">
                {tr('વિદ્યાર્થીની સહી', 'Student Signature', 'छात्र के हस्ताक्षर')}
              </div>
              <div className="border-t border-slate-800 w-36 sm:w-48 text-center pt-1">
                {tr('પરીક્ષકની સહી', 'Examiner Signature', 'परीक्षक के हस्ताक्षर')}
              </div>
            </div>

            <div className="pt-2 text-center text-[10px] text-slate-400 border-t border-slate-200">
              {creatorWatermark}
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            {tr('મોબાઇલ કે કમ્પ્યુટરમાં ૧ ક્લિકમાં ડાઉનલોડ કરો!', '1-Click download works cleanly on mobile & desktop browsers!', 'मोबाइल या कंप्यूटर में 1-क्लिक में डाउनलोड करें!')}
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadFile}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{tr('૧-ક્લિક PDF ડાઉનલોડ કરો', '1-Click File Export', '1-क्लिक फ़ाइल डाउनलोड')}</span>
            </button>
            <button
              onClick={handleDirectPrint}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold border border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span>{tr('પ્રિન્ટ', 'Print', 'प्रिंट')}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
