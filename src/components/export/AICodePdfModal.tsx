import React, { useState } from 'react';
import { 
  FileCode2, 
  Printer, 
  Download, 
  Copy, 
  Check, 
  Sparkles, 
  Server, 
  Terminal, 
  Zap, 
  BookOpen, 
  FileText,
  ExternalLink,
  Code2
} from 'lucide-react';
import { generateAICodePrintableHTML } from '../../utils/aiCodeDocGenerator';

interface AICodePdfModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'server_code' | 'streaming_client' | 'system_prompts' | 'api_guide' | 'python_code';

export const AICodePdfModal: React.FC<AICodePdfModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('server_code');
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  if (!isOpen) return null;

  // 1. Direct PDF / Print Trigger
  const handlePrintPDF = () => {
    const htmlContent = generateAICodePrintableHTML();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      printWindow.focus();
      // Allow fonts and styles to render then print
      setTimeout(() => {
        printWindow.print();
      }, 500);
    } else {
      // Fallback: download as printable HTML
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SciLab12_AI_API_Codebase_Documentation.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  // 2. Download Standalone Server Code file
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

  // 3. Copy Code handler
  const handleCopy = (text: string, tabId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(tabId);
    setTimeout(() => setCopiedTab(null), 2000);
  };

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
                  SciLab 12 - AI કોડબેઝ & API બ્લુપ્રિન્ટ (PDF)
                </h3>
                <span className="text-[10px] font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full">
                  સંપૂર્ણ AI કોડ
                </span>
                <span className="text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-800/70 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                  ✨ નિર્માતા: પટેલ જીગર (Patel Jigar)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                તમારી પોતાની સ્વતંત્ર AI API બનાવવા માટે સંપૂર્ણ બેકએન્ડ, સ્ટ્રીમિંગ અને પ્રોમ્પ્ટ્સ
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintPDF}
              className="flex items-center gap-1.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl shadow-lg shadow-sky-950/50 transition active:scale-95 cursor-pointer"
              title="સંપૂર્ણ દસ્તાવેજ PDF તરીકે સેવ અથવા પ્રિન્ટ કરો"
            >
              <Printer className="w-4 h-4" />
              <span>PDF ડાઉનલોડ / પ્રિન્ટ</span>
            </button>

            <button
              onClick={handleDownloadServerFile}
              className="hidden sm:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-3 py-2 rounded-xl border border-slate-700 transition active:scale-95 cursor-pointer"
              title="server.ts ફાઇલ ડાઉનલોડ કરો"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>server.ts</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-sm font-bold ml-1 transition"
              title="બંધ કરો"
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
            ૧. બેકએન્ડ API કોડ (server.ts)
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
            ૨. ક્લાયન્ટ SSE સ્ટ્રીમિંગ કોડ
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
            ૩. સિસ્ટમ પ્રોમ્પ્ટ & GSEB નોલેજ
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
            ૪. પોતાની API બનાવવાની રીત (Setup & cURL)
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
            ૫. Python (FastAPI) વિકલ્પ
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">

          {/* TAB 1: SERVER.TS */}
          {activeTab === 'server_code' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <span>સંપૂર્ણ Node.js / Express AI બેકએન્ડ સર્વર કોડ</span>
                    <span className="text-[10px] font-mono bg-sky-950 text-sky-400 px-2 py-0.5 rounded border border-sky-800">
                      Express + @google/genai + SSE
                    </span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    આ કોડમાં <code>gemini-3.8-flash</code> અને <code>gemini-3.1-flash-lite</code> નો ઉપયોગ કરીને SSE રીયલ-ટાઇમ ટોકન સ્ટ્રીમિંગ અને ક્વિઝ જનરેશન લાગુ કરેલ છે.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(SERVER_CODE_TEXT, 'server_code')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'server_code' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">કોપી થઈ ગયું!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>કોડ કોપી કરો</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {SERVER_CODE_TEXT}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 2: CLIENT STREAMING */}
          {activeTab === 'streaming_client' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <span>ક્લાયન્ટ-સાઇડ AI રિસ્પોન્સ સ્ટ્રીમિંગ કન્ઝ્યુમર (Frontend Integration)</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    બ્રાઉઝરમાંથી <code>fetch()</code> અને <code>ReadableStream</code> દ્વારા Server-Sent Events વાંચવાની રીત
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(CLIENT_STREAMING_CODE, 'streaming_client')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'streaming_client' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">કોપી થઈ ગયું!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>કોડ કોપી કરો</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-cyan-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {CLIENT_STREAMING_CODE}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEM PROMPTS & KNOWLEDGE */}
          {activeTab === 'system_prompts' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <span>GSEB ધોરણ-૧૨ સિસ્ટમ પ્રોમ્પ્ટ & ઇન્સ્ટન્ટ કેલ્ક્યુલેશન એન્જિન</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    AI ને સચોટ ગુજરાતી જવાબો અને 0ms ઓફલાઇન પરિણામો આપવા માટે વપરાયેલ પ્રોમ્પ્ટ્સ
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(SYSTEM_PROMPTS_TEXT, 'system_prompts')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'system_prompts' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">કોપી થઈ ગયું!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>કોપી કરો</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-amber-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {SYSTEM_PROMPTS_TEXT}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: API SETUP & DEPLOY GUIDE */}
          {activeTab === 'api_guide' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <span>સ્ટેપ-બાય-સ્ટેપ API સેટઅપ, ટેસ્ટિંગ (cURL) અને ફ્રી ક્લાઉડ ડિપ્લોયમેન્ટ</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    નવું ફોલ્ડર બનાવવા થી લઈને Render/Railway પર લાઈવ કરવા સુધીની સંપૂર્ણ માહિતી
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(API_DEPLOY_GUIDE, 'api_guide')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'api_guide' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">કોપી થઈ ગયું!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>ગાઇડ કોપી કરો</span>
                    </>
                  )}
                </button>
              </div>

              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <pre className="p-4 text-xs font-mono text-emerald-200 overflow-x-auto h-[460px] leading-relaxed whitespace-pre">
                  {API_DEPLOY_GUIDE}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 5: PYTHON FASTAPI CODE */}
          {activeTab === 'python_code' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                    <span>Python (FastAPI + Google GenAI) વર્ઝન કોડ</span>
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    જો તમે Node.js ને બદલે Python માં API બનાવવા માંગતા હોવ
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(PYTHON_FASTAPI_CODE, 'python_code')}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-700 transition"
                >
                  {copiedTab === 'python_code' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">કોપી થઈ ગયું!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Python કોડ કોપી કરો</span>
                    </>
                  )}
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
            <span>API મોડેલ: <strong>gemini-3.8-flash</strong> & <strong>gemini-3.1-flash-lite</strong></span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrintPDF}
              className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>આખી PDF સેવ કરો (Print to PDF)</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition"
            >
              બંધ કરો
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// =====================================================================
// RAW CODE STRINGS FOR COPYING & VIEWING
// =====================================================================

const SERVER_CODE_TEXT = `import express from "express";
import path from "path";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// 1. Server-side Gemini initialization using official @google/genai SDK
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
6. જવાબમાં મહત્વના સૂત્રો અને મુદ્દાઓ બોલ્ડ અને બુલેટ પોઇન્ટ્સમાં આપવા જેથી વિદ્યાર્થી તરત વાંચી શકે.\`;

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
`;

const CLIENT_STREAMING_CODE = `/**
 * Client-Side Realtime AI Stream Consumer Function
 * Browser / React / Vue / Vanilla JS Implementation
 */
export async function streamAIResponse({
  prompt,
  experimentName,
  calculationData,
  onTokenReceived,
  onComplete,
  onError
}: {
  prompt: string;
  experimentName?: string;
  calculationData?: Record<string, any>;
  onTokenReceived?: (fullText: string, latestToken: string) => void;
  onComplete?: (fullText: string) => void;
  onError?: (err: any) => void;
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
        speedMode: "turbo" // 'turbo' or 'detailed'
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
`;

const SYSTEM_PROMPTS_TEXT = `## ૧. GSEB ધોરણ-૧૨ સાયન્સ પ્રેક્ટિકલ આસિસ્ટન્ટ સિસ્ટમ પ્રોમ્પ્ટ

\`\`\`text
તમે ધોરણ-12 સાયન્સ (Physics અને Chemistry) ના ગુજરાત બોર્ડ (GSEB) ના વિદ્યાર્થીઓ માટે એક અત્યંત ઝડપી અને સચોટ આભાસી (Virtual) પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ છો.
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
\`\`\`

## ૨. મુખ્ય પ્રેક્ટિકલ ગણતરી સૂત્રો (GSEB Standard Formulas)

1. ઓહ્મનો નિયમ:
   R = V / I (એકમ: Ω)
   Slope = ΔV / ΔI = R

2. મીટર બ્રિજ:
   X = R × (100 - l) / l (એકમ: Ω)
   વિશિષ્ટ અવરોધ ρ = (X × π × r²) / L (એકમ: Ω·m)

3. પોટેન્શિયોમીટર EMF સરખામણી:
   E₁ / E₂ = l₁ / l₂

4. પોટેન્શિયોમીટર કોષનો આંતરિક અવરોધ:
   r = R × (l₁ - l₂) / l₂ (એકમ: Ω)

5. કેમિસ્ટ્રી ટાઇટ્રેશન મોલારિટી:
   M₁ V₁ = M₂ V₂
   સાંદ્રતા (g/L) = M₁ × અણુભાર (Molar Mass)
`;

const API_DEPLOY_GUIDE = `# GSEB Science Practical AI API - સેટઅપ અને ડિપ્લોયમેન્ટ ગાઇડ

## પગલું ૧: નવો પ્રોજેક્ટ બનાવો
mkdir gseb-scilab-api
cd gseb-scilab-api
npm init -y

## પગલું ૨: ડિપેન્ડન્સી ઇન્સ્ટોલ કરો
npm install express dotenv cors @google/genai
npm install -D typescript tsx @types/express @types/node @types/cors
npx tsc --init

## પગલું ૩: .env ફાઇલ બનાવો
PORT=3000
GEMINI_API_KEY=AIzaSyYourGeminiApiKeyHere
NODE_ENV=production

## પગલું ૪: package.json માં Scripts ઉમેરો
"scripts": {
  "dev": "tsx server.ts",
  "build": "tsc",
  "start": "node dist/server.js"
}

## પગલું ૫: API ટેસ્ટિંગ (cURL કમાન્ડ્સ)

### ૧. હેલ્થ ચેક:
curl http://localhost:3000/api/health

### ૨. ચેટ એન્ડપોઇન્ટ (ઓહ્મનો નિયમ):
curl -X POST http://localhost:3000/api/assistant/chat \\
  -H "Content-Type: application/json" \\
  -d '{
    "message": "મારો વોલ્ટેજ 3V અને કરંટ 0.5A છે, તો અવરોધ ગણો",
    "experimentContext": "ઓહ્મનો નિયમ",
    "calculationInputs": { "ohmsV": 3, "ohmsI": 0.5, "calcType": "ohms" }
  }'

### ૩. રીયલ-ટાઇમ સ્ટ્રીમિંગ ટેસ્ટ (SSE):
curl -N -X POST http://localhost:3000/api/assistant/chat-stream \\
  -H "Content-Type: application/json" \\
  -d '{"message": "મીટર બ્રિજમાં તટસ્થ લંબાઈ 40 cm હોય અને R=2 ohm હોય તો X ગણો"}'

### ૪. ક્વિઝ જનરેશન ટેસ્ટ:
curl -X POST http://localhost:3000/api/quiz/generate \\
  -H "Content-Type: application/json" \\
  -d '{
    "experimentTitle": "પોટેન્શિયોમીટર દ્વારા બે પ્રાથમિક કોષોના emf ની સરખામણી",
    "subject": "physics",
    "numQuestions": 3
  }'

## પગલું ૬: ફ્રી ક્લાઉડ હોસ્ટિંગ (Render / Railway)
1. કોડને GitHub પર પુશ કરો.
2. Render.com -> New Web Service.
3. Build Command: npm install && npm run build
4. Start Command: npm run start
5. Environment Variables માં GEMINI_API_KEY સેટ કરો.
`;

const PYTHON_FASTAPI_CODE = `# requirements.txt:
# fastapi==0.115.0
# uvicorn==0.31.0
# google-genai==0.1.1
# python-dotenv==1.0.1
# pydantic==2.9.2

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="SciLab 12 GSEB AI Lab Assistant API")

# Enable CORS for mobile and web apps
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

SYSTEM_INSTRUCTION = """તમે ધોરણ-12 સાયન્સ GSEB ના વર્ચ્યુઅલ પ્રેક્ટિકલ લેબ આસિસ્ટન્ટ છો. 
વિદ્યાર્થીઓને શુદ્ધ ગુજરાતીમાં ભૌતિકવિજ્ઞાન અને રસાયણવિજ્ઞાનના પ્રેક્ટિકલ્સ, ગણતરી, રીડિંગ્સ અને વાઇવા માટે મદદ કરો."""

class ChatRequest(BaseModel):
    message: str
    experimentContext: str = ""
    speedMode: str = "turbo"

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "SciLab 12 Python FastAPI", "language": "Python"}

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

# Run with command:
# uvicorn main:app --reload --host 0.0.0.0 --port 3000
`;
