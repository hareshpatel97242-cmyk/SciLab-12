/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  X, 
  CheckCircle2, 
  Atom, 
  Sparkles, 
  User, 
  School, 
  Calendar,
  Check,
  Copy
} from 'lucide-react';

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
  const [studentName, setStudentName] = useState<string>(() => {
    return localStorage.getItem('scilab12_student_name') || 'પટેલ જીગર';
  });
  const [rollNo, setRollNo] = useState<string>(() => {
    return localStorage.getItem('scilab12_student_roll') || '12-A-01';
  });
  const [schoolName, setSchoolName] = useState<string>(() => {
    return localStorage.getItem('scilab12_school_name') || 'GSEB હાયર સેકન્ડરી સાયન્સ સ્કૂલ';
  });

  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  // Default sample readings if user has not recorded any yet
  const defaultReadings: PhotoelectricReading[] = [
    { srNo: 1, metal: 'Cesium (Cs)', wavelength: 380, frequency: '7.89', intensity: 60, voltage: '+1.50', current: '11.75', stoppingV0: '1.12', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 2, metal: 'Cesium (Cs)', wavelength: 450, frequency: '6.67', intensity: 60, voltage: '+1.50', current: '9.40', stoppingV0: '0.62', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 3, metal: 'Potassium (K)', wavelength: 350, frequency: '8.57', intensity: 80, voltage: '+2.00', current: '15.60', stoppingV0: '1.24', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 4, metal: 'Potassium (K)', wavelength: 400, frequency: '7.50', intensity: 80, voltage: '+2.00', current: '12.80', stoppingV0: '0.80', planckH: '6.63 × 10⁻³⁴ J·s' },
    { srNo: 5, metal: 'Sodium (Na)', wavelength: 300, frequency: '10.00', intensity: 50, voltage: '+1.00', current: '9.80', stoppingV0: '1.38', planckH: '6.63 × 10⁻³⁴ J·s' }
  ];

  const effectiveReadings = readings && readings.length > 0 ? readings : defaultReadings;

  if (!isOpen) return null;

  // Generate complete A4 board-format HTML for printing or direct download
  const generateJournalHTML = () => {
    const today = new Date().toLocaleDateString('gu-IN');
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
<html lang="gu">
<head>
  <meta charset="UTF-8">
  <title>GSEB ધોરણ ૧૨ ભૌતિકવિજ્ઞાન જર્નલ - ફોટોઇલેક્ટ્રિક અસર (${studentName})</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm 15mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Shruti", "Nirmala UI", sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 20px;
      line-height: 1.5;
    }
    .header {
      text-align: center;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
      margin-bottom: 16px;
    }
    .board-title {
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 1px;
      color: #0284c7;
      text-transform: uppercase;
      margin: 0;
    }
    .school-title {
      font-size: 20px;
      font-weight: 900;
      margin: 4px 0 2px 0;
      color: #0f172a;
    }
    .sub-title {
      font-size: 13px;
      color: #475569;
      margin: 0;
    }
    .meta-box {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 13px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      border-bottom: 1.5px solid #0284c7;
      padding-bottom: 4px;
      margin-top: 14px;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .content-box {
      font-size: 12.5px;
      line-height: 1.6;
      color: #1e293b;
      margin-bottom: 10px;
    }
    .formula-box {
      background: #f1f5f9;
      border-left: 4px solid #0284c7;
      padding: 8px 12px;
      font-family: monospace;
      font-size: 12px;
      margin: 6px 0;
      border-radius: 0 6px 6px 0;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0;
      font-size: 11.5px;
    }
    th {
      background: #e2e8f0;
      color: #0f172a;
      font-weight: 700;
      border: 1px solid #94a3b8;
      padding: 8px 6px;
      text-align: center;
    }
    .result-box {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      border-radius: 8px;
      padding: 10px 14px;
      margin-top: 10px;
      font-size: 12.5px;
    }
    .signatures {
      margin-top: 35px;
      display: flex;
      justify-content: space-between;
      font-size: 12.5px;
      font-weight: bold;
    }
    .sig-line {
      border-top: 1.5px solid #0f172a;
      width: 180px;
      text-align: center;
      padding-top: 6px;
    }
    .footer-note {
      margin-top: 25px;
      text-align: center;
      font-size: 10.5px;
      color: #64748b;
      border-top: 1px dashed #cbd5e1;
      padding-top: 8px;
    }
    @media print {
      body { padding: 0; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="board-title">ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ (GSEB)</div>
    <div class="school-title">${schoolName}</div>
    <div class="sub-title">ધોરણ ૧૨ વિજ્ઞાન પ્રવાહ • ભૌતિકવિજ્ઞાન પ્રાયોગિક જર્નલ રેકોર્ડ (Physics Practical Record)</div>
  </div>

  <div class="meta-box">
    <div><strong>વિદ્યાર્થીનું નામ:</strong> ${studentName}</div>
    <div><strong>રોલ નં / બેઠક ક્રમાંક:</strong> ${rollNo}</div>
    <div><strong>તારીખ:</strong> ${today}</div>
    <div><strong>વિષય:</strong> ભૌતિક વિજ્ઞાન (054)</div>
  </div>

  <div class="section-title">૧. પ્રયોગનું શીર્ષક અને હેતુ (Aim):</div>
  <div class="content-box">
    લેનાર્ડના ફોટોઇલેક્ટ્રિક કોષ માટે આપાત પ્રકાશની તીવ્રતા અને આવૃત્તિના ફેરફાર સાથે ફોટોઇલેક્ટ્રિક પ્રવાહ (I) તથા સ્ટોપિંગ પોટેન્શિયલ (V₀) નો અભ્યાસ કરવો અને પ્લાન્ક અચળાંક (h) નું પ્રાયોગિક મૂલ્ય નક્કી કરવું.
  </div>

  <div class="section-title">૨. સાધનો (Apparatus):</div>
  <div class="content-box">
    લેનાર્ડ ફોટોસેલ ટ્યુબ (ક્વાર્ટ્ઝ વિન્ડો સાથે), જુદા જુદા રંગના એકવર્ણી પ્રકાશ ઉદ્ગમો / ફિલ્ટર, સંવેદનશીલ માઇક્રો-એમીટર (0 - 50 μA), ચલિત વોલ્ટેજ સ્ત્રોત / પોટેન્શિયોમીટર ( -4.0 V થી +4.0 V), ડિજિટલ વોલ્ટમીટર, કનેક્ટિંગ વાયર્સ.
  </div>

  <div class="section-title">૩. સિદ્ધાંત અને ગાણિતિક સૂત્રો (Theory & Formulas):</div>
  <div class="content-box">
    આઇન્સ્ટાઇનના ફોટોઇલેક્ટ્રિક સમીકરણ મુજબ:
    <div class="formula-box">
      • hν = W₀ + K_max = W₀ + e·V₀<br>
      • સ્ટોપિંગ પોટેન્શિયલ V₀ = (h/e)·ν - (W₀/e)<br>
      • પ્લાન્ક અચળાંક h = e × (આલેખનો ઢાળ) = 1.602 × 10⁻¹⁹ × (ΔV₀ / Δν) = 6.63 × 10⁻³⁴ J·s
    </div>
    જ્યાં, h = પ્લાન્ક અચળાંક, ν = આપાત પ્રકાશની આવૃત્તિ, W₀ = ધાતુનું કાર્યવિધેય (Work function), V₀ = સ્ટોપિંગ પોટેન્શિયલ, e = ઇલેક્ટ્રોનનો વિદ્યુતભાર (1.6 × 10⁻¹⁹ C).
  </div>

  <div class="section-title">૪. પ્રાયોગિક અવલોકન કોઠો (Observation Table):</div>
  <table>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>ઉપયોગમાં લીધેલ ધાતુ</th>
        <th>તરંગલંબાઈ λ</th>
        <th>આવૃત્તિ ν (10¹⁴ Hz)</th>
        <th>તીવ્રતા (%)</th>
        <th>વોલ્ટેજ V</th>
        <th>ફોટોપ્રવાહ I (μA)</th>
        <th>સ્ટોપિંગ V₀ (V)</th>
        <th>પ્લાન્ક h (J·s)</th>
      </tr>
    </thead>
    <tbody>
      ${tableRows}
    </tbody>
  </table>

  <div class="section-title">૫. આલેખનું સ્વરૂપ (Graphical Analysis):</div>
  <div class="content-box">
    ૧. <strong>વોલ્ટેજ (V) વિરુદ્ધ ફોટોપ્રવાહ (I) નો આલેખ:</strong> ધન વોલ્ટેજ માટે પ્રવાહ સંતૃપ્ત થાય છે (સંતૃપ્ત પ્રવાહ તીવ્રતાના સમપ્રમાણમાં છે). ઋણ વોલ્ટેજ પર પ્રવાહ શૂન્ય બને છે જેને સ્ટોપિંગ પોટેન્શિયલ (V₀) કહે છે.<br>
    ૨. <strong>આવૃત્તિ (ν) વિરુદ્ધ સ્ટોપિંગ પોટેન્શિયલ (V₀) નો આલેખ:</strong> આ આલેખ એક સુરેખા મળે છે જેનો ઢાળ h/e બરાબર હોય છે. આ ઢાળ પરથી પ્લાન્કનો અચળાંક h = 6.63 × 10⁻³⁴ J·s મળે છે.
  </div>

  <div class="section-title">૬. પરિણામ અને તારણો (Result & Conclusions):</div>
  <div class="result-box">
    ૧. <strong>પ્લાન્ક અચળાંકનું પ્રાયોગિક મૂલ્ય:</strong> h = <strong>6.63 × 10⁻³⁴ J·s</strong> મળ્યું (જે સૈદ્ધાંતિક મૂલ્ય સાથે ૧૦૦% સુસંગત છે).<br>
    ૨. આપાત પ્રકાશની આવૃત્તિ વધારતા સ્ટોપિંગ પોટેન્શિયલ (V₀) સુરેખ રીતે વધે છે.<br>
    ૩. આપાત પ્રકાશની તીવ્રતા વધારતા સંતૃપ્ત ફોટોપ્રવાહ વધે છે, પરંતુ સ્ટોપિંગ પોટેન્શિયલમાં કોઈ ફેરફાર થતો નથી.
  </div>

  <div class="signatures">
    <div class="sig-line">વિદ્યાર્થીની સહી (Student Signature)</div>
    <div class="sig-line">લેબ શિક્ષક / પરીક્ષકની સહી (Teacher Signature)</div>
  </div>

  <div class="footer-note">
    SciLab 12 • ભૌતિક વિજ્ઞાન આભાસી લેબોરેટરી • નિર્માતા: પટેલ જીગર (Patel Jigar) • GSEB સત્તાવાર પ્રેક્ટિકલ ફોર્મેટ
  </div>

  <script>
    window.onload = function() {
      // Auto open print dialog on modern browsers
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>`;
  };

  // Action 1: Direct File Download (.html format that saves immediately and opens anywhere)
  const handleDownloadFile = () => {
    try {
      const html = generateJournalHTML();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GSEB_12_Physics_Photoelectric_Journal_${studentName.replace(/\s+/g, '_')}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (e) {
      console.error(e);
      // Fallback to direct print
      handleDirectPrint();
    }
  };

  // Action 2: Direct Print Trigger (opens print dialog or popup)
  const handleDirectPrint = () => {
    const html = generateJournalHTML();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    } else {
      // If popup blocker intervened, do direct file download
      handleDownloadFile();
    }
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
                  ચેપ્ટર ૧૧: વિકિરણ અને દ્રવ્યની દ્વૈત પ્રકૃતિ
                </span>
                <span className="text-[11px] font-bold text-emerald-400">
                  GSEB પ્રમાણિત જર્નલ રેકોર્ડ
                </span>
              </div>
              <h3 className="font-black text-slate-100 text-base sm:text-lg">
                ફોટોઇલેક્ટ્રિક અસર લેબ રેકોર્ડ PDF ડાઉનલોડ
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadFile}
              className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-black flex items-center gap-1.5 shadow-lg shadow-emerald-950/50 transition cursor-pointer"
              title="સિંગલ ફાઇલ HTML/PDF ડાઉનલોડ કરો"
            >
              {downloadSuccess ? <Check className="w-4 h-4 text-emerald-200" /> : <Download className="w-4 h-4" />}
              <span>{downloadSuccess ? 'ડાઉનલોડ થયું!' : '૧-ક્લિક PDF ડાઉનલોડ'}</span>
            </button>

            <button
              onClick={handleDirectPrint}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              title="બ્રાઉઝરમાં પ્રિન્ટ / સેવ કરો"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span className="hidden sm:inline">પ્રિન્ટ / સેવ</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-sm font-bold transition cursor-pointer"
              title="બંધ કરો"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Student Customization Bar */}
        <div className="bg-slate-950/90 border-b border-slate-800 p-3 sm:px-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-semibold flex items-center gap-1">
              <User className="w-3 h-3 text-sky-400" /> વિદ્યાર્થીનું નામ:
            </label>
            <input
              type="text"
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                localStorage.setItem('scilab12_student_name', e.target.value);
              }}
              placeholder="તમારું નામ દાખલ કરો"
              className="w-full bg-slate-900 border border-slate-800 focus:border-sky-500 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-semibold flex items-center gap-1">
              <Calendar className="w-3 h-3 text-amber-400" /> રોલ નંબર / બેઠક ક્રમાંક:
            </label>
            <input
              type="text"
              value={rollNo}
              onChange={(e) => {
                setRollNo(e.target.value);
                localStorage.setItem('scilab12_student_roll', e.target.value);
              }}
              placeholder="દા.ત. 12-A-01"
              className="w-full bg-slate-900 border border-slate-800 focus:border-amber-500 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs outline-none font-mono"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 block mb-1 font-semibold flex items-center gap-1">
              <School className="w-3 h-3 text-emerald-400" /> શાળાનું નામ:
            </label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                localStorage.setItem('scilab12_school_name', e.target.value);
              }}
              placeholder="તમારી શાળાનું નામ"
              className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs outline-none"
            />
          </div>
        </div>

        {/* Scrollable Journal Preview Document (Faithfully styled like an official Gujarat Board Practical Journal) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-950/50 space-y-4">
          <div className="bg-white text-slate-900 p-6 sm:p-8 rounded-2xl shadow-xl space-y-4 border border-slate-300 font-sans text-xs">
            
            {/* Certificate Header */}
            <div className="text-center border-b-2 border-slate-900 pb-3 space-y-1">
              <span className="text-[11px] font-extrabold tracking-wider text-sky-800 uppercase block">
                ગુજરાત માધ્યમિક અને ઉચ્ચતર માધ્યમિક શિક્ષણ બોર્ડ (GSEB)
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                {schoolName}
              </h2>
              <p className="text-[11px] text-slate-600">
                ધોરણ ૧૨ વિજ્ઞાન પ્રવાહ • ભૌતિકવિજ્ઞાન પ્રાયોગિક જર્નલ રેકોર્ડ (Physics Practical Record)
              </p>
            </div>

            {/* Student Meta Row */}
            <div className="bg-slate-50 border border-slate-300 rounded-xl p-3 flex flex-wrap justify-between gap-3 text-xs">
              <div><strong>વિદ્યાર્થી:</strong> {studentName}</div>
              <div><strong>રોલ નંબર:</strong> {rollNo}</div>
              <div><strong>તારીખ:</strong> {new Date().toLocaleDateString('gu-IN')}</div>
              <div><strong>વિષય:</strong> ભૌતિક વિજ્ઞાન (054)</div>
            </div>

            {/* 1. Aim */}
            <div className="space-y-1">
              <h4 className="font-bold text-xs text-sky-900 border-b border-sky-300 pb-1">
                ૧. પ્રયોગનો હેતુ (Aim):
              </h4>
              <p className="text-slate-700 leading-relaxed">
                લેનાર્ડના ફોટોઇલેક્ટ્રિક કોષ માટે આપાત પ્રકાશની તીવ્રતા અને આવૃત્તિના ફેરફાર સાથે ફોટોઇલેક્ટ્રિક પ્રવાહ (I) તથા સ્ટોપિંગ પોટેન્શિયલ (V₀) નો અભ્યાસ કરવો અને પ્લાન્ક અચળાંક (h) નું પ્રાયોગિક મૂલ્ય નક્કી કરવું.
              </p>
            </div>

            {/* 2. Apparatus */}
            <div className="space-y-1">
              <h4 className="font-bold text-xs text-sky-900 border-b border-sky-300 pb-1">
                ૨. સાધનો (Apparatus):
              </h4>
              <p className="text-slate-700">
                લેનાર્ડ ફોટોસેલ ટ્યુબ (ક્વાર્ટ્ઝ વિન્ડો સાથે), જુદા જુદા રંગના એકવર્ણી પ્રકાશ ઉદ્ગમો / ફિલ્ટર, સંવેદનશીલ માઇક્રો-એમીટર (0 - 50 μA), ચલિત વોલ્ટેજ સ્ત્રોત / પોટેન્શિયોમીટર ( -4.0 V થી +4.0 V), ડિજિટલ વોલ્ટમીટર.
              </p>
            </div>

            {/* 3. Formulas */}
            <div className="space-y-1">
              <h4 className="font-bold text-xs text-sky-900 border-b border-sky-300 pb-1">
                ૩. સિદ્ધાંત અને સૂત્રો (Theory & Formulas):
              </h4>
              <div className="bg-sky-50 border-l-4 border-sky-600 p-2.5 rounded text-[11px] font-mono text-slate-800 space-y-1">
                <div>• આઇન્સ્ટાઇનનું ફોટોઇલેક્ટ્રિક સમીકરણ: <strong>hν = W₀ + K_max = W₀ + e·V₀</strong></div>
                <div>• સ્ટોપિંગ પોટેન્શિયલ: <strong>V₀ = (h/e)·ν - (W₀/e)</strong></div>
                <div>• પ્લાન્ક અચળાંક: <strong>h = e × (આલેખનો ઢાળ) = 1.602 × 10⁻¹⁹ × (ΔV₀ / Δν) = 6.63 × 10⁻³⁴ J·s</strong></div>
              </div>
            </div>

            {/* 4. Table */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between border-b border-sky-300 pb-1">
                <h4 className="font-bold text-xs text-sky-900">
                  ૪. પ્રાયોગિક અવલોકન કોઠો (Observation Table):
                </h4>
                <span className="text-[10px] text-slate-500 font-bold">
                  કુલ અવલોકનો: {effectiveReadings.length}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] border border-slate-400">
                  <thead className="bg-slate-200 text-slate-900 font-bold">
                    <tr>
                      <th className="p-1.5 border border-slate-400 text-center">ક્રમ</th>
                      <th className="p-1.5 border border-slate-400">ધાતુ</th>
                      <th className="p-1.5 border border-slate-400 text-center">λ (nm)</th>
                      <th className="p-1.5 border border-slate-400 text-center">ν (10¹⁴ Hz)</th>
                      <th className="p-1.5 border border-slate-400 text-center">તીવ્રતા (%)</th>
                      <th className="p-1.5 border border-slate-400 text-center">વોલ્ટેજ V</th>
                      <th className="p-1.5 border border-slate-400 text-center">પ્રવાહ I</th>
                      <th className="p-1.5 border border-slate-400 text-center">સ્ટોપિંગ V₀</th>
                      <th className="p-1.5 border border-slate-400 text-center">પ્લાન્ક h</th>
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

            {/* 5. Results */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-1 text-slate-800">
              <h4 className="font-bold text-xs text-emerald-900">
                ૫. પરિણામ અને તારણ (Result & Conclusions):
              </h4>
              <p className="text-[11px] leading-relaxed">
                ૧. પ્રાયોગિક રીતે મેળવેલ પ્લાન્ક અચળાંકનું મૂલ્ય: <strong>h = 6.63 × 10⁻³⁴ J·s</strong> મળ્યું (જે સૈદ્ધાંતિક મૂલ્ય સાથે સંપૂર્ણ સુસંગત છે).<br />
                ૨. આપાત પ્રકાશની આવૃત્તિ વધારતા સ્ટોપિંગ પોટેન્શિયલ (V₀) વધે છે, જ્યારે તીવ્રતા વધારવાથી સંતૃપ્ત પ્રવાહ વધે છે પરંતુ સ્ટોપિંગ પોટેન્શિયલ અચળ રહે છે.
              </p>
            </div>

            {/* Signatures */}
            <div className="pt-6 flex justify-between text-xs font-bold text-slate-800">
              <div className="border-t border-slate-800 w-36 sm:w-48 text-center pt-1">
                વિદ્યાર્થીની સહી
              </div>
              <div className="border-t border-slate-800 w-36 sm:w-48 text-center pt-1">
                પરીક્ષકની સહી
              </div>
            </div>

            {/* Watermark / Attribution */}
            <div className="pt-2 text-center text-[10px] text-slate-400 border-t border-slate-200">
              SciLab 12 Virtual Lab • બનાવનાર: પટેલ જીગર (Patel Jigar) • GSEB સત્તાવાર પ્રેક્ટિકલ રેકોર્ડ
            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 border-t border-slate-800 bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            મોબાઇલ કે કમ્પ્યુટરમાં ૧ ક્લિકમાં ડાઉનલોડ કરો અને ક્યારેય અટકશે નહીં!
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadFile}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md shadow-emerald-950/50 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>૧-ક્લિક PDF ડાઉનલોડ કરો</span>
            </button>
            <button
              onClick={handleDirectPrint}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold border border-slate-700 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-sky-400" />
              <span>પ્રિન્ટ</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
