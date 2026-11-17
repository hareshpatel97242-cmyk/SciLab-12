/**
 * SciLab 12 - AI Codebase & Full API Documentation Generator
 * Generates print-ready HTML for PDF export and downloadable markdown documentation.
 */

export function generateAICodePrintableHTML(): string {
  return `<!DOCTYPE html>
<html lang="gu">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>SciLab 12 - Complete AI Backend & API Documentation (GSEB Class 12)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;600&family=Noto+Sans+Gujarati:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    @page {
      size: A4;
      margin: 15mm 15mm 20mm 15mm;
      @bottom-right {
        content: counter(page) " / " counter(pages);
      }
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: 'Noto Sans Gujarati', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #ffffff;
      color: #0f172a;
      line-height: 1.6;
      font-size: 13px;
      padding: 24px;
    }
    @media print {
      body {
        padding: 0;
        background: #ffffff !important;
        color: #000000 !important;
      }
      .no-print {
        display: none !important;
      }
      .page-break {
        page-break-before: always;
      }
      pre {
        page-break-inside: avoid;
        border: 1px solid #cbd5e1 !important;
        background: #f8fafc !important;
        color: #0f172a !important;
      }
      .card {
        page-break-inside: avoid;
        box-shadow: none !important;
        border: 1px solid #cbd5e1 !important;
      }
    }

    /* Print action bar on screen */
    .action-bar {
      position: sticky;
      top: 12px;
      z-index: 999;
      background: #0f172a;
      color: white;
      padding: 12px 20px;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
    }
    .action-btn {
      background: #0284c7;
      color: white;
      border: none;
      padding: 8px 18px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: background 0.2s;
    }
    .action-btn:hover {
      background: #0369a1;
    }
    .action-btn.secondary {
      background: #334155;
    }
    .action-btn.secondary:hover {
      background: #475569;
    }

    /* Header */
    .doc-header {
      border-bottom: 2px solid #0284c7;
      padding-bottom: 16px;
      margin-bottom: 24px;
    }
    .badge {
      display: inline-block;
      background: #e0f2fe;
      color: #0369a1;
      padding: 3px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      margin-bottom: 8px;
    }
    h1 {
      font-size: 24px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 6px;
    }
    .subtitle {
      font-size: 13px;
      color: #64748b;
    }

    h2 {
      font-size: 18px;
      font-weight: 700;
      color: #0369a1;
      margin-top: 28px;
      margin-bottom: 12px;
      padding-bottom: 6px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    h3 {
      font-size: 15px;
      font-weight: 700;
      color: #1e293b;
      margin-top: 18px;
      margin-bottom: 8px;
    }
    p, li {
      color: #334155;
      font-size: 13px;
      margin-bottom: 8px;
    }
    ul, ol {
      padding-left: 20px;
      margin-bottom: 12px;
    }

    .card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .card.accent {
      border-left: 4px solid #0284c7;
      background: #f0f9ff;
    }

    /* Code blocks */
    pre {
      background: #0f172a;
      color: #e2e8f0;
      padding: 14px 16px;
      border-radius: 8px;
      font-family: 'Fira Code', monospace;
      font-size: 11.5px;
      line-height: 1.5;
      overflow-x: auto;
      margin: 12px 0 16px 0;
      white-space: pre-wrap;
      word-break: break-word;
    }
    code {
      font-family: 'Fira Code', monospace;
      font-size: 11.5px;
      background: #e2e8f0;
      color: #0f172a;
      padding: 1px 5px;
      border-radius: 4px;
    }
    pre code {
      background: transparent;
      color: inherit;
      padding: 0;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #cbd5e1;
      padding: 8px 10px;
      text-align: left;
    }
    th {
      background: #f1f5f9;
      font-weight: 700;
      color: #0f172a;
    }
    tr:nth-child(even) {
      background: #f8fafc;
    }
    .tag {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
      font-family: monospace;
    }
    .tag.get { background: #dcfce7; color: #166534; }
    .tag.post { background: #dbeafe; color: #1e40af; }
  </style>
</head>
<body>

  <!-- Screen Action Bar (Hidden in Print) -->
  <div class="action-bar no-print">
    <div>
      <strong>SciLab 12 - AI API & Codebase Documentation</strong>
      <div style="font-size: 11px; color: #94a3b8;">તમારા બ્રાઉઝરના પ્રિન્ટ ડાયલોગ દ્વારા આને PDF તરીકે સેવ કરો</div>
    </div>
    <div style="display: flex; gap: 10px;">
      <button class="action-btn" onclick="window.print()">
        🖨️ PDF ડાઉનલોડ / સેવ કરો (Print to PDF)
      </button>
      <button class="action-btn secondary" onclick="window.close()">
        બંધ કરો (Close)
      </button>
    </div>
  </div>

  <!-- Document Header -->
  <div class="doc-header">
    <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 12px;">
      <img src="/logo.png" alt="SciLab 12 Emblem" style="width: 80px; height: 80px; border-radius: 50%; box-shadow: 0 4px 14px rgba(0,0,0,0.18);" />
    </div>
    <span class="badge">GSEB CLASS 12 SCIENCE • AI PRACTICAL LAB ASSISTANT</span>
    <div style="margin-top: 8px; margin-bottom: 6px;">
      <span style="display: inline-block; padding: 4px 14px; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 9999px; color: #92400e; font-weight: 700; font-size: 12px;">
        ✨ એપ્લિકેશન નિર્માતા: પટેલ જીગર (Patel Jigar)
      </span>
    </div>
    <h1>SciLab 12: સંપૂર્ણ AI કોડબેઝ & API બ્લુપ્રિન્ટ (Full Code PDF)</h1>
    <p class="subtitle">
      આ દસ્તાવેજમાં SciLab 12 એપ્લિકેશનમાં વપરાયેલ સંપૂર્ણ AI બેકએન્ડ કોડ, Gemini SDK ઇન્ટિગ્રેશન, રીયલ-ટાઇમ SSE સ્ટ્રીમિંગ, સિસ્ટમ પ્રોમ્પ્ટ્સ, GSEB નોલેજ એન્જિન અને તમારી પોતાની કસ્ટમ API બનાવવાની સ્ટેપ-બાય-સ્ટેપ માર્ગદર્શિકા સમાવિષ્ટ છે.
    </p>
  </div>

  <!-- Quick Overview Table -->
  <div class="card accent">
    <h3 style="margin-top:0; color:#0369a1;">📌 આ દસ્તાવેજ શા માટે ઉપયોગી છે?</h3>
    <p>
      તમે આ કોડનો ઉપયોગ કરીને તમારી પોતાની વેબસાઇટ, મોબાઇલ એપ્લિકેશન (Android/iOS), ટેલિગ્રામ બોટ અથવા શાળા/કોલેજના પોર્ટલ માટે <strong>SciLab 12 જેવી અત્યંત ઝડપી GSEB AI Lab Assistant API</strong> બનાવી શકો છો.
    </p>
    <table>
      <thead>
        <tr>
          <th>એન્ડપોઇન્ટ (Route)</th>
          <th>મેથડ</th>
          <th>કાર્ય (Function)</th>
          <th>મોડેલ</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><code>/api/assistant/chat-stream</code></td>
          <td><span class="tag post">POST</span></td>
          <td>રીયલ-ટાઇમ ટોકન સ્ટ્રીમિંગ (Server-Sent Events) - સબ-300ms રિસ્પોન્સ</td>
          <td><code>gemini-3.1-flash-lite</code> / <code>gemini-3.8-flash</code></td>
        </tr>
        <tr>
          <td><code>/api/assistant/chat</code></td>
          <td><span class="tag post">POST</span></td>
          <td>સ્ટાન્ડર્ડ JSON આસિસ્ટન્ટ રિસ્પોન્સ (ગણતરી, રીડિંગ્સ અને વાઇવા)</td>
          <td><code>gemini-3.8-flash</code> (Thinking Level: LOW)</td>
        </tr>
        <tr>
          <td><code>/api/quiz/generate</code></td>
          <td><span class="tag post">POST</span></td>
          <td>પ્રયોગ આધારિત વૈચારિક GSEB MCQs (Structured JSON Schema)</td>
          <td><code>gemini-3.8-flash</code></td>
        </tr>
        <tr>
          <td><code>/api/health</code></td>
          <td><span class="tag get">GET</span></td>
          <td>સર્વર સ્ટેટસ & હેલ્થ ચેક</td>
          <td>Node.js Express</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- SECTION 1: Backend Server Code -->
  <h2>વિભાગ ૧: સંપૂર્ણ બેકએન્ડ API સર્વર કોડ (server.ts)</h2>
  <p>
    આ કોડ Express.js અને Google ના આધુનિક <code>@google/genai</code> SDK નો ઉપયોગ કરે છે. તેમાં મલ્ટી-મોડેલ ફોલબેક પાઇપલાઇન, લો-લેટન્સી થિંકિંગ કન્ફિગરેશન અને Server-Sent Events (SSE) સ્ટ્રીમિંગ લાગુ કરેલ છે.
  </p>

  <pre><code>import express from "express";
import path from "path";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// 1. Server-side Gemini initialization using @google/genai SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set!");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "scilab12-api",
        },
      },
    });
  }
  return aiClient;
}

// 2. Resilient ultra-fast model cascade
// Primary: gemini-3.8-flash (General fast model)
// Secondary: gemini-3.1-flash-lite (Ultra-fast token streaming)
// Fallback: gemini-flash-latest
const FAST_MODELS = ["gemini-3.8-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];

async function generateContentWithRetry(
  params: {
    contents: any;
    config?: any;
    preferredModel?: string;
  },
  maxRetries = 1
): Promise<any> {
  const ai = getGeminiClient();
  let lastError: any = null;

  const modelsToTry = params.preferredModel 
    ? [params.preferredModel, ...FAST_MODELS.filter(m => m !== params.preferredModel)]
    : FAST_MODELS;

  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: params.contents,
          config: {
            ...params.config,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
        if (response) {
          return response;
        }
      } catch (err: any) {
        lastError = err;
        const isTransient =
          err?.status === 503 ||
          err?.status === 429 ||
          err?.message?.includes("503") ||
          err?.message?.includes("high demand") ||
          err?.message?.includes("UNAVAILABLE") ||
          err?.message?.includes("RESOURCE_EXHAUSTED");

        if (isTransient && attempt < maxRetries) {
          const delayMs = 300 * (attempt + 1);
          console.warn(\`[Gemini API] Transient \${err?.status || "503"} on \${modelName}. Quick retry in \${delayMs}ms...\`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else {
          console.warn(\`[Gemini API] Switching to next model from \${modelName}...\`);
          break;
        }
      }
    }
  }

  throw lastError || new Error("Gemini models currently unavailable.");
}

// 3. Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "SciLab 12 Virtual Lab Assistant API", streaming: true });
});

// 4. GSEB Class 12 Science Virtual Lab Assistant System Prompt
const SYSTEM_INSTRUCTION = \`તમે ધોરણ-12 સાયન્સ (Physics અને Chemistry) ના ગુજરાત બોર્ડ (GSEB) ના વિદ્યાર્થીઓ માટે એક અત્યંત ઝડપી અને સચોટ આભાસી (Virtual) પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ છો.
તમારું મુખ્ય કાર્ય વિદ્યાર્થીઓને મોબાઇલમાં જાતે ભૌતિકવિજ્ઞાન અને રસાયણવિજ્ઞાનના તમામ ૨૫ પ્રેક્ટિકલ્સ સમજી શકે, વર્ચ્યુઅલ રીતે કરી શકે અને સાચાં પરિણામો મેળવી શકે તે માટે મદદ કરવાનું છે.

નિયમો:
1. ભાષા: હંમેશા સ્પષ્ટ, સરળ અને શુદ્ધ ગુજરાતી ભાષાનો ઉપયોગ કરવો.
2. ઝડપી & ઉપયોગી જવાબ: વિદ્યાર્થીના પ્રશ્નનો સીધો, મુદ્દાસર અને વ્યવહારુ જવાબ આપવો.
3. મુખ્ય તબક્કાઓ (જ્યારે વિગતવાર પ્રયોગ પૂછાય ત્યારે):
   - પ્રયોગનું નામ અને હેતુ
   - જરૂરી સાધનો / રસાયણો
   - મુખ્ય સૂત્ર અને સિદ્ધાંત
   - સ્ટેપ-બાય-સ્ટેપ રીડિંગ લેવાની રીત
   - આભાસી અવલોકન કોઠો અને ગણતરી
   - સાવચેતીઓ અને વાઇવા ટિપ્સ
4. જો વિદ્યાર્થી રીડિંગ્સ આપે (દા.ત. V=2.8V, I=0.7A), તો તરત જ સાચી ગણતરી (દા.ત. R = V/I = 4.0 Ω) અને એકમ સાથે જવાબ આપવો.
5. જો રસાયણવિજ્ઞાનમાં કોઈ રંગ કસોટી કે દ્રાવણ વિશે પૂછે, તો થતો ચોક્કસ રંગ પરિવર્તન (દા.ત. ફેનોલ્ફથેલીન એસિડમાં રંગહીન અને બેઇઝમાં ગુલાબી), અવક્ષેપ અને સંતુલિત રાસાયણિક સમીકરણ આપવું.
6. જવાબમાં મહત્વના સૂત્રો અને મુદ્દાઓ બોલ્ડ અને બુલેટ પોઇન્ટ્સમાં આપવા જેથી વિદ્યાર્થી તરત વાંચી શકે.
7. નિર્માતા & પરિચય: એપ્લિકેશનનું નામ 'SciLab 12' છે અને નિર્માતા પટેલ જીગર (Patel Jigar) છે.\`;

// 5. Curated Instant GSEB Knowledge Generator (0ms Zero-Latency Offline Fallback)
function getCuratedGSEBReply(
  experimentContext?: string, 
  message?: string, 
  calculationInputs?: Record<string, any>
): string {
  const q = (message || '').toLowerCase();

  // Instant calculation if inputs exist
  if (calculationInputs && Object.keys(calculationInputs).length > 0) {
    const { ohmsV, ohmsI, mbR, mbL, potL1, potL2, titrM2, titrV2, titrV1, calcType } = calculationInputs;
    if (calcType === 'ohms' && ohmsV && ohmsI) {
      const r = (Number(ohmsV) / Number(ohmsI)).toFixed(2);
      return \`⚡ **ઓહ્મના નિયમની ત્વરિત ગણતરી (Instant Calculation):**\\n\\n• **વોલ્ટેજ (V):** \${ohmsV} V\\n• **પ્રવાહ (I):** \${ohmsI} A\\n• **સૂત્ર:** $R = \\\\frac{V}{I}$\\n• **ગણતરી અવરોધ (R):** **\${r} Ω**\\n\\n📌 **નિષ્કર્ષ:** પ્રવાહ અને વોલ્ટેજનો આલેખ ઉદગમબિંદુમાંથી પસાર થતી સુરેખા મળે છે, જે ઓહ્મના નિયમનું સમર્થન કરે છે.\`;
    }
    if (calcType === 'meter_bridge' && mbR && mbL) {
      const x = (Number(mbR) * (100 - Number(mbL)) / Number(mbL)).toFixed(2);
      return \`⚡ **મીટર બ્રિજ ત્વરિત ગણતરી:**\\n\\n• **જ્ઞાત અવરોધ (R):** \${mbR} Ω\\n• **તટસ્થ લંબાઈ (l):** \${mbL} cm\\n• **સૂત્ર:** $X = R \\\\times \\\\frac{100 - l}{l}$\\n• **અજ્ઞાત અવરોધ (X):** **\${x} Ω**\\n\\n📌 **સાવચેતી:** જોકી કળને તાર પર ધીમેથી સ્પર્શ કરાવો, તાર પર ઘસવી નહીં.\`;
    }
    if (calcType === 'potentiometer_emf' && potL1 && potL2) {
      const ratio = (Number(potL1) / Number(potL2)).toFixed(3);
      return \`⚡ **પોટેન્શિયોમીટર EMF સરખામણી:**\\n\\n• **લેકલાન્શે કોષ સંતુલન લંબાઈ (l₁):** \${potL1} cm\\n• **ડેનિયલ કોષ સંતુલન લંબાઈ (l₂):** \${potL2} cm\\n• **સૂત્ર:** $\\\\frac{E_1}{E_2} = \\\\frac{l_1}{l_2}$\\n• **EMF ગુણોત્તર:** **\${ratio}**\\n\\n📌 **પરિણામ:** લેકલાન્શે કોષનું EMF (~1.4V) ડેનિયલ કોષના EMF (~1.08V) કરતાં વધારે છે.\`;
    }
    if (calcType === 'titration' && titrM2 && titrV2 && titrV1) {
      const m1 = ((Number(titrM2) * Number(titrV2)) / Number(titrV1)).toFixed(4);
      return \`⚡ **ટાઇટ્રેશન મોલારિટી ગણતરી:**\\n\\n• **સૂત્ર:** $M_1 V_1 = M_2 V_2$\\n• **અજ્ઞાત દ્રાવણની મોલારિટી (M₁):** **\${m1} M**\\n\\n📌 **અંતિમબિંદુ:** ફેનોલ્ફથેલીન સૂચક હોય તો દ્રાવણ આછું ગુલાબી બને છે.\`;
    }
  }

  // Precaution queries
  if (q.includes('સાવચેતી') || q.includes('ભૂલો') || q.includes('precaution')) {
    return \`⚠️ **GSEB ધોરણ-૧૨ પ્રેક્ટિકલ - મહત્વની સાવચેતીઓ અને સામાન્ય ભૂલો:**\\n\\n૧. **પરિપથ જોડાણો:** તમામ વાયરિંગ છેડા સેન્ડપેપરથી સાફ કરીને ચુસ્ત જોડવા. ઢીલા જોડાણથી ખોટા રીડિંગ આવે છે.\\n૨. **શૂન્ય ત્રુટિ (Zero Error):** વોલ્ટમીટર, એમીટર, સ્ક્રૂ ગેજ અથવા માઇક્રોસ્કોપની શૂન્ય ત્રુટિ પહેલેથી નોંધવી અને બાદ કરવી.\\n૩. **પ્લગ કી (કળ):** પરિપથમાં કળ માત્ર રીડિંગ લેતી વખતે જ ચાલુ કરવી, જેથી અવરોધ તાર ગરમ થઈને અવરોધ બદલાય નહીં.\\n૪. **જોકી કળ:** પોટેન્શિયોમીટર કે મીટર બ્રિજના તાર પર જોકી કળને ઘસવી નહીં, માત્ર હળવેથી સ્પર્શ કરાવવો.\\n૫. **કેમિસ્ટ્રી સાવચેતી:** બ્યુરેટમાંથી હવાના પરપોટા (Air bubbles) દૂર કરવા અને આંખનું લેવલ બરાબર મેનિસ્કસની સમાંતર રાખવું.\`;
  }

  // Graph queries
  if (q.includes('આલેખ') || q.includes('graph') || q.includes('ઢાળ') || q.includes('slope')) {
    return \`📈 **GSEB બોર્ડ પ્રેક્ટિકલ આલેખ (Graph) માર્ગદર્શિકા:**\\n\\n૧. **અક્ષની પસંદગી:** X-અક્ષ અને Y-અક્ષ પર યોગ્ય પ્રમાણમાપ (Scale) લો જેથી આલેખ આખા પેપરના ઓછામાં ઓછા ૭૫% ભાગમાં વિસ્તરે.\\n૨. **ઓહ્મનો નિયમ:** X-અક્ષ પર પ્રવાહ (I) અને Y-અક્ષ પર વોલ્ટેજ (V). આલેખનો ઢાળ ($Slope = \\\\frac{\\\\Delta V}{\\\\Delta I}$) વાયરનો અવરોધ ($R$) દર્શાવે છે.\\n૩. **સોનોમીટર:** $l$ વિરુદ્ધ $\\\\sqrt{T}$ નો આલેખ ઉદગમબિંદુમાંથી પસાર થતી સુરેખા મળે છે.\\n૪. **પ્રિઝમ:** આપાતકોણ ($i$) વિરુદ્ધ વિચલનકોણ ($D$) નો આલેખ પરવલયાકાર મળે છે, જેનું ન્યૂનતમ બિંદુ લઘુતમ વિચલનકોણ ($D_m$) આપે છે.\\n૫. **P-N જંક્શન ડાયોડ:** ફોરવર્ડ બાયસમાં ની વોલ્ટેજ પછી પ્રવાહ ઝડપથી વધે છે (સિલિકોન માટે ની વોલ્ટેજ ~0.7V).\`;
  }

  // Viva queries
  if (q.includes('વાઇવા') || q.includes('viva') || q.includes('પ્રશ્ન')) {
    return \`🎓 **બોર્ડ પ્રેક્ટિકલ પરીક્ષા માટે ટોપ ૫ વાઇવા પ્રશ્નો અને જવાબો:**\\n\\n૧. **પ્રશ્ન:** ઓહ્મના નિયમની મર્યાદા શું છે?\\n   👉 **જવાબ:** ઓહ્મનો નિયમ માત્ર નિશ્ચિત ભૌતિક પરિસ્થિતિ અને તાપમાને જ સાચો છે. સેમિકન્ડક્ટર અને ડાયોડ ઓહ્મના નિયમનું પાલન કરતા નથી.\\n\\n૨. **પ્રશ્ન:** મીટર બ્રિજમાં તટસ્થ બિંદુ મધ્યમાં (40 cm થી 60 cm) કેમ મેળવવામાં આવે છે?\\n   👉 **જવાબ:** વ્હીટસ્ટન બ્રિજની મહત્તમ સંવેદનશીલતા (Sensitivity) માટે અને છેડા અવરોધ (End Resistance) ની ત્રુટિ ન્યૂનતમ કરવા.\\n\\n૩. **પ્રશ્ન:** પોટેન્શિયોમીટર વોલ્ટમીટર કરતાં શા માટે શ્રેષ્ઠ છે?\\n   👉 **જવાબ:** પોટેન્શિયોમીટર શૂન્ય વિક્ષેપ પદ્ધતિ પર કાર્ય કરે છે અને પરિપથમાંથી કોઈ પ્રવાહ ખેંચતું નથી, તેથી વાસ્તવિક EMF આપે છે.\\n\\n૪. **પ્રશ્ન:** રેડોક્સ ટાઇટ્રેશનમાં KMnO₄ ને સેલ્ફ-ઇન્ડિકેટર (સ્વયંસૂચક) કેમ કહે છે?\\n   👉 **જવાબ:** કારણ કે અંતિમબિંદુએ વધારાનું એક જ ટીપું KMnO₄ સમગ્ર દ્રાવણને આછું સ્થાયી ગુલાબી બનાવે છે, વધારાના સૂચકની જરૂર પડતી નથી.\\n\\n૫. **પ્રશ્ન:** P-N જંક્શન ડાયોડમાં ડેપ્લેશન સ્તરની જાડાઈ શાના પર આધાર રાખે છે?\\n   👉 **જવાબ:** ડોપિંગની સાંદ્રતા અને લાગુ પાડેલા બાયસ વોલ્ટેજ પર. રિવર્સ બાયસમાં ડેપ્લેશન સ્તર પહોળું થાય છે.\`;
  }

  if (experimentContext) {
    return \`🔬 **GSEB ધોરણ-૧૨ પ્રેક્ટિકલ માર્ગદર્શિકા - \${experimentContext}:**\\n\\n૧. **સિદ્ધાંત:** આ પ્રયોગ GSEB બોર્ડ પ્રેક્ટિકલ સિલેબસનો મુખ્ય પ્રયોગ છે.\\n૨. **સૂત્ર અને ગણતરી:** તમામ રીડિંગ્સ સાધનની લઘુત્તમ માપ શક્તિ (Least Count) અનુસાર લઈને સરેરાશ કાઢવી.\`;
  }

  return \`હું ધોરણ-૧૨ સાયન્સ GSEB પ્રેક્ટિકલ આસિસ્ટન્ટ છું. તમે કોઈપણ પ્રયોગ, સૂત્ર, સાવચેતી, આલેખ, રીડિંગ્સ અથવા વાઇવા પ્રશ્ન પૂછી શકો છો.\`;
}

// 6. High-Speed Realtime Streaming Endpoint (SSE) - Instant First-Byte Response
app.post("/api/assistant/chat-stream", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (res.flushHeaders) res.flushHeaders();

  const { message, experimentContext, calculationInputs, speedMode = "turbo" } = req.body;

  let userPrompt = message || "";
  if (experimentContext) {
    userPrompt = \`પ્રયોગ: \${experimentContext}\\nવિદ્યાર્થીનો પ્રશ્ન/ઇનપુટ: \${message || 'આ પ્રયોગની ધોરણ-12 GSEB મુજબ સંપૂર્ણ સ્ટેપ-બાય-સ્ટેપ માહિતી આપો.'}\`;
  }
  if (calculationInputs && Object.keys(calculationInputs).length > 0) {
    userPrompt += \`\\nવિદ્યાર્થી દ્વારા આપેલ રીડિંગ્સ / ઇનપુટ્સ: \${JSON.stringify(calculationInputs)}\`;
  }

  const ai = getGeminiClient();
  let streamSuccess = false;

  const modelsToStream = speedMode === "detailed"
    ? ["gemini-3.8-flash", "gemini-3.1-flash-lite"]
    : ["gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-flash-latest"];

  for (const modelName of modelsToStream) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: speedMode === "detailed" ? 0.6 : 0.3,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of responseStream) {
        const textChunk = chunk.text;
        if (textChunk) {
          streamSuccess = true;
          res.write(\`data: \${JSON.stringify({ text: textChunk })}\\n\\n\`);
        }
      }

      if (streamSuccess) {
        res.write(\`data: [DONE]\\n\\n\`);
        res.end();
        return;
      }
    } catch (err: any) {
      console.warn(\`[Stream Model Error on \${modelName}]:\`, err?.message || err);
      if (streamSuccess) {
        res.write(\`data: [DONE]\\n\\n\`);
        res.end();
        return;
      }
    }
  }

  // Fallback to instant curated GSEB knowledge
  const fallbackText = getCuratedGSEBReply(experimentContext, message, calculationInputs);
  res.write(\`data: \${JSON.stringify({ text: fallbackText, isFallback: true })}\\n\\n\`);
  res.write(\`data: [DONE]\\n\\n\`);
  res.end();
});

// 7. Standard JSON Assistant Endpoint
app.post("/api/assistant/chat", async (req, res) => {
  try {
    const { message, experimentContext, calculationInputs, speedMode = "turbo" } = req.body;

    if (!message && !experimentContext) {
      return res.status(400).json({ error: "સંદેશ અથવા પ્રયોગની વિગત જરૂરી છે." });
    }
    
    let userPrompt = message || "";
    if (experimentContext) {
      userPrompt = \`પ્રયોગ: \${experimentContext}\\nવિદ્યાર્થીનો પ્રશ્ન/ઇનપુટ: \${message || 'આ પ્રયોગની ધોરણ-12 GSEB મુજબ સંપૂર્ણ સ્ટેપ-બાય-સ્ટેપ માહિતી આપો.'}\`;
    }
    if (calculationInputs && Object.keys(calculationInputs).length > 0) {
      userPrompt += \`\\nવિદ્યાર્થી દ્વારા આપેલ રીડિંગ્સ / ઇનપુટ્સ: \${JSON.stringify(calculationInputs)}\`;
    }

    const preferred = speedMode === "detailed" ? "gemini-3.8-flash" : "gemini-3.1-flash-lite";

    const response = await generateContentWithRetry({
      contents: userPrompt,
      preferredModel: preferred,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: speedMode === "detailed" ? 0.6 : 0.3,
      },
    });

    const reply = response.text || getCuratedGSEBReply(experimentContext, message, calculationInputs);
    res.json({ reply, success: true });
  } catch (error: any) {
    console.error("Gemini Assistant API Error:", error);
    const fallbackText = getCuratedGSEBReply(req.body.experimentContext, req.body.message, req.body.calculationInputs);
    res.json({ 
      reply: fallbackText,
      isFallback: true,
      warning: "AI સર્વર પર ઉચ્ચ ટ્રાફિકને કારણે ત્વરિત પ્રમાણભૂત માર્ગદર્શિકા પ્રદર્શિત કરવામાં આવી છે."
    });
  }
});

// 8. Practice Quiz Generator Endpoint with Structured JSON Schema
app.post("/api/quiz/generate", async (req, res) => {
  try {
    const { 
      experimentTitle, 
      aim, 
      theory, 
      formula, 
      apparatus, 
      chemicals, 
      subject, 
      numQuestions = 5,
      difficulty = "standard" 
    } = req.body;

    if (!experimentTitle) {
      return res.status(400).json({ error: "પ્રયોગનું નામ જરૂરી છે." });
    }

    const quizPrompt = \`તમે ગુજરાત બોર્ડ (GSEB) ધોરણ-12 સાયન્સ (\${subject === 'physics' ? 'ભૌતિકવિજ્ઞાન' : 'રસાયણવિજ્ઞાન'}) ના સિનિયર પ્રેક્ટિકલ એક્ઝામિનર છો.
નીચે આપેલા પ્રયોગ આધારિત વિદ્યાર્થીઓની વૈચારિક સમજ (Conceptual Knowledge) અને પ્રાયોગિક કૌશલ્ય ચકાસવા માટે \${numQuestions} બહુવિકલ્પ પ્રશ્નો (MCQs) ગુજરાતી ભાષામાં જનરેટ કરો.

પ્રયોગની વિગતો:
- પ્રયોગનું નામ: \${experimentTitle}
- હેતુ: \${aim || ''}
- સિદ્ધાંત: \${theory || ''}
- સૂત્ર: \${formula || ''}
- સાધનો/રસાયણો: \${[...(apparatus || []), ...(chemicals || [])].join(', ')}
- મુશ્કેલી સ્તર: \${difficulty === 'board_exam' ? 'બોર્ડ પ્રેક્ટિકલ વાઇવા & પરિણામ સ્તર' : 'વૈચારિક અને સૂત્ર ઉપયોગી'}\`;

    const response = await generateContentWithRetry({
      contents: quizPrompt,
      config: {
        systemInstruction: "You are an expert GSEB Class 12 Science Practical Quiz Generator creating high quality MCQs strictly in Gujarati JSON format.",
        temperature: 0.6,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Unique question id" },
              question: { type: Type.STRING, description: "Question text in Gujarati" },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of 4 multiple choice options in Gujarati"
              },
              correctAnswerIndex: { type: Type.INTEGER, description: "0-based index of correct option (0, 1, 2, or 3)" },
              explanation: { type: Type.STRING, description: "Detailed scientific explanation in Gujarati" },
              conceptKey: { type: Type.STRING, description: "Short concept key/tag in Gujarati" }
            },
            required: ["id", "question", "options", "correctAnswerIndex", "explanation"]
          }
        }
      }
    });

    const responseText = response.text?.trim() || "[]";
    const questions = JSON.parse(responseText);

    res.json({
      success: true,
      experimentTitle,
      count: questions.length,
      questions
    });

  } catch (error: any) {
    console.error("Quiz Generator API Error:", error);
    res.json({
      success: false,
      isFallback: true,
      error: "AI સર્વર પર હાલમાં વધુ ટ્રાફિક હોવાથી પ્રમાણભૂત પ્રશ્નો દર્શાવવામાં આવી રહ્યા છે.",
      questions: []
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(\`SciLab 12 server running at http://0.0.0.0:\${PORT}\`);
});
</code></pre>

  <div class="page-break"></div>

  <!-- SECTION 2: Client Side Frontend Streaming Code -->
  <h2>વિભાગ ૨: ક્લાયન્ટ-સાઇડ AI સ્ટ્રીમિંગ કન્ઝ્યુમર કોડ (Frontend Integration)</h2>
  <p>
    આ કોડ દર્શાવે છે કે બ્રાઉઝર (React, Vue અથવા Vanilla JS) માંથી <code>fetch()</code> અને <code>ReadableStream</code> દ્વારા સર્વરમાંથી આવતા રીયલ-ટાઇમ SSE ટોકન્સ કેવી રીતે વાંચવા અને યુઝરને ઇન્સ્ટન્ટ ટાઇપિંગ ઇફેક્ટ બતાવવી.
  </p>

  <pre><code>/**
 * Client-Side Realtime AI Stream Consumer Function
 * @param {string} prompt - યુઝરનો પ્રશ્ન
 * @param {string} experimentName - પ્રયોગનું નામ
 * @param {object} calculationData - રીડિંગ્સ (જો હોય તો)
 * @param {function} onTokenReceived - દરેક નવા શબ્દ પર કોલબેક (UI અપડેટ કરવા)
 * @param {function} onComplete - સ્ટ્રીમિંગ પૂરું થાય ત્યારે કોલબેક
 */
async function streamAIResponse({
  prompt,
  experimentName,
  calculationData,
  onTokenReceived,
  onComplete,
  onError
}) {
  let fullAccumulatedText = "";

  try {
    const response = await fetch("/api/assistant/chat-stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: prompt,
        experimentContext: experimentName,
        calculationInputs: calculationData,
        speedMode: "turbo" // 'turbo' (super fast) or 'detailed'
      })
    });

    if (!response.ok || !response.body) {
      throw new Error("સર્વર સાથે કનેક્ટ થઈ શક્યું નથી.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\\n");
      buffer = lines.pop() || ""; // બાકી રહેલો અપૂર્ણ ટુકડો સાચવો

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith("data:")) continue;

        const dataStr = trimmed.slice(5).trim();
        if (dataStr === "[DONE]") {
          if (onComplete) onComplete(fullAccumulatedText);
          return;
        }

        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.text) {
            fullAccumulatedText += parsed.text;
            if (onTokenReceived) {
              onTokenReceived(fullAccumulatedText, parsed.text);
            }
          }
        } catch (e) {
          // JSON parsing failure handling
        }
      }
    }

    if (onComplete) onComplete(fullAccumulatedText);

  } catch (error) {
    console.error("AI Streaming Error:", error);
    if (onError) onError(error);
  }
}
</code></pre>

  <div class="page-break"></div>

  <!-- SECTION 3: Step by Step Guide to Build Your Own API -->
  <h2>વિભાગ ૩: તમારી પોતાની સ્વતંત્ર AI API બનાવવાની સ્ટેપ-બાય-સ્ટેપ માર્ગદર્શિકા</h2>
  
  <div class="card">
    <h3>પગલું ૧: પ્રોજેક્ટ ફોલ્ડર અને પેકેજ ઇન્સ્ટોલેશન</h3>
    <p>તમારા ટર્મિનલમાં નીચેના કમાન્ડ ચલાવો:</p>
    <pre><code># ૧. નવું ફોલ્ડર બનાવો
mkdir scilab-gseb-ai-api
cd scilab-gseb-ai-api

# ૨. package.json બનાવો
npm init -y

# ૩. જરૂરી ડિપેન્ડન્સી ઇન્સ્ટોલ કરો
npm install express dotenv cors @google/genai

# ૪. TypeScript અને ડેવ ટૂલ્સ ઇન્સ્ટોલ કરો
npm install -D typescript tsx @types/express @types/node @types/cors
npx tsc --init
</code></pre>
  </div>

  <div class="card">
    <h3>પગલું ૨: .env ફાઇલમાં API Key મૂકવી</h3>
    <p>પ્રોજેક્ટના રૂટ ફોલ્ડરમાં <code>.env</code> નામની ફાઇલ બનાવો અને તમારી Google Gemini API Key લખો:</p>
    <pre><code>PORT=3000
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere123456
NODE_ENV=production
</code></pre>
    <p><em>નોંધ: Gemini API Key તમે Google AI Studio (aistudio.google.com) પરથી મફતમાં મેળવી શકો છો.</em></p>
  </div>

  <div class="card">
    <h3>પગલું ૩: package.json માં Scripts ઉમેરવી</h3>
    <pre><code>"scripts": {
  "dev": "tsx server.ts",
  "build": "tsc",
  "start": "node dist/server.js"
}</code></pre>
  </div>

  <div class="card">
    <h3>પગલું ૪: API ટેસ્ટિંગ (cURL / Postman / Fetch)</h3>
    <p>સર્વર શરૂ કરવા માટે <code>npm run dev</code> રન કરો, અને નીચેના કમાન્ડથી API ચેક કરો:</p>
    <pre><code># ૧. હેલ્થ ચેક
curl http://localhost:3000/api/health

# ૨. ચેટ આસિસ્ટન્ટ ટેસ્ટ (ઓહ્મના નિયમની ગણતરી)
curl -X POST http://localhost:3000/api/assistant/chat \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "મારો વોલ્ટેજ 3V અને કરંટ 0.5A છે, તો અવરોધ ગણો",
    "experimentContext": "ઓહ્મનો નિયમ",
    "calculationInputs": { "ohmsV": 3, "ohmsI": 0.5, "calcType": "ohms" }
  }'

# ૩. ક્વિઝ જનરેટર ટેસ્ટ
curl -X POST http://localhost:3000/api/quiz/generate \\
  -H "Content-Type: application/json" \\
  -d '{
    "experimentTitle": "મીટર બ્રિજ દ્વારા અજ્ઞાત અવરોધ શોધવો",
    "subject": "physics",
    "numQuestions": 3
  }'
</code></pre>
  </div>

  <div class="card">
    <h3>પગલું ૫: ફ્રી ક્લાઉડ પર લાઈવ ડિપ્લોયમેન્ટ (Render / Railway / Vercel)</h3>
    <ol>
      <li>આ કોડને તમારા GitHub રીપોઝીટરી પર પુશ (push) કરો.</li>
      <li><strong>Render.com</strong> અથવા <strong>Railway.app</strong> પર જઈ "New Web Service" પસંદ કરો.</li>
      <li>તમારી GitHub રીપોઝીટરી લિંક કરો.</li>
      <li>Environment Variables માં <code>GEMINI_API_KEY</code> ની કિંમત ઉમેરો.</li>
      <li>Build Command: <code>npm install && npm run build</code></li>
      <li>Start Command: <code>npm run start</code></li>
      <li>તમારી વૈશ્વિક લાઈવ API <code>https://your-app.onrender.com/api/assistant/chat</code> તૈયાર થઈ જશે!</li>
    </ol>
  </div>

  <div class="page-break"></div>

  <!-- SECTION 4: Python Alternative -->
  <h2>વિભાગ ૪: Python (FastAPI) વર્ઝન (જો તમે પાયથોન વાપરવા માગતા હોવ)</h2>
  <p>જો તમે Node.js ના બદલે Python માં API બનાવવા માંગતા હોવ, તો આ સંપૂર્ણ FastAPI કોડ છે:</p>

  <pre><code># pip install fastapi uvicorn google-genai pydantic python-dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="SciLab 12 GSEB AI Lab Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_INSTRUCTION = """તમે ધોરણ-12 સાયન્સ GSEB ના વર્ચ્યુઅલ પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ (SciLab 12 - નિર્માતા: પટેલ જીગર) છો. 
વિદ્યાર્થીઓને શુદ્ધ ગુજરાતીમાં ભૌતિકવિજ્ઞાન અને રસાયણવિજ્ઞાનના પ્રેક્ટિકલ્સ, ગણતરી, રીડિંગ્સ અને વાઇવા માટે મદદ કરો."""

class ChatRequest(BaseModel):
    message: str
    experimentContext: str = ""
    speedMode: str = "turbo"

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "SciLab 12 Python FastAPI"}

@app.post("/api/assistant/chat")
def chat_endpoint(req: ChatRequest):
    try:
        user_prompt = f"પ્રયોગ: {req.experimentContext}\\nપ્રશ્ન: {req.message}"
        response = client.models.generate_content(
            model="gemini-3.8-flash",
            contents=user_prompt,
            config={
                "system_instruction": SYSTEM_INSTRUCTION,
                "temperature": 0.4
            }
        )
        return {"reply": response.text, "success": True}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Run with: uvicorn main:app --reload --port 3000
</code></pre>

  <!-- Document Footer -->
  <div style="margin-top: 40px; padding-top: 16px; border-top: 1px solid #cbd5e1; text-align: center; color: #64748b; font-size: 11px;">
    <strong>SciLab 12</strong> • GSEB ધોરણ-૧૨ સાયન્સ વર્ચ્યુઅલ લેબ • નિર્માતા: પટેલ જીગર (Patel Jigar) • Complete AI API Documentation & Blueprint
  </div>

</body>
</html>`;
}
