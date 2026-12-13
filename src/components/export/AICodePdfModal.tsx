import React, { useState } from 'react';
import {
  FileCode2,
  Printer,
  Download,
  Copy,
  Check,
  Server,
  Terminal,
  Zap,
  BookOpen
} from 'lucide-react';
import { generateAICodePrintableHTML } from '../../utils/aiCodeDocGenerator';
import { useLanguage } from '../../context/LanguageContext';
import { printHtmlSafely } from '../../utils/printHelper';

interface AICodePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'server_code' | 'streaming_client' | 'system_prompts' | 'api_guide' | 'python_code';

export const AICodePdfModal: React.FC<AICodePdfModalProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [activeTab, setActiveTab] = useState<TabType>('server_code');
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  if (!isOpen) return null;

  const handlePrintPDF = () => {
    const htmlContent = generateAICodePrintableHTML(language);
    printHtmlSafely(htmlContent, `SciLab12_AI_API_Docs_${language}.html`);
  };

  const handleDownloadServerFile = () => {
    const blob = new Blob([SERVER_CODE_TEXT], { type: 'text/typescript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scilab12_server_ai_api.ts';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = (text: string, tabId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(tabId);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  const systemPromptsText = tr(
    SYSTEM_PROMPTS_GU,
    SYSTEM_PROMPTS_EN,
    SYSTEM_PROMPTS_HI
  );

  const apiGuideText = tr(
    API_GUIDE_GU,
    API_GUIDE_EN,
    API_GUIDE_HI
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-tr from-cyan-400 via-sky-500 to-amber-400 flex items-center justify-center shadow-lg shadow-sky-950/60 overflow-hidden shrink-0">
              <img
                src="/logo.png"
                alt="SciLab 12"
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-slate-100 text-base sm:text-lg">
                  {tr('SciLab 12 - AI કોડબેઝ & API બ્લુપ્રિન્ટ (PDF)', 'SciLab 12 - AI Codebase & API Blueprint (PDF)', 'SciLab 12 - AI कोडबेस एवं API ब्लूप्रिंट (PDF)')}
                </h3>
                <span className="text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full">
                  {tr('સંપૂર્ણ AI કોડ', 'Full AI Stack', 'संपूर्ण AI कोड')}
                </span>
                <span className="text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/70 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  {tr('✨ નિર્માતા: પટેલ હરેશ', '✨ Creator: Patel Haresh', '✨ निर्माता: पटेल हरेश')}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {tr(
                  'તમારી પોતાની સ્વતંત્ર AI API બનાવવા માટે સંપૂર્ણ બેકએન્ડ, સ્ટ્રીમિંગ અને પ્રોમ્પ્ટ્સ',
                  'Complete Express/Gemini backend, SSE streaming consumer, prompts, and deployment blueprints',
                  'अपना स्वतंत्र AI API बनाने के लिए संपूर्ण बैकएंड, स्ट्रीमिंग और प्रॉम्प्ट्स'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintPDF}
              className="flex items-center gap-1.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-lg shadow-sky-950/50 transition active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{tr('PDF ડાઉનલોડ / પ્રિન્ટ', 'Print / Save PDF', 'PDF डाउनलोड / प्रिंट')}</span>
            </button>

            <button
              onClick={handleDownloadServerFile}
              className="hidden sm:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3 py-2 rounded-xl border border-slate-700 transition active:scale-95 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>server.ts</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-sm font-bold ml-1 transition"
              title={tr('બંધ કરો', 'Close', 'बंद करें')}
            >
              ✕
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 px-4 pt-3 pb-2 border-b border-slate-800/80 bg-slate-950/40 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('server_code')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'server_code'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Server className="w-3.5 h-3.5 text-sky-400" />
            {tr('૧. બેકએન્ડ API કોડ (server.ts)', '1. Backend API (server.ts)', '1. बैकएंड API कोड (server.ts)')}
          </button>

          <button
            onClick={() => setActiveTab('streaming_client')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'streaming_client'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            {tr('૨. ક્લાયન્ટ SSE સ્ટ્રીમિંગ કોડ', '2. Client SSE Streaming', '2. क्लाइंट SSE स्ट्रीमिंग')}
          </button>

          <button
            onClick={() => setActiveTab('system_prompts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'system_prompts'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            {tr('૩. સિસ્ટમ પ્રોમ્પ્ટ & સૂત્રો', '3. Prompts & Formulas', '3. सिस्टम प्रॉम्प्ट व सूत्र')}
          </button>

          <button
            onClick={() => setActiveTab('api_guide')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'api_guide'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            {tr('૪. API સેટઅપ & cURL ગાઈડ', '4. Setup & cURL Guide', '4. API सेटअप व cURL गाइड')}
          </button>

          <button
            onClick={() => setActiveTab('python_code')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition whitespace-nowrap ${
              activeTab === 'python_code'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5 text-purple-400" />
            {tr('૫. Python (FastAPI) વિકલ્પ', '5. Python (FastAPI)', '5. Python (FastAPI) कोड')}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {activeTab === 'server_code' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <span>{tr('સંપૂર્ણ Node.js / Express AI બેકએન્ડ સર્વર કોડ', 'Node.js / Express AI Backend Code', 'Node.js / Express AI बैकएंड सर्वर कोड')}</span>
                    <span className="text-[10px] font-mono bg-sky-950 text-sky-400 px-2 py-0.5 rounded border border-sky-800">
                      Express + @google/genai + SSE
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('SSE રીયલ-ટાઇમ સ્ટ્રીમિંગ અને ક્વિઝ જનરેશન સાથેનું સર્વર આર્કિટેક્ચર.', 'Server architecture with resilient Gemini model fallback and real-time token streaming.', 'रीयल-टाइम टोकन स्ट्रीमिंग और क्विज़ जनरेशन के साथ सर्वर आर्किटेक्चर।')}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(SERVER_CODE_TEXT, 'server_code')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'server_code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTab === 'server_code' ? tr('કોપી થઈ ગયું!', 'Copied!', 'कॉपी हो गया!') : tr('કોડ કોપી કરો', 'Copy Code', 'कोड कॉपी करें')}</span>
                </button>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {SERVER_CODE_TEXT}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'streaming_client' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm">
                    {tr('ક્લાયન્ટ-સાઇડ AI રિસ્પોન્સ સ્ટ્રીમિંગ કન્ઝ્યુમર', 'Client-Side AI Stream Consumer (Frontend Integration)', 'क्लाइंट-साइड AI स्ट्रीमिंग कंज्यूमर')}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('બ્રાઉઝરમાંથી fetch() અને ReadableStream દ્વારા SSE વાંચવાની રીત.', 'Read Server-Sent Events using fetch() and ReadableStream.', 'ब्राउज़र में fetch() और ReadableStream से SSE पढ़ने की विधि।')}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(CLIENT_STREAMING_CODE, 'streaming_client')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'streaming_client' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTab === 'streaming_client' ? tr('કોપી થઈ ગયું!', 'Copied!', 'कॉपी हो गया!') : tr('કોડ કોપી કરો', 'Copy Code', 'कोड कॉपी करें')}</span>
                </button>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {CLIENT_STREAMING_CODE}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'system_prompts' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm">
                    {tr('ધોરણ-૧૨ સિસ્ટમ પ્રોમ્પ્ટ & ગણતરી સૂત્રો', 'Class 12 System Prompt & Formula Engine', 'कक्षा 12 सिस्टम प्रॉम्प्ट एवं सूत्र इंजन')}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('AI ને સચોટ જવાબો અને શૂન્ય-વિલંબ પરિણામો આપવા માટે વપરાયેલ પ્રોમ્પ્ટ્સ.', 'System instructions and core practical formulas used by the AI lab tutor.', 'सटीक वैज्ञानिक उत्तर व शून्य-विलंब गणना के लिए प्रयुक्त प्रॉम्प्ट और सूत्र।')}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(systemPromptsText, 'system_prompts')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'system_prompts' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTab === 'system_prompts' ? tr('કોપી થઈ ગયું!', 'Copied!', 'कॉपी हो गया!') : tr('કોપી કરો', 'Copy', 'कॉपी करें')}</span>
                </button>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-amber-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {systemPromptsText}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'api_guide' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm">
                    {tr('સ્ટેપ-બાય-સ્ટેપ API સેટઅપ અને cURL ટેસ્ટિંગ', 'Step-by-Step API Setup, cURL & Cloud Deployment', 'चरण-दर-चरण API सेटअप और cURL गाइड')}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('લોકલ પ્રોજેક્ટ સેટઅપથી લઈને ક્લાઉડ ડિપ્લોયમેન્ટ સુધીની સંપૂર્ણ માહિતી.', 'Everything needed to run and deploy the API backend locally or in the cloud.', 'लोकल सेटअप से लेकर क्लाउड डिप्लॉयमेंट तक की पूरी जानकारी।')}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(apiGuideText, 'api_guide')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'api_guide' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTab === 'api_guide' ? tr('કોપી થઈ ગયું!', 'Copied!', 'कॉपी हो गया!') : tr('ગાઇડ કોપી કરો', 'Copy Guide', 'गाइड कॉपी करें')}</span>
                </button>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-emerald-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {apiGuideText}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'python_code' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm">
                    {tr('Python (FastAPI + Google GenAI) વર્ઝન કોડ', 'Python (FastAPI + Google GenAI) Equivalent', 'Python (FastAPI + Google GenAI) कोड')}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr('જો તમે Node.js ને બદલે Python માં API બનાવવા માંગતા હોવ.', 'Optional Python FastAPI server implementation using google-genai SDK.', 'यदि आप Node.js के स्थान पर Python में API बनाना चाहते हैं।')}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(PYTHON_FASTAPI_CODE, 'python_code')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'python_code' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedTab === 'python_code' ? tr('કોપી થઈ ગયું!', 'Copied!', 'कॉपी हो गया!') : tr('Python કોડ કોપી કરો', 'Copy Python Code', 'Python कोड कॉपी करें')}</span>
                </button>
              </div>
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-purple-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {PYTHON_FASTAPI_CODE}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>{tr('મોડેલ:', 'Models:', 'मॉडल:')} <strong>gemini-2.5-flash</strong> & <strong>gemini-flash-latest</strong></span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrintPDF}
              className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{tr('આખી PDF સેવ કરો (Print to PDF)', 'Print / Save Documentation', 'पूरी PDF सेव करें')}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition"
            >
              {tr('બંધ કરો', 'Close', 'बंद करें')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SERVER_CODE_TEXT = `import express from "express";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  }
  return aiClient;
}

const FAST_MODELS = ["gemini-2.5-flash", "gemini-flash-latest"];

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "SciLab 12 Virtual Lab Assistant API", streaming: true });
});

app.post("/api/assistant/chat-stream", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  const { message, experimentContext, language = "en" } = req.body;
  const ai = getGeminiClient();

  try {
    const stream = await ai.models.generateContentStream({
      model: FAST_MODELS[0],
      contents: \`Experiment: \${experimentContext || "General"}\\nQuestion (\${language}): \${message}\`,
      config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
    });
    for await (const chunk of stream) {
      if (chunk.text) res.write(\`data: \${JSON.stringify({ text: chunk.text })}\\n\\n\`);
    }
    res.write("data: [DONE]\\n\\n");
    res.end();
  } catch (err: any) {
    res.write(\`data: \${JSON.stringify({ error: err?.message || "Stream error" })}\\n\\n\`);
    res.end();
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(\`SciLab 12 server running on port \${PORT}\`);
});`;

const CLIENT_STREAMING_CODE = `export async function streamAIResponse({
  prompt,
  experimentName,
  language = "en",
  onTokenReceived,
  onComplete,
}: {
  prompt: string;
  experimentName?: string;
  language?: "gu" | "en" | "hi";
  onTokenReceived?: (fullText: string, latestToken: string) => void;
  onComplete?: (fullText: string) => void;
}) {
  let fullText = "";
  const response = await fetch("/api/assistant/chat-stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: prompt, experimentContext: experimentName, language }),
  });
  if (!response.ok || !response.body) throw new Error("Connection failed");

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const dataStr = trimmed.slice(5).trim();
      if (dataStr === "[DONE]") {
        onComplete?.(fullText);
        return;
      }
      const parsed = JSON.parse(dataStr);
      if (parsed.text) {
        fullText += parsed.text;
        onTokenReceived?.(fullText, parsed.text);
      }
    }
  }
  onComplete?.(fullText);
}`;

const SYSTEM_PROMPTS_GU = `## ૧. ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ આસિસ્ટન્ટ પ્રોમ્પ્ટ
તમે ધોરણ-12 સાયન્સ (Physics અને Chemistry) ના વિદ્યાર્થીઓ માટે આભાસી પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ (SciLab 12 - નિર્માતા: પટેલ હરેશ) છો.
• ઓહ્મનો નિયમ: R = V / I (Ω)
• મીટર બ્રિજ: X = R × (100 - l) / l (Ω)
• ટાઇટ્રેશન: M₁ V₁ = M₂ V₂`;

const SYSTEM_PROMPTS_EN = `## 1. Class 12 Science Practical Assistant Prompt
You are an expert virtual laboratory tutor for Class 12 Physics and Chemistry practicals (SciLab 12, created by Patel Haresh). Always reply clearly in English.
• Ohm's Law: R = V / I (Ω), Slope = ΔV / ΔI
• Meter Bridge: X = R × (100 - l) / l (Ω), ρ = (X × π × r²) / L (Ω·m)
• Potentiometer EMF Comparison: E₁ / E₂ = l₁ / l₂
• Acid-Base Titration: M₁ V₁ = M₂ V₂`;

const SYSTEM_PROMPTS_HI = `## 1. कक्षा 12 विज्ञान प्रैक्टिकल असिस्टेंट प्रॉम्प्ट
आप कक्षा 12 विज्ञान (भौतिकी एवं रसायन विज्ञान) के छात्रों के लिए आभासी प्रयोगशाला शिक्षक (SciLab 12 - निर्माता: पटेल हरेश) हैं। सदैव शुद्ध हिंदी में उत्तर दें।
• ओम का नियम: R = V / I (Ω)
• मीटर ब्रिज: X = R × (100 - l) / l (Ω)
• विभवमापी EMF तुलना: E₁ / E₂ = l₁ / l₂
• अनुमापन मोलरता: M₁ V₁ = M₂ V₂`;

const API_GUIDE_GU = `# SciLab 12 AI API સેટઅપ ગાઇડ
npm install express dotenv @google/genai
GEMINI_API_KEY=your_api_key
curl http://localhost:3000/api/health`;

const API_GUIDE_EN = `# SciLab 12 AI API Setup & Testing Guide
1. Install dependencies:
   npm install express dotenv @google/genai

2. Set environment variables (.env):
   PORT=3000
   GEMINI_API_KEY=your_gemini_api_key

3. Health & Chat test via cURL:
   curl http://localhost:3000/api/health
   curl -X POST http://localhost:3000/api/assistant/chat \\
     -H "Content-Type: application/json" \\
     -d '{"message":"Calculate R if V=3V and I=0.5A","language":"en"}'`;

const API_GUIDE_HI = `# SciLab 12 AI API सेटअप और परीक्षण गाइड
1. पैकेज इंस्टॉल करें:
   npm install express dotenv @google/genai

2. .env फ़ाइल सेट करें:
   PORT=3000
   GEMINI_API_KEY=your_gemini_api_key

3. cURL द्वारा टेस्ट करें:
   curl http://localhost:3000/api/health`;

const PYTHON_FASTAPI_CODE = `from fastapi import FastAPI
from pydantic import BaseModel
from google import genai
import os

app = FastAPI(title="SciLab 12 AI Lab Assistant API")
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

class ChatRequest(BaseModel):
    message: str
    experimentContext: str = ""
    language: str = "en"

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "SciLab 12 Python FastAPI"}

@app.post("/api/assistant/chat")
def chat_endpoint(req: ChatRequest):
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=f"Experiment: {req.experimentContext}\\nLanguage: {req.language}\\nQuestion: {req.message}"
    )
    return {"reply": response.text, "success": True}
`;
