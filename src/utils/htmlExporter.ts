import type { AppLanguage } from '../context/LanguageContext';

/**
 * Generates a self-contained Single-File HTML with embedded CSS and JavaScript
 * for offline mobile execution of Class 12 Practicals in gu, en, or hi.
 */

export function generateStandaloneOhmsLawHTML(lang: AppLanguage = 'gu'): string {
  const tr = (gu: string, en: string, hi: string) =>
    lang === 'en' ? en : lang === 'hi' ? hi : gu;

  const fontLink =
    lang === 'gu'
      ? 'https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&display=swap'
      : lang === 'hi'
      ? 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap'
      : 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap';

  const fontFamily =
    lang === 'gu'
      ? "'Noto Sans Gujarati', sans-serif"
      : lang === 'hi'
      ? "'Noto Sans Devanagari', sans-serif"
      : "'Plus Jakarta Sans', system-ui, sans-serif";

  const keyOnLabel = tr('પ્લગ કી: ચાલુ (ON)', 'Plug Key: ON', 'प्लग कुंजी: चालू (ON)');
  const keyOffLabel = tr('પ્લગ કી: બંધ (OFF)', 'Plug Key: OFF', 'प्लग कुंजी: बंद (OFF)');
  const statusOk = tr('✓ પરિપથ સંપૂર્ણ જોડાયેલ છે. પ્રવાહ ચાલુ છે.', '✓ Circuit complete. Current is flowing.', '✓ परिपथ पूर्ण है। धारा प्रवाहित हो रही है।');
  const statusOff = tr('⚠️ પ્લગ કી બંધ છે. પરિપથમાં પ્રવાહ વહેતો નથી.', '⚠️ Plug key is OPEN. No current in circuit.', '⚠️ प्लग कुंजी खुली है। परिपथ में कोई धारा नहीं है।');
  const turnKeyAlert = tr('⚠️ કૃપા કરીને પહેલા પ્લગ કી ચાલુ કરો!', '⚠️ Please close the plug key first!', '⚠️ कृपया पहले प्लग कुंजी बंद (ON) करें!');
  const meanDefault = tr('સરેરાશ અવરોધ (R): -- Ω', 'Mean Resistance (R): -- Ω', 'औसत प्रतिरोध (R): -- Ω');
  const meanPrefix = tr('સરેરાશ અવરોધ R = ', 'Mean Resistance R = ', 'औसत प्रतिरोध R = ');
  const meanSuffix = tr(' Ω (અજ્ઞાત તારનો અવરોધ)', ' Ω (Unknown wire resistance)', ' Ω (अज्ञात तार का प्रतिरोध)');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>SciLab 12 - ${tr('ઓહ્મનો નિયમ (ઓફલાઇન વર્ઝન)', "Ohm's Law (Offline Lab)", 'ओम का नियम (ऑफलाइन संस्करण)')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fontLink}" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body { font-family: ${fontFamily}; background: #0f172a; color: #f8fafc; padding: 12px; }
    header { text-align: center; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid #334155; }
    h1 { font-size: 20px; color: #38bdf8; }
    p.sub { font-size: 13px; color: #94a3b8; margin-top: 4px; }
    .card { background: #1e293b; border-radius: 12px; padding: 16px; margin-bottom: 16px; border: 1px solid #334155; }
    .status-box { padding: 10px; border-radius: 8px; font-size: 14px; font-weight: 600; text-align: center; margin-bottom: 12px; }
    .status-ok { background: #065f46; color: #6ee7b7; border: 1px solid #10b981; }
    .status-err { background: #7f1d1d; color: #fca5a5; border: 1px solid #ef4444; }
    .controls-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
    button { background: #0284c7; color: white; border: none; padding: 10px 14px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
    button:active { transform: scale(0.97); }
    button.alt { background: #475569; }
    button.success { background: #16a34a; }
    .gauge-container { display: flex; justify-content: space-around; gap: 12px; margin: 16px 0; }
    .gauge { background: #0f172a; border: 2px solid #475569; border-radius: 12px; padding: 12px; text-align: center; flex: 1; position: relative; }
    .gauge-title { font-size: 13px; color: #cbd5e1; font-weight: 600; }
    .gauge-val { font-size: 22px; font-weight: 700; color: #38bdf8; margin: 8px 0; font-family: monospace; }
    .slider-box { margin: 12px 0; }
    .slider-box label { display: block; font-size: 13px; color: #94a3b8; margin-bottom: 4px; }
    input[type=range] { width: 100%; accent-color: #38bdf8; height: 8px; border-radius: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th, td { border: 1px solid #334155; padding: 8px 6px; text-align: center; }
    th { background: #0f172a; color: #38bdf8; }
    tr:nth-child(even) { background: #1e293b; }
  </style>
</head>
<body>
  <header>
    <h1>SciLab 12: ${tr("ઓહ્મનો નિયમ (Ohm's Law)", "Ohm's Law Simulator", 'ओम का नियम (सिमुलेटर)')}</h1>
    <p class="sub">${tr('ધોરણ-૧૨ ભૌતિકવિજ્ઞાન પ્રેક્ટિકલ - વાયરિંગ અને V-I આલેખ', 'Class 12 Physics Practical — Circuit & V-I Characteristics', 'कक्षा 12 भौतिकी प्रयोग — परिपथ और V-I ग्राफ')}</p>
  </header>

  <div class="card">
    <div id="status" class="status-box status-ok">${statusOk}</div>

    <div class="controls-grid">
      <button id="keyBtn" onclick="toggleKey()">${keyOnLabel}</button>
      <button class="alt" onclick="resetCircuit()">${tr('રીસેટ સર્કિટ', 'Reset Circuit', 'परिपथ रीसेट')}</button>
    </div>

    <div class="slider-box">
      <label>${tr('રીઓસ્ટેટ (ચલ અવરોધ) સ્થિતિ:', 'Rheostat (Variable Resistor):', 'रिओस्टेट (परिवर्ती प्रतिरोध):')} <span id="rheoVal">50%</span></label>
      <input type="range" id="rheoSlider" min="1" max="100" value="50" oninput="updatePhysics()">
    </div>

    <div class="slider-box">
      <label>${tr('બેટરી વોલ્ટેજ:', 'Battery Voltage:', 'बैटरी वोल्टेज:')} <span id="batVal">6.0 V</span></label>
      <input type="range" id="batSlider" min="2" max="12" step="2" value="6" oninput="updatePhysics()">
    </div>

    <div class="gauge-container">
      <div class="gauge">
        <div class="gauge-title">${tr('એમીટર (I)', 'Ammeter (I)', 'अमीटर (I)')}</div>
        <div class="gauge-val" id="ammeterDisp">0.40 A</div>
        <div style="font-size:11px; color:#64748b">${tr('શ્રેણી જોડાણ (+) & (-)', 'Series Connection (+) & (-)', 'श्रेणी क्रम संयोजन (+) & (-)')}</div>
      </div>
      <div class="gauge">
        <div class="gauge-title">${tr('વોલ્ટમીટર (V)', 'Voltmeter (V)', 'वोल्टमीटर (V)')}</div>
        <div class="gauge-val" id="voltmeterDisp">4.00 V</div>
        <div style="font-size:11px; color:#64748b">${tr('સમાંતર જોડાણ (+) & (-)', 'Parallel Connection (+) & (-)', 'समांतर क्रम संयोजन (+) & (-)')}</div>
      </div>
    </div>

    <button class="success" style="width:100%; margin-top:8px;" onclick="addReading()">${tr('+ અવલોકન કોઠામાં રીડિંગ ઉમેરો', '+ Add Reading to Table', '+ अवलोकन तालिका में रीडिंग जोड़ें')}</button>
  </div>

  <div class="card">
    <div style="display:flex; justify-content:space-between; align-items:center;">
      <h3 style="font-size:16px; color:#38bdf8;">${tr('અવલોકન કોઠો (V vs I)', 'Observation Table (V vs I)', 'अवलोकन तालिका (V vs I)')}</h3>
      <button class="alt" style="padding:4px 8px; font-size:12px;" onclick="clearTable()">${tr('સાફ કરો', 'Clear', 'साफ़ करें')}</button>
    </div>
    <table>
      <thead>
        <tr>
          <th>${tr('ક્રમ', 'Sr.', 'क्र.')}</th>
          <th>${tr('વોલ્ટેજ V (વોલ્ટ)', 'Voltage V (V)', 'वोल्टेज V (V)')}</th>
          <th>${tr('પ્રવાહ I (એમ્પીયર)', 'Current I (A)', 'धारा I (A)')}</th>
          <th>${tr('અવરોધ R = V/I (Ω)', 'Resistance R = V/I (Ω)', 'प्रतिरोध R = V/I (Ω)')}</th>
        </tr>
      </thead>
      <tbody id="tableBody">
      </tbody>
    </table>
    <div style="margin-top:12px; font-size:14px; font-weight:700; color:#4ade80;" id="meanR">
      ${meanDefault}
    </div>
  </div>

  <script>
    let isKeyOn = true;
    let resistorR = 10.0;
    let readings = [];
    const KEY_ON_TXT = ${JSON.stringify(keyOnLabel)};
    const KEY_OFF_TXT = ${JSON.stringify(keyOffLabel)};
    const STATUS_OK_TXT = ${JSON.stringify(statusOk)};
    const STATUS_OFF_TXT = ${JSON.stringify(statusOff)};
    const TURN_KEY_MSG = ${JSON.stringify(turnKeyAlert)};
    const MEAN_DEF = ${JSON.stringify(meanDefault)};
    const MEAN_PRE = ${JSON.stringify(meanPrefix)};
    const MEAN_SUF = ${JSON.stringify(meanSuffix)};

    function updatePhysics() {
      const batV = parseFloat(document.getElementById('batSlider').value);
      const rheoPercent = parseFloat(document.getElementById('rheoSlider').value);
      const rheoR = (rheoPercent / 100) * 20;

      document.getElementById('batVal').innerText = batV.toFixed(1) + ' V';
      document.getElementById('rheoVal').innerText = rheoPercent + '%';

      const statusEl = document.getElementById('status');

      if (!isKeyOn) {
        document.getElementById('ammeterDisp').innerText = '0.00 A';
        document.getElementById('voltmeterDisp').innerText = '0.00 V';
        statusEl.className = 'status-box status-err';
        statusEl.innerText = STATUS_OFF_TXT;
        return;
      }

      statusEl.className = 'status-box status-ok';
      statusEl.innerText = STATUS_OK_TXT;

      const totalR = resistorR + rheoR + 0.5;
      const current = batV / totalR;
      const voltage = current * resistorR;

      document.getElementById('ammeterDisp').innerText = current.toFixed(2) + ' A';
      document.getElementById('voltmeterDisp').innerText = voltage.toFixed(2) + ' V';
    }

    function toggleKey() {
      isKeyOn = !isKeyOn;
      const btn = document.getElementById('keyBtn');
      btn.innerText = isKeyOn ? KEY_ON_TXT : KEY_OFF_TXT;
      btn.style.background = isKeyOn ? '#0284c7' : '#dc2626';
      updatePhysics();
    }

    function addReading() {
      if (!isKeyOn) {
        const statusEl = document.getElementById('status');
        statusEl.className = 'status-box status-err';
        statusEl.innerText = TURN_KEY_MSG;
        return;
      }
      const v = parseFloat(document.getElementById('voltmeterDisp').innerText);
      const i = parseFloat(document.getElementById('ammeterDisp').innerText);
      if (i === 0) return;
      const r = v / i;

      readings.push({ v, i, r });
      renderTable();
      saveToStorage();
    }

    function renderTable() {
      const tbody = document.getElementById('tableBody');
      tbody.innerHTML = '';
      let sumR = 0;

      readings.forEach((item, index) => {
        sumR += item.r;
        const tr = document.createElement('tr');
        tr.innerHTML = \`
          <td>\${index + 1}</td>
          <td>\${item.v.toFixed(2)}</td>
          <td>\${item.i.toFixed(2)}</td>
          <td>\${item.r.toFixed(2)}</td>
        \`;
        tbody.appendChild(tr);
      });

      if (readings.length > 0) {
        const mean = sumR / readings.length;
        document.getElementById('meanR').innerText = MEAN_PRE + mean.toFixed(2) + MEAN_SUF;
      } else {
        document.getElementById('meanR').innerText = MEAN_DEF;
      }
    }

    function clearTable() {
      readings = [];
      renderTable();
      saveToStorage();
    }

    function saveToStorage() {
      try {
        localStorage.setItem('scilab12_ohms_data', JSON.stringify(readings));
      } catch (e) {}
    }

    function loadFromStorage() {
      try {
        const d = localStorage.getItem('scilab12_ohms_data');
        if (d) {
          readings = JSON.parse(d);
          renderTable();
        }
      } catch (e) {}
    }

    function resetCircuit() {
      document.getElementById('rheoSlider').value = 50;
      document.getElementById('batSlider').value = 6;
      isKeyOn = false;
      toggleKey();
    }

    loadFromStorage();
    updatePhysics();
  </script>
</body>
</html>`;
}

export function generateStandaloneTitrationHTML(lang: AppLanguage = 'gu'): string {
  const tr = (gu: string, en: string, hi: string) =>
    lang === 'en' ? en : languageHi(lang, hi, gu);

  const fontLink =
    lang === 'gu'
      ? 'https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&display=swap'
      : lang === 'hi'
      ? 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap'
      : 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap';

  const fontFamily =
    lang === 'gu'
      ? "'Noto Sans Gujarati', sans-serif"
      : lang === 'hi'
      ? "'Noto Sans Devanagari', sans-serif"
      : "'Plus Jakarta Sans', system-ui, sans-serif";

  const step1 = tr('પગલું ૧: પીપેટ વડે કોનિકલ ફ્લાસ્કમાં 10 ml HCl ઉમેરો.', 'Step 1: Pipette 10 ml HCl into the conical flask.', 'चरण 1: पिपेट से शंक्वाकार फ्लास्क में 10 ml HCl डालें।');
  const step2 = tr('પગલું ૨: ફ્લાસ્કમાં ૨-૩ ટીપાં ફેનોલ્ફથેલીન ઈન્ડિકેટર ઉમેરો.', 'Step 2: Add 2-3 drops of phenolphthalein indicator.', 'चरण 2: फ्लास्क में 2-3 बूंद फेनोल्फथेलिन सूचक मिलाएँ।');
  const step3 = tr('પગલું ૩: બ્યુરેટનો વાલ્વ ખોલી ધીમે ધીમે NaOH ઉમેરો અને ફ્લાસ્ક હલાવો.', 'Step 3: Open stopcock to add NaOH dropwise while swirling.', 'चरण 3: ब्यूरेट का वाल्व खोलकर बूंद-बूंद NaOH डालें।');
  const endpointTxt = tr('✨ અંતિમ બિંદુ (End-Point) આવી ગયું! આછો ગુલાબી રંગ.', '✨ End-Point reached! Faint permanent pink color.', '✨ अंतिम बिंदु आ गया! हल्का स्थायी गुलाबी रंग।');
  const overTxt = tr('⚠️ વધુ પડતો NaOH ઉમેરાયો (ઓવર ટાઇટ્રેશન)!', '⚠️ Excess NaOH added (Over-titrated)!', '⚠️ अधिक NaOH डल गया (ओवर अनुमापन)!');
  const nextTxt = tr('નવો પ્રયોગ શરૂ કરવા ફરીથી પીપેટ વડે 10 ml HCl લો.', 'Pipette 10 ml HCl again to start the next trial.', 'अगला प्रयोग शुरू करने के लिए फिर से 10 ml HCl लें।');
  const valveOpenTxt = tr('વાલ્વ ખોલો (બુંદ-બુંદ)', 'Open Valve (Dropwise)', 'वाल्व खोलें (बूंद-बूंद)');
  const valveCloseTxt = tr('વાલ્વ બંધ કરો (Stop)', 'Close Valve (Stop)', 'वाल्व बंद करें (Stop)');
  const concordantPre = tr('સુસંગત રીડિંગ V = ', 'Concordant Reading V = ', 'समान रीडिंग V = ');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>SciLab 12 - ${tr('ટાઇટ્રેશન પ્રયોગ (કદમાપક પૃથક્કરણ)', 'Acid-Base Titration Lab', 'अनुमापन प्रयोग (आयतनमितीय विश्लेषण)')}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${fontLink}" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; }
    body { font-family: ${fontFamily}; background: #090d16; color: #f8fafc; padding: 12px; }
    header { text-align: center; margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #1e293b; }
    h1 { font-size: 19px; color: #f472b6; }
    .card { background: #131b2e; border-radius: 12px; padding: 14px; margin-bottom: 12px; border: 1px solid #1e293b; }
    .bench { display: flex; flex-direction: column; align-items: center; position: relative; min-height: 280px; justify-content: center; }
    .flask-liquid { transition: fill 0.4s ease; }
    button { background: #ec4899; color: white; border: none; padding: 10px 14px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; }
    button:active { transform: scale(0.97); }
    button.alt { background: #334155; }
    button.success { background: #16a34a; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { border: 1px solid #334155; padding: 6px; text-align: center; }
    th { background: #1e293b; color: #f472b6; }
  </style>
</head>
<body>
  <header>
    <h1>SciLab 12: ${tr('એસિડ-બેઇઝ ટાઇટ્રેશન (Titration)', 'Acid-Base Titration Lab', 'अम्ल-क्षार अनुमापन (Titration)')}</h1>
    <p style="font-size:12px; color:#94a3b8;">${tr('0.1 M HCl વિરુદ્ધ 0.1 M NaOH (સૂચક: ફેનોલ્ફથેલીન)', '0.1 M HCl vs 0.1 M NaOH (Indicator: Phenolphthalein)', '0.1 M HCl बनाम 0.1 M NaOH (सूचक: फेनोल्फथेलिन)')}</p>
  </header>

  <div class="card">
    <div style="font-size:14px; margin-bottom:8px; color:#cbd5e1;" id="stepTxt">${step1}</div>
    <div style="display:flex; gap:8px; margin-bottom:12px;">
      <button id="pipetteBtn" onclick="pipetteAcid()">${tr('પીપેટ વડે 10 ml HCl લો', 'Pipette 10 ml HCl', 'पिपेट से 10 ml HCl लें')}</button>
      <button id="indBtn" class="alt" onclick="addIndicator()" disabled>${tr('ફેનોલ્ફથેલીન ઉમેરો', 'Add Phenolphthalein', 'फेनोल्फथेलिन डालें')}</button>
    </div>

    <div class="bench">
      <svg width="220" height="260" viewBox="0 0 220 260">
        <rect x="30" y="20" width="8" height="230" fill="#64748b" rx="2"/>
        <rect x="15" y="245" width="100" height="10" fill="#475569" rx="3"/>
        <rect x="35" y="60" width="60" height="6" fill="#64748b"/>
        <rect x="90" y="20" width="18" height="150" fill="rgba(255,255,255,0.15)" stroke="#94a3b8" stroke-width="1.5" rx="3"/>
        <rect id="buretteLiquid" x="91" y="20" width="16" height="148" fill="#38bdf8" opacity="0.6"/>
        <circle id="valve" cx="99" cy="178" r="6" fill="#f59e0b" onclick="toggleValve()" style="cursor:pointer;"/>
        <line x1="99" y1="172" x2="99" y2="184" stroke="#d97706" stroke-width="3"/>
        <path d="M 97 185 L 101 185 L 99 195 Z" fill="#94a3b8"/>
        <circle id="drop" cx="99" cy="205" r="3" fill="#38bdf8" opacity="0"/>
        <rect x="70" y="240" width="70" height="6" fill="#ffffff" rx="1"/>
        <path d="M 94 200 L 104 200 L 104 208 L 122 240 L 76 240 L 94 208 Z" fill="rgba(255,255,255,0.1)" stroke="#cbd5e1" stroke-width="1.5"/>
        <path id="flaskLiquid" d="M 85 224 L 113 224 L 120 238 L 78 238 Z" fill="rgba(226,232,240,0.2)"/>
      </svg>
      <div style="font-size:16px; font-weight:700; color:#f472b6; margin-top:6px;">
        ${tr('બ્યુરેટ રીડિંગ:', 'Burette Reading:', 'ब्यूरेट रीडिंग:')} <span id="buretteVal">0.0</span> ml
      </div>
    </div>

    <div style="display:flex; gap:8px; margin-top:8px;">
      <button id="valveBtn" onclick="toggleValve()" disabled style="flex:1;">${valveOpenTxt}</button>
      <button class="alt" onclick="recordTrial()">${tr('રીડિંગ નોંધો', 'Record Reading', 'रीडिंग दर्ज करें')}</button>
    </div>
  </div>

  <div class="card">
    <h3 style="font-size:15px; color:#f472b6; margin-bottom:8px;">${tr('અવલોકન કોઠો', 'Observation Table', 'अवलोकन तालिका')}</h3>
    <table>
      <thead>
        <tr>
          <th>${tr('પ્રયોગ ક્રમ', 'Trial No.', 'प्रयोग क्र.')}</th>
          <th>${tr('પ્રારંભિક રીડિંગ (ml)', 'Initial Reading (ml)', 'प्रारंभिक रीडिंग (ml)')}</th>
          <th>${tr('અંતિમ રીડિંગ (ml)', 'Final Reading (ml)', 'अंतिम रीडिंग (ml)')}</th>
          <th>${tr('વપરાયેલ NaOH (ml)', 'Volume Used (ml)', 'प्रयुक्त NaOH (ml)')}</th>
        </tr>
      </thead>
      <tbody id="trialBody"></tbody>
    </table>
    <div id="concordantText" style="margin-top:10px; font-size:14px; font-weight:700; color:#4ade80;">
      ${tr('સુસંગત રીડિંગ: -- ml', 'Concordant Reading: -- ml', 'समान रीडिंग: -- ml')}
    </div>
  </div>

  <script>
    let hasAcid = false;
    let hasIndicator = false;
    let buretteVolume = 0.0;
    let isFlowing = false;
    let flowInterval = null;
    let endpoint = 10.0;
    let trials = [];
    const STEP2 = ${JSON.stringify(step2)};
    const STEP3 = ${JSON.stringify(step3)};
    const ENDPT = ${JSON.stringify(endpointTxt)};
    const OVER = ${JSON.stringify(overTxt)};
    const NEXT_TXT = ${JSON.stringify(nextTxt)};
    const V_OPEN = ${JSON.stringify(valveOpenTxt)};
    const V_CLOSE = ${JSON.stringify(valveCloseTxt)};
    const CONC_PRE = ${JSON.stringify(concordantPre)};

    function pipetteAcid() {
      hasAcid = true;
      document.getElementById('stepTxt').innerText = STEP2;
      document.getElementById('pipetteBtn').disabled = true;
      document.getElementById('indBtn').disabled = false;
      document.getElementById('indBtn').className = 'success';
      updateFlaskColor();
    }

    function addIndicator() {
      hasIndicator = true;
      document.getElementById('stepTxt').innerText = STEP3;
      document.getElementById('indBtn').disabled = true;
      document.getElementById('valveBtn').disabled = false;
      updateFlaskColor();
    }

    function toggleValve() {
      if (!hasAcid || !hasIndicator) return;
      isFlowing = !isFlowing;
      const btn = document.getElementById('valveBtn');
      btn.innerText = isFlowing ? V_CLOSE : V_OPEN;
      btn.style.background = isFlowing ? '#ef4444' : '#ec4899';

      if (isFlowing) {
        flowInterval = setInterval(() => {
          if (buretteVolume >= 20.0) {
            toggleValve();
            return;
          }
          buretteVolume += 0.1;
          document.getElementById('buretteVal').innerText = buretteVolume.toFixed(1);
          const drop = document.getElementById('drop');
          drop.setAttribute('opacity', '1');
          setTimeout(() => drop.setAttribute('opacity', '0'), 150);
          updateFlaskColor();
        }, 300);
      } else {
        clearInterval(flowInterval);
      }
    }

    function updateFlaskColor() {
      const liquid = document.getElementById('flaskLiquid');
      if (!hasAcid) {
        liquid.setAttribute('fill', 'rgba(226,232,240,0.2)');
        return;
      }
      if (!hasIndicator) {
        liquid.setAttribute('fill', 'rgba(203,213,225,0.4)');
        return;
      }
      if (buretteVolume < endpoint) {
        liquid.setAttribute('fill', 'rgba(226,232,240,0.5)');
      } else if (buretteVolume >= endpoint && buretteVolume <= endpoint + 0.3) {
        liquid.setAttribute('fill', '#f472b6');
        document.getElementById('stepTxt').innerText = ENDPT;
      } else {
        liquid.setAttribute('fill', '#db2777');
        document.getElementById('stepTxt').innerText = OVER;
      }
    }

    function recordTrial() {
      if (buretteVolume === 0) return;
      trials.push({
        trialNo: trials.length + 1,
        initial: 0.0,
        final: buretteVolume,
        used: buretteVolume
      });
      renderTrials();
      buretteVolume = 0.0;
      if (isFlowing) toggleValve();
      document.getElementById('buretteVal').innerText = '0.0';
      hasAcid = false;
      hasIndicator = false;
      document.getElementById('pipetteBtn').disabled = false;
      document.getElementById('indBtn').disabled = true;
      document.getElementById('valveBtn').disabled = true;
      document.getElementById('stepTxt').innerText = NEXT_TXT;
      updateFlaskColor();
    }

    function renderTrials() {
      const tb = document.getElementById('trialBody');
      tb.innerHTML = '';
      trials.forEach(t => {
        const tr = document.createElement('tr');
        tr.innerHTML = \`
          <td>\${t.trialNo}</td>
          <td>\${t.initial.toFixed(1)}</td>
          <td>\${t.final.toFixed(1)}</td>
          <td>\${t.used.toFixed(1)}</td>
        \`;
        tb.appendChild(tr);
      });
      if (trials.length > 0) {
        document.getElementById('concordantText').innerText = CONC_PRE + trials[trials.length-1].used.toFixed(1) + ' ml (NaOH)';
      }
    }
  </script>
</body>
</html>`;
}

function languageHi(lang: AppLanguage, hi: string, gu: string): string {
  return lang === 'hi' ? hi : gu;
}
