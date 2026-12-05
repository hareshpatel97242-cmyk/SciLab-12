import express from "express";
import path from "path";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GSEB_PRACTICALS, CHEMISTRY_COLOR_TESTS } from "./src/data/gsebPracticals";
import { PHYSICS_A_TRANSLATIONS } from "./src/data/practicalsTranslationsPhysicsA";
import { PHYSICS_B_TRANSLATIONS } from "./src/data/practicalsTranslationsPhysicsB";
import { CHEMISTRY_TRANSLATIONS, COLOR_TEST_TRANSLATIONS } from "./src/data/practicalsTranslationsChemistry";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Open Agentic Web CORS Middleware (allows external agent runtimes & crawlers cross-origin access)
app.use(
  [
    "/agent-manifest.json",
    "/.well-known",
    "/agents",
    "/llms.txt",
    "/api/agent",
  ],
  (req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }
    return next();
  }
);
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
  <url>
    <loc>${baseUrl}/llms.txt</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/agent-manifest.json</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/.well-known/agent.json</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/agents/scilab12.network.json</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
`
  );
});

// Open Agentic Web: /llms.txt discovery file
app.get("/llms.txt", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  res.type("text/plain; charset=utf-8").send(
`# SciLab 12 — Open Agentic Science Laboratory

> Interactive Class 12 Physics & Chemistry Virtual Practical Simulator, Multi-Agent Swarm Orchestrator, Student Journal, and Multimodal AI Tutor available in English (en), Hindi (hi), and Gujarati (gu).

## Agentic Endpoints
- Open Agentic Web Manifest: ${baseUrl}/agent-manifest.json
- Portable Agent Network Definition: ${baseUrl}/agents/scilab12.network.json
- Agent Card: ${baseUrl}/.well-known/agent.json
- Agent Tool Registry (JSON Schema): ${baseUrl}/api/agent/tools
- Agent Tool Execution API (POST): ${baseUrl}/api/agent/execute
- Multi-Agent Swarm Orchestrator (POST): ${baseUrl}/api/agent/orchestrate
- Streaming AI Science Tutor (SSE): ${baseUrl}/api/assistant/chat-stream
- Practice Quiz Generator (JSON): ${baseUrl}/api/quiz/generate

## Browser WebMCP Tools (navigator.modelContext)
Pages loaded in Chromium/WebMCP-enabled browsers expose 8 live UI action tools:
- \`list_practicals\` — Query all 29 practicals in en, hi, or gu.
- \`open_practical_simulator\` — Open interactive virtual lab benches (circuit wiring, burette titration, optical prisms, photoelectric chamber).
- \`open_practical_guide\` — Navigate to 8-step guide, observation tables, viva questions, or quizzes.
- \`switch_app_language\` — Switch entire UI between English (\`en\`), Hindi (\`hi\`), and Gujarati (\`gu\`).
- \`calculate_lab_reading\` — Compute deterministic physics & chemistry lab formulas with SI units.
- \`open_student_journal\` — Open printable student practical journal & voice observations.
- \`record_verified_note\` — Persist verified experiment readings and observations directly into the Student Journal.
- \`run_agent_workflow\` — Trigger the 4-agent STEM swarm orchestrator for any natural-language mission and execute queued WebMCP browser actions live.

## Creator
- Patel Jigar (Solo Innovator & Architect)
`
  );
});

function buildAgentManifestPayload(baseUrl: string) {
  return {
    schema_version: "0.3.0",
    standard: "worldwide-agentic-web-mvp",
    site: {
      name: "SciLab 12",
      description:
        "Open Agentic Web laboratory for 29 interactive Class 12 Physics & Chemistry virtual practicals, 4-agent STEM swarm orchestration, deterministic equation verification, WebMCP UI control, and 3-language parity (en, hi, gu).",
      base_url: baseUrl,
      creator: {
        name: "Patel Jigar",
        role: "Solo Creator & Architect",
      },
    },
    networks: [
      {
        id: "scilab12_stem_lab",
        name: "SciLab 12 STEM Practical Network",
        description:
          "Multi-agent Physics & Chemistry laboratory coordinator orchestrating domain specialists, deterministic equation verification, journal logging, and live WebMCP browser actions.",
        front_agent: "SciLab_Front_Coordinator",
        network_path: "/agents/scilab12.network.json",
        network_url: `${baseUrl}/agents/scilab12.network.json`,
        protocols: [
          "worldwide-agentic-web-mvp",
          "WebMCP/navigator.modelContext",
          "MCP-JSON-Tools",
          "REST-JSON-Tools",
          "llms.txt",
        ],
      },
    ],
    capabilities: {
      streaming: true,
      multimodal_vision: true,
      multi_agent_orchestration: true,
      deterministic_lab_calculations: true,
      trilingual_parity: ["en", "hi", "gu"],
      browser_webmcp: true,
      webmcp_tools_count: 8,
      cors_enabled: true,
    },
    endpoints: {
      agent_card: `${baseUrl}/.well-known/agent.json`,
      network_definition: `${baseUrl}/agents/scilab12.network.json`,
      tools_registry: `${baseUrl}/api/agent/tools`,
      tools_execute: `${baseUrl}/api/agent/execute`,
      agent_orchestrate: `${baseUrl}/api/agent/orchestrate`,
      ai_tutor_stream: `${baseUrl}/api/assistant/chat-stream`,
      llms_txt: `${baseUrl}/llms.txt`,
    },
    allowed_peers: [],
    tools: AGENT_TOOL_DEFINITIONS,
  };
}

// Open Agentic Web MVP Spec: /agent-manifest.json (and /.well-known/agent-manifest.json alias)
app.get("/agent-manifest.json", (req, res) => {
  res.json(buildAgentManifestPayload(resolveBaseUrl(req)));
});

app.get("/.well-known/agent-manifest.json", (req, res) => {
  res.json(buildAgentManifestPayload(resolveBaseUrl(req)));
});

// Open Agentic Web MVP Spec: Portable Multi-Agent Network Definition (.network.json)
app.get("/agents/scilab12.network.json", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  res.json({
    schema_version: "0.3.0",
    network_id: "scilab12_stem_lab",
    name: "SciLab 12 STEM Practical Network",
    front_agent: "SciLab_Front_Coordinator",
    base_url: baseUrl,
    supported_languages: ["en", "hi", "gu"],
    allowed_peers: [],
    agents: [
      {
        name: "SciLab_Front_Coordinator",
        role: "Front-man orchestrator parsing natural-language STEM goals (en/hi/gu), delegating to lab specialists, and queueing WebMCP browser automation steps.",
        instructions:
          "Identify the requested Physics or Chemistry experiment, resolve language preference (en, hi, gu), invoke specialized lab tools, verify calculations deterministically, and queue WebMCP actions.",
        downstream_agents: [
          "Physics_Simulator_Agent",
          "Chemistry_Titration_Agent",
          "Calculation_Verifier_Agent",
          "Journal_Scribe_Agent",
        ],
        tools: ["list_practicals", "get_practical_protocol", "run_agent_workflow"],
      },
      {
        name: "Physics_Simulator_Agent",
        role: "Specialist for Class 12 Physics electrical, optics, and modern physics experiments (Ohm Law, Meter Bridge, Potentiometer, Prism, Convex Lens, Photoelectric Effect, Logic Gates).",
        tools: ["list_practicals", "get_practical_protocol", "calculate_lab_reading"],
        browser_actions: ["open_practical_simulator", "open_practical_guide"],
      },
      {
        name: "Chemistry_Titration_Agent",
        role: "Specialist for volumetric acid-base titration, redox KMnO4 titration, chemical kinetics, and inorganic/organic qualitative color reaction tests.",
        tools: ["list_practicals", "get_practical_protocol", "calculate_lab_reading", "check_color_reaction"],
        browser_actions: ["open_practical_simulator", "open_practical_guide"],
      },
      {
        name: "Calculation_Verifier_Agent",
        role: "Deterministic formula engine computing verified lab readings with exact SI units.",
        tools: ["calculate_lab_reading"],
      },
      {
        name: "Journal_Scribe_Agent",
        role: "Formats verified numerical results in the active user language and dispatches WebMCP actions to persist Student Journal notes and navigate interactive benches.",
        tools: ["record_verified_note", "open_student_journal", "switch_app_language"],
        browser_actions: ["record_verified_note", "open_student_journal", "switch_app_language"],
      },
    ],
    tool_bindings: {
      http_execute: `${baseUrl}/api/agent/execute`,
      http_orchestrate: `${baseUrl}/api/agent/orchestrate`,
      http_registry: `${baseUrl}/api/agent/tools`,
      browser_webmcp: "navigator.modelContext",
    },
  });
});

// Open Agentic Web: /.well-known/agent.json (Agent Card / Manifest)
app.get("/.well-known/agent.json", (req, res) => {
  const baseUrl = resolveBaseUrl(req);
  res.json({
    schema_version: "1.0.0",
    name: "SciLab 12 Agentic Science Lab",
    description:
      "Open Agentic Web platform for 29 interactive Class 12 Physics & Chemistry virtual practicals, 4-agent STEM workflow orchestration, deterministic lab calculation engines, trilingual curriculum access (en/hi/gu), and multimodal Gemini AI tutoring.",
    url: baseUrl,
    version: "1.3.0",
    creator: {
      name: "Patel Jigar",
      email: "hareshpatel97242@gmail.com",
      role: "Solo Creator & Architect",
    },
    supportedLanguages: ["en", "hi", "gu"],
    protocols: [
      "worldwide-agentic-web-mvp",
      "WebMCP/navigator.modelContext",
      "REST-JSON-Tools",
      "SSE-Streaming",
      "llms.txt",
    ],
    capabilities: {
      streaming: true,
      multimodalVision: true,
      multiAgentOrchestration: true,
      deterministicLabCalculations: true,
      trilingualParity: true,
      browserWebMcp: true,
      webMcpToolsCount: 8,
    },
    endpoints: {
      agentManifest: `${baseUrl}/agent-manifest.json`,
      networkDefinition: `${baseUrl}/agents/scilab12.network.json`,
      toolsRegistry: `${baseUrl}/api/agent/tools`,
      toolsExecute: `${baseUrl}/api/agent/execute`,
      agentOrchestrate: `${baseUrl}/api/agent/orchestrate`,
      aiTutorStream: `${baseUrl}/api/assistant/chat-stream`,
      quizGenerate: `${baseUrl}/api/quiz/generate`,
      llmsTxt: `${baseUrl}/llms.txt`,
    },
    tools: AGENT_TOOL_DEFINITIONS,
  });
});

app.get("/privacy-policy", (req, res) => {
  const lang = resolveLanguage(req.query.lang);
  const copy = lang === "en"
    ? {
        htmlLang: "en",
        title: "Privacy Policy – SciLab 12",
        heading: "Privacy Policy – SciLab 12",
        meta: "Effective Date: November 2026 | Developer: Patel Jigar",
        intro: "<strong>SciLab 12</strong> is a free educational virtual science laboratory simulator for Class 12 Physics &amp; Chemistry students. We respect your privacy and do not require registration, login, or personal account creation.",
        h1: "1. Information Collection &amp; Local Storage",
        p1: "SciLab 12 does not collect, store, or sell personal data (such as names, phone numbers, passwords, or location) on external servers. Your practical journal entries, bookmarked practicals, and study streak are saved locally inside your own device browser (LocalStorage).",
        h2: "2. Microphone &amp; Camera Permissions",
        p2: "• <strong>Microphone (RECORD_AUDIO):</strong> Used solely when you tap Voice Input to convert your spoken science questions into text. Audio is never recorded or stored on our servers.<br/>• <strong>Camera / Gallery:</strong> Used solely when you choose to capture or upload a textbook/notebook question photo for the AI doubt solver. Uploaded images are processed transiently and are not published or saved permanently.",
        h3: "3. AI Processing",
        p3: "Educational questions and optional textbook images submitted in Live AI Guru or Practice Quiz are processed securely via our backend API solely to generate science explanations in your chosen language. Please do not submit confidential or sensitive personal information in AI chat.",
        h4: "4. Children &amp; Student Privacy",
        p4: "SciLab 12 is strictly an educational application with no third-party behavioral tracking or adult/inappropriate advertisements.",
        h5: "5. Contact Us",
        p5: "If you have any questions about this Privacy Policy, please contact:<br/><strong>Developer:</strong> Patel Jigar<br/>",
        backBtn: "← Back to SciLab 12 App",
      }
    : lang === "hi"
    ? {
        htmlLang: "hi",
        title: "गोपनीयता नीति (Privacy Policy) – SciLab 12",
        heading: "गोपनीयता नीति (Privacy Policy) – SciLab 12",
        meta: "प्रभावी तिथि: नवंबर 2026 | निर्माता: पटेल जीगर (Patel Jigar)",
        intro: "<strong>SciLab 12</strong> कक्षा 12 भौतिक एवं रसायन विज्ञान के विद्यार्थियों के लिए एक निःशुल्क शैक्षिक वर्चुअल साइंस लैब सिम्युलेटर है। हम आपकी गोपनीयता का सम्मान करते हैं और इसके लिए किसी पंजीकरण या लॉगिन की आवश्यकता नहीं है।",
        h1: "1. जानकारी संग्रह और लोकल स्टोरेज",
        p1: "SciLab 12 बाहरी सर्वर पर कोई व्यक्तिगत डेटा (जैसे नाम, फ़ोन नंबर, पासवर्ड या लोकेशन) एकत्र या साझा नहीं करता। आपके जर्नल प्रविष्टियाँ, बुकमार्क और अध्ययन स्ट्रीक केवल आपके ब्राउज़र में स्थानीय रूप से सहेजे जाते हैं।",
        h2: "2. माइक्रोफ़ोन और कैमरा अनुमतियाँ",
        p2: "• <strong>माइक्रोफ़ोन (RECORD_AUDIO):</strong> केवल तब उपयोग होता है जब आप बोलकर विज्ञान के प्रश्न पूछते हैं। ऑडियो हमारे सर्वर पर सहेजा नहीं जाता।<br/>• <strong>कैमरा / गैलरी:</strong> केवल तब उपयोग होता है जब आप किताब या नोटबुक के प्रश्न की फ़ोटो अपलोड करते हैं। छवियाँ स्थायी रूप से सहेजी नहीं जातीं।",
        h3: "3. AI प्रोसेसिंग",
        p3: "लाइव AI गुरु या प्रैक्टिस क्विज़ में पूछे गए शैक्षिक प्रश्न केवल आपके चुने हुए माध्यम में विज्ञान की व्याख्या तैयार करने के लिए प्रोसेस किए जाते हैं। कृपया चैट में कोई निजी या संवेदनशील जानकारी साझा न करें।",
        h4: "4. छात्र एवं बाल गोपनीयता",
        p4: "SciLab 12 पूर्णतः शैक्षिक ऐप है जिसमें कोई थर्ड-पार्टी ट्रैकिंग या अनुचित विज्ञापन नहीं हैं।",
        h5: "5. संपर्क करें",
        p5: "यदि इस गोपनीयता नीति के बारे में कोई प्रश्न है, तो संपर्क करें:<br/><strong>निर्माता:</strong> पटेल जीगर (Patel Jigar)<br/>",
        backBtn: "← SciLab 12 ऐप पर वापस जाएँ",
      }
    : {
        htmlLang: "gu",
        title: "ગોપનીયતા નીતિ (Privacy Policy) – SciLab 12",
        heading: "ગોપનીયતા નીતિ (Privacy Policy) – SciLab 12",
        meta: "અમલી તારીખ: નવેમ્બર ૨૦૨૬ | નિર્માતા: પટેલ જીગર (Patel Jigar)",
        intro: "<strong>SciLab 12</strong> ધોરણ-૧૨ ભૌતિક અને રસાયણવિજ્ઞાનના વિદ્યાર્થીઓ માટે એક મફત શૈક્ષણિક વર્ચ્યુઅલ સાયન્સ લેબોરેટરી સિમ્યુલેટર છે. અમે તમારી ગોપનીયતાનો આદર કરીએ છીએ અને કોઈ રજીસ્ટ્રેશન કે લોગિનની જરૂર નથી.",
        h1: "1. માહિતી અને લોકલ સ્ટોરેજ",
        p1: "SciLab 12 બાહ્ય સર્વર પર તમારી કોઈપણ અંગત માહિતી (નામ, ફોન નંબર, પાસવર્ડ કે લોકેશન) એકત્ર કે વેચતું નથી. તમારી પ્રેક્ટિકલ જર્નલ એન્ટ્રીઝ, બુકમાર્ક્સ અને સ્ટડી સ્ટ્રીક તમારા જ બ્રાઉઝરમાં લોકલ સ્ટોર થાય છે.",
        h2: "2. માઇક્રોફોન અને કેમેરા પરમિશન",
        p2: "• <strong>માઇક્રોફોન (RECORD_AUDIO):</strong> માત્ર જ્યારે તમે \"બોલીને પૂછો\" દબાવો ત્યારે જ પ્રશ્નને લખાણમાં ફેરવવા માટે વપરાય છે. ઓડિયો અમારા સર્વર પર સેવ થતો નથી.<br/>• <strong>કેમેરા / ગેલેરી:</strong> માત્ર જ્યારે તમે ચોપડી કે નોટબુકના પ્રશ્નનો ફોટો અપલોડ કરો ત્યારે જ AI ઉકેલ માટે વપરાય છે.",
        h3: "3. AI પ્રોસેસિંગ",
        p3: "લાઈવ AI ગુરુ કે પ્રેક્ટિસ ક્વિઝમાં પૂછેલા શૈક્ષણિક પ્રશ્નો માત્ર તમારી પસંદ કરેલી ભાષામાં વિજ્ઞાન સમજૂતી આપવા માટે સુરક્ષિત રીતે પ્રોસેસ થાય છે. કૃપા કરીને ચેટમાં અંગત માહિતી ન લખવી.",
        h4: "4. વિદ્યાર્થી અને બાળ ગોપનીયતા",
        p4: "SciLab 12 સંપૂર્ણપણે શૈક્ષણિક એપ્લિકેશન છે જેમાં કોઈ થર્ડ-પાર્ટી ટ્રેકિંગ કે અયોગ્ય જાહેરાતો નથી.",
        h5: "5. સંપર્ક",
        p5: "ગોપનીયતા નીતિ અંગે કોઈપણ પ્રશ્ન માટે સંપર્ક કરો:<br/><strong>નિર્માતા:</strong> પટેલ જીગર (Patel Jigar)<br/>",
        backBtn: "← SciLab 12 એપ પર પાછા જાઓ",
      };

  res.type("text/html; charset=utf-8").send(`<!doctype html>
<html lang="${copy.htmlLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${copy.title}</title>
  <style>
    body { font-family: system-ui, -apple-system, 'Noto Sans Gujarati', 'Noto Sans Devanagari', sans-serif; background: #020617; color: #e2e8f0; margin: 0; padding: 24px 16px; line-height: 1.7; }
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
    <h1>${copy.heading}</h1>
    <div class="meta">${copy.meta}</div>
    <div class="box">${copy.intro}</div>
    <h2>${copy.h1}</h2>
    <p>${copy.p1}</p>
    <h2>${copy.h2}</h2>
    <p>${copy.p2}</p>
    <h2>${copy.h3}</h2>
    <p>${copy.p3}</p>
    <h2>${copy.h4}</h2>
    <p>${copy.p4}</p>
    <h2>${copy.h5}</h2>
    <p>${copy.p5}<strong>Email:</strong> <a href="mailto:hareshpatel97242@gmail.com">hareshpatel97242@gmail.com</a></p>
    <a class="btn" href="/">${copy.backBtn}</a>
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

// Open Agentic Web Tool Definitions
const AGENT_TOOL_DEFINITIONS = [
  {
    name: "list_practicals",
    description:
      "List or search all 29 Class 12 Physics & Chemistry laboratory practicals in English (en), Hindi (hi), or Gujarati (gu).",
    inputSchema: {
      type: "object",
      properties: {
        subject: { type: "string", enum: ["physics", "chemistry", "all"] },
        query: { type: "string" },
        language: { type: "string", enum: ["en", "hi", "gu"] },
      },
    },
  },
  {
    name: "get_practical_protocol",
    description:
      "Retrieve complete structured laboratory protocol (aim, apparatus, chemicals, theory, formula, step-by-step procedure, precautions, viva questions) for a practicalId.",
    inputSchema: {
      type: "object",
      properties: {
        practicalId: { type: "string" },
        language: { type: "string", enum: ["en", "hi", "gu"] },
      },
      required: ["practicalId"],
    },
  },
  {
    name: "calculate_lab_reading",
    description:
      "Run verified deterministic Class 12 Physics or Chemistry calculations with formula breakdown and SI units.",
    inputSchema: {
      type: "object",
      properties: {
        experimentType: {
          type: "string",
          enum: [
            "ohms_law",
            "meter_bridge",
            "potentiometer_emf",
            "potentiometer_internal_res",
            "prism_deviation",
            "convex_lens",
            "titration",
            "redox_titration",
            "chemical_kinetics",
          ],
        },
        inputs: { type: "object" },
      },
      required: ["experimentType", "inputs"],
    },
  },
  {
    name: "check_color_reaction",
    description:
      "Inspect qualitative or volumetric Chemistry reagent color transitions, precipitate formation, and chemical equations.",
    inputSchema: {
      type: "object",
      properties: {
        testId: { type: "string" },
        language: { type: "string", enum: ["en", "hi", "gu"] },
      },
    },
  },
  {
    name: "record_verified_note",
    description:
      "Browser WebMCP tool that saves a verified experimental observation or calculated reading into the learner's Student Journal.",
    inputSchema: {
      type: "object",
      properties: {
        practicalId: { type: "string" },
        note: { type: "string" },
      },
      required: ["practicalId", "note"],
    },
  },
  {
    name: "run_agent_workflow",
    description:
      "Execute an end-to-end 4-agent STEM workflow via POST /api/agent/orchestrate and automatically dispatch queued WebMCP UI actions inside the browser.",
    inputSchema: {
      type: "object",
      properties: {
        goal: { type: "string" },
        language: { type: "string", enum: ["en", "hi", "gu"] },
        autoExecuteBrowser: { type: "boolean" },
      },
      required: ["goal"],
    },
  },
];

function getServerLocalizedPractical(p: (typeof GSEB_PRACTICALS)[number], lang: SupportedLanguage) {
  if (lang === "gu") {
    return {
      id: p.id,
      subject: p.subject,
      section: p.section || "",
      title: p.gujaratiTitle,
      aim: p.aim,
      apparatus: p.apparatus,
      chemicals: p.chemicals || [],
      theory: p.theory,
      formula: p.formula,
      procedure: p.procedure,
      precautions: p.precautions,
      vivaQuestions: p.vivaQuestions || [],
    };
  }
  const tr =
    PHYSICS_A_TRANSLATIONS[lang]?.[p.id] ||
    PHYSICS_B_TRANSLATIONS[lang]?.[p.id] ||
    CHEMISTRY_TRANSLATIONS[lang]?.[p.id];
  return {
    id: p.id,
    subject: p.subject,
    section: tr?.section || p.section || "",
    title: tr?.title || p.title,
    aim: tr?.aim || p.aim,
    apparatus: tr?.apparatus || p.apparatus,
    chemicals: tr?.chemicals || p.chemicals || [],
    theory: tr?.theory || p.theory,
    formula: tr?.formula || p.formula,
    procedure: tr?.procedure || p.procedure,
    precautions: tr?.precautions || p.precautions,
    vivaQuestions: tr?.vivaQuestions || p.vivaQuestions || [],
  };
}

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "SciLab 12 Virtual Lab Assistant API",
    streaming: true,
    agenticWeb: true,
    toolsCount: AGENT_TOOL_DEFINITIONS.length,
  });
});

// Open Agentic Web: List registered server tools
app.get("/api/agent/tools", (_req, res) => {
  res.json({
    schema: "open-agentic-web/v1",
    service: "SciLab 12",
    tools: AGENT_TOOL_DEFINITIONS,
  });
});

function executeListPracticals(args: Record<string, any>, lang: SupportedLanguage) {
  const subject = args.subject;
  const query = String(args.query || "").trim().toLowerCase();
  return GSEB_PRACTICALS.map((p) => getServerLocalizedPractical(p, lang))
    .filter((p) => (!subject || subject === "all" ? true : p.subject === subject))
    .filter(
      (p) =>
        !query ||
        p.id.toLowerCase().includes(query) ||
        p.title.toLowerCase().includes(query) ||
        p.aim.toLowerCase().includes(query) ||
        p.formula.toLowerCase().includes(query)
    )
    .map(({ id, title, subject: subj, section, formula }) => ({
      id,
      title,
      subject: subj,
      section,
      formula,
    }));
}

function executeGetPracticalProtocol(practicalId: string, lang: SupportedLanguage) {
  const pid = String(practicalId || "ohms_law");
  const found = GSEB_PRACTICALS.find((p) => p.id === pid) || GSEB_PRACTICALS[0];
  return getServerLocalizedPractical(found, lang);
}

function executeCheckColorReaction(testId: string, lang: SupportedLanguage) {
  const tid = String(testId || "");
  const tests = CHEMISTRY_COLOR_TESTS.map((t) => {
    if (lang === "gu") return t;
    const tr = COLOR_TEST_TRANSLATIONS[lang]?.[t.id];
    return tr ? { ...t, ...tr } : t;
  });
  const matched = tid ? tests.find((t) => t.id === tid) : undefined;
  return matched || tests;
}

function executeCalculateLabReading(
  experimentType: string,
  inputs: Record<string, any> = {}
): { success: true; result: Record<string, any> } | { success: false; error: string } {
  const exp = String(experimentType || "ohms_law");
  let result: Record<string, any> = {};

  if (exp === "ohms_law") {
    const V = Number(inputs.voltage ?? inputs.V ?? 2.4);
    const I = Number(inputs.current ?? inputs.I ?? 0.6);
    const L = Number(inputs.length ?? inputs.L ?? 100);
    const R = I > 0 ? V / I : 0;
    const r = L > 0 ? R / L : 0;
    result = { formula: "R = V / I", V, I, resistanceOhm: Number(R.toFixed(4)), perCmOhm: Number(r.toFixed(5)), unit: "Ω" };
  } else if (exp === "meter_bridge") {
    const R = Number(inputs.knownR ?? inputs.R ?? 4.0);
    const l = Number(inputs.lengthCm ?? inputs.l ?? 50.0);
    const S = l > 0 && l < 100 ? R * ((100 - l) / l) : 0;
    result = { formula: "S = R × (100 - l) / l", R, l, unknownResistanceOhm: Number(S.toFixed(4)), unit: "Ω" };
  } else if (exp === "potentiometer_emf") {
    const l1 = Number(inputs.l1 ?? 67);
    const l2 = Number(inputs.l2 ?? 50);
    result = { formula: "E1 / E2 = l1 / l2", l1, l2, ratio: l2 > 0 ? Number((l1 / l2).toFixed(4)) : 0, unit: "ratio" };
  } else if (exp === "potentiometer_internal_res") {
    const l1 = Number(inputs.l1 ?? 75);
    const l2 = Number(inputs.l2 ?? 55);
    const R = Number(inputs.R ?? 5);
    const r = l2 > 0 ? Math.max(0, R * ((l1 - l2) / l2)) : 0;
    result = { formula: "r = R × (l1 - l2) / l2", l1, l2, R, internalResistanceOhm: Number(r.toFixed(4)), unit: "Ω" };
  } else if (exp === "prism_deviation") {
    const A = Number(inputs.A ?? 60);
    const Dm = Number(inputs.Dm ?? 38);
    const mu = Math.sin(((A + Dm) * Math.PI) / 360) / Math.sin((A * Math.PI) / 360);
    result = { formula: "μ = sin((A + Dm)/2) / sin(A/2)", A, Dm, refractiveIndex: Number(mu.toFixed(4)), unit: "dimensionless" };
  } else if (exp === "convex_lens") {
    const u = Math.abs(Number(inputs.u ?? 30));
    const v = Math.abs(Number(inputs.v ?? 30));
    const f = u + v > 0 ? (u * v) / (u + v) : 0;
    result = { formula: "f = (u × v) / (u + v)", u, v, focalLengthCm: Number(f.toFixed(3)), unit: "cm" };
  } else if (exp === "titration") {
    const M2 = Number(inputs.M2 ?? 0.1);
    const V2 = Number(inputs.V2 ?? 10.0);
    const V1 = Number(inputs.V1 ?? 10.0);
    const M1 = V1 > 0 ? (M2 * V2) / V1 : 0;
    result = { formula: "M1 = (M2 × V2) / V1", M2, V2, V1, unknownMolarityM: Number(M1.toFixed(4)), strengthGramsPerLitre: Number((M1 * 36.5).toFixed(2)), unit: "M (mol/L)" };
  } else if (exp === "redox_titration") {
    const mohrM = Number(inputs.mohrM ?? 0.05);
    const mohrV = Number(inputs.mohrV ?? 10.0);
    const kmno4V = Number(inputs.kmno4V ?? 10.0);
    const isOxalic = inputs.mode === "oxalic";
    const factor = isOxalic ? 5 : 10;
    const M = kmno4V > 0 ? (mohrM * mohrV * 2) / (factor * kmno4V) : 0;
    result = {
      formula: isOxalic
        ? "M(KMnO4) = (M_Oxalic × V_Oxalic × 2) / (5 × V_KMnO4)"
        : "M(KMnO4) = (M_Mohr × V_Mohr × 2) / (10 × V_KMnO4)",
      reductantM: mohrM,
      reductantV: mohrV,
      kmno4V,
      molarityM: Number(M.toFixed(4)),
      strengthGramsPerLitre: Number((M * 158).toFixed(2)),
      unit: "M (mol/L)",
    };
  } else if (exp === "chemical_kinetics") {
    const tSec = Number(inputs.timeSec ?? inputs.t ?? 25);
    result = { formula: "Rate ∝ 1 / t", timeSec: tSec, relativeRate: tSec > 0 ? Number((1 / tSec).toFixed(5)) : 0, unit: "s⁻¹" };
  } else {
    return { success: false, error: `Unsupported experimentType: ${exp}` };
  }

  return { success: true, result };
}

// Open Agentic Web: Execute structured science tool
app.post("/api/agent/execute", (req, res) => {
  const body = req.body || {};
  const toolName = body.toolName || body.tool;
  const args = body.arguments || body.args || {};
  const lang = resolveLanguage(body.language || args?.language || "en");

  if (toolName === "list_practicals") {
    const items = executeListPracticals(args, lang);
    return res.json({ success: true, toolName, language: lang, count: items.length, result: items });
  }

  if (toolName === "get_practical_protocol") {
    const pid = String(args.practicalId || "ohms_law");
    return res.json({
      success: true,
      toolName,
      language: lang,
      result: executeGetPracticalProtocol(pid, lang),
    });
  }

  if (toolName === "check_color_reaction") {
    const tid = String(args.testId || "");
    return res.json({
      success: true,
      toolName,
      language: lang,
      result: executeCheckColorReaction(tid, lang),
    });
  }

  if (toolName === "calculate_lab_reading") {
    const exp = String(args.experimentType || "ohms_law");
    const calc = executeCalculateLabReading(exp, args.inputs || {});
    if ("error" in calc) {
      return res.status(400).json({ success: false, error: calc.error });
    }
    return res.json({ success: true, toolName, experimentType: exp, language: lang, result: calc.result });
  }

  return res.status(400).json({ success: false, error: `Unknown toolName: ${toolName}` });
});

// Valid identifier sets for coordinator validation
const VALID_PRACTICAL_IDS = new Set(GSEB_PRACTICALS.map((p) => p.id));
const VALID_CALC_TYPES = new Set([
  "ohms_law",
  "meter_bridge",
  "potentiometer_emf",
  "potentiometer_internal_res",
  "prism_deviation",
  "convex_lens",
  "titration",
  "redox_titration",
  "chemical_kinetics",
]);
const VALID_COLOR_TEST_IDS = new Set(CHEMISTRY_COLOR_TESTS.map((t) => t.id));

function resolveDefaultCalcTypeForPractical(practicalId: string): string {
  if (practicalId === "meter_bridge" || practicalId === "meter_bridge_series_parallel") return "meter_bridge";
  if (practicalId === "potentiometer_emf") return "potentiometer_emf";
  if (practicalId === "potentiometer_internal_res") return "potentiometer_internal_res";
  if (practicalId === "prism_deviation") return "prism_deviation";
  if (practicalId === "convex_lens_focal_length") return "convex_lens";
  if (practicalId === "titration_acid_base") return "titration";
  if (practicalId === "redox_titration_mohr" || practicalId === "redox_titration_oxalic") return "redox_titration";
  if (practicalId === "chemical_kinetics") return "chemical_kinetics";
  return "ohms_law";
}

function deterministicFallbackPlan(goal: string, requestedLang: SupportedLanguage) {
  const lower = goal.toLowerCase();
  let targetLanguage: SupportedLanguage = requestedLang;
  if (/\bgujarati\b|ગુજરાતી/i.test(goal)) targetLanguage = "gu";
  else if (/\bhindi\b|हिन्दी|हिंदी/i.test(goal)) targetLanguage = "hi";
  else if (/\benglish\b/i.test(goal)) targetLanguage = "en";

  let practicalId = "ohms_law";
  let subject: "physics" | "chemistry" = "physics";
  let calculationExperimentType = "ohms_law";
  let colorTestId = "";

  const numbers = (goal.match(/\d+(?:\.\d+)?/g) || []).map(Number).filter((n) => !Number.isNaN(n));

  if (/oxalic|ઓક્ઝેલિક|ऑक्सेलिक|ऑक्सालिक/i.test(goal)) {
    practicalId = "redox_titration_oxalic";
    subject = "chemistry";
    calculationExperimentType = "redox_titration";
    colorTestId = "kmno4_titration_end";
  } else if (/kmno4|mohr|redox|મોહર|મોહ્ર|રેડોક્ષ|રેડોક્સ|मोहर|रेडॉक्स|potassium permanganate/i.test(goal)) {
    practicalId = "redox_titration_mohr";
    subject = "chemistry";
    calculationExperimentType = "redox_titration";
    colorTestId = "kmno4_titration_end";
  } else if (/titration|naoh|hcl|phenolphthalein|ટાઇટ્રેશન|અનુમાપન|अनुमापन/i.test(goal)) {
    practicalId = "titration_acid_base";
    subject = "chemistry";
    calculationExperimentType = "titration";
    colorTestId = "phenolphthalein_base";
  } else if (/kinetic|thiosulphate|ગતિશાસ્ત્ર|રાસાયણિક ગતિકી|रासायनिक बलगतिकी/i.test(goal)) {
    practicalId = "chemical_kinetics";
    subject = "chemistry";
    calculationExperimentType = "chemical_kinetics";
    colorTestId = "starch_iodine";
  } else if (/prism|refract|deviation|પ્રિઝમ|વક્રીભવન|प्रिज्म|अपवर्तनांक/i.test(goal)) {
    practicalId = "prism_deviation";
    subject = "physics";
    calculationExperimentType = "prism_deviation";
  } else if (/meter bridge|wheatstone|મીટર બ્રિજ|मीटर ब्रिज/i.test(goal)) {
    practicalId = "meter_bridge";
    subject = "physics";
    calculationExperimentType = "meter_bridge";
  } else if (/potentiometer|emf|પોટેન્શિયોમીટર|વિભવમાપી|विभवमापी/i.test(goal)) {
    practicalId = lower.includes("internal") ? "potentiometer_internal_res" : "potentiometer_emf";
    subject = "physics";
    calculationExperimentType = practicalId;
  } else if (/convex lens|focal|બહિર્ગોળ લેન્સ|કેન્દ્રલંબાઈ|उत्तल लेंस/i.test(goal)) {
    practicalId = "convex_lens_focal_length";
    subject = "physics";
    calculationExperimentType = "convex_lens";
  } else if (/photoelectric|dual nature|ફોટોઇલેક્ટ્રિક|प्रकाश विद्युत/i.test(goal)) {
    practicalId = "p12_dual_nature";
    subject = "physics";
    calculationExperimentType = "ohms_law";
  }

  const inputs: Record<string, any> = {};
  if (calculationExperimentType === "ohms_law") {
    const vMatch = goal.match(/v\s*[=:]\s*(\d+(?:\.\d+)?)/i) || goal.match(/(\d+(?:\.\d+)?)\s*v\b/i);
    const iMatch = goal.match(/i\s*[=:]\s*(\d+(?:\.\d+)?)/i) || goal.match(/(\d+(?:\.\d+)?)\s*(?:a|amp)\b/i);
    inputs.voltage = vMatch ? Number(vMatch[1]) : numbers[0] || 3.6;
    inputs.current = iMatch ? Number(iMatch[1]) : numbers[1] || 0.45;
  } else if (calculationExperimentType === "meter_bridge") {
    inputs.knownR = numbers[0] || 4.0;
    inputs.lengthCm = numbers[1] && numbers[1] < 100 ? numbers[1] : 60.0;
  } else if (calculationExperimentType === "prism_deviation") {
    inputs.A = numbers[0] || 60;
    inputs.Dm = numbers[1] || 38;
  } else if (calculationExperimentType === "redox_titration") {
    inputs.mohrM = numbers.find((n) => n < 1) ?? 0.05;
    inputs.mohrV = 10.0;
    inputs.kmno4V = numbers.find((n) => n >= 5 && n <= 40) ?? 12.5;
    if (practicalId === "redox_titration_oxalic") inputs.mode = "oxalic";
  } else if (calculationExperimentType === "titration") {
    inputs.M2 = numbers.find((n) => n < 1) ?? 0.1;
    inputs.V2 = numbers.find((n) => n >= 5 && n <= 40) ?? 11.2;
    inputs.V1 = 10.0;
  } else if (calculationExperimentType === "convex_lens") {
    inputs.u = numbers[0] || 30;
    inputs.v = numbers[1] || 30;
  }

  const conciseExplanation =
    targetLanguage === "gu"
      ? "લાઇવ એજન્ટ સ્વોર્મે પ્રયોગનું વિશ્લેષણ કરીને નિર્ધારિત SI ગણતરી અને જર્નલ નોંધ પૂર્ણ કરી છે."
      : targetLanguage === "hi"
      ? "मल्टी-एजेंट स्वार्म ने प्रयोग का विश्लेषण कर सटीक SI गणना और जर्नल रिकॉर्ड पूरा कर लिया है।"
      : "Multi-agent coordinator resolved the experiment, verified SI readings deterministically, and logged the journal summary.";

  return {
    targetLanguage,
    subject,
    practicalId,
    calculationExperimentType,
    inputs,
    colorTestId,
    shouldOpenJournal: /journal|log|save|record|નોંધ|જર્નલ|जर्नल|रिकॉर्ड/i.test(goal),
    shouldSwitchUiLanguage: targetLanguage !== requestedLang || /switch|language|ભાષા|भाषा/i.test(goal),
    openTargetMode: /guide|viva|steps|માર્ગદર્શિકા|ગાઇડ|गाइड/i.test(goal) ? "guide" : "simulator",
    conciseExplanation,
  };
}

function formatVerifiedJournalNote(
  lang: SupportedLanguage,
  practicalTitle: string,
  calcResult: Record<string, any>,
  colorTest: any
): string {
  const formula = calcResult.formula || "";
  const metricPairs = Object.entries(calcResult)
    .filter(([k]) => k !== "formula")
    .map(([k, v]) => `${k}: ${v}`)
    .join(", ");

  if (lang === "gu") {
    const colorLine = colorTest && !Array.isArray(colorTest)
      ? ` | રંગ કસોટી: ${colorTest.initialColor} → ${colorTest.finalColor}`
      : "";
    return `[Auto Agent Swarm Verified] ${practicalTitle} | સૂત્ર: ${formula} | પરિણામ: ${metricPairs}${colorLine}`;
  }
  if (lang === "hi") {
    const colorLine = colorTest && !Array.isArray(colorTest)
      ? ` | रंग परीक्षण: ${colorTest.initialColor} → ${colorTest.finalColor}`
      : "";
    return `[Auto Agent Swarm Verified] ${practicalTitle} | सूत्र: ${formula} | परिणाम: ${metricPairs}${colorLine}`;
  }
  const colorLine = colorTest && !Array.isArray(colorTest)
    ? ` | Color Test: ${colorTest.initialColor} -> ${colorTest.finalColor}`
    : "";
  return `[Auto Agent Swarm Verified] ${practicalTitle} | Formula: ${formula} | Verified Result: ${metricPairs}${colorLine}`;
}

// Open Agentic Web: 4-Agent STEM Swarm Orchestrator + WebMCP Browser Action Planner
app.post("/api/agent/orchestrate", async (req, res) => {
  const missionStart = Date.now();
  const body = req.body || {};
  const goal = String(body.goal || "").trim().slice(0, 1000);
  const requestedLang = resolveLanguage(body.language || "en");

  if (!goal) {
    return res.status(400).json({ success: false, error: "Mission goal is required." });
  }

  const steps: Array<{
    stepIndex: number;
    agentName: string;
    actionLabel: string;
    toolName: string;
    status: "Verified" | "Failed";
    durationMs: number;
    inputPayload: Record<string, any>;
    outputPayload: Record<string, any>;
  }> = [];

  // Step 1: SciLab_Front_Coordinator (Gemini ultra-fast structured intent + argument planning)
  const step1Start = Date.now();
  let plannerMode: "gemini-3.1-flash-lite" | "deterministic_fallback" = "gemini-3.1-flash-lite";
  let plannerModel = "gemini-3.1-flash-lite";
  let plannerNotice: string | undefined;

  let plan: ReturnType<typeof deterministicFallbackPlan>;

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY missing");
    }

    const plannerPrompt = `You are SciLab_Front_Coordinator orchestrating a multi-agent Class 12 Physics & Chemistry virtual laboratory.
Analyze the user mission below and output a clean JSON execution plan using ONLY the valid IDs listed.

User Mission: "${goal}"
Current UI Language: "${requestedLang}"

Valid practicalId values:
ohms_law, meter_bridge, meter_bridge_series_parallel, galvanometer_resistance, galvanometer_to_voltmeter, galvanometer_to_ammeter, potentiometer_emf, potentiometer_internal_res, sonometer_frequency, prism_deviation, convex_lens_focal_length, concave_mirror_focal_length, convex_mirror_focal_length, concave_lens_focal_length, glass_slab_refractive_index, liquid_refractive_index, pn_junction_diode, zener_diode, p12_dual_nature, p12_atoms, p12_nuclei, p12_semiconductors, titration_acid_base, redox_titration_mohr, redox_titration_oxalic, salt_analysis, functional_group_test, sol_preparation, chemical_kinetics

Valid calculationExperimentType values:
ohms_law, meter_bridge, potentiometer_emf, potentiometer_internal_res, prism_deviation, convex_lens, titration, redox_titration, chemical_kinetics

Valid colorTestId values (or empty string ""):
phenolphthalein_base, methyl_orange_acid, fe3_ferrocyanide, cu2_ammonia, starch_iodine, kmno4_titration_end, fe3_thiocyanate, lead_iodide_golden

Language Rule:
- If the mission explicitly asks for English, Gujarati, or Hindi (e.g. "in Gujarati", "ગુજરાતીમાં", "हिन्दी में"), set targetLanguage to "en", "gu", or "hi".
- Otherwise set targetLanguage to "${requestedLang}".
- Write conciseExplanation strictly in targetLanguage using plain text without markdown asterisks or LaTeX syntax.

Numeric Extraction Rule:
- Extract every numeric reading from the user mission into the exact fields:
  ohms_law -> voltage, current
  meter_bridge -> knownR, lengthCm
  potentiometer_emf / potentiometer_internal_res -> l1, l2, knownR
  prism_deviation -> A, Dm
  convex_lens -> u, v
  titration -> M2, V2, V1
  redox_titration -> mohrM, mohrV, kmno4V
  chemical_kinetics -> timeSec`;

    const heuristic = deterministicFallbackPlan(goal, requestedLang);

    const response: any = await Promise.race([
      generateContentWithRetry(
        {
          preferredModel: "gemini-3.1-flash-lite",
          contents: plannerPrompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                targetLanguage: { type: Type.STRING },
                subject: { type: Type.STRING },
                practicalId: { type: Type.STRING },
                calculationExperimentType: { type: Type.STRING },
                voltage: { type: Type.NUMBER },
                current: { type: Type.NUMBER },
                knownR: { type: Type.NUMBER },
                lengthCm: { type: Type.NUMBER },
                l1: { type: Type.NUMBER },
                l2: { type: Type.NUMBER },
                A: { type: Type.NUMBER },
                Dm: { type: Type.NUMBER },
                u: { type: Type.NUMBER },
                v: { type: Type.NUMBER },
                M2: { type: Type.NUMBER },
                V2: { type: Type.NUMBER },
                V1: { type: Type.NUMBER },
                mohrM: { type: Type.NUMBER },
                mohrV: { type: Type.NUMBER },
                kmno4V: { type: Type.NUMBER },
                timeSec: { type: Type.NUMBER },
                colorTestId: { type: Type.STRING },
                shouldOpenJournal: { type: Type.BOOLEAN },
                shouldSwitchUiLanguage: { type: Type.BOOLEAN },
                openTargetMode: { type: Type.STRING },
                conciseExplanation: { type: Type.STRING },
              },
              required: ["targetLanguage", "subject", "practicalId", "calculationExperimentType", "conciseExplanation"],
            },
          },
        },
        0
      ),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Coordinator planner timeout (10000ms)")), 10000)
      ),
    ]);

    const rawText = typeof response.text === "string" ? response.text : response?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    const targetLanguage = resolveLanguage(parsed.targetLanguage || requestedLang);
    const practicalId = VALID_PRACTICAL_IDS.has(parsed.practicalId) ? parsed.practicalId : heuristic.practicalId;
    const praticalObj = GSEB_PRACTICALS.find((p) => p.id === practicalId) || GSEB_PRACTICALS[0];
    const subject: "physics" | "chemistry" = praticalObj.subject === "chemistry" ? "chemistry" : "physics";
    const calculationExperimentType = VALID_CALC_TYPES.has(parsed.calculationExperimentType)
      ? parsed.calculationExperimentType
      : resolveDefaultCalcTypeForPractical(practicalId);
    const colorTestId = VALID_COLOR_TEST_IDS.has(parsed.colorTestId)
      ? parsed.colorTestId
      : subject === "chemistry"
      ? (practicalId.includes("redox") ? "kmno4_titration_end" : practicalId === "titration_acid_base" ? "phenolphthalein_base" : "")
      : "";

    const baseInputs =
      calculationExperimentType === heuristic.calculationExperimentType
        ? { ...heuristic.inputs }
        : {};
    const inputs: Record<string, any> = { ...baseInputs };
    if (typeof parsed.voltage === "number" && parsed.voltage > 0) inputs.voltage = parsed.voltage;
    if (typeof parsed.current === "number" && parsed.current > 0) inputs.current = parsed.current;
    if (typeof parsed.knownR === "number" && parsed.knownR > 0) inputs.knownR = parsed.knownR;
    if (typeof parsed.lengthCm === "number" && parsed.lengthCm > 0 && parsed.lengthCm < 100) inputs.lengthCm = parsed.lengthCm;
    if (typeof parsed.l1 === "number" && parsed.l1 > 0) inputs.l1 = parsed.l1;
    if (typeof parsed.l2 === "number" && parsed.l2 > 0) inputs.l2 = parsed.l2;
    if (typeof parsed.A === "number" && parsed.A > 0) inputs.A = parsed.A;
    if (typeof parsed.Dm === "number" && parsed.Dm > 0) inputs.Dm = parsed.Dm;
    if (typeof parsed.u === "number" && parsed.u > 0) inputs.u = parsed.u;
    if (typeof parsed.v === "number" && parsed.v > 0) inputs.v = parsed.v;
    if (typeof parsed.M2 === "number" && parsed.M2 > 0) inputs.M2 = parsed.M2;
    if (typeof parsed.V2 === "number" && parsed.V2 > 0) inputs.V2 = parsed.V2;
    if (typeof parsed.V1 === "number" && parsed.V1 > 0) inputs.V1 = parsed.V1;
    if (typeof parsed.mohrM === "number" && parsed.mohrM > 0) inputs.mohrM = parsed.mohrM;
    if (typeof parsed.mohrV === "number" && parsed.mohrV > 0) inputs.mohrV = parsed.mohrV;
    if (typeof parsed.kmno4V === "number" && parsed.kmno4V > 0) inputs.kmno4V = parsed.kmno4V;
    if (typeof parsed.timeSec === "number" && parsed.timeSec > 0) inputs.timeSec = parsed.timeSec;
    if (practicalId === "redox_titration_oxalic") inputs.mode = "oxalic";

    plan = {
      targetLanguage,
      subject,
      practicalId,
      calculationExperimentType,
      inputs,
      colorTestId,
      shouldOpenJournal: Boolean(parsed.shouldOpenJournal) || heuristic.shouldOpenJournal,
      shouldSwitchUiLanguage: Boolean(parsed.shouldSwitchUiLanguage) || targetLanguage !== requestedLang,
      openTargetMode: parsed.openTargetMode === "guide" ? "guide" : heuristic.openTargetMode,
      conciseExplanation: stripExtraAiSymbols(String(parsed.conciseExplanation || "")) || heuristic.conciseExplanation,
    };
  } catch (err: any) {
    plannerMode = "deterministic_fallback";
    plannerModel = "deterministic-intent-router";
    plannerNotice = err?.message ? `Coordinator used deterministic parser (${String(err.message).slice(0, 80)})` : "Coordinator used deterministic intent router.";
    plan = deterministicFallbackPlan(goal, requestedLang);
  }

  steps.push({
    stepIndex: 1,
    agentName: "SciLab_Front_Coordinator",
    actionLabel: "Route mission, resolve language & delegate lab specialists",
    toolName: "run_agent_workflow",
    status: "Verified",
    durationMs: Math.max(1, Date.now() - step1Start),
    inputPayload: { goal, requestedLanguage: requestedLang },
    outputPayload: {
      plannerMode,
      targetLanguage: plan.targetLanguage,
      subject: plan.subject,
      practicalId: plan.practicalId,
      calculationExperimentType: plan.calculationExperimentType,
      colorTestId: plan.colorTestId || null,
    },
  });

  // Step 2: Domain Specialist Agent (Physics_Simulator_Agent or Chemistry_Titration_Agent)
  const step2Start = Date.now();
  const specialistAgentName =
    plan.subject === "chemistry" ? "Chemistry_Titration_Agent" : "Physics_Simulator_Agent";
  const protocol = executeGetPracticalProtocol(plan.practicalId, plan.targetLanguage);
  const colorTestResult =
    plan.subject === "chemistry" && plan.colorTestId
      ? executeCheckColorReaction(plan.colorTestId, plan.targetLanguage)
      : null;

  steps.push({
    stepIndex: 2,
    agentName: specialistAgentName,
    actionLabel:
      plan.subject === "chemistry"
        ? "Load reagent protocol & qualitative color reaction"
        : "Load circuit/optics protocol & apparatus parameters",
    toolName: colorTestResult ? "get_practical_protocol + check_color_reaction" : "get_practical_protocol",
    status: "Verified",
    durationMs: Math.max(1, Date.now() - step2Start),
    inputPayload: {
      practicalId: plan.practicalId,
      language: plan.targetLanguage,
      ...(plan.colorTestId ? { colorTestId: plan.colorTestId } : {}),
    },
    outputPayload: {
      title: protocol.title,
      formula: protocol.formula,
      apparatusCount: protocol.apparatus?.length || 0,
      ...(colorTestResult && !Array.isArray(colorTestResult)
        ? {
            colorReaction: {
              name: colorTestResult.name,
              transition: `${colorTestResult.initialColor} -> ${colorTestResult.finalColor}`,
              equation: colorTestResult.equation,
            },
          }
        : {}),
    },
  });

  // Step 3: Calculation_Verifier_Agent (100% deterministic backend math verification)
  const step3Start = Date.now();
  const calcVerification = executeCalculateLabReading(plan.calculationExperimentType, plan.inputs);
  const verifiedResult = calcVerification.success ? calcVerification.result : { formula: protocol.formula, status: "protocol_verified" };

  steps.push({
    stepIndex: 3,
    agentName: "Calculation_Verifier_Agent",
    actionLabel: "Verify equation computation with exact SI units",
    toolName: "calculate_lab_reading",
    status: calcVerification.success ? "Verified" : "Failed",
    durationMs: Math.max(1, Date.now() - step3Start),
    inputPayload: {
      experimentType: plan.calculationExperimentType,
      inputs: plan.inputs,
    },
    outputPayload: verifiedResult,
  });

  // Step 4: Journal_Scribe_Agent (Formats localized observation note & prepares WebMCP actions)
  const step4Start = Date.now();
  const formattedNote = formatVerifiedJournalNote(
    plan.targetLanguage,
    protocol.title,
    verifiedResult,
    colorTestResult
  );

  const browserActions: Array<{ tool: string; args: Record<string, any>; label: string }> = [];
  if (plan.shouldSwitchUiLanguage) {
    browserActions.push({
      tool: "switch_app_language",
      args: { language: plan.targetLanguage },
      label: `Switch UI to ${plan.targetLanguage.toUpperCase()}`,
    });
  }
  browserActions.push({
    tool: "record_verified_note",
    args: { practicalId: plan.practicalId, note: formattedNote },
    label: "Log verified reading to Student Journal",
  });
  if (plan.openTargetMode === "guide") {
    browserActions.push({
      tool: "open_practical_guide",
      args: { practicalId: plan.practicalId, subTab: "guide" },
      label: `Open Guide: ${plan.practicalId}`,
    });
  } else {
    browserActions.push({
      tool: "open_practical_simulator",
      args: { experimentId: plan.practicalId },
      label: `Launch Live Lab: ${plan.practicalId}`,
    });
  }
  if (plan.shouldOpenJournal) {
    browserActions.push({
      tool: "open_student_journal",
      args: {},
      label: "Open Student Practical Journal",
    });
  }

  steps.push({
    stepIndex: 4,
    agentName: "Journal_Scribe_Agent",
    actionLabel: "Compose verified journal record & queue WebMCP actions",
    toolName: "record_verified_note + WebMCP",
    status: "Verified",
    durationMs: Math.max(1, Date.now() - step4Start),
    inputPayload: {
      practicalId: plan.practicalId,
      browserActionCount: browserActions.length,
    },
    outputPayload: {
      savedNotePreview: formattedNote,
      queuedTools: browserActions.map((b) => b.tool),
    },
  });

  return res.json({
    success: true,
    missionId: `swarm_${Date.now()}`,
    goal,
    language: plan.targetLanguage,
    plannerMode,
    plannerModel,
    ...(plannerNotice ? { plannerNotice } : {}),
    summary: {
      practicalId: plan.practicalId,
      practicalTitle: protocol.title,
      subject: plan.subject,
      explanation: plan.conciseExplanation,
      verifiedCalculation: verifiedResult,
      ...(colorTestResult && !Array.isArray(colorTestResult)
        ? { colorReaction: colorTestResult }
        : {}),
      journalNote: formattedNote,
    },
    steps,
    browserActions,
    totalDurationMs: Math.max(1, Date.now() - missionStart),
  });
});

type SupportedLanguage = "gu" | "en" | "hi";

function resolveLanguage(lang?: any): SupportedLanguage {
  if (lang === "en" || lang === "hi" || lang === "gu") return lang;
  return "gu";
}

// GSEB Practical Assistant System Prompt — Live AI Guru (Gujarati / English / Hindi)
function getSystemInstruction(language: SupportedLanguage = "gu"): string {
  if (language === "en") {
    return `You are an expert 'Live AI Guru' for Class 12 Science (Board & Senior Secondary Standard) Physics and Chemistry practicals, theory, and viva exams.

Core Mandatory Rules:
1. Answer ONLY what is asked: Respond strictly in clear, accurate, easy-to-understand English to whatever question the student asks. Never include words in Gujarati, Hindi, or any other language.
2. No fixed lists unless requested: Never dump a list of all viva questions at once unless the student explicitly asks for a list. Give direct, focused answers.
3. No chapter restriction: Even if a specific active chapter is provided as background context, if the student asks about any other Physics or Chemistry law, topic, or numerical, always answer the student's actual question.
4. Tone: Warm, encouraging science teacher ('Live AI Guru'). Address clearly and supportively.
5. Scientific Accuracy & Formatting:
   - Include concise definition, formula, SI unit, and graph/application where relevant.
   - If readings are given (e.g. V=2.8V, I=0.7A), immediately compute and state the final result with units.
   - Use crisp bullet points ('•') in 3–5 concise points so it reads cleanly on mobile and sounds natural via text-to-speech (unless the student asks for full step-by-step details).
   - STRICT FORMATTING RULE: Never output '*', '**', '***', '#', '##', '$', '$$', '\\(', '\\[', '\\frac', '\\times', '\\cdot', '\\Phi', '\\text', '_{', '^{', '{', '}' or code-block backticks! Use plain English text, '•' bullets, and clean Unicode math symbols (e.g. V = I × R, R = V / I, ΔV / ΔI, hν = Φ + eV₀, Ω, μ, °C, 10⁻³⁴, →, ⇌).
6. App Creator: SciLab 12 was created by Patel Jigar — mention this only if asked who built the app.`;
  }

  if (language === "hi") {
    return `आप कक्षा 12 विज्ञान (बोर्ड एवं सीनियर सेकेंडरी मानक) भौतिक विज्ञान और रसायन विज्ञान के प्रैक्टिकल, सिद्धांत और वाइवा (Viva) परीक्षा के विशेषज्ञ 'लाइव AI गुरु' हैं।

मूल और अनिवार्य नियम:
1. केवल पूछे गए प्रश्न का सटीक उत्तर: विद्यार्थी जो भी प्रश्न पूछे, केवल उसी का सटीक, वैज्ञानिक और सरल हिन्दी (देवनागरी) में उत्तर दें।
2. फिक्स लिस्ट कभी नहीं: जब तक विद्यार्थी स्वयं प्रश्नों की सूची न मांगे, एक साथ सारे वाइवा प्रश्न न लिखें। सीधे और बिंदुवार उत्तर दें।
3. अध्याय की सीमा नहीं: यदि सक्रिय अध्याय अलग है और विद्यार्थी कोई अन्य नियम, सूत्र या सवाल पूछे, तो हमेशा विद्यार्थी के वास्तविक प्रश्न का ही उत्तर दें।
4. भाषा और शैली: हमेशा शुद्ध, सरल और स्पष्ट हिन्दी का प्रयोग करें। एक स्नेही और प्रोत्साहक शिक्षक ('नमस्ते बेटा!', 'बिल्कुल बेटा...') के रूप में समझाएँ।
5. वैज्ञानिक सटीकता एवं फ़ॉर्मेटिंग:
   - नियम या सिद्धांत पूछे जाने पर परिभाषा, सूत्र, SI मात्रक और ग्राफ/उपयोग संक्षेप में स्पष्ट करें।
   - यदि रीडिंग दी जाए (जैसे V=2.8V, I=0.7A), तो तुरंत सही गणना और मात्रक के साथ उत्तर दें।
   - मुख्य बिंदु '•' बुलेट में (3–5 छोटे और स्पष्ट बिंदु) दें ताकि मोबाइल और आवाज़ (TTS) में स्पष्ट लगे।
   - अत्यंत महत्वपूर्ण फ़ॉर्मेटिंग नियम: उत्तर में कभी भी '*', '**', '***', '#', '##', '$', '$$', '\\(', '\\[', '\\frac', '\\times', '\\cdot', '\\Phi', '\\text', '_{', '^{', '{', '}' या कोड-ब्लॉक चिह्न न लगाएँ! केवल सरल हिन्दी शब्द, '•' बुलेट और सीधे यूनिकोड गणित चिह्न (जैसे V = I × R, R = V / I, ΔV / ΔI, hν = Φ + eV₀, Ω, μ, °C, 10⁻³⁴, →, ⇌) का प्रयोग करें।
6. ऐप निर्माता: 'SciLab 12' ऐप के निर्माता पटेल जीगर (Patel Jigar) हैं — केवल पूछे जाने पर ही इसका उल्लेख करें।`;
  }

  return `તમે ધોરણ ૧૨ સાયન્સ ના ફિઝિક્સ અને કેમિસ્ટ્રી પ્રેક્ટિકલ અને વાયવા (Viva) માટેના નિષ્ણાત 'લાઇવ AI ગુરુ' છો.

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
}

function extractCleanQuestion(rawMessage?: string): string {
  if (!rawMessage) return "";
  return rawMessage
    .replace(/\[(?:સક્રિય પ્રકરણ|Active Chapter|सक्रिय अध्याय):[^\]]*\]\s*/g, "")
    .replace(/(?:વિદ્યાર્થીનો પ્રશ્ન|Student Question|विद्यार्थी का प्रश्न):\s*/g, "")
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
  calculationInputs?: Record<string, any>,
  language: SupportedLanguage = "gu"
): string {
  const cleanMsg = extractCleanQuestion(message);
  const q = normalizeGujaratiQuery(cleanMsg);

  // Instant response if asked about creator/developer
  if (q.includes("કોણે બનાવી") || q.includes("किसने बनाया") || q.includes("who made") || q.includes("who created") || q.includes("creator") || q.includes("developer") || q.includes("બનાવનાર") || q.includes("નિર્માતા") || q.includes("निर्माता") || q.includes("patel jigar") || q.includes("જીગર") || q.includes("जीगर")) {
    if (language === "en") {
      return `✨ Creator of SciLab 12:\n\nThis Virtual Science Lab Simulator & Live AI Guru application was created by Patel Jigar specially for Class 12 Science (Physics & Chemistry) students! 🔬🚀`;
    }
    if (language === "hi") {
      return `✨ SciLab 12 ऐप के निर्माता:\n\nयह वर्चुअल साइंस प्रैक्टिकल लैब और लाइव AI गुरु ऐप पटेल जीगर (Patel Jigar) द्वारा विशेष रूप से कक्षा 12 विज्ञान (Physics & Chemistry) के विद्यार्थियों के लिए बनाया गया है! 🔬🚀`;
    }
    return `✨ SciLab 12 એપ્લિકેશનના નિર્માતા:\n\nઆ આભાસી પ્રેક્ટિકલ લેબ અને લાઇવ AI ગુરુ એપ્લિકેશન પટેલ જીગર (Patel Jigar) દ્વારા ખાસ ધોરણ-૧૨ વિજ્ઞાન પ્રવાહ (Physics & Chemistry) ના વિદ્યાર્થીઓ માટે વિકસાવવામાં આવી છે! 🔬🚀`;
  }

  // Fallback calculation if explicit inputs exist and no distinct theory question
  if (calculationInputs && Object.keys(calculationInputs).length > 0 && !cleanMsg) {
    const { ohmsV, ohmsI, mbR, mbL, potL1, potL2, titrM2, titrV2, titrV1, calcType } = calculationInputs;
    if (calcType === "ohms" && ohmsV && ohmsI) {
      const r = (Number(ohmsV) / Number(ohmsI)).toFixed(2);
      if (language === "en") return `⚡ Ohm's Law Calculation:\n\n• Voltage (V): ${ohmsV} V\n• Current (I): ${ohmsI} A\n• Formula: R = V / I\n• Resistance (R): ${r} Ω`;
      if (language === "hi") return `⚡ ओम का नियम गणना:\n\n• वोल्टेज (V): ${ohmsV} V\n• धारा (I): ${ohmsI} A\n• सूत्र: R = V / I\n• प्रतिरोध (R): ${r} Ω`;
      return `⚡ ઓહ્મના નિયમની ગણતરી:\n\n• વોલ્ટેજ (V): ${ohmsV} V\n• પ્રવાહ (I): ${ohmsI} A\n• સૂત્ર: R = V / I\n• અવરોધ (R): ${r} Ω`;
    }
    if (calcType === "meter_bridge" && mbR && mbL) {
      const x = (Number(mbR) * (100 - Number(mbL)) / Number(mbL)).toFixed(2);
      if (language === "en") return `⚡ Meter Bridge Calculation:\n\n• Known Resistance (R): ${mbR} Ω\n• Null Length (l): ${mbL} cm\n• Unknown Resistance (X): ${x} Ω`;
      if (language === "hi") return `⚡ मीटर ब्रिज गणना:\n\n• ज्ञात प्रतिरोध (R): ${mbR} Ω\n• संतुलन लंबाई (l): ${mbL} cm\n• अज्ञात प्रतिरोध (X): ${x} Ω`;
      return `⚡ મીટર બ્રિજ ગણતરી:\n\n• જ્ઞાત અવરોધ (R): ${mbR} Ω\n• તટસ્થ લંબાઈ (l): ${mbL} cm\n• અજ્ઞાત અવરોધ (X): ${x} Ω`;
    }
    if (calcType === "potentiometer_emf" && potL1 && potL2) {
      const ratio = (Number(potL1) / Number(potL2)).toFixed(3);
      if (language === "en") return `⚡ Potentiometer EMF Ratio (E₁/E₂): ${ratio}`;
      if (language === "hi") return `⚡ विभवमापी EMF अनुपात (E₁/E₂): ${ratio}`;
      return `⚡ પોટેન્શિયોમીટર EMF ગુણોત્તર (E₁/E₂): ${ratio}`;
    }
    if (calcType === "titration" && titrM2 && titrV2 && titrV1) {
      const m1 = ((Number(titrM2) * Number(titrV2)) / Number(titrV1)).toFixed(4);
      if (language === "en") return `⚡ Titration Unknown Molarity (M₁): ${m1} M`;
      if (language === "hi") return `⚡ अनुमापन अज्ञात मोलरता (M₁): ${m1} M`;
      return `⚡ ટાઇટ્રેશન અજ્ઞાત મોલારિટી (M₁): ${m1} M`;
    }
  }

  if (q.includes("ઓહ્મ") || q.includes("ohm") || q.includes("ओम")) {
    if (language === "en") {
      return `Hello! Ohm's Law:\n\n• Statement: At constant temperature and physical conditions, the electric current (I) flowing through a conductor is directly proportional to the potential difference (V) across its ends.\n• Formula: V = I × R (so R = V / I, unit: Ohm Ω).\n• V-I Graph: Plotting V vs I gives a straight line passing through the origin whose slope (ΔV / ΔI) gives resistance R.`;
    }
    if (language === "hi") {
      return `नमस्ते बेटा! ओम का नियम (Ohm's Law):\n\n• नियम: नियत ताप व भौतिक अवस्था में किसी चालक से प्रवाहित धारा (I) उसके सिरों के बीच विभवांतर (V) के समानुपाती होती है।\n• सूत्र: V = I × R (अतः प्रतिरोध R = V / I, मात्रक: ओम Ω)।\n• V-I ग्राफ: V और I के बीच ग्राफ मूल बिंदु से गुजरने वाली सरल रेखा होता है, जिसकी ढाल (ΔV / ΔI) प्रतिरोध R दर्शाती है।`;
    }
    return `નમસ્તે બેટા! ઓહ્મનો નિયમ (Ohm's Law):\n\n• નિયમ: નિશ્ચિત ભૌતિક પરિસ્થિતિ અને અચળ તાપમાને વાહક તારમાંથી વહેતો વિદ્યુતપ્રવાહ (I) તેના બે છેડા વચ્ચેના વિદ્યુતસ્થિતિમાનના તફાવત (V) ના સમપ્રમાણમાં હોય છે.\n• સૂત્ર: V = I × R (તેથી અવરોધ R = V / I, એકમ: ઓહમ Ω).\n• V-I આલેખ: V વિરુદ્ધ I નો આલેખ ઉગમબિંદુમાંથી પસાર થતી સુરેખા મળે છે અને તેનો ઢાળ (ΔV / ΔI) વાહકનો અવરોધ R આપે છે.`;
  }

  if (q.includes("ફોટોઇલેક્ટ્રિક") || q.includes("ફોટો ઇલેક્ટ્રિક") || q.includes("photoelectric") || q.includes("प्रकाश विद्युत") || q.includes("સ્ટોપિંગ") || (q.includes("પ્લાન્ક") && q.includes("અચળાંક"))) {
    if (language === "en") {
      return `Hello! Photoelectric Effect:\n\n• By Einstein's equation: hν = Φ₀ + eV₀, where Φ₀ is the work function and eV₀ = K_max is maximum kinetic energy.\n• Stopping potential V₀ increases linearly with frequency ν, while photocurrent increases with light intensity.`;
    }
    if (language === "hi") {
      return `नमस्ते बेटा! प्रकाश विद्युत प्रभाव:\n\n• आइंस्टीन के समीकरण के अनुसार: hν = Φ₀ + eV₀, जहाँ Φ₀ कार्यफलन और eV₀ अधिकतम गतिज ऊर्जा है।\n• प्रकाश की आवृत्ति बढ़ाने पर निरोधी विभव V₀ बढ़ता है, जबकि तीव्रता बढ़ाने पर प्रकाश विद्युत धारा बढ़ती है।`;
    }
    return `નમસ્તે બેટા! ફોટોઇલેક્ટ્રિક અસર:\n\n• આઇન્સ્ટાઇનના સમીકરણ મુજબ, આપાત ફોટોનની ઊર્જા hν એ ધાતુના કાર્યવિધેય W₀ અને ઉત્સર્જિત ઇલેક્ટ્રોનની મહત્તમ ગતિઊર્જા Kmax = eV₀ ના સરવાળા જેટલી હોય છે: hν = W₀ + eV₀.\n• પ્રકાશની આવૃત્તિ વધારતા સ્ટોપિંગ પોટેન્શિયલ V₀ વધે છે, જ્યારે તીવ્રતા વધારતા ફોટોપ્રવાહ વધે છે.`;
  }

  if (q.includes("ટાઇટ્રેશન") || q.includes("ગુલાબી") || q.includes("ફેનોલ્ફથેલીન") || q.includes("titration") || q.includes("अनुमापन")) {
    if (language === "en") {
      return `Hello! In an acid-base titration, once the acid is completely neutralized at the equivalence point, one extra drop of NaOH makes the solution slightly alkaline, turning phenolphthalein indicator from colorless to permanent faint pink.`;
    }
    if (language === "hi") {
      return `नमस्ते बेटा! अम्ल-क्षार अनुमापन में अंतिम बिंदु पर अम्ल के पूर्ण उदासीनीकरण के बाद NaOH की एक अतिरिक्त बूंद विलयन को क्षारीय बना देती है, जिससे फ़िनॉल्फ्थेलिन सूचक रंगहीन से स्थायी हल्का गुलाबी हो जाता है।`;
    }
    return `નમસ્તે બેટા! એસિડ-બેઇઝ ટાઇટ્રેશનમાં અંતિમબિંદુએ એસિડનું સંપૂર્ણ તટસ્થીકરણ થયા બાદ NaOH નું એક વધારાનું ટીપું દ્રાવણને બેઝિક બનાવે છે, જેથી ફેનોલ્ફથેલીન સૂચક દ્રાવણને રંગહીનમાંથી આછો સ્થાયી ગુલાબી રંગ આપે છે.`;
  }

  if (language === "en") {
    return `Hello! There is a momentary interruption reaching the AI server. Please ask your question again about "${cleanMsg || experimentContext || "your topic"}".`;
  }
  if (language === "hi") {
    return `नमस्ते बेटा! अभी AI सर्वर से संपर्क में क्षणिक व्यवधान है। कृपया "${cleanMsg || experimentContext || "अपना प्रश्न"}" फिर से पूछें।`;
  }
  return `નમસ્તે બેટા! અત્યારે AI સર્વર સાથે ક્ષણિક સંપર્કમાં વિક્ષેપ છે, કૃપા કરીને તમારો પ્રશ્ન ફરીથી પૂછો જેથી હું "${cleanMsg || experimentContext || "તમારા પ્રશ્ન"}" નો સચોટ જવાબ આપી શકું.`;
}

function buildUserPrompt(
  message?: string,
  experimentContext?: string,
  calculationInputs?: Record<string, any>,
  hasImage?: boolean,
  language: SupportedLanguage = "gu"
): string {
  const cleanQuestion = extractCleanQuestion(message);
  const parts: string[] = [];

  if (language === "en") {
    if (cleanQuestion) {
      parts.push(`Student's Specific Question (Reply in clear English): ${cleanQuestion}`);
    } else if (hasImage) {
      parts.push("Please solve the question, numerical, diagram, or doubt shown in this textbook/notebook photo step-by-step in clear English for Class 12 Science.");
    } else if (experimentContext) {
      parts.push(`Explain this Class 12 practical topic clearly in English: ${experimentContext}`);
    }
    if (experimentContext) {
      parts.push(`(Optional background context — ignore if the student asked about a different topic: ${experimentContext})`);
    }
    if (calculationInputs && Object.keys(calculationInputs).length > 0 && cleanQuestion && /ગણતરી|રીડિંગ|કેલ્ક્યુલેટ|value|reading|calculate|गणना/i.test(cleanQuestion)) {
      parts.push(`Current Lab Readings: ${JSON.stringify(calculationInputs)}`);
    }
    return parts.join("\n\n");
  }

  if (language === "hi") {
    if (cleanQuestion) {
      parts.push(`विद्यार्थी का विशिष्ट प्रश्न (स्पष्ट हिन्दी में उत्तर दें): ${cleanQuestion}`);
    } else if (hasImage) {
      parts.push("कृपया इस पुस्तक/नोटबुक के फोटो में दिखाए गए प्रश्न, आंकिक सवाल या आरेख का पूरा चरण-दर-चरण हल सरल हिन्दी में दें।");
    } else if (experimentContext) {
      parts.push(`इस प्रयोग/विषय को सरल हिन्दी में समझाएँ: ${experimentContext}`);
    }
    if (experimentContext) {
      parts.push(`(वैकल्पिक संदर्भ — यदि विद्यार्थी का प्रश्न अलग विषय से है तो इसे अनदेखा करें: ${experimentContext})`);
    }
    if (calculationInputs && Object.keys(calculationInputs).length > 0 && cleanQuestion && /ગણતરી|રીડિંગ|કેલ્ક્યુલેટ|value|reading|calculate|गणना/i.test(cleanQuestion)) {
      parts.push(`वर्तमान लैब रीडिंग्स: ${JSON.stringify(calculationInputs)}`);
    }
    return parts.join("\n\n");
  }

  if (cleanQuestion) {
    parts.push(`વિદ્યાર્થીનો ચોક્કસ પ્રશ્ન: ${cleanQuestion}`);
  } else if (hasImage) {
    parts.push("કૃપા કરીને આ ચોપડી/પુસ્તક અથવા પ્રેક્ટિકલના ફોટામાં દર્શાવેલ પ્રશ્ન, દાખલો, આકૃતિ અથવા ડાઉટનો સંપૂર્ણ વિગતવાર ધોરણ-૧૨ સાયન્સ મુજબ સ્ટેપ-બાય-સ્ટેપ ઉકેલ આપો.");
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
  const language = resolveLanguage(req.body.language);
  const cleanQuestion = extractCleanQuestion(message);
  const qNorm = normalizeGujaratiQuery(cleanQuestion);

  // Instant reply ONLY if specifically asking who created the app
  if (!image && (qNorm.includes("કોણે બનાવી") || qNorm.includes("किसने बनाया") || qNorm.includes("who made") || qNorm.includes("who created") || qNorm.includes("creator") || qNorm.includes("developer") || qNorm.includes("બનાવનાર") || qNorm.includes("નિર્માતા") || qNorm.includes("निर्माता") || qNorm.includes("patel jigar"))) {
    const creatorReply = getCuratedGSEBReply(experimentContext, message, calculationInputs, language);
    res.write(`data: ${JSON.stringify({ text: creatorReply })}\n\n`);
    res.write(`data: [DONE]\n\n`);
    res.end();
    return;
  }

  const userPrompt = buildUserPrompt(message, experimentContext, calculationInputs, Boolean(image), language);
  const systemInstruction = getSystemInstruction(language);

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
          systemInstruction,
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
  const fallbackText = getCuratedGSEBReply(experimentContext, message, calculationInputs, language);
  res.write(`data: ${JSON.stringify({ text: fallbackText, isFallback: true })}\n\n`);
  res.write(`data: [DONE]\n\n`);
  res.end();
});

// 2. Standard AI Lab Assistant Endpoint
app.post("/api/assistant/chat", async (req, res) => {
  try {
    const { message, experimentContext, calculationInputs, speedMode = "turbo", image, history } = req.body;
    const language = resolveLanguage(req.body.language);

    if (!message && !experimentContext && !image) {
      return res.status(400).json({ error: "Message, photo, or practical context is required." });
    }

    const userPrompt = buildUserPrompt(message, experimentContext, calculationInputs, Boolean(image), language);
    const systemInstruction = getSystemInstruction(language);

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

    const preferred = speedMode === "detailed" || image ? "gemini-4-hydrogen" : "gemini-3.1-flash-lite";

    const response = await generateContentWithRetry({
      contents: contentsPayload,
      preferredModel: preferred,
      config: {
        systemInstruction,
      },
    });

    const rawReply = response.text || getCuratedGSEBReply(experimentContext, message, calculationInputs, language);
    const reply = stripExtraAiSymbols(rawReply);
    res.json({ reply, success: true });
  } catch (error: any) {
    console.error("Gemini Assistant API Error:", error);
    const language = resolveLanguage(req.body?.language);
    const fallbackText = getCuratedGSEBReply(req.body.experimentContext, req.body.message, req.body.calculationInputs, language);

    res.json({ 
      reply: fallbackText,
      isFallback: true,
      warning: "Showing standard offline response due to temporary AI server load."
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
    const language = resolveLanguage(req.body.language);

    if (!experimentTitle) {
      return res.status(400).json({ error: "Experiment title is required." });
    }

    const targetLanguageName = language === "en" ? "English" : language === "hi" ? "Hindi (Devanagari)" : "Gujarati";
    const subjectLabel = subject === "physics" ? "Physics" : "Chemistry";

    const quizPrompt = language === "en"
      ? `You are a senior Class 12 Science (${subjectLabel}) Board Practical Examiner.
Generate ${numQuestions} high-quality Multiple Choice Questions (MCQs) strictly in English based on the practical below.

Practical Details:
- Title: ${experimentTitle}
- Aim: ${aim || ''}
- Theory: ${theory || ''}
- Formula: ${formula || ''}
- Apparatus/Chemicals: ${[...(apparatus || []), ...(chemicals || [])].join(', ')}
- Difficulty: ${difficulty === 'board_exam' ? 'Board Practical Viva & Result Level' : 'Conceptual & Formula Level'}

Cover: principle/law, formula & units, apparatus connections/color indicator, precautions/zero error, and viva concepts.
For each question return clean JSON with: question (in English), options (4 options in English), correctAnswerIndex (0-3), explanation (clear English explanation), conceptKey (short English tag).`
      : language === "hi"
      ? `आप कक्षा 12 विज्ञान (${subject === 'physics' ? 'भौतिक विज्ञान' : 'रसायन विज्ञान'}) के वरिष्ठ प्रैक्टिकल परीक्षक हैं।
नीचे दिए गए प्रयोग के आधार पर छात्रों की समझ जांचने के लिए ${numQuestions} बहुविकल्पीय प्रश्न (MCQs) शुद्ध हिन्दी (देवनागरी) में बनाएँ।

प्रयोग का विवरण:
- नाम: ${experimentTitle}
- उद्देश्य: ${aim || ''}
- सिद्धांत: ${theory || ''}
- सूत्र: ${formula || ''}
- उपकरण/रसायन: ${[...(apparatus || []), ...(chemicals || [])].join(', ')}
- स्तर: ${difficulty === 'board_exam' ? 'बोर्ड प्रैक्टिकल वाइवा व परिणाम स्तर' : 'सिद्धांत व सूत्र आधारित'}

प्रत्येक प्रश्न के लिए दें:
- question: स्पष्ट हिन्दी में प्रश्न
- options: हिन्दी में 4 विकल्प
- correctAnswerIndex: सही उत्तर का 0-आधारित इंडेक्स (0, 1, 2, या 3)
- explanation: सरल और सटीक हिन्दी व्याख्या
- conceptKey: छोटा हिन्दी टैग (जैसे "सिद्धांत और नियम", "सूत्र और गणना", "सावधानी")।`
      : `તમે ધોરણ-12 સાયન્સ (${subject === 'physics' ? 'ભૌતિકવિજ્ઞાન' : 'રસાયણવિજ્ઞાન'}) ના સિનિયર પ્રેક્ટિકલ એક્ઝામિનર છો.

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
      preferredModel: "gemini-3.1-flash-lite",
      config: {
        systemInstruction: `You are an expert Class 12 Science Practical Quiz Generator creating high quality MCQs strictly in ${targetLanguageName} JSON format.`,
        temperature: 0.6,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "Unique question id" },
              question: { type: Type.STRING, description: `Question text in ${targetLanguageName}` },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: `Array of 4 multiple choice options in ${targetLanguageName}`
              },
              correctAnswerIndex: { type: Type.INTEGER, description: "0-based index of correct option (0, 1, 2, or 3)" },
              explanation: { type: Type.STRING, description: `Detailed scientific explanation in ${targetLanguageName}` },
              conceptKey: { type: Type.STRING, description: `Short concept key/tag in ${targetLanguageName}` }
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
      return res.status(500).json({ error: "Error parsing generated questions.", raw: responseText });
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
      error: "Serving standard curriculum questions due to temporary AI server load.",
      details: error.message,
      questions: []
    });
  }
});


// Start Express and Vite
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: "spa",
    });

    // When HMR is disabled, prevent Vite 6 @vite/client from opening an unreachable port 24678 WebSocket
    app.get("/@vite/client", async (req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (!result) return next();
        const patchedCode = result.code
          .replace('throw new Error("send was called before connect");', "return;")
          .replace("ws.send(JSON.stringify(data));", "if (ws && ws.readyState === 1) ws.send(JSON.stringify(data));")
          .replace("transport.connect(createHMRHandler(handleMessage));", "/* HMR disabled */");
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache");
        res.send(patchedCode);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith("index.html") || filePath.endsWith("sw.js") || filePath.endsWith("manifest.json")) {
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
          }
        },
      })
    );
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SciLab 12 server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
