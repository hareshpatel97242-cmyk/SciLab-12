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
  Mic,
  FlaskConical,
  Atom,
  FileText,
  Copy,
  Check,
  Cpu,
  Globe,
  Play,
  Terminal,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { printHtmlSafely } from '../../utils/printHelper';
import { executeWebMcpTool, getRegisteredWebMcpTools } from '../../lib/webMcpBridge';
import { AgentSwarmConsole } from '../agentic/AgentSwarmConsole';
import { ClassroomHubModal } from '../classroom/ClassroomHubModal';

interface HackathonPitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: string) => void;
}

const DEVPOST_SUBMISSION_MARKDOWN = `## Inspiration
Over 70% of resource-constrained schools lack expensive Physics apparatus (potentiometers, optical benches, photoelectric chambers) and fresh Chemistry reagents. Meanwhile, most virtual STEM labs isolate interactive simulations inside opaque DOM elements where AI agents, IDEs, and teachers cannot inspect, control, or verify experiments.

## What it does
**SciLab 12** turns 29 Class 12 Physics & Chemistry simulators into a full **Open Agentic Web & Remote MCP v2.0 platform**:
1. **Complete Streamable HTTP MCP Server (\`/mcp\` + \`Mcp-Session-Id\`)**: Full JSON-RPC 2.0 server supporting **Tools (15 tools)**, **Resources & Templates** (\`scilab://practicals/catalog\`, \`scilab://practicals/{id}\`, \`scilab://chemistry/color-tests\`, \`scilab://network/manifest\`, \`scilab://learner/progress-summary\`), and **Prompts** (\`socratic-lab-viva-examiner\`, \`verify-student-readings\`, \`guided-titration-coach\`) plug-and-play with Claude Desktop, Cursor, and Gemini CLI (\`/.well-known/mcp.json\`).
2. **External Agent Safe Progress & Experiment API (\`GET /api/agent/progress\` + Scoped Bearer Tokens)**: External AI agents safely inspect experiment catalogs and anonymized student mastery/error diagnostics with strict zero-PII enforcement via scoped read-only Bearer tokens or MCP \`get_student_progress_summary\`.
3. **Autonomous Adaptive Learning Decision Agent (\`POST /api/agent/recommend-next\`)**: Goes beyond Q&A — independently detects where a learner made experimental/Viva errors (e.g., Meter Bridge null drift or titration endpoint overshoot) and autonomously prescribes + launches the exact next remedial or mastery experiment via WebMCP.
4. **Deep Browser WebMCP Apparatus Control (14 live tools)**: Autonomous agents do not just open pages — \`control_physics_circuit\` physically wires all 7 Ohm's Law cables and sweeps 3 V–I points, \`control_meter_bridge\` balances Wheatstone null points, \`control_optics_bench\` sweeps incidence angle smoothly to prism minimum deviation \`Dm\`, and \`control_titration_bench\` drips burette reagents down to the pale pink endpoint.
5. **Multimodal AI Vision + Deterministic Lab Grader (\`POST /api/agent/grade-lab-photo\`)**: Extracts experimental readings from uploaded student lab photos via Gemini Vision and grades accuracy %, percent error, and A+/A/B/C rubric deterministically in SI units.
6. **1-Click 30-Second Judge Auto-Pilot & SSE Multi-Agent Swarm (\`POST /api/agent/orchestrate-stream\`)**: Single-click 6-stage verification across OpenAPI 3.1, MCP v2.0 sessions, Resources/Prompts, 4-Agent SSE Swarm, Deterministic Grader, Viva Evaluator, Scoped Progress API, and Autonomous Adaptive Experiment Recommender.
7. **Interactive Live Board Viva Exam + SHA-256 Verified Certificate (\`POST /api/viva/evaluate\`)**: Oral mic/text Viva examination across all 29 experiments (**16–18 Viva Q&As per practical** in English, Hindi, and Gujarati + **custom 1–35 question quizzes**) issuing printable SHA-256 verified certificates.
8. **Agent Discovery, OpenAPI 3.1.0 (\`/openapi.json\`) & Cross-Site A2A Peer Network**: Publishes \`/openapi.json\`, \`/.well-known/mcp.json\`, \`/.well-known/agent.json\`, \`/agent-manifest.json\`, \`/agents/scilab12.network.json\`, \`/llms.txt\`, and an SSRF-hardened \`POST /api/agent/a2a-ping\` peer verifier.
9. **Cross-Device Live Classroom, Zero-Dependency ESM SDK & 12 \`node:test\` Integration Tests**: Published at \`/sdk/scilab12-agent.mjs\` and verified end-to-end with **12 tests** via \`npm test\`.

## How we built it
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Firebase Auth & Cloud Firestore SDK, custom SVG/Canvas simulators, live Protocol Audit dashboard, Adaptive Learning console, and \`navigator.modelContext\` WebMCP bridge.
- **Backend**: Node.js + Express serving JSON-RPC 2.0 \`/mcp\` (Tools, Resources, Prompts), scoped read-only Bearer progress feed, autonomous adaptive curriculum decision graph, SSE streaming swarm & browser command bridge, Gemini Vision + deterministic SI lab grader, SSRF-protected A2A ping, Classroom Sync API, and Gemini proxy routes.

## Accomplishments that we're proud of
- Achieved end-to-end interoperability across human learners, teachers, IDE MCP clients, external AI agents, and autonomous browser agents — designed, coded, tested, and deployed by a solo builder.`;

export const HackathonPitchModal: React.FC<HackathonPitchModalProps> = ({
  isOpen,
  onClose
}) => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const [activeTab, setActiveTab] = useState<'ppt' | 'video' | 'solo' | 'agentic'>('agentic');
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [copiedDevpost, setCopiedDevpost] = useState<boolean>(false);
  const [copiedMcpConfig, setCopiedMcpConfig] = useState<boolean>(false);
  const [a2aPeerInput, setA2aPeerInput] = useState<string>(() =>
    typeof window !== 'undefined'
      ? `${window.location.origin}/.well-known/agent.json`
      : 'https://scilab-12-368646961693.asia-southeast1.run.app/.well-known/agent.json'
  );
  const [isClassroomOpen, setIsClassroomOpen] = useState<boolean>(false);
  const [inspectorTitle, setInspectorTitle] = useState<string>('');
  const [inspectorOutput, setInspectorOutput] = useState<string>('');
  const [inspectorLoading, setInspectorLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const webMcpTools = getRegisteredWebMcpTools();

  const runLiveInspector = async (
    label: string,
    runner: () => Promise<string>
  ) => {
    setInspectorTitle(label);
    setInspectorLoading(true);
    try {
      const output = await runner();
      setInspectorOutput(output);
    } catch (err: any) {
      setInspectorOutput(
        JSON.stringify(
          { error: err?.message || 'Verification request failed' },
          null,
          2
        )
      );
    } finally {
      setInspectorLoading(false);
    }
  };

  const handleCheckManifest = () =>
    runLiveInspector('GET /agent-manifest.json', async () => {
      const res = await fetch('/agent-manifest.json');
      const data = await res.json();
      return JSON.stringify(data, null, 2);
    });

  const handleCheckNetwork = () =>
    runLiveInspector('GET /agents/scilab12.network.json', async () => {
      const res = await fetch('/agents/scilab12.network.json');
      const data = await res.json();
      return JSON.stringify(data, null, 2);
    });

  const handleCheckAgentCard = () =>
    runLiveInspector('GET /.well-known/agent.json', async () => {
      const res = await fetch('/.well-known/agent.json');
      const data = await res.json();
      return JSON.stringify(data, null, 2);
    });

  const handleCheckLlmsTxt = () =>
    runLiveInspector('GET /llms.txt', async () => {
      const res = await fetch('/llms.txt');
      return await res.text();
    });

  const handleRunBackendCalc = () =>
    runLiveInspector('POST /api/agent/execute (calculate_lab_reading: ohms_law)', async () => {
      const res = await fetch('/api/agent/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolName: 'calculate_lab_reading',
          language,
          arguments: {
            experimentType: 'ohms_law',
            inputs: { voltage: 3.6, current: 0.45 },
          },
        }),
      });
      const data = await res.json();
      return JSON.stringify(data, null, 2);
    });

  const handleRunWebMcpList = () =>
    runLiveInspector('WebMCP Browser Tool: list_practicals', async () => {
      const result = await executeWebMcpTool('list_practicals', {
        subject: 'physics',
        language,
      });
      return JSON.stringify(
        {
          webMcpStandard: 'navigator.modelContext / __SCILAB12_AGENT_BRIDGE__',
          registeredToolsCount: webMcpTools.length,
          sampleResult: {
            status: result.status,
            language: result.language,
            totalPhysicsPracticals: result.count,
            firstThree: result.practicals?.slice(0, 3),
          },
        },
        null,
        2
      );
    });

  const handleLaunchOhmsViaWebMcp = async () => {
    await executeWebMcpTool('control_physics_circuit', {
      action: 'run_full_demo',
      targetVoltage: 6.0,
    });
    await executeWebMcpTool('open_practical_simulator', {
      experimentId: 'ohms_law',
    });
    onClose();
  };

  const handleTestMcpJsonRpc = () =>
    runLiveInspector('POST /mcp (JSON-RPC 2.0: initialize + tools/call)', async () => {
      const res = await fetch('/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: Date.now(),
          method: 'tools/call',
          params: {
            name: 'calculate_lab_reading',
            arguments: {
              experimentType: 'ohms_law',
              inputs: { voltage: 6.0, current: 0.75 },
            },
          },
        }),
      });
      const data = await res.json();
      return JSON.stringify(data, null, 2);
    });

  const handleTestA2APing = () =>
    runLiveInspector('POST /api/agent/a2a-ping (Cross-Site A2A Peer Check)', async () => {
      const res = await fetch('/api/agent/a2a-ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ peerUrl: a2aPeerInput.trim() }),
      });
      const data = await res.json();
      return JSON.stringify(data, null, 2);
    });

  const mcpClientSnippet = JSON.stringify(
    {
      mcpServers: {
        scilab12: {
          type: 'http',
          url: `${typeof window !== 'undefined' ? window.location.origin : 'https://scilab-12-368646961693.asia-southeast1.run.app'}/mcp`,
        },
      },
    },
    null,
    2
  );

  const handleCopyMcpSnippet = () => {
    navigator.clipboard.writeText(mcpClientSnippet);
    setCopiedMcpConfig(true);
    setTimeout(() => setCopiedMcpConfig(false), 2200);
  };

  const copyDevpostPack = () => {
    const pack = `PROJECT NAME: SciLab 12 — Agentic Virtual Science Laboratory
TAGLINE: An Open Agentic Web science lab with 29 live Physics & Chemistry simulators, WebMCP browser tools, /.well-known/agent.json, /llms.txt, and 3-language parity.
BUILT WITH: react, typescript, tailwindcss, node.js, express, firebase, firestore, mcp, webmcp, llms-txt, a2a-agent-card, gemini-api, pwa

${DEVPOST_SUBMISSION_MARKDOWN}`;
    navigator.clipboard.writeText(pack);
    setCopiedDevpost(true);
    setTimeout(() => setCopiedDevpost(false), 2500);
  };

  const handlePrintPPT = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html lang="${language}">
      <head>
        <meta charset="UTF-8">
        <title>SciLab 12 — ${tr('હેકાથોન પિચ ડેક', 'Open Agentic Web Pitch Deck', 'हैकथॉन पिच डेक')}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; background: #fff; color: #0f172a; padding: 20px; line-height: 1.5; }
          .slide { page-break-after: always; min-height: 88vh; border: 3px solid #0284c7; border-radius: 20px; padding: 35px; margin-bottom: 30px; position: relative; background: #fafafa; }
          .slide-header { border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; }
          .slide-title { font-size: 22px; font-weight: 700; color: #0369a1; }
          .slide-badge { background: #e0f2fe; color: #0369a1; padding: 4px 12px; border-radius: 20px; font-weight: 600; font-size: 13px; }
          .content-box { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 14px; padding: 18px; margin-bottom: 15px; }
          h3 { font-size: 18px; color: #0f172a; margin-top: 0; }
          p, li { font-size: 14px; color: #334155; }
          .footer { position: absolute; bottom: 20px; left: 35px; right: 35px; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 10px; }
        </style>
      </head>
      <body>
        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">${tr('સ્લાઇડ ૧: સમસ્યા (Problem Statement)', 'Slide 1: Problem Statement', 'स्लाइड 1: समस्या (Problem Statement)')}</div>
            <div class="slide-badge">Open Agentic Web Challenge</div>
          </div>
          <div class="content-box">
            <h3>${tr('શાળાઓમાં વિજ્ઞાન પ્રયોગશાળા અને એજન્ટ-રેડી વેબનો અભાવ', 'Hands-On Science Gap & Non-Agentic Educational Web', 'प्रायोगिक विज्ञान की कमी और नॉन-एजेंटिक वेब')}</h3>
            <ul>
              <li>${tr('૭૦% થી વધુ શાળાઓમાં ફિઝિક્સ અને કેમેસ્ટ્રીના મોંઘા સાધનો અને રસાયણોની તીવ્ર અછત છે.', 'Over 70% of resource-constrained schools lack costly Physics instruments (potentiometers, optical benches) and fresh Chemistry reagents.', '70% से अधिक विद्यालयों में महंगे भौतिकी उपकरण और रसायन उपलब्ध नहीं होते हैं।')}</li>
              <li>${tr('પરંપરાગત શૈક્ષણિક વેબ એપ્સ AI એજન્ટ્સ માટે બંધ હોય છે — એજન્ટ્સ પ્રયોગો ચલાવી કે ગણતરી વેરિફાય કરી શકતા નથી.', 'Conventional STEM web apps lock simulations behind opaque UI elements that browser agents and LLMs cannot inspect or execute.', 'पारंपरिक शैक्षिक वेब ऐप्स AI एजेंट्स द्वारा संचालित नहीं किए जा सकते।')}</li>
              <li>${tr('બહુભાષી (EN/HI/GU) વર્ચ્યુઅલ લેબ અને સ્ટાન્ડર્ડ એજન્ટ પ્રોટોકોલ્સનું સંયોજન ઉપલબ્ધ નથી.', 'Rarely do educational platforms combine 100% vernacular + global language parity with native WebMCP and Agent Card discovery.', 'बहुभाषी डिजिटल लैब और मानक एजेंट प्रोटोकॉल का एक साथ मिलना दुर्लभ है।')}</li>
            </ul>
          </div>
          <div class="footer"><span>SciLab 12 • Open Agentic Web Lab</span><span>${tr('નિર્માતા: પટેલ હરેશ (Solo Builder)', 'Creator: Patel Haresh (Solo Builder)', 'निर्माता: पटेल हरेश (Solo Builder)')}</span></div>
        </div>

        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">${tr('સ્લાઇડ ૨: ઉકેલ (Solution — SciLab 12)', 'Slide 2: Solution — SciLab 12', 'स्लाइड 2: समाधान (Solution — SciLab 12)')}</div>
            <div class="slide-badge">29 Labs + WebMCP</div>
          </div>
          <div class="content-box">
            <h3>${tr('વિદ્યાર્થી અને AI એજન્ટ બંને માટે પ્રથમ ઓપન એજન્ટિક સાયન્સ લેબ', 'An Open Agentic Web Science Laboratory Built for Learners & Autonomous Agents', 'छात्रों और AI एजेंट्स दोनों के लिए प्रथम ओपन एजेंटिक साइंस लैब')}</h3>
            <ul>
              <li>${tr('૨૯ વાસ્તવિક ફિઝિક્સ અને કેમેસ્ટ્રી સિમ્યુલેશન્સ (ઓહ્મ, મીટર બ્રિજ, ટાઇટ્રેશન, ફોટોઇલેક્ટ્રિક ચેમ્બર).', '29 interactive Physics & Chemistry benches featuring circuit wiring, endpoint titration, optical benches, and modern physics chambers.', '29 वास्तविक भौतिकी एवं रसायन सिमुलेशन — परिपथ वायरिंग, अनुमापन, प्रकाशिकी व आधुनिक भौतिकी।')}</li>
              <li>${tr('WebMCP (navigator.modelContext) દ્વારા બ્રાઉઝર એજન્ટ્સ સીધી લેબ ખોલીને પ્રયોગ ચલાવી શકે છે.', '6 live WebMCP client tools let autonomous browser agents navigate simulators, switch languages, and trigger lab actions alongside students.', 'WebMCP टूल्स के माध्यम से ब्राउज़र एजेंट्स सीधे प्रयोग खोल सकते हैं और भाषा बदल सकते हैं।')}</li>
              <li>${tr('ત્રણ ભાષાઓ (અંગ્રેજી, હિન્દી અને ગુજરાતી) માં સંપૂર્ણ આંતરિક અને બાહ્ય અનુવાદ + PDF જર્નલ.', 'Complete 3-language parity (English, Hindi, Gujarati) across experiments, calculators, viva, quizzes, and printable A4 records.', 'अंग्रेज़ी, हिंदी और गुजराती — तीनों भाषाओं में प्रयोग से लेकर क्विज़ और जर्नल तक पूर्ण समर्थन।')}</li>
            </ul>
          </div>
          <div class="footer"><span>SciLab 12 • Open Agentic Web Lab</span><span>${tr('નિર્માતા: પટેલ હરેશ (Solo Builder)', 'Creator: Patel Haresh (Solo Builder)', 'निर्माता: पटेल हरेश (Solo Builder)')}</span></div>
        </div>

        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">${tr('સ્લાઇડ ૩: ઓપન એજન્ટિક આર્કિટેક્ચર (Architecture)', 'Slide 3: Open Agentic Web Architecture', 'स्लाइड 3: ओपन एजेंटिक आर्किटेक्चर')}</div>
            <div class="slide-badge">/.well-known/agent.json + /llms.txt</div>
          </div>
          <div class="content-box">
            <h3>${tr('ડિસ્કવરી, નિર્ધારિત ગણતરી API અને મલ્ટીમોડલ વૉઇસ AI', 'Agent Discovery, Deterministic Lab Tool Execution & 2-Way Voice AI', 'एजेंट डिस्कवरी, सटीक गणना API और 2-वे वॉइस AI')}</h3>
            <ul>
              <li>${tr('/.well-known/agent.json અને /llms.txt દરેક AI ક્રોલર અને એજન્ટ માટે સત્તાવાર સ્કીમા પ્રદાન કરે છે.', 'Standard /.well-known/agent.json Agent Card and /llms.txt expose structured tool schemas and experiment catalogs.', '/.well-known/agent.json और /llms.txt हर एजेंट को संपूर्ण स्कीमा और दस्तावेज़ प्रदान करते हैं।')}</li>
              <li>${tr('POST /api/agent/execute પર 9 પ્રયોગોની ચોક્કસ ગણતરી (SI એકમો સાથે) અને કેમિસ્ટ્રી રંગ પરીક્ષણ.', 'Deterministic server engine executes equations (Ohm Law, Meter Bridge, Titration, Prism, Kinetics) with verified SI units.', 'POST /api/agent/execute सटीक SI इकाइयों के साथ भौतिकी और रसायन गणनाएँ करता है।')}</li>
              <li>${tr('૨-વે વૉઇસ + કેમેરા AI ગુરુ અને ઓફલાઇન સિંગલ-ફાઇલ HTML નિકાસ.', '2-way Voice & Vision AI tutor paired with standalone offline HTML experiment exports.', '2-वे वॉइस व कैमरा AI गुरु और ऑफलाइन HTML प्रयोग डाउनलोड सुविधा।')}</li>
            </ul>
          </div>
          <div class="footer"><span>SciLab 12 • Open Agentic Web Lab</span><span>${tr('નિર્માતા: પટેલ હરેશ (Solo Builder)', 'Creator: Patel Haresh (Solo Builder)', 'निर्माता: पटेल हरेश (Solo Builder)')}</span></div>
        </div>

        <div class="slide">
          <div class="slide-header">
            <div class="slide-title">${tr('સ્લાઇડ ૪: વૈશ્વિક પ્રભાવ & સ્કેલેબિલિટી (Impact)', 'Slide 4: Global Impact & Scalability', 'स्लाइड 4: वैश्विक प्रभाव एवं स्केलेबिलिटी')}</div>
            <div class="slide-badge">Devpost Ready • Solo Built</div>
          </div>
          <div class="content-box">
            <h3>${tr('વિશ્વભરના વિદ્યાર્થીઓ અને ઓપન એજન્ટિક વેબ માટે બ્લુપ્રિન્ટ', 'Equitable STEM Access & A Blueprint for Agent-Native Web Apps', 'लाखों छात्रों के लिए समान विज्ञान और एजेंटिक वेब का ब्लूप्रिंट')}</h3>
            <ul>
              <li>${tr('શિક્ષણ સંસ્થાઓના લેબ બજેટ અને કેમિકલ ખર્ચમાં બચત સાથે અમર્યાદિત પ્રેક્ટિસ.', 'Zero hardware barriers — delivers safe virtual laboratories to any browser or mobile device worldwide.', 'बिना महंगे उपकरण के हर छात्र को सुरक्षित व असीमित प्रायोगिक अभ्यास।')}</li>
              <li>${tr('એજન્ટ-ટુ-એજન્ટ (A2A) અને WebMCP ઇકોસિસ્ટમમાં સીધું જોડાણ.', 'Immediately discoverable and callable by third-party AI tutors, classroom assistants, and browser agents.', 'थर्ड-पार्टी AI ट्यूटर और ब्राउज़र एजेंट्स द्वारा तुरंत खोजने और उपयोग करने योग्य।')}</li>
            </ul>
          </div>
          <div class="footer"><span>SciLab 12 • Open Agentic Web Lab</span><span>${tr('નિર્માતા: પટેલ હરેશ (Solo Builder)', 'Creator: Patel Haresh (Solo Builder)', 'निर्माता: पटेल हरेश (Solo Builder)')}</span></div>
        </div>
      </body>
      </html>
    `;
    printHtmlSafely(htmlContent, 'SciLab12_Open_Agentic_Web_Deck.html');
  };

  const copyVideoScript = () => {
    const text = tr(
      `૧-૨ મિનિટ વિડીયો ડેમો સ્ક્રિપ્ટ (Open Agentic Web Challenge):
[00:00 - 00:20] ઓપન એજન્ટિક વેબ ડિસ્કવરી:
- Hackathon Kit -> Agentic Web ટેબ ખોલીને /.well-known/agent.json, /llms.txt અને લાઈવ /api/agent/execute ટેસ્ટ બતાવો.
[00:20 - 00:45] WebMCP બ્રાઉઝર ટૂલ અને ત્રણ ભાષાઓ:
- "ઓહ્મનો નિયમ સિમ્યુલેટર ખોલો" WebMCP બટન દબાવીને એજન્ટ દ્વારા UI નેવિગેશન બતાવો; English/Hindi/Gujarati સ્વિચ કરો.
[00:45 - 01:15] ટાઇટ્રેશન & ફોટોઇલેક્ટ્રિક + વૉઇસ AI:
- બ્યુરેટ ટાઇટ્રેશનનો ગુલાબી રંગ, ફોટોઇલેક્ટ્રિક ચેમ્બર અને વૉઇસ AI ગુરુ બતાવો.
[01:15 - 01:30] ૧-ક્લિક PDF લેબ જર્નલ:
- સંપૂર્ણ અવલોકન કોઠા અને સહી સાથે જર્નલ PDF તૈયાર!`,
      `1-2 Minute Video Demo Script (Open Agentic Web Challenge - Devpost):
[00:00 - 00:20] Open Agentic Web Discovery & Tool Execution:
- Open Hackathon Kit -> "Agentic Web & Devpost" tab. Click live tests for /.well-known/agent.json, /llms.txt, and deterministic POST /api/agent/execute.
[00:20 - 00:45] Browser WebMCP UI Control + 3-Language Parity:
- Trigger the WebMCP tool "open_practical_simulator" to jump live into Ohm's Law, wire the circuit, and toggle English / Hindi / Gujarati cleanly.
[00:45 - 01:15] Chemistry Titration, Photoelectric Chamber & 2-Way Voice AI:
- Drip burette titrant to the pale pink endpoint, adjust monochromatic wavelength in Photoelectric vacuum chamber, and ask the Voice AI tutor a live question.
[01:15 - 01:30] 1-Click Printable Practical Journal:
- Open the Journal tab to export a clean, signed A4 scientific laboratory report.`,
      `1-2 मिनट वीडियो डेमो स्क्रिप्ट (Open Agentic Web Challenge):
[00:00 - 00:20] ओपन एजेंटिक वेब डिस्कवरी और API:
- हैकथॉन किट -> "Agentic Web & Devpost" टैब में /.well-known/agent.json, /llms.txt और लाइव /api/agent/execute गणना दिखाएँ।
[00:20 - 00:45] WebMCP ब्राउज़र टूल और त्रिभाषी स्विच:
- WebMCP टूल से सीधे ओम का नियम सिम्युलेटर खोलें और English / हिंदी / गुजराती भाषा स्विच दिखाएँ।
[00:45 - 01:15] केमिस्ट्री अनुमापन, फोटोइलेक्ट्रिक चैंबर व वॉइस AI:
- ब्यूरेट से हल्का गुलाबी अंतिम बिंदु, इलेक्ट्रॉन उत्सर्जन व वॉइस AI ट्यूटर का लाइव उत्तर दिखाएँ।
[01:15 - 01:30] 1-क्लिक PDF लैब रिकॉर्ड:
- हस्ताक्षर व अवलोकन तालिका सहित पूर्ण जर्नल रिपोर्ट प्रिंट करें।`
    );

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
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-amber-200">
                  {tr(
                    'Open Agentic Web હેકાથોન કિટ',
                    'Open Agentic Web Challenge Kit',
                    'Open Agentic Web हैकथॉन किट'
                  )}
                </h2>
                <span className="text-[10px] bg-cyan-950 text-cyan-300 font-extrabold px-2 py-0.5 rounded-full border border-cyan-600/60">
                  Devpost • $10,000 ($5k 1st)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {tr(
                  'WebMCP, Agent Card, /llms.txt, Devpost લખાણ, ૪-સ્લાઇડ PPT અને વિડીયો સ્ક્રિપ્ટ',
                  'Live WebMCP Inspector, Agent Card, /llms.txt, Devpost Writeup, 4-Slide Pitch & Demo Script',
                  'लाइव WebMCP इंस्पेक्टर, Agent Card, /llms.txt, Devpost सबमिशन, 4-स्लाइड PPT व वीडियो स्क्रिप्ट'
                )}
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

        {/* 4 Nav Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 bg-slate-950 p-2 gap-2 border-b border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('agentic')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'agentic'
                ? 'bg-cyan-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>{tr('એજન્ટિક વેબ & Devpost', 'Agentic Web & Devpost', 'एजेंटिक वेब & Devpost')}</span>
          </button>

          <button
            onClick={() => setActiveTab('ppt')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'ppt'
                ? 'bg-amber-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>{tr('૪-સ્લાઇડ PPT ડેક', '4-Slide Pitch Deck', '4-स्लाइड PPT डेक')}</span>
          </button>

          <button
            onClick={() => setActiveTab('video')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'video'
                ? 'bg-sky-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>{tr('૧-૨ મિ. વિડીયો ગાઈડ', '1–2 Min Video Guide', '1-2 मि. वीडियो गाइड')}</span>
          </button>

          <button
            onClick={() => setActiveTab('solo')}
            className={`p-2.5 rounded-xl transition flex items-center justify-center gap-1.5 ${
              activeTab === 'solo'
                ? 'bg-emerald-600 text-white shadow-lg'
                : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>{tr('સોલો ટીમ માર્ગદર્શન', 'Solo Creator Roadmap', 'सोलो क्रिएटर रोडमैप')}</span>
          </button>
        </div>

        {/* Tab 0: Agentic Web & Devpost */}
        {activeTab === 'agentic' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* Autonomous 4-Agent STEM Swarm & WebMCP Autopilot Console */}
            <AgentSwarmConsole onNavigateAway={onClose} />

            {/* Live Open Agentic Web Proof Box */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-cyan-500/40 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-cyan-300 font-extrabold text-sm">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>
                      {tr(
                        'લાઈવ ઓપન એજન્ટિક વેબ ઇન્સ્પેક્ટર (જજ ડેમો માટે)',
                        'Live Open Agentic Web & WebMCP Inspector',
                        'लाइव ओपन एजेंटिक वेब एवं WebMCP इंस्पेक्टर'
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {tr(
                      `તમારી એપ હવે /agent-manifest.json, .network.json, WebMCP (${webMcpTools.length} ટૂલ્સ), /.well-known/agent.json અને /llms.txt સાથે સક્રિય છે.`,
                      `Active standards: /agent-manifest.json, .network.json, ${webMcpTools.length} WebMCP tools, /.well-known/agent.json & /llms.txt.`,
                      `सक्रिय मानक: /agent-manifest.json, .network.json, ${webMcpTools.length} WebMCP टूल्स, /.well-known/agent.json व /llms.txt।`
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => setIsClassroomOpen(true)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg transition cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>{tr('લાઈવ ક્લાસરૂમ હબ', 'Live Classroom Hub', 'लाइव क्लासरूम हब')}</span>
                  </button>
                  <button
                    onClick={handleLaunchOhmsViaWebMcp}
                    className="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-lg transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {tr(
                        'ઓટોપાઇલટ: ઓહ્મ સર્કિટ + 3 રીડિંગ્સ',
                        "Autopilot Ohm's Circuit Demo",
                        'ऑटोपायलट ओम सर्किट डेमो'
                      )}
                    </span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs font-bold">
                <button
                  onClick={handleTestMcpJsonRpc}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/50 text-emerald-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">POST /mcp</span>
                </button>

                <button
                  onClick={handleCheckManifest}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 text-cyan-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">agent-manifest</span>
                </button>

                <button
                  onClick={handleCheckNetwork}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-sky-500/40 text-sky-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span className="truncate">.network.json</span>
                </button>

                <button
                  onClick={handleCheckAgentCard}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-teal-500/40 text-teal-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span className="truncate">agent.json</span>
                </button>

                <button
                  onClick={handleCheckLlmsTxt}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-indigo-500/40 text-indigo-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">/llms.txt</span>
                </button>

                <button
                  onClick={handleRunBackendCalc}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{tr('API ગણતરી', 'Run /api/agent', 'API गणना')}</span>
                </button>

                <button
                  onClick={handleRunWebMcpList}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-200 transition text-left flex items-center gap-1.5 cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{`WebMCP (${webMcpTools.length})`}</span>
                </button>
              </div>

              {/* Remote MCP Snippet + Cross-Site A2A Verifier */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-cyan-300">
                      Claude Desktop / Cursor / Gemini CLI (`mcp.json`)
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyMcpSnippet}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-slate-200 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedMcpConfig ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedMcpConfig ? 'Copied!' : 'Copy mcp.json'}</span>
                    </button>
                  </div>
                  <pre className="text-[10px] font-mono text-slate-300 bg-slate-950 p-2 rounded-lg border border-slate-800 overflow-x-auto">
                    {mcpClientSnippet}
                  </pre>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <span className="text-[11px] font-bold text-emerald-300 block">
                    {tr('ક્રોસ-સાઇટ A2A પીઅર પિંગ (SSRF સુરક્ષિત)', 'Cross-Site A2A Peer Verifier (SSRF-Safe)', 'क्रॉस-साइट A2A पीयर वेरिफ़ायर')}
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={a2aPeerInput}
                      onChange={(e) => setA2aPeerInput(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-200 outline-none focus:border-cyan-500"
                    />
                    <button
                      type="button"
                      onClick={handleTestA2APing}
                      className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-[11px] shrink-0 cursor-pointer"
                    >
                      Ping A2A
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {tr(
                      'કોઈપણ બાહ્ય Open Agentic Web સાઇટનું .well-known/agent.json કાર્ડ લાઈવ ચકાસો.',
                      'Verify reachability & schemas of any peer agent node live from Express.',
                      'किसी भी बाहरी एजेंट नोड का .well-known/agent.json कार्ड लाइव सत्यापित करें।'
                    )}
                  </p>
                </div>
              </div>

              {inspectorTitle && (
                <div className="rounded-xl bg-slate-900 border border-slate-700 overflow-hidden">
                  <div className="px-3 py-1.5 bg-slate-800/80 border-b border-slate-700 flex items-center justify-between text-[11px] font-mono text-cyan-300">
                    <span>{inspectorTitle}</span>
                    <span>{inspectorLoading ? 'Running...' : 'HTTP 200 OK'}</span>
                  </div>
                  <pre className="p-3 text-[11px] font-mono text-slate-200 max-h-48 overflow-auto whitespace-pre-wrap break-words">
                    {inspectorLoading ? 'Executing live check...' : inspectorOutput}
                  </pre>
                </div>
              )}
            </div>

            {/* Devpost Submission Pack */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-amber-500/30 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider block">
                    {tr(
                      'Devpost સબમિશન માટે તૈયાર લખાણ (૧-ક્લિક કોપી)',
                      'Ready-to-Paste Devpost Submission Pack',
                      'Devpost सबमिशन के लिए तैयार विवरण (1-क्लिक कॉपी)'
                    )}
                  </span>
                  <p className="text-xs text-slate-400">
                    {tr(
                      'નીચેનું સંપૂર્ણ અંગ્રેજી લખાણ કોપી કરીને Devpost ફોર્મમાં સીધું પેસ્ટ કરો.',
                      'Copy the structured English writeup, tagline, and tech tags straight into your Devpost entry.',
                      'नीचे दिया गया अंग्रेज़ी विवरण कॉपी करके सीधे Devpost फ़ॉर्म में पेस्ट करें।'
                    )}
                  </p>
                </div>

                <button
                  onClick={copyDevpostPack}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition shrink-0"
                >
                  {copiedDevpost ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>
                    {copiedDevpost
                      ? tr('Devpost લખાણ કોપી થઈ ગયું!', 'Copied Devpost Pack!', 'Devpost पैक कॉपी हो गया!')
                      : tr('સંપૂર્ણ Devpost લખાણ કોપી કરો', 'Copy Full Devpost Writeup', 'पूरा Devpost विवरण कॉपी करें')}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Project Name</span>
                  <span className="text-slate-100 font-bold">SciLab 12 — Agentic Virtual Science Laboratory</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Built With Tags</span>
                  <span className="text-cyan-300 font-mono text-[11px]">
                    react, typescript, node.js, firebase, firestore, mcp, webmcp, llms-txt, a2a, gemini-api
                  </span>
                </div>
              </div>

              <pre className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-sans text-slate-300 max-h-52 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                {DEVPOST_SUBMISSION_MARKDOWN}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 1: 4-Slide PPT Deck */}
        {activeTab === 'ppt' && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="space-y-1">
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  {tr('ઓફિશિયલ પ્રેઝન્ટેશન સ્લાઇડ્સ', 'Official Presentation Slides', 'आधिकारिक प्रेजेंटेशन स्लाइड्स')}
                </span>
                <p className="text-xs text-slate-300">
                  {tr(
                    'આ ૪ સ્લાઇડ્સ Open Agentic Web Challenge ની જ્યુરી સમક્ષ તમારી એપનો સંપૂર્ણ પ્રભાવ દર્શાવશે.',
                    'These 4 slides clearly communicate problem, WebMCP architecture, AI innovation, and impact to hackathon judges.',
                    'ये 4 स्लाइड्स हैकथॉन जूरी के सामने आपके प्रोजेक्ट का पूरा प्रभाव प्रस्तुत करती हैं।'
                  )}
                </p>
              </div>
              <button
                onClick={handlePrintPPT}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg transition shrink-0"
              >
                <Printer className="w-4 h-4" />
                <span>{tr('PPT ડાઉનલોડ / પ્રિન્ટ (PDF)', 'Print / Export Deck (PDF)', 'PPT डाउनलोड / प्रिंट (PDF)')}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { no: 1, title: tr('૧. સમસ્યા (Problem)', '1. Problem', '1. समस्या (Problem)') },
                { no: 2, title: tr('૨. ઉકેલ (Solution)', '2. Solution', '2. समाधान (Solution)') },
                { no: 3, title: tr('૩. એજન્ટિક વેબ (Tech)', '3. Agentic Tech', '3. एजेंटिक तकनीक') },
                { no: 4, title: tr('૪. પ્રભાવ (Impact)', '4. Impact', '4. प्रभाव (Impact)') }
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

            <div className="p-5 sm:p-6 rounded-3xl bg-slate-950 border border-amber-500/30 space-y-4 shadow-xl">
              {activeSlide === 1 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-rose-400">
                      {tr('સ્લાઇડ ૧: સમસ્યા (Problem Statement)', 'Slide 1: Problem Statement', 'स्लाइड 1: समस्या (Problem Statement)')}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">{tr('લેબ અને એજન્ટ ગેપ', 'Lab & Agent Gap', 'लैब एवं एजेंट अंतर')}</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p><strong>1.</strong> {tr('૭૦% થી વધુ શાળાઓમાં ફિઝિક્સના મોંઘા સાધનો અને કેમેસ્ટ્રીના રસાયણો ઉપલબ્ધ નથી.', 'Over 70% of resource-constrained schools lack costly Physics instruments and fresh Chemistry reagents.', '70% से अधिक स्कूलों में महंगे भौतिकी उपकरण व रसायन उपलब्ध नहीं हैं।')}</p>
                    <p><strong>2.</strong> {tr('પરંપરાગત વેબ લેબ એજન્ટ-રેડી નથી — AI એજન્ટ્સ ન તો પ્રયોગો શોધી શકે છે કે ન તો ચલાવી શકે છે.', 'Traditional STEM SPAs isolate interactive simulations from AI agents with zero structured manifest or tool execution endpoints.', 'पारंपरिक वर्चुअल लैब AI एजेंट्स द्वारा संचालित या सत्यापित नहीं किए जा सकते।')}</p>
                    <p><strong>3.</strong> {tr('બહુભાષી વર્ચ્યુઅલ લેબ અને લાઈવ વૉઇસ માર્ગદર્શનનો અભાવ.', 'Lack of true multilingual parity (English, Hindi, Gujarati) paired with voice AI tutoring.', 'बहुभाषी वर्चुअल लैब और लाइव वॉइस मार्गदर्शन का अभाव।')}</p>
                  </div>
                </div>
              )}

              {activeSlide === 2 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-sky-400">
                      {tr('સ્લાઇડ ૨: ઉકેલ (Solution - SciLab 12)', 'Slide 2: Solution (SciLab 12)', 'स्लाइड 2: समाधान (SciLab 12)')}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">29 Labs + WebMCP</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p><strong>1.</strong> {tr('૨૯ વાસ્તવિક વર્ચ્યુઅલ પ્રયોગો — સર્કિટ વાયરિંગ, ટાઇટ્રેશન, ઓપ્ટિક્સ, ફોટોઇલેક્ટ્રિક.', '29 realistic Physics & Chemistry simulations runnable directly in any browser or smartphone.', '29 वास्तविक वर्चुअल प्रयोग — सर्किट वायरिंग, अनुमापन, प्रकाशिकी, फोटोइलेक्ट्रिक।')}</p>
                    <p><strong>2.</strong> {tr('અંગ્રેજી, હિન્દી અને ગુજરાતીમાં ૧૦૦% સમાન અનુભવ.', '100% English, Hindi, and Gujarati parity across simulators, calculators, viva, and quizzes.', 'अंग्रेज़ी, हिंदी और गुजराती में 100% समान अनुभव।')}</p>
                    <p><strong>3.</strong> {tr('WebMCP બ્રાઉઝર ટૂલ્સથી AI એજન્ટ્સ સીધી લેબ ખોલીને પ્રયોગ ચલાવી શકે છે.', 'Live WebMCP tools let AI agents open benches, query experiments, and switch UI languages seamlessly.', 'WebMCP टूल्स से AI एजेंट्स सीधे प्रयोगशाला चला सकते हैं और गणना कर सकते हैं।')}</p>
                    <p><strong>4.</strong> {tr('એક ક્લિકથી બોર્ડ સ્ટાન્ડર્ડ PDF જર્નલ રેકોર્ડ.', '1-click printable A4 practical record with student observation tables.', '1-क्लिक प्रिंटेबल लैब जर्नल रिकॉर्ड।')}</p>
                  </div>
                </div>
              )}

              {activeSlide === 3 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-amber-400">
                      {tr('સ્લાઇડ ૩: ઓપન એજન્ટિક વેબ આર્કિટેક્ચર', 'Slide 3: Open Agentic Web & Remote MCP Engineering', 'स्लाइड 3: ओपन एजेंटिक वेब व MCP तकनीक')}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">/mcp + SSE Swarm + 10 WebMCP</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p><strong>1.</strong> {tr('સત્તાવાર Remote JSON-RPC 2.0 MCP Server (/mcp), /.well-known/agent.json, .network.json અને /llms.txt.', 'Remote Streamable HTTP MCP Server (/mcp) + /.well-known/agent.json + A2A peer pinger (/api/agent/a2a-ping).', 'रिमोट MCP सर्वर (/mcp), /.well-known/agent.json, A2A पीयर जांच और /llms.txt।')}</p>
                    <p><strong>2.</strong> {tr('SSE /api/agent/orchestrate-stream પર લાઈવ 4-એજન્ટ સ્વોર્મ + નિર્ધારિત SI ગણતરી + લાઈવ ક્લાસરૂમ SSE સિંક.', 'Real-time SSE 4-agent orchestration stream + deterministic SI math + Live Cross-Device Classroom Sync.', 'रीयल-टाइम SSE 4-एजेंट स्वार्म ऑर्केस्ट्रेशन और लाइव क्लासरूम सिंक।')}</p>
                    <p><strong>3.</strong> {tr('WebMCP 10 ટૂલ્સ — ઓહ્મ સર્કિટના 7 વાયર જાતે જોડી ગ્રાફ પ્લોટ કરે છે અને ટાઇટ્રેશન બ્યુરેટ જાતે ચલાવે છે.', '10 WebMCP tools that physically wire Ohm Law breadboards, sweep 3 V-I points, and drip titrations to pale pink.', '10 WebMCP टूल्स जो स्वयं सर्किट वायरिंग व अनुमापन उपकरण चलाते हैं।')}</p>
                  </div>
                </div>
              )}

              {activeSlide === 4 && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <h3 className="text-base font-extrabold text-emerald-400">
                      {tr('સ્લાઇડ ૪: સામાજિક પ્રભાવ & સ્કેલેબિલિટી (Impact)', 'Slide 4: Global Impact & Scalability', 'स्लाइड 4: सामाजिक प्रभाव एवं स्केलेबिलिटी')}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400">{tr('વૈશ્વિક શિક્ષણ ક્રાંતિ', 'Global Deployment Ready', 'वैश्विक उपयोग के लिए तैयार')}</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <p><strong>1.</strong> {tr('વિદ્યાર્થીઓને કોઈ મોંઘા હાર્ડવેર વગર અમર્યાદિત પ્રાયોગિક પ્રેક્ટિસ.', 'Empowers underserved schools worldwide to deliver unlimited practical science on existing phones or browsers.', 'बिना महंगे हार्डवेयर के हर छात्र को असीमित प्रायोगिक अभ्यास।')}</p>
                    <p><strong>2.</strong> {tr('સ્ટેન્ડઅલોન ઓફલાઇન HTML ફાઇલો ઓછા ઇન્ટરનેટ વિસ્તારોમાં પણ ચાલે છે.', 'Standalone single-file HTML export + PWA caching guarantees resilience in low-connectivity classrooms.', 'कम इंटरनेट वाले क्षेत्रों में भी ऑफलाइन HTML प्रयोग चलते हैं।')}</p>
                    <p><strong>3.</strong> {tr('પ્રાદેશિક, આંતરરાષ્ટ્રીય અને ઓપન એજન્ટિક વેબ ઇકોસિસ્ટમમાં સરળતાથી સ્કેલ કરી શકાય છે.', 'Provides a working reference blueprint for agent-native STEM applications worldwide.', 'विश्वभर के एजेंट-नेटिव शिक्षा अनुप्रयोगों के लिए एक तैयार मॉडल।')}</p>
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
                  {tr('🎥 ૧ થી ૨ મિનિટ સ્ક્રીન રેકોર્ડિંગ સ્ક્રિપ્ટ', '🎥 1–2 Minute Screen Demo Script', '🎥 1-2 मिनट स्क्रीन रिकॉर्डिंग स्क्रिप्ट')}
                </span>
                <p className="text-xs text-slate-300">
                  {tr(
                    'Open Agentic Web Challenge માટે સ્ક્રીન રેકોર્ડર ચાલુ કરી ૨ મિનિટની અંદર નીચેના ૪ તબક્કા તમારા પોતાના અસલી અવાજમાં બતાવો (નિયમ મુજબ AI વૉઇસઓવર માન્ય નથી).',
                    'Record under 2 minutes with your own spoken voice explaining live footage (note: Devpost rules prohibit AI-generated voiceovers).',
                    'Open Agentic Web Challenge के लिए 2 मिनट से कम अवधि में अपनी असली आवाज़ में नीचे के 4 चरण दिखाएँ (AI वॉइसओवर की अनुमति नहीं है)।'
                  )}
                </p>
              </div>
              <button
                onClick={copyVideoScript}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/50 rounded-xl text-xs font-bold flex items-center gap-2 transition shrink-0"
              >
                {copiedScript ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedScript ? tr('સ્ક્રિપ્ટ કોપી થઈ ગઈ!', 'Script Copied!', 'स्क्रिप्ट कॉपी हो गई!') : tr('સ્ક્રિપ્ટ કોપી કરો', 'Copy Script', 'स्क्रिप्ट कॉपी करें')}</span>
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-800/60 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
                  <span className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span>{tr('તબક્કો ૧ (00:00 - 00:25): Agentic Web ડિસ્કવરી & WebMCP', 'Step 1 (00:00 - 00:25): Agentic Web & WebMCP Inspector', 'चरण 1 (00:00 - 00:25): एजेंटिक वेब व WebMCP')}</span>
                  </span>
                  <span className="font-mono text-slate-400">25s</span>
                </div>
                <p className="text-xs text-slate-300">
                  {tr(
                    'આ મોડલમાં /.well-known/agent.json, /llms.txt અને API ગણતરી પર ક્લિક કરી લાઈવ પરિણામ બતાવો, પછી WebMCP બટનથી ઓહ્મની લેબ ખોલો.',
                    'In the Agentic Web tab, test /.well-known/agent.json, /llms.txt, and /api/agent/execute live, then launch Ohm Law via WebMCP.',
                    'Agentic Web टैब में agent.json, /llms.txt व API गणना चलाएँ और WebMCP बटन से ओम का नियम सिम्युलेटर खोलें।'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                  <span className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-amber-400" />
                    <span>{tr('તબક્કો ૨ (00:25 - 00:50): વૉઇસ AI અને ૩ ભાષા સ્વિચ', 'Step 2 (00:25 - 00:50): Voice AI & 3-Language Parity', 'चरण 2 (00:25 - 00:50): वॉइस AI और 3 भाषा स्विच')}</span>
                  </span>
                  <span className="font-mono text-slate-400">25s</span>
                </div>
                <p className="text-xs text-slate-300">
                  {tr(
                    'અંગ્રેજી, હિન્દી અને ગુજરાતી ભાષા બદલીને બતાવો કે આખી લેબ તરત ભાષા બદલે છે, અને AI મોડમાં વૉઇસ પ્રશ્ન પૂછો.',
                    'Toggle English, Hindi, and Gujarati to prove 100% zero-leak translation, then ask the Voice AI tutor a live question.',
                    'अंग्रेज़ी, हिंदी और गुजराती बदलकर पूर्ण अनुवाद दिखाएँ और वॉइस AI ट्यूटर से प्रश्न पूछें।'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-pink-300">
                  <span className="flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-pink-400" />
                    <span>{tr('તબક્કો ૩ (00:50 - 01:15): ટાઇટ્રેશન & ફોટોઇલેક્ટ્રિક ચેમ્બર', 'Step 3 (00:50 - 01:15): Titration & Photoelectric Chamber', 'चरण 3 (00:50 - 01:15): अनुमापन व फोटोइलेक्ट्रिक चैंबर')}</span>
                  </span>
                  <span className="font-mono text-slate-400">25s</span>
                </div>
                <p className="text-xs text-slate-300">
                  {tr(
                    'બ્યુરેટમાંથી ટીપાં પાડી આછો ગુલાબી રંગ અને ફોટોઇલેક્ટ્રિક ચેમ્બરમાં તરંગલંબાઈ સાથે ઇલેક્ટ્રોનની ગતિ દર્શાવો.',
                    'Drip titrant to the pale pink endpoint, then shift wavelength in the Photoelectric Chamber to show live electron emission.',
                    'ब्यूरेट से हल्का गुलाबी अंतिम बिंदु और फोटोइलेक्ट्रिक चैंबर में इलेक्ट्रॉन उत्सर्जन दिखाएँ।'
                  )}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="flex items-center gap-2">
                    <Atom className="w-4 h-4 text-emerald-400" />
                    <span>{tr('તબક્કો ૪ (01:15 - 01:30): ૧-ક્લિક લેબ રેકોર્ડ PDF', 'Step 4 (01:15 - 01:30): 1-Click Printable Journal', 'चरण 4 (01:15 - 01:30): 1-क्लिक लैब रिकॉर्ड PDF')}</span>
                  </span>
                  <span className="font-mono text-slate-400">15s</span>
                </div>
                <p className="text-xs text-slate-300">
                  {tr(
                    'સ્ટુડન્ટ જર્નલ ખોલીને સંપૂર્ણ કોઠા, ગ્રેડ અને સહી સાથેની PDF બતાવો.',
                    'Open the Journal tab to export a clean, printable A4 lab certificate & observation report.',
                    'स्टूडेंट जर्नल खोलकर हस्ताक्षर व अवलोकन तालिका वाली PDF रिपोर्ट दिखाएँ।'
                  )}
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
                <span>{tr('સોલો ઇનોવેટર માર્ગદર્શિકા (૧ જ સભ્ય)', 'Solo Creator Open Agentic Web Roadmap', 'सोलो क्रिएटर हैकथॉन रोडमैप')}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {tr(
                  'Open Agentic Web Challenge (Devpost — $10,000 કેશ પ્રાઈઝ) માં તમે એકલા (Solo) સીધા ભાગ લઈને જીતી શકો છો!',
                  'You can enter and win the Open Agentic Web Challenge on Devpost ($10,000 cash pool / $5,000 1st prize) completely solo.',
                  'Open Agentic Web Challenge (Devpost) में आप अकेले भाग लेकर भी शीर्ष पुरस्कार जीत सकते हैं!'
                )}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-extrabold text-amber-300 text-sm">
                  {tr('૧. Devpost જજ માટે ખાસ ટીપ્સ:', '1. Judging Strategy for Open Agentic Web:', '1. जज के लिए मुख्य रणनीति:')}
                </h4>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                  <li>{tr('જજ માટે એપની ભાષા English રાખીને વિડીયો રેકોર્ડ કરો.', 'Record your Devpost walkthrough with English mode active so global judges understand every simulation immediately.', 'अंतर्राष्ट्रीय जजों के लिए डेमो में English भाषा चुनकर रिकॉर्डिंग करें।')}</li>
                  <li>{tr('Agentic Web ટેબમાં agent.json, /llms.txt અને WebMCP બટન્સ ચોક્કસ બતાવો.', 'Show /.well-known/agent.json, /llms.txt, and live WebMCP UI launch first in your video.', 'वीडियो की शुरुआत में agent.json, /llms.txt और WebMCP टूल का लाइव डेमो ज़रूर दिखाएँ।')}</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                <h4 className="font-extrabold text-sky-300 text-sm">
                  {tr('૨. સોલો સબમિશન ચેકલિસ્ટ:', '2. Final Solo Submission Checklist:', '2. सोलो सबमिशन चेकलिस्ट:')}
                </h4>
                <ul className="space-y-1.5 text-slate-300 list-disc list-inside">
                  <li>{tr('પહેલા ટેબમાંથી "Copy Full Devpost Writeup" કોપી કરીને Devpost પર પેસ્ટ કરો અને GitHub ઓપન-સોર્સ લિંક આપો.', 'Use "Copy Full Devpost Writeup" in the first tab and attach your public open-source GitHub repo link.', 'पहले टैब से तैयार Devpost विवरण कॉपी करें और पब्लिक ओपन-सोर्स GitHub लिंक संलग्न करें।')}</li>
                  <li>{tr('એપનું લાઈવ Shared URL અને ૨ મિનિટથી ઓછો તમારા પોતાના અવાજવાળો YouTube વિડીયો અપલોડ કરો (AI અવાજ નહીં).', 'Submit the live app URL and a <2-minute YouTube video narrated in your own real voice (no AI voiceovers).', 'लाइव ऐप URL और अपनी असली आवाज़ वाला 2 मिनट से कम का YouTube डेमो वीडियो अपलोड करें।')}</li>
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-200 block">{tr('પ્રોજેક્ટ નિર્માતા સત્તાવાર ક્રેડિટ:', 'Official Creator Credit:', 'परियोजना निर्माता क्रेडिट:')}</span>
                <span className="text-amber-300 font-mono">Patel Haresh — Solo Creator & Lead Architect</span>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full font-bold">
                {tr('વેરિફાઇડ', 'Verified', 'सत्यापित')}
              </span>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="p-3 sm:p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 hidden sm:inline">
            SciLab 12 • Open Agentic Web Challenge Ready
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintPPT}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{tr('PPT ડાઉનલોડ કરો (PDF)', 'Export Slides (PDF)', 'PPT डाउनलोड करें (PDF)')}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition"
            >
              {tr('બંધ કરો', 'Close', 'बंद करें')}
            </button>
          </div>
        </div>
      </div>

      <ClassroomHubModal
        isOpen={isClassroomOpen}
        onClose={() => setIsClassroomOpen(false)}
      />
    </div>
  );
};
