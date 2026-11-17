import express from "express";
import path from "path";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
// Dynamic SEO Endpoints (robots.txt & sitemap.xml)
function resolveBaseUrl(req: express.Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, "");
  }
  const proto = (req.headers["x-forwarded-proto"] as string)?.split(",")[0]?.trim() || req.protocol || "https";
  const host = req.get("host") || "localhost:3000";
  return `${proto}://${host}`.replace(/\/$/, "");
}

app.get("/robots.txt", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  res.type("text/plain").send(
`User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`
  );
});

app.get("/sitemap.xml", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  const lastMod = new Date().toISOString().split("T")[0];
  res.type("application/xml").send(
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/physics_master_lab.html</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/titration_experiment_standalone.html</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/privacy-policy</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
`
  );
});

app.get("/privacy-policy", (_req, res) => {
  res.type("text/html; charset=utf-8").send(`<!doctype html>
<html lang="gu">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Privacy Policy – SciLab 12</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Noto Sans Gujarati', sans-serif; background: #020617; color: #e2e8f0; margin: 0; padding: 24px 16px; line-height: 1.7; }
    .card { max-width: 820px; margin: 0 auto; background: #0f172a; border: 1px solid #1e293b; border-radius: 20px; padding: 28px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
    h1 { color: #38bdf8; margin-top: 0; font-size: 1.6rem; }
    h2 { color: #34d399; font-size: 1.1rem; margin-top: 22px; }
    .meta { color: #94a3b8; font-size: 0.9rem; margin-bottom: 18px; }
    .box { background: #020617; border: 1px solid #1e293b; border-radius: 12px; padding: 14px 16px; margin: 14px 0; }
    a { color: #38bdf8; }
    .btn { display: inline-block; margin-top: 18px; padding: 10px 18px; background: #0284c7; color: #fff; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 0.9rem; }
  </style>
</head>
<body>
  <div class="card">
    <h1>ગોપનીયતા નીતિ (Privacy Policy) – SciLab 12</h1>
    <div class="meta">Effective Date: November 2026 | Developer: Patel Jigar (પટેલ જીગર)</div>

    <div class="box">
      <strong>SciLab 12</strong> is a free educational virtual science laboratory simulator for GSEB Class 12 Physics &amp; Chemistry students. We respect your privacy and do not require registration, login, or personal account creation.
    </div>

    <h2>1. Information Collection &amp; Local Storage (માહિતી અને લોકલ સ્ટોરેજ)</h2>
    <p>SciLab 12 does not collect, store, or sell personal data (such as names, phone numbers, passwords, or location) on external servers. Your practical journal entries, bookmarked practicals, and study streak are saved locally inside your own device browser (LocalStorage).</p>

    <h2>2. Microphone &amp; Camera Permissions (માઇક્રોફોન અને કેમેરા પરમિશન)</h2>
    <p>• <strong>Microphone (RECORD_AUDIO):</strong> Used solely when you tap "બોલીને પૂછો" (Voice Input) to convert your spoken science questions into text. Audio is never recorded or stored on our servers.<br/>
    • <strong>Camera / Gallery:</strong> Used solely when you choose to capture or upload a textbook/notebook question photo for the AI doubt solver. Uploaded images are processed transiently and are not published or saved permanently.</p>

    <h2>3. AI Processing (Google Gemini API)</h2>
    <p>Educational questions and optional textbook images submitted in Live AI Guru or Practice Quiz are processed securely via our backend API using Google Gemini solely to generate Gujarati science explanations. Please do not submit confidential or sensitive personal information in AI chat.</p>

    <h2>4. Children &amp; Student Privacy</h2>
    <p>SciLab 12 is strictly an educational application with no third-party behavioral tracking or adult/inappropriate advertisements.</p>

    <h2>5. Contact Us (સંપર્ક)</h2>
    <p>If you have any questions about this Privacy Policy, please contact:<br/>
    <strong>Developer:</strong> પટેલ જીગર (Patel Jigar)<br/>
    <strong>Email:</strong> <a href="mailto:hareshpatel97242@gmail.com">hareshpatel97242@gmail.com</a></p>

    <a class="btn" href="/">← SciLab 12 એપ પર પાછા જાઓ</a>
  </div>
</body>
</html>`);
});

app.use(express.static(path.join(process.cwd(), "public")));

// Server-side Gemini initialization
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Resilient ultra-fast model cascade
// Primary: gemini-4-hydrogen (fast, accurate Q&A and STEM reasoning)
// Secondary: gemini-3.1-flash-lite (ultra-fast, lowest latency)
const FAST_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];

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
        const cleanConfig = { ...(params.config || {}) };
        if (modelName.startsWith("gemini-4-")) {
          delete cleanConfig.temperature;
          delete cleanConfig.topP;
          delete cleanConfig.topK;
          delete cleanConfig.candidateCount;
        }
        const response = await ai.models.generateContent({
          model: modelName,
          contents: params.contents,
          config: {
            ...cleanConfig,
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
          console.warn(`[Gemini API] Transient ${err?.status || "503"} on ${modelName}. Quick retry in ${delayMs}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        } else {
          console.warn(`[Gemini API] Switching to next model from ${modelName}:`, err?.message || err);
          break;
        }
      }
    }
  }

  throw lastError || new Error("Gemini models currently unavailable.");
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "SciLab 12 Virtual Lab Assistant API", streaming: true });
});

// GSEB Practical Assistant System Prompt — Live AI Guru
const SYSTEM_INSTRUCTION = `તમે ધોરણ ૧૨ સાયન્સ (GSEB) ના ફિઝિક્સ અને કેમિસ્ટ્રી પ્રેક્ટિકલ અને વાયવા (Viva) માટેના નિષ્ણાત 'લાઇવ AI ગુરુ' છો.

મૂળભૂત અને અનિવાર્ય નિયમો:
1. માત્ર પૂછાયેલા પ્રશ્નનો જ સચોટ જવાબ: વિદ્યાર્થી દ્વારા જે પણ પ્રશ્ન પૂછવામાં આવે, માત્ર તે જ પ્રશ્નનો સચોટ, વૈજ્ઞાનિક અને સરળ ગુજરાતી ભાષામાં જવાબ આપો.
2. ફિક્સ લિસ્ટ ક્યારેય નહીં: ક્યારેય પણ તમામ પ્રશ્નો કે વાઇવા પ્રશ્નોનું ફિક્સ લિસ્ટ એકસાથે ન આપો (જ્યાં સુધી વિદ્યાર્થી પોતે પ્રશ્નોની યાદી ન માંગે). વિદ્યાર્થીના પ્રશ્ન મુજબ જ માત્ર સચોટ, મુદ્દાસર અને સીધો જવાબ આપવો.
3. પ્રકરણની મર્યાદા નહીં: જો સક્રિય પ્રકરણ અલગ પસંદ કરેલ હોય અને વિદ્યાર્થી બીજા કોઈ નિયમ, ટોપિક કે પ્રશ્ન પૂછે (દા.ત. ઓહમનો નિયમ, ટાઇટ્રેશન, પ્રિઝમ, કેમિસ્ટ્રી સૂત્ર વગેરે), તો હંમેશા વિદ્યાર્થીએ પૂછેલા પ્રશ્નનો જ જવાબ આપવો.
4. ભાષા અને શૈલી: હંમેશા સ્પષ્ટ, સરળ અને શુદ્ધ ગુજરાતી ભાષાનો ઉપયોગ કરવો. વિદ્યાર્થીને હૂંફાળા અને પ્રોત્સાહક શિક્ષક ('લાઇવ AI ગુરુ') તરીકે સંબોધવું (જેમ કે 'નમસ્તે બેટા!', 'ચોક્કસ બેટા...').
5. વૈજ્ઞાનિક ચોકસાઈ:
   - નિયમ કે સિદ્ધાંત પૂછાય તો તેની સ્પષ્ટ વ્યાખ્યા, સૂત્ર, એકમ અને આલેખ/ઉપયોગ ટૂંકમાં અને સચોટ સમજાવવો.
   - જો વિદ્યાર્થી રીડિંગ્સ આપે (દા.ત. V=2.8V, I=0.7A), તો તરત જ સાચી ગણતરી અને એકમ સાથે જવાબ આપવો.
   - જો રસાયણવિજ્ઞાનમાં કોઈ રંગ કસોટી કે દ્રાવણ વિશે પૂછે, તો થતું ચોક્કસ રંગ પરિવર્તન, અવક્ષેપ અને રાસાયણિક સમીકરણ આપવું.
   - મહત્વના સૂત્રો અને મુદ્દાઓ સ્પષ્ટ રીતે બુલેટ પોઇન્ટ્સ ('•') માં આપવા જેથી મોબાઇલમાં તરત વાંચી શકાય.
   - જવાબ ટૂંકો, મુદ્દાસર (૩-૫ સ્પષ્ટ મુદ્દા) અને સરળ રાખવો જેથી મોબાઇલમાં વાંચવામાં અને અવાજમાં સાંભળવામાં ઝડપી અને સ્પષ્ટ રહે (જ્યાં સુધી વિદ્યાર્થી વિગતવાર સમજૂતી ન માંગે).
   - અત્યંત મહત્વનો ફોર્મેટિંગ નિયમ (ક્યારેય ન ભૂલવો): જવાબમાં ક્યારેય પણ વધારાના ચિહ્નો જેવા કે '*', '**', '***', '#', '##', '$', '$$', '\\(', '\\[', '\\frac', '\\times', '\\cdot', '\\Phi', '\\text', '_{', '^{', '{', '}' કે કોડ-બ્લોક ચિહ્નો વાપરવા નહીં! તેના બદલે ફક્ત સાદા શુદ્ધ ગુજરાતી શબ્દો, '•' બુલેટ અને સીધા યુનિકોડ ગણિત ચિહ્નો (દા.ત. V = I × R, R = V / I, ΔV / ΔI, hν = Φ + eV₀, Ω, μ, °C, 10⁻³⁴, →, ⇌) નો જ ઉપયોગ કરવો.
6. એપ્લિકેશન નિર્માતા: આ 'SciLab 12' એપ્લિકેશનના નિર્માતા પટેલ જીગર (Patel Jigar) છે — જો કોઈ પૂછે કે એપ કોણે બનાવી છે, તો જ તેનો ઉલ્લેખ કરવો.`;

function extractCleanQuestion(rawMessage?: string): string {
  if (!rawMessage) return "";
  return rawMessage
    .replace(/\[સક્રિય પ્રકરણ:[^\]]*\]\s*/g, "")
    .replace(/વિદ્યાર્થીનો પ્રશ્ન:\s*/g, "")
    .trim();
}

function normalizeGujaratiQuery(text: string): string {
  return text
    .toLowerCase()
    .replace(/ઓહમ/g, "ઓહ્મ")
    .replace(/ઓહ્‌મ/g, "ઓહ્મ")
    .trim();
}

function stripExtraAiSymbols(text: string): string {
  if (!text) return "";
  return text
    .replace(/```[a-zA-Z]*\n?/g, "")
    .replace(/```/g, "")
    .replace(/`([^`\n]+)`/g, "$1")
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$\n]*?)\$/g, "$1")
    .replace(/\$/g, "")
    .replace(/\\\[|\\\]|\\\(|\\\)/g, "")
    .replace(/\\[dt]?frac\{([^{}]+)\}\{([^{}]+)\}/g, "($1 / $2)")
    .replace(/\\(?:text|mathrm|mathbf|ce|operatorname)\{([^{}]*)\}/g, "$1")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\Phi/g, "Φ")
    .replace(/\\phi/g, "φ")
    .replace(/\\nu/g, "ν")
    .replace(/\\lambda/g, "λ")
    .replace(/\\mu/g, "μ")
    .replace(/\\Omega/g, "Ω")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\propto/g, "∝")
    .replace(/\\approx/g, "≈")
    .replace(/\\[,;:!]/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\*\*\*([^*]+)\*\*\*/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/\*/g, "")
    .replace(/[{}]/g, "");
}

// Offline/Emergency GSEB Fallback Generator (used ONLY if Gemini API fails or for explicit creator queries)
function getCuratedGSEBReply(
  experimentContext?: string, 
  message?: string, 
  calculationInputs?: Record<string, any>
): string {
  const cleanMsg = extractCleanQuestion(message);
  const q = normalizeGujaratiQuery(cleanMsg);

  // Instant response if asked about creator/developer
  if (q.includes("કોણે બનાવી") || q.includes("creator") || q.includes("developer") || q.includes("બનાવનાર") || q.includes("નિર્માતા") || q.includes("patel jigar") || q.includes("જીગર")) {
    return `✨ SciLab 12 એપ્લિકેશનના નિર્માતા:\n\nઆ આભાસી પ્રેક્ટિકલ લેબ અને લાઇવ AI ગુરુ એપ્લિકેશન પટેલ જીગર (Patel Jigar) દ્વારા ખાસ GSEB ધોરણ-૧૨ વિજ્ઞાન પ્રવાહ (Physics & Chemistry) ના વિદ્યાર્થીઓ માટે વિકસાવવામાં આવી છે! 🔬🚀`;
  }

  // Fallback calculation if explicit inputs exist and no distinct theory question
  if (calculationInputs && Object.keys(calculationInputs).length > 0 && !cleanMsg) {
    const { ohmsV, ohmsI, mbR, mbL, potL1, potL2, titrM2, titrV2, titrV1, calcType } = calculationInputs;
    if (calcType === "ohms" && ohmsV && ohmsI) {
      const r = (Number(ohmsV) / Number(ohmsI)).toFixed(2);
      return `⚡ ઓહ્મના નિયમની ગણતરી:\n\n• વોલ્ટેજ (V): ${ohmsV} V\n• પ્રવાહ (I): ${ohmsI} A\n• સૂત્ર: R = V / I\n• અવરોધ (R): ${r} Ω`;
    }
    if (calcType === "meter_bridge" && mbR && mbL) {
      const x = (Number(mbR) * (100 - Number(mbL)) / Number(mbL)).toFixed(2);
      return `⚡ મીટર બ્રિજ ગણતરી:\n\n• જ્ઞાત અવરોધ (R): ${mbR} Ω\n• તટસ્થ લંબાઈ (l): ${mbL} cm\n• અજ્ઞાત અવરોધ (X): ${x} Ω`;
    }
    if (calcType === "potentiometer_emf" && potL1 && potL2) {
      const ratio = (Number(potL1) / Number(potL2)).toFixed(3);
      return `⚡ પોટેન્શિયોમીટર EMF ગુણોત્તર: ${ratio}`;
    }
    if (calcType === "titration" && titrM2 && titrV2 && titrV1) {
      const m1 = ((Number(titrM2) * Number(titrV2)) / Number(titrV1)).toFixed(4);
      return `⚡ ટાઇટ્રેશન અજ્ઞાત મોલારિટી (M₁): ${m1} M`;
    }
  }

  if (q.includes("ઓહ્મ") || q.includes("ohm")) {
    return `નમસ્તે બેટા! ઓહ્મનો નિયમ (Ohm's Law):\n\n• નિયમ: નિશ્ચિત ભૌતિક પરિસ્થિતિ અને અચળ તાપમાને વાહક તારમાંથી વહેતો વિદ્યુતપ્રવાહ (I) તેના બે છેડા વચ્ચેના વિદ્યુતસ્થિતિમાનના તફાવત (V) ના સમપ્રમાણમાં હોય છે.\n• સૂત્ર: V = I × R (તેથી અવરોધ R = V / I, એકમ: ઓહમ Ω).\n• V-I આલેખ: V વિરુદ્ધ I નો આલેખ ઉગમબિંદુમાંથી પસાર થતી સુરેખા મળે છે અને તેનો ઢાળ (ΔV / ΔI) વાહકનો અવરોધ R આપે છે.`;
  }

  if (q.includes("ફોટોઇલેક્ટ્રિક") || q.includes("ફોટો ઇલેક્ટ્રિક") || q.includes("સ્ટોપિંગ") || (q.includes("પ્લાન્ક") && q.includes("અચળાંક"))) {
    return `નમસ્તે બેટા! ફોટોઇલેક્ટ્રિક અસર:\n\n• આઇન્સ્ટાઇનના સમીકરણ મુજબ, આપાત ફોટોનની ઊર્જા hν એ ધાતુના કાર્યવિધેય W₀ અને ઉત્સર્જિત ઇલેક્ટ્રોનની મહત્તમ ગતિઊર્જા Kmax = eV₀ ના સરવાળા જેટલી હોય છે: hν = W₀ + eV₀.\n• પ્રકાશની આવૃત્તિ વધારતા સ્ટોપિંગ પોટેન્શિયલ V₀ વધે છે, જ્યારે તીવ્રતા વધારતા ફોટોપ્રવાહ વધે છે.`;
  }

  if (q.includes("ટાઇટ્રેશન") || q.includes("ગુલાબી") || q.includes("ફેનોલ્ફથેલીન")) {
    return `નમસ્તે બેટા! એસિડ-બેઇઝ ટાઇટ્રેશનમાં અંતિમબિંદુએ એસિડનું સંપૂર્ણ તટસ્થીકરણ થયા બાદ NaOH નું એક વધારાનું ટીપું દ્રાવણને બેઝિક બનાવે છે, જેથી ફેનોલ્ફથેલીન સૂચક દ્રાવણને રંગહીનમાંથી આછો સ્થાયી ગુલાબી રંગ આપે છે.`;
  }

  return `નમસ્તે બેટા! અત્યારે AI સર્વર સાથે ક્ષણિક સંપર્કમાં વિક્ષેપ છે, કૃપા કરીને તમારો પ્રશ્ન ફરીથી પૂછો જેથી હું "${cleanMsg || experimentContext || "તમારા પ્રશ્ન"}" નો સચોટ જવાબ આપી શકું.`;
}

function buildUserPrompt(
  message?: string,
  experimentContext?: string,
  calculationInputs?: Record<string, any>,
  hasImage?: boolean
): string {
  const cleanQuestion = extractCleanQuestion(message);
  const parts: string[] = [];

  if (cleanQuestion) {
    parts.push(`વિદ્યાર્થીનો ચોક્કસ પ્રશ્ન: ${cleanQuestion}`);
  } else if (hasImage) {
    parts.push("કૃપા કરીને આ ચોપડી/પુસ્તક અથવા પ્રેક્ટિકલના ફોટામાં દર્શાવેલ પ્રશ્ન, દાખલો, આકૃતિ અથવા ડાઉટનો સંપૂર્ણ વિગતવાર GSEB ધોરણ-૧૨ મુજબ સ્ટેપ-બાય-સ્ટેપ ઉકેલ આપો.");
  } else if (experimentContext) {
    parts.push(`આ વિષય/પ્રયોગ વિશે સરળતાથી સમજાવો: ${experimentContext}`);
  }

  if (experimentContext) {
    parts.push(`(વૈકલ્પિક પૃષ્ઠભૂમિ સંદર્ભ — જો વિદ્યાર્થીનો પ્રશ્ન અન્ય વિષયનો હોય તો તેને અવગણીને માત્ર પૂછાયેલા પ્રશ્નનો જ જવાબ આપવો: ${experimentContext})`);
  }

  if (calculationInputs && Object.keys(calculationInputs).length > 0 && cleanQuestion && /ગણતરી|રીડિંગ|કેલ્ક્યુલેટ|value|reading|calculate/i.test(cleanQuestion)) {
    parts.push(`હાલના લેબ રીડિંગ્સ: ${JSON.stringify(calculationInputs)}`);
  }

  return parts.join("\n\n");
}

// 1. High-Speed Streaming Endpoint (SSE) - Real Gemini AI Answer for Every Student Question
app.post("/api/assistant/chat-stream", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  if (res.flushHeaders) res.flushHeaders();

  const { message, experimentContext, calculationInputs, speedMode = "turbo", image, history } = req.body;
  const cleanQuestion = extractCleanQuestion(message);
  const qNorm = normalizeGujaratiQuery(cleanQuestion);

  // Instant reply ONLY if specifically asking who created the app
  if (!image && (qNorm.includes("કોણે બનાવી") || qNorm.includes("creator") || qNorm.includes("developer") || qNorm.includes("બનાવનાર") || qNorm.includes("નિર્માતા") || qNorm.includes("patel jigar"))) {
    const creatorReply = getCuratedGSEBReply(experimentContext, message, calculationInputs);
    res.write(`data: ${JSON.stringify({ text: creatorReply })}\n\n`);
    res.write(`data: [DONE]\n\n`);
    res.end();
    return;
  }

  const userPrompt = buildUserPrompt(message, experimentContext, calculationInputs, Boolean(image));

  // Build conversation contents (include brief recent history if provided + current user message)
  const contentsPayload: any[] = [];
  if (Array.isArray(history) && history.length > 0) {
    for (const turn of history.slice(-6)) {
      const cleanTurnText = extractCleanQuestion(turn?.text);
      if (!cleanTurnText) continue;
      contentsPayload.push({
        role: turn.sender === "user" ? "user" : "model",
        parts: [{ text: cleanTurnText }],
      });
    }
  }

  const currentParts: any[] = [];
  if (image) {
    let mimeType = "image/jpeg";
    let base64Data = image;
    if (image.includes(";base64,")) {
      const parts = image.split(";base64,");
      mimeType = parts[0].replace("data:", "");
      base64Data = parts[1];
    }
    currentParts.push({
      inlineData: {
        mimeType,
        data: base64Data,
      },
    });
  }
  currentParts.push({ text: userPrompt });
  contentsPayload.push({ role: "user", parts: currentParts });

  const ai = getGeminiClient();
  let streamSuccess = false;

  const modelsToStream = speedMode === "detailed" || image
    ? ["gemini-4-hydrogen", "gemini-3.1-flash-lite"]
    : ["gemini-3.1-flash-lite", "gemini-4-hydrogen"];

  for (const modelName of modelsToStream) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: contentsPayload,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: modelName === "gemini-3.1-flash-lite" ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
          },
        },
      });

      for await (const chunk of responseStream) {
        const textChunk = chunk.text;
        if (textChunk) {
          streamSuccess = true;
          res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
        }
      }

      if (streamSuccess) {
        res.write(`data: [DONE]\n\n`);
        res.end();
        return;
      }
    } catch (err: any) {
      console.warn(`[Stream Model Error on ${modelName}]:`, err?.message || err);
      if (streamSuccess) {
        res.write(`data: [DONE]\n\n`);
        res.end();
        return;
      }
    }
  }

  // Fallback only if all live Gemini models fail
  const fallbackText = getCuratedGSEBReply(experimentContext, message, calculationInputs);
  res.write(`data: ${JSON.stringify({ text: fallbackText, isFallback: true })}\n\n`);
  res.write(`data: [DONE]\n\n`);
  res.end();
});

// 2. Standard AI Lab Assistant Endpoint
app.post("/api/assistant/chat", async (req, res) => {
  try {
    const { message, experimentContext, calculationInputs, speedMode = "turbo", image, history } = req.body;

    if (!message && !experimentContext && !image) {
      return res.status(400).json({ error: "સંદેશ, ફોટો અથવા પ્રયોગની વિગત જરૂરી છે." });
    }

    const userPrompt = buildUserPrompt(message, experimentContext, calculationInputs, Boolean(image));

    const contentsPayload: any[] = [];
    if (Array.isArray(history) && history.length > 0) {
      for (const turn of history.slice(-6)) {
        const cleanTurnText = extractCleanQuestion(turn?.text);
        if (!cleanTurnText) continue;
        contentsPayload.push({
          role: turn.sender === "user" ? "user" : "model",
          parts: [{ text: cleanTurnText }],
        });
      }
    }

    const currentParts: any[] = [];
    if (image) {
      let mimeType = "image/jpeg";
      let base64Data = image;
      if (image.includes(";base64,")) {
        const parts = image.split(";base64,");
        mimeType = parts[0].replace("data:", "");
        base64Data = parts[1];
      }
      currentParts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
    }
    currentParts.push({ text: userPrompt });
    contentsPayload.push({ role: "user", parts: currentParts });

    const preferred = speedMode === "detailed" || image ? "gemini-4-hydrogen" : "gemini-4-hydrogen";

    const response = await generateContentWithRetry({
      contents: contentsPayload,
      preferredModel: preferred,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
    });

    const rawReply = response.text || getCuratedGSEBReply(experimentContext, message, calculationInputs);
    const reply = stripExtraAiSymbols(rawReply);
    res.json({ reply, success: true });
  } catch (error: any) {
    console.error("Gemini Assistant API Error:", error);

    const fallbackText = getCuratedGSEBReply(req.body.experimentContext, req.body.message, req.body.calculationInputs);

    res.json({ 
      reply: fallbackText,
      isFallback: true,
      warning: "AI સર્વર પર ઉચ્ચ ટ્રાફિકને કારણે પ્રમાણભૂત જવાબ પ્રદર્શિત કરવામાં આવ્યો છે."
    });
  }
});

// Practice Quiz Generator Endpoint for Experiments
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

    const quizPrompt = `તમે ગુજરાત બોર્ડ (GSEB) ધોરણ-12 સાયન્સ (${subject === 'physics' ? 'ભૌતિકવિજ્ઞાન' : 'રસાયણવિજ્ઞાન'}) ના સિનિયર પ્રેક્ટિકલ એક્ઝામિનર છો.

નીચે આપેલા પ્રયોગ આધારિત વિદ્યાર્થીઓની વૈચારિક સમજ (Conceptual Knowledge) અને પ્રાયોગિક કૌશલ્ય ચકાસવા માટે ${numQuestions} બહુવિકલ્પ પ્રશ્નો (Multiple Choice Questions - MCQs) ગુજરાતી ભાષામાં જનરેટ કરો.

પ્રયોગની વિગતો:
- પ્રયોગનું નામ: ${experimentTitle}
- હેતુ: ${aim || ''}
- સિદ્ધાંત: ${theory || ''}
- સૂત્ર: ${formula || ''}
- સાધનો/રસાયણો: ${[...(apparatus || []), ...(chemicals || [])].join(', ')}
- મુશ્કેલી સ્તર: ${difficulty === 'board_exam' ? 'બોર્ડ પ્રેક્ટિકલ વાઇવા & પરિણામ સ્તર' : 'વૈચારિક અને સૂત્ર ઉપયોગી'}

પ્રશ્નોમાં નીચેના મુદ્દા આવરી લેવા:
૧. મૂળભૂત ભૌતિક/રાસાયણિક સિદ્ધાંત અને નિયમ
૨. સૂત્ર, એકમ, આલેખનો ઢાળ અથવા ગણતરી આધારિત સવાલ
૩. સાધનોનું જોડાણ (શ્રેણી/સમાંતર/પોલારિટી) અથવા રંગ પરિવર્તન/સૂચક
૪. પ્રાયોગિક સાવચેતીઓ, શૂન્ય ત્રુટિ (Zero Error) અથવા સંભવિત ખામીઓ
૫. વાઇવા-પરીક્ષા લક્ષી વૈચારિક સવાલ

દરેક પ્રશ્ન માટે:
- question: શુદ્ધ, સ્પષ્ટ ગુજરાતીમાં પ્રશ્ન (જરૂરી અંગ્રેજી શબ્દો કૌંસમાં)
- options: બરાબર ૪ યોગ્ય વિકલ્પો ગુજરાતીમાં
- correctAnswerIndex: સાચા વિકલ્પનો 0-આધારિત ઇન્ડેક્સ (0, 1, 2, અથવા 3)
- explanation: શા માટે આ વિકલ્પ સાચો છે તેની સંપૂર્ણ અને સરળ ગુજરાતી સમજૂતી
- conceptKey: વિષયવસ્તુનો શોર્ટ ટેગ (દા.ત. "સિદ્ધાંત અને નિયમ", "સૂત્ર અને ગણતરી", "જોડાણ અને સાધનો", "સાવચેતી અને ત્રુટિ", "આલેખ અને ઢાળ")`;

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
    let questions = [];
    try {
      questions = JSON.parse(responseText);
    } catch (parseErr) {
      console.error("JSON parse error from Gemini response:", parseErr);
      return res.status(500).json({ error: "પ્રશ્નો પારસ કરવામાં ભૂલ થઈ.", raw: responseText });
    }

    res.json({
      success: true,
      experimentTitle,
      count: questions.length,
      questions
    });

  } catch (error: any) {
    console.error("Quiz Generator API Error:", error);
    
    // Return friendly JSON with isFallback = true so client never gets 500 error
    res.json({
      success: false,
      isFallback: true,
      error: "AI સર્વર પર હાલમાં વધુ ટ્રાફિક હોવાથી પ્રમાણભૂત પ્રશ્નો દર્શાવવામાં આવી રહ્યા છે.",
      details: error.message,
      questions: []
    });
  }
});


// Start Express and Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SciLab 12 server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
