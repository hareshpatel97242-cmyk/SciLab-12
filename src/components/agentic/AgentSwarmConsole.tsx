/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Play,
  CheckCircle2,
  XCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Atom,
  Calculator,
  BookMarked,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { executeWebMcpTool } from '../../lib/webMcpBridge';

export interface OrchestratorStep {
  stepIndex: number;
  agentName: string;
  actionLabel: string;
  toolName: string;
  status: 'Pending' | 'Running' | 'Verified' | 'Failed';
  durationMs: number;
  inputPayload: Record<string, any>;
  outputPayload: Record<string, any>;
}

export interface BrowserQueuedAction {
  tool: string;
  args: Record<string, any>;
  label: string;
}

export interface OrchestrationResponse {
  success: boolean;
  missionId: string;
  goal: string;
  language: 'en' | 'hi' | 'gu';
  plannerMode: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite' | 'deterministic_fallback';
  plannerModel: string;
  plannerNotice?: string;
  summary: {
    practicalId: string;
    practicalTitle: string;
    subject: 'physics' | 'chemistry';
    explanation: string;
    verifiedCalculation: Record<string, any>;
    colorReaction?: {
      name: string;
      initialColor: string;
      finalColor: string;
      equation: string;
    };
    journalNote: string;
  };
  steps: OrchestratorStep[];
  browserActions: BrowserQueuedAction[];
  totalDurationMs: number;
}

interface AgentSwarmConsoleProps {
  onNavigateAway?: () => void;
  compact?: boolean;
}

const DEFAULT_PENDING_STEPS: OrchestratorStep[] = [
  {
    stepIndex: 1,
    agentName: 'SciLab_Front_Coordinator',
    actionLabel: 'Parse intent, select specialist & assign tools',
    toolName: 'run_agent_workflow',
    status: 'Pending',
    durationMs: 0,
    inputPayload: {},
    outputPayload: {},
  },
  {
    stepIndex: 2,
    agentName: 'Physics_Simulator_Agent',
    actionLabel: 'Fetch laboratory protocol & reaction rules',
    toolName: 'get_practical_protocol',
    status: 'Pending',
    durationMs: 0,
    inputPayload: {},
    outputPayload: {},
  },
  {
    stepIndex: 3,
    agentName: 'Calculation_Verifier_Agent',
    actionLabel: 'Compute verified SI-unit result deterministically',
    toolName: 'calculate_lab_reading',
    status: 'Pending',
    durationMs: 0,
    inputPayload: {},
    outputPayload: {},
  },
  {
    stepIndex: 4,
    agentName: 'Journal_Scribe_Agent',
    actionLabel: 'Persist Student Journal note & build WebMCP queue',
    toolName: 'record_verified_note',
    status: 'Pending',
    durationMs: 0,
    inputPayload: {},
    outputPayload: {},
  },
];

export const AgentSwarmConsole: React.FC<AgentSwarmConsoleProps> = ({
  onNavigateAway,
  compact = false,
}) => {
  const { language } = useLanguage();
  const tr = (gu: string, en: string, hi: string) =>
    language === 'en' ? en : language === 'hi' ? hi : gu;

  const presets = [
    {
      id: 'ohms_preset',
      label: tr('ઓહ્મ નિયમ + જર્નલ', "Ohm's Law + Log", 'ओम नियम + जर्नल'),
      goal: tr(
        'V = 3.6V અને I = 0.45A માટે ઓહ્મના નિયમની ગણતરી વેરિફાય કરો અને જર્નલમાં નોંધો',
        "Verify Ohm's Law resistance for V = 3.6V and I = 0.45A and log into Student Journal",
        'V = 3.6V और I = 0.45A के लिए ओम के नियम की गणना सत्यापित करें और जर्नल में सहेजें'
      ),
    },
    {
      id: 'redox_preset',
      label: tr('KMnO4 રેડોક્ષ + રંગ', 'KMnO4 Redox + Color', 'KMnO4 रेडॉक्स + रंग'),
      goal: tr(
        '0.05M મોહર ક્ષાર અને 12.5mL KMnO4 રેડોક્ષ ટાઇટ્રેશન, રંગ પરિવર્તન અને મોલારિટી ચકાસો',
        "Run 0.05M Mohr's Salt vs 12.5mL KMnO4 redox titration, verify color transition, and compute molarity",
        '0.05M मोहर लवण व 12.5mL KMnO4 रेडॉक्स अनुमापन की मोलरता और रंग परिवर्तन सत्यापित करें'
      ),
    },
    {
      id: 'prism_preset',
      label: tr('પ્રિઝમ વક્રીભવનાંક', 'Prism Optics Verify', 'प्रिज्म अपवर्तनांक'),
      goal: tr(
        '60 ડિગ્રી પ્રિઝમ અને 38 ડિગ્રી લઘુત્તમ વિચલન માટે વક્રીભવનાંક ગણો અને લેબ તૈયાર કરો',
        'Calculate refractive index for a 60 degree prism with 38 degree minimum deviation and open simulator',
        '60 डिग्री प्रिज्म और 38 डिग्री न्यूनतम विचलन का अपवर्तनांक निकालें और सिम्युलेटर तैयार करें'
      ),
    },
  ];

  const [goalInput, setGoalInput] = useState<string>(presets[0].goal);
  const [autoNavigateUi, setAutoNavigateUi] = useState<boolean>(false);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [steps, setSteps] = useState<OrchestratorStep[]>(DEFAULT_PENDING_STEPS);
  const [result, setResult] = useState<OrchestrationResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [noteSaved, setNoteSaved] = useState<boolean>(false);
  const [executedBrowserLog, setExecutedBrowserLog] = useState<string[]>([]);

  const executeQueuedBrowserActions = async (data: OrchestrationResponse, navigate: boolean) => {
    const logMessages: string[] = [];
    for (const action of data.browserActions || []) {
      if (action.tool === 'record_verified_note') {
        const out = await executeWebMcpTool('record_verified_note', action.args);
        if (out?.saved) {
          setNoteSaved(true);
          logMessages.push(`record_verified_note -> ${action.args.practicalId}`);
        }
      } else if (action.tool === 'switch_app_language') {
        await executeWebMcpTool('switch_app_language', action.args);
        logMessages.push(`switch_app_language -> ${action.args.language}`);
      }
    }

    if (navigate) {
      const simOrNav = (data.browserActions || []).find(
        (a) =>
          a.tool === 'open_practical_simulator' ||
          a.tool === 'open_practical_guide' ||
          a.tool === 'open_student_journal'
      );
      const apparatusControl = (data.browserActions || []).find(
        (a) => a.tool === 'control_physics_circuit' || a.tool === 'control_titration_bench'
      );
      if (apparatusControl) {
        await executeWebMcpTool(apparatusControl.tool, apparatusControl.args);
        logMessages.push(`${apparatusControl.tool} -> queued`);
      }
      if (simOrNav) {
        await executeWebMcpTool(simOrNav.tool, simOrNav.args);
        logMessages.push(`${simOrNav.tool} -> executed`);
        setExecutedBrowserLog(logMessages);
        onNavigateAway?.();
        return true;
      }
    }

    setExecutedBrowserLog(logMessages);
    return false;
  };

  const handleRunMission = async (overrideGoal?: string) => {
    const activeGoal = (overrideGoal ?? goalInput).trim();
    if (!activeGoal || isRunning) return;

    if (overrideGoal) setGoalInput(overrideGoal);
    setErrorMsg(null);
    setResult(null);
    setNoteSaved(false);
    setExecutedBrowserLog([]);
    setExpandedStep(null);
    setIsRunning(true);

    setSteps(
      DEFAULT_PENDING_STEPS.map((s, idx) => ({
        ...s,
        status: idx === 0 ? 'Running' : 'Pending',
        durationMs: 0,
        inputPayload: idx === 0 ? { goal: activeGoal, language } : {},
        outputPayload: {},
      }))
    );

    try {
      const response = await fetch('/api/agent/orchestrate-stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: activeGoal,
          language,
          autoExecuteBrowser: autoNavigateUi,
        }),
      });

      let finalPayload: OrchestrationResponse | null = null;

      if (response.ok && response.body && response.headers.get('content-type')?.includes('text/event-stream')) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() || '';

          for (const block of blocks) {
            const lines = block.split('\n');
            let eventName = 'message';
            let dataStr = '';
            for (const line of lines) {
              if (line.startsWith('event:')) eventName = line.slice(6).trim();
              else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
            }
            if (!dataStr) continue;
            const parsed = JSON.parse(dataStr);

            if (eventName === 'step_start') {
              setSteps((prev) =>
                prev.map((s) =>
                  s.stepIndex === parsed.stepIndex
                    ? {
                        ...s,
                        agentName: parsed.agentName || s.agentName,
                        actionLabel: parsed.actionLabel || s.actionLabel,
                        toolName: parsed.toolName || s.toolName,
                        inputPayload: parsed.inputPayload || s.inputPayload,
                        status: 'Running',
                      }
                    : s
                )
              );
            } else if (eventName === 'step_done') {
              setSteps((prev) =>
                prev.map((s) => (s.stepIndex === parsed.stepIndex ? parsed : s))
              );
            } else if (eventName === 'complete') {
              finalPayload = parsed as OrchestrationResponse;
            } else if (eventName === 'error') {
              throw new Error(parsed?.error || 'SSE stream error');
            }
          }
        }
      } else {
        // Fallback to standard JSON endpoint if SSE is unavailable
        const fallbackRes = await fetch('/api/agent/orchestrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            goal: activeGoal,
            language,
            autoExecuteBrowser: autoNavigateUi,
          }),
        });
        finalPayload = await fallbackRes.json();
        if (finalPayload?.steps) setSteps(finalPayload.steps);
      }

      if (!finalPayload || !finalPayload.success) {
        throw new Error((finalPayload as any)?.error || 'Orchestrator request failed');
      }

      setSteps(finalPayload.steps);
      setResult(finalPayload);
      await executeQueuedBrowserActions(finalPayload, autoNavigateUi);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to run multi-agent swarm workflow.');
      setSteps((prev) =>
        prev.map((s) => (s.status === 'Running' ? { ...s, status: 'Failed' } : s))
      );
    } finally {
      setIsRunning(false);
    }
  };

  const handleTriggerWebMcpAction = async (
    tool: 'open_practical_simulator' | 'open_practical_guide' | 'open_student_journal' | 'autopilot_apparatus'
  ) => {
    if (!result) return;
    if (tool === 'open_student_journal') {
      await executeWebMcpTool('open_student_journal', {});
    } else if (tool === 'open_practical_guide') {
      await executeWebMcpTool('open_practical_guide', {
        practicalId: result.summary.practicalId,
        subTab: 'guide',
      });
    } else if (tool === 'autopilot_apparatus') {
      const apparatusControl = (result.browserActions || []).find(
        (a) => a.tool === 'control_physics_circuit' || a.tool === 'control_titration_bench'
      );
      if (apparatusControl) {
        await executeWebMcpTool(apparatusControl.tool, apparatusControl.args);
      } else if (result.summary.subject === 'chemistry') {
        await executeWebMcpTool('control_titration_bench', { action: 'titrate_to_endpoint', recordTrial: true });
      } else {
        await executeWebMcpTool('control_physics_circuit', { action: 'run_full_demo', targetVoltage: 6 });
      }
      await executeWebMcpTool('open_practical_simulator', {
        experimentId: result.summary.practicalId,
      });
    } else {
      await executeWebMcpTool('open_practical_simulator', {
        experimentId: result.summary.practicalId,
      });
    }
    onNavigateAway?.();
  };

  const getAgentIcon = (agentName: string) => {
    if (agentName === 'SciLab_Front_Coordinator') return <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />;
    if (agentName === 'Calculation_Verifier_Agent') return <Calculator className="w-4 h-4 text-emerald-400 shrink-0" />;
    if (agentName === 'Journal_Scribe_Agent') return <BookMarked className="w-4 h-4 text-cyan-300 shrink-0" />;
    return <Atom className="w-4 h-4 text-sky-400 shrink-0" />;
  };

  return (
    <div className={`bg-[#020617] border border-slate-800 rounded-2xl ${compact ? 'p-3.5' : 'p-4 sm:p-5'} space-y-4`}>
      {/* Console Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="text-sm font-bold text-slate-100 tracking-tight">
              {tr(
                'ઓટોનોમસ 4-એજન્ટ STEM સ્વોર્મ & WebMCP ઓટોપાઇલટ',
                'Autonomous 4-Agent STEM Swarm & WebMCP Autopilot',
                'ऑटोनॉमस 4-एजेंट STEM स्वार्म एवं WebMCP ऑटोपायलट'
              )}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {tr(
              'કોઈપણ પ્રયોગ લક્ષ્ય આપો — 4 AI એજન્ટ્સ ક્રમબદ્ધ રીતે ગણતરી વેરિફાય કરશે, જર્નલમાં નોંધશે અને લાઈવ લેબ ચલાવશે.',
              'Issue a lab goal — Coordinator routes domain agents, verifies deterministic SI math, logs Student Journal, and dispatches WebMCP.',
              'कोई भी प्रयोग लक्ष्य दें — 4 AI एजेंट्स चरणबद्ध SI गणना सत्यापित करेंगे, जर्नल में सहेजेंगे और लाइव लैब चलाएंगे।'
            )}
          </p>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-cyan-400 border border-slate-800 bg-[#0F172A] px-2.5 py-1 rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center">
          SSE /api/agent/orchestrate-stream
        </span>
      </div>

      {/* 1-Click Judge Mission Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-400 mr-1">
          {tr('૧-ક્લિક મિશન:', 'Quick Missions:', '1-क्लिक मिशन:')}
        </span>
        {presets.map((preset) => (
          <button
            key={preset.id}
            type="button"
            disabled={isRunning}
            onClick={() => handleRunMission(preset.goal)}
            className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/60 text-xs font-medium text-slate-200 transition whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Mission Goal Input & Run Controls */}
      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRunMission();
            }}
            placeholder={tr(
              'અંગ્રેજી, હિન્દી કે ગુજરાતીમાં પ્રયોગનું લક્ષ્ય લખો...',
              'Describe a Physics or Chemistry lab task in English, Hindi, or Gujarati...',
              'अंग्रेज़ी, हिंदी या गुजराती में प्रयोग का लक्ष्य लिखें...'
            )}
            className="flex-1 bg-[#0F172A] border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition"
          />
          <button
            type="button"
            disabled={isRunning || !goalInput.trim()}
            onClick={() => handleRunMission()}
            className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>
              {isRunning
                ? tr('ચાલુ છે...', 'Running...', 'चल रहा है...')
                : tr('સ્વોર્મ ચલાવો', 'Run Swarm', 'स्वार्म चलाएँ')}
            </span>
          </button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoNavigateUi}
            onChange={(e) => setAutoNavigateUi(e.target.checked)}
            className="rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
          />
          <span>
            {tr(
              'પૂર્ણ થયા બાદ તરત જ લાઈવ સિમ્યુલેટર/જર્નલ WebMCP દ્વારા ખોલો',
              'Auto-navigate browser into live simulator via WebMCP upon completion',
              'पूर्ण होने पर तुरंत WebMCP से लाइव सिम्युलेटर/जर्नल खोलें'
            )}
          </span>
        </label>
      </div>

      {/* Error State Banner */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Fallback Notice */}
      {result?.plannerNotice && (
        <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-800/70 text-amber-200 text-[11px] flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{result.plannerNotice}</span>
        </div>
      )}

      {/* 4-Agent Sequential Handoff Telemetry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {steps.map((step) => {
          const isVerified = step.status === 'Verified';
          const isStepRunning = step.status === 'Running';
          const isFailed = step.status === 'Failed';
          const isExpanded = expandedStep === step.stepIndex;

          return (
            <div
              key={step.stepIndex}
              className={`rounded-xl border p-3 transition ${
                isVerified
                  ? 'bg-[#0F172A] border-emerald-700/70'
                  : isStepRunning
                  ? 'bg-[#0F172A] border-cyan-500'
                  : isFailed
                  ? 'bg-[#0F172A] border-rose-700'
                  : 'bg-[#0F172A]/60 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  {getAgentIcon(step.agentName)}
                  <span className="text-[11px] font-bold text-slate-100 truncate">
                    {step.agentName.replace(/_/g, ' ')}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono tabular-nums font-semibold whitespace-nowrap shrink-0 ${
                    isVerified
                      ? 'text-emerald-400'
                      : isStepRunning
                      ? 'text-cyan-400'
                      : isFailed
                      ? 'text-rose-400'
                      : 'text-slate-500'
                  }`}
                >
                  {step.status}
                </span>
              </div>

              <p className="text-[11px] text-slate-400 leading-snug mb-2 min-h-[30px]">
                {step.actionLabel}
              </p>

              <div className="flex items-center justify-between border-t border-slate-800 pt-2 text-[10px] font-mono tabular-nums">
                <span className="text-cyan-400 truncate max-w-[130px]">{step.toolName}</span>
                <span className="text-slate-400">
                  {step.durationMs > 0 ? `${step.durationMs}ms` : '--'}
                </span>
              </div>

              {result && (
                <button
                  type="button"
                  onClick={() => setExpandedStep(isExpanded ? null : step.stepIndex)}
                  className="mt-2 w-full flex items-center justify-between text-[10px] font-mono text-slate-400 hover:text-cyan-300 pt-1.5 border-t border-slate-800/80 cursor-pointer"
                >
                  <span>{isExpanded ? 'Hide JSON' : 'Inspect JSON'}</span>
                  {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              )}

              {isExpanded && result && (
                <pre className="mt-2 p-2 rounded-lg bg-[#020617] border border-slate-800 text-[10px] font-mono text-slate-300 max-h-36 overflow-auto whitespace-pre-wrap break-words">
                  {JSON.stringify({ input: step.inputPayload, output: step.outputPayload }, null, 2)}
                </pre>
              )}
            </div>
          );
        })}
      </div>

      {/* Verified Summary Telemetry Strip & Live WebMCP Actions */}
      {result && (
        <div className="rounded-xl bg-[#0F172A] border border-emerald-700/60 p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="text-xs font-bold text-slate-100 truncate">
                {result.summary.practicalTitle}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-slate-400 whitespace-nowrap shrink-0">
              <span>{result.plannerModel}</span>
              <span>·</span>
              <span className="text-emerald-400">{result.totalDurationMs}ms</span>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">{result.summary.explanation}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px]">
            <div className="p-2.5 rounded-lg bg-[#020617] border border-slate-800 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {tr('વેરિફાઇડ SI ગણતરી', 'Verified Deterministic Result', 'सत्यापित SI गणना')}
              </span>
              <div className="font-mono tabular-nums text-emerald-300 break-words">
                {Object.entries(result.summary.verifiedCalculation)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-[#020617] border border-slate-800 space-y-1">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                {tr('સ્ટુડન્ટ જર્નલ રેકોર્ડ', 'Student Journal Status', 'स्टूडेंट जर्नल स्थिति')}
              </span>
              <div className="text-cyan-300 truncate">
                {noteSaved
                  ? tr('જર્નલમાં સફળતાપૂર્વક સેવ થયું', 'Saved to Student Journal via WebMCP', 'WebMCP से जर्नल में सहेजा गया')
                  : result.summary.journalNote}
              </div>
              {executedBrowserLog.length > 0 && (
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  {executedBrowserLog.join(' · ')}
                </div>
              )}
            </div>
          </div>

          {/* 1-Click WebMCP UI Replay & Live Apparatus Autopilot Buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {(result.summary.practicalId === 'ohms_law' ||
              result.summary.practicalId === 'titration_acid_base' ||
              result.summary.practicalId === 'redox_titration_mohr' ||
              result.summary.practicalId === 'redox_titration_oxalic') && (
              <button
                type="button"
                onClick={() => handleTriggerWebMcpAction('autopilot_apparatus')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{tr('ઓટોપાઇલટ લાઈવ ઉપકરણો ચલાવો', 'Autopilot Live Apparatus', 'लाइव उपकरण ऑटोपायलट चलाएँ')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleTriggerWebMcpAction('open_practical_simulator')}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{tr('WebMCP થી સિમ્યુલેટર ખોલો', 'Open Simulator via WebMCP', 'WebMCP से सिम्युलेटर खोलें')}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTriggerWebMcpAction('open_student_journal')}
              className="px-3 py-1.5 rounded-lg bg-[#020617] hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookMarked className="w-3.5 h-3.5 text-emerald-400" />
              <span>{tr('જર્નલ જુઓ', 'Inspect Student Journal', 'स्टूडेंट जर्नल देखें')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
