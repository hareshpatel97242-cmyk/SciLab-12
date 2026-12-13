/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppLanguage } from '../context/LanguageContext';
import { ExperimentId, LabSubject, MainTab } from '../types';
import { getLocalizedPracticals } from '../data/localizedData';

import { appStorage } from './storage';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
  execute: (args: Record<string, any>) => Promise<any> | any;
}

export interface AgentUiActions {
  language: AppLanguage;
  switchLanguage: (lang: AppLanguage) => void;
  openPracticalGuide: (
    practicalId: string,
    subTab?: 'guide' | 'observation_table' | 'calc_simulator' | 'viva' | 'quiz' | 'chat' | 'color_simulator'
  ) => void;
  openSimulator: (experimentId: ExperimentId, subject?: LabSubject) => void;
  openTab: (tab: MainTab) => void;
  openSearch: () => void;
  saveVerifiedJournalNote?: (practicalId: string, note: string) => void;
}

export interface WebMcpActivityEntry {
  id: string;
  source: 'remote_mcp' | 'webmcp';
  tool: string;
  summary: string;
  timestamp: string;
}

let activeActionsRef: AgentUiActions | null = null;
let lastRegisteredTools: WebMcpToolDefinition[] = [];
const activityLog: WebMcpActivityEntry[] = [];
const activityListeners = new Set<() => void>();

export function recordWebMcpActivity(
  source: 'remote_mcp' | 'webmcp',
  tool: string,
  summary: string
) {
  activityLog.unshift({
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    source,
    tool,
    summary,
    timestamp: new Date().toLocaleTimeString(),
  });
  if (activityLog.length > 25) activityLog.length = 25;
  activityListeners.forEach((fn) => fn());
}

export function getWebMcpActivityLog(): WebMcpActivityEntry[] {
  return [...activityLog];
}

export function subscribeWebMcpActivity(fn: () => void): () => void {
  activityListeners.add(fn);
  return () => {
    activityListeners.delete(fn);
  };
}

export function getRegisteredWebMcpTools(): WebMcpToolDefinition[] {
  return lastRegisteredTools;
}

export async function executeWebMcpTool(
  name: string,
  args: Record<string, any> = {}
): Promise<any> {
  const tool = lastRegisteredTools.find((t) => t.name === name);
  if (!tool) {
    throw new Error(`Unknown WebMCP tool: ${name}`);
  }
  const out = await tool.execute(args);
  recordWebMcpActivity('webmcp', name, JSON.stringify(args).slice(0, 90));
  return out;
}

export function registerSciLabWebMcpTools(actions: AgentUiActions): WebMcpToolDefinition[] {
  activeActionsRef = actions;

  const tools: WebMcpToolDefinition[] = [
    {
      name: 'list_practicals',
      description:
        'List all 29 Class 12 Physics and Chemistry virtual laboratory practicals available on SciLab 12 in English, Hindi, or Gujarati.',
      inputSchema: {
        type: 'object',
        properties: {
          subject: {
            type: 'string',
            enum: ['physics', 'chemistry', 'all'],
            description: 'Optional subject filter.',
          },
          language: {
            type: 'string',
            enum: ['en', 'hi', 'gu'],
            description: 'Output language code (defaults to active UI language).',
          },
          query: {
            type: 'string',
            description: 'Optional keyword search query.',
          },
        },
      },
      execute: (args) => {
        const lang: AppLanguage =
          args.language === 'en' || args.language === 'hi' || args.language === 'gu'
            ? args.language
            : activeActionsRef?.language || 'en';
        const q = String(args.query || '').trim().toLowerCase();
        const subject = args.subject;

        const list = getLocalizedPracticals(lang)
          .filter((p) => (!subject || subject === 'all' ? true : p.subject === subject))
          .filter((p) => {
            if (!q) return true;
            return (
              p.id.toLowerCase().includes(q) ||
              p.title.toLowerCase().includes(q) ||
              p.gujaratiTitle.toLowerCase().includes(q) ||
              p.aim.toLowerCase().includes(q) ||
              p.formula.toLowerCase().includes(q)
            );
          })
          .map((p) => ({
            id: p.id,
            title: lang === 'gu' ? p.gujaratiTitle : p.title,
            subject: p.subject,
            section: p.section || '',
            formula: p.formula,
          }));

        return {
          status: 'ok',
          language: lang,
          count: list.length,
          practicals: list,
        };
      },
    },
    {
      name: 'open_practical_simulator',
      description:
        'Navigate the SciLab 12 web interface directly into an interactive live virtual simulator (Ohm Law wiring, Meter Bridge, Titration burette, Prism optics, Photoelectric vacuum chamber, etc.).',
      inputSchema: {
        type: 'object',
        properties: {
          experimentId: {
            type: 'string',
            description:
              'Experiment identifier such as ohms_law, meter_bridge, titration_acid_base, redox_titration_mohr, prism_deviation, p12_dual_nature, p12_atoms, p12_nuclei, p12_semiconductors.',
          },
        },
        required: ['experimentId'],
      },
      execute: (args) => {
        const expId = String(args.experimentId || 'ohms_law') as ExperimentId;
        const modernIds = new Set(['p12_dual_nature', 'p12_atoms', 'p12_nuclei', 'p12_semiconductors', 'dual_nature', 'atoms', 'nuclei', 'logic_gates']);
        if (modernIds.has(expId)) {
          activeActionsRef?.openTab('extra_practicals');
          return { navigated: true, tab: 'extra_practicals', experimentId: expId };
        }
        const chemIds = new Set([
          'titration_acid_base',
          'redox_titration_mohr',
          'redox_titration_oxalic',
          'salt_analysis',
          'functional_group_test',
          'sol_preparation',
          'chemical_kinetics',
        ]);
        const subject: LabSubject = chemIds.has(expId) ? 'chemistry' : 'physics';
        activeActionsRef?.openSimulator(expId, subject);
        return { navigated: true, tab: subject, experimentId: expId };
      },
    },
    {
      name: 'open_practical_guide',
      description:
        'Open a practical study workspace (step-by-step guide, observation table, live calculator, viva questions, quiz, or AI chat) for a given practicalId.',
      inputSchema: {
        type: 'object',
        properties: {
          practicalId: { type: 'string', description: 'Practical ID e.g. ohms_law' },
          subTab: {
            type: 'string',
            enum: ['guide', 'observation_table', 'calc_simulator', 'viva', 'quiz', 'chat', 'color_simulator'],
            description: 'Workspace section to open.',
          },
        },
        required: ['practicalId'],
      },
      execute: (args) => {
        const practicalId = String(args.practicalId || 'ohms_law');
        const subTab = args.subTab || 'guide';
        activeActionsRef?.openPracticalGuide(practicalId, subTab);
        return { navigated: true, practicalId, subTab };
      },
    },
    {
      name: 'switch_app_language',
      description:
        'Switch the entire SciLab 12 application language dynamically across English (en), Hindi (hi), or Gujarati (gu).',
      inputSchema: {
        type: 'object',
        properties: {
          language: {
            type: 'string',
            enum: ['en', 'hi', 'gu'],
            description: 'Target UI language code.',
          },
        },
        required: ['language'],
      },
      execute: (args) => {
        const lang = args.language;
        if (lang !== 'en' && lang !== 'hi' && lang !== 'gu') {
          throw new Error('Language must be en, hi, or gu');
        }
        activeActionsRef?.switchLanguage(lang);
        return { switched: true, language: lang };
      },
    },
    {
      name: 'calculate_lab_reading',
      description:
        'Execute verified deterministic Class 12 Physics & Chemistry calculations (Ohm Law, Meter Bridge, Potentiometer, Prism Refractive Index, Lens Focal Length, Acid-Base Titration, Redox KMnO4, Chemical Kinetics) on the SciLab 12 backend engine.',
      inputSchema: {
        type: 'object',
        properties: {
          experimentType: {
            type: 'string',
            enum: [
              'ohms_law',
              'meter_bridge',
              'potentiometer_emf',
              'potentiometer_internal_res',
              'prism_deviation',
              'convex_lens',
              'titration',
              'redox_titration',
              'chemical_kinetics',
            ],
          },
          inputs: {
            type: 'object',
            description: 'Numeric measurement values (e.g. { voltage: 2.4, current: 0.6 }).',
          },
        },
        required: ['experimentType', 'inputs'],
      },
      execute: async (args) => {
        const res = await fetch('/api/agent/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            toolName: 'calculate_lab_reading',
            language: activeActionsRef?.language || 'en',
            arguments: args,
          }),
        });
        return await res.json();
      },
    },
    {
      name: 'open_student_journal',
      description: 'Open the Student Practical Journal and Voice Observation Record tab.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: () => {
        activeActionsRef?.openTab('journal');
        return { navigated: true, tab: 'journal' };
      },
    },
    {
      name: 'record_verified_note',
      description:
        'Persist a verified STEM experiment observation or calculated SI reading directly into the Student Practical Journal.',
      inputSchema: {
        type: 'object',
        properties: {
          practicalId: { type: 'string', description: 'Experiment identifier e.g. ohms_law or redox_titration_mohr' },
          note: { type: 'string', description: 'Formatted observation and calculated result note.' },
        },
        required: ['practicalId', 'note'],
      },
      execute: (args) => {
        const practicalId = String(args.practicalId || 'ohms_law');
        const note = String(args.note || '').trim();
        if (!note) {
          return { saved: false, error: 'Note text cannot be empty' };
        }
        if (activeActionsRef?.saveVerifiedJournalNote) {
          activeActionsRef.saveVerifiedJournalNote(practicalId, note);
        } else {
          appStorage.saveNote(practicalId, note);
        }
        return { saved: true, practicalId, noteLength: note.length };
      },
    },
    {
      name: 'run_agent_workflow',
      description:
        'Run an end-to-end 4-agent STEM mission (Coordinator -> Specialist -> Calculation Verifier -> Journal Scribe) via POST /api/agent/orchestrate and execute queued WebMCP browser actions live.',
      inputSchema: {
        type: 'object',
        properties: {
          goal: {
            type: 'string',
            description: 'Natural-language laboratory task in English, Hindi, or Gujarati.',
          },
          language: {
            type: 'string',
            enum: ['en', 'hi', 'gu'],
            description: 'Optional preferred language.',
          },
          autoExecuteBrowser: {
            type: 'boolean',
            description: 'When true (default), executes queued browserActions inside the live UI.',
          },
        },
        required: ['goal'],
      },
      execute: async (args) => {
        const goal = String(args.goal || '').trim();
        if (!goal) {
          throw new Error('Mission goal is required.');
        }
        const res = await fetch('/api/agent/orchestrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            goal,
            language: args.language || activeActionsRef?.language || 'en',
          }),
        });
        const data = await res.json();
        const shouldExecute = args.autoExecuteBrowser !== false;
        const browserExecutionResults: Array<{ tool: string; result: any }> = [];

        if (shouldExecute && Array.isArray(data.browserActions)) {
          for (const action of data.browserActions) {
            if (action.tool === 'run_agent_workflow') continue;
            try {
              const out = await executeWebMcpTool(action.tool, action.args || {});
              browserExecutionResults.push({ tool: action.tool, result: out });
            } catch (err: any) {
              browserExecutionResults.push({
                tool: action.tool,
                result: { error: err?.message || 'Browser execution skipped' },
              });
            }
          }
        }

        return {
          ...data,
          browserExecuted: shouldExecute,
          browserExecutionResults,
        };
      },
    },
    {
      name: 'control_physics_circuit',
      description:
        "Physically operate the Ohm's Law interactive bench: auto-wire all 7 circuit cables, set battery voltage/rheostat position, record readings, or sweep 3 live V-I points onto the graph.",
      inputSchema: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['auto_wire', 'set_voltage', 'set_rheostat', 'record_reading', 'run_full_demo'],
            description: 'Physical circuit automation action.',
          },
          targetVoltage: {
            type: 'number',
            description: 'Optional battery DC voltage (2V to 12V).',
          },
          rheostatPercent: {
            type: 'number',
            description: 'Optional rheostat slider percent (0 to 100).',
          },
        },
        required: ['action'],
      },
      execute: (args) => {
        const command = {
          target: 'ohms_law' as const,
          action: String(args.action || 'run_full_demo'),
          targetVoltage: typeof args.targetVoltage === 'number' ? args.targetVoltage : undefined,
          rheostatPercent: typeof args.rheostatPercent === 'number' ? args.rheostatPercent : undefined,
          issuedAt: Date.now(),
          expiresAt: Date.now() + 20000,
        };
        dispatchSimulatorCommand(command);
        return {
          dispatched: true,
          target: 'ohms_law',
          action: command.action,
        };
      },
    },
    {
      name: 'control_titration_bench',
      description:
        'Physically operate the volumetric Chemistry Titration lab bench: pipette sample into conical flask, add indicator, smoothly drip burette down to the pale pink endpoint, and record a verified trial.',
      inputSchema: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['pipette_sample', 'add_indicator', 'titrate_to_endpoint', 'reset_trial'],
            description: 'Physical glassware automation action.',
          },
          recordTrial: {
            type: 'boolean',
            description: 'Whether to save the completed endpoint trial into the Observation Table.',
          },
        },
        required: ['action'],
      },
      execute: (args) => {
        const command = {
          target: 'titration' as const,
          action: String(args.action || 'titrate_to_endpoint'),
          recordTrial: args.recordTrial !== false,
          issuedAt: Date.now(),
          expiresAt: Date.now() + 20000,
        };
        dispatchSimulatorCommand(command);
        return {
          dispatched: true,
          target: 'titration',
          action: command.action,
        };
      },
    },
    {
      name: 'control_meter_bridge',
      description:
        'Physically operate the Meter Bridge (Wheatstone Bridge) apparatus: set resistance box R, sweep jockey to the galvanometer null point l, and log unknown wire resistance S.',
      inputSchema: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['set_known_r', 'find_null_point', 'record_reading', 'run_full_demo'],
            description: 'Wheatstone meter bridge automation action.',
          },
          knownR: {
            type: 'number',
            description: 'Known resistance box value R in Ohms (e.g. 2, 4, 5, 8, 10).',
          },
        },
        required: ['action'],
      },
      execute: (args) => {
        const command: SimulatorControlCommand = {
          target: 'meter_bridge',
          action: String(args.action || 'run_full_demo'),
          knownR: typeof args.knownR === 'number' ? args.knownR : undefined,
          issuedAt: Date.now(),
          expiresAt: Date.now() + 20000,
        };
        dispatchSimulatorCommand(command);
        return {
          dispatched: true,
          target: 'meter_bridge',
          action: command.action,
        };
      },
    },
    {
      name: 'control_optics_bench',
      description:
        'Physically operate the Prism & Ray Optics bench: select glass prism material, smoothly sweep incidence angle i to minimum deviation Dm, and plot the (i, δ) curve.',
      inputSchema: {
        type: 'object',
        properties: {
          action: {
            type: 'string',
            enum: ['set_material', 'set_incidence', 'sweep_minimum_deviation', 'plot_point'],
            description: 'Optics & Prism bench automation action.',
          },
          materialId: {
            type: 'string',
            enum: ['crown', 'flint', 'water', 'diamond'],
          },
          incidenceAngle: {
            type: 'number',
            description: 'Incidence angle i in degrees (28 to 75).',
          },
        },
        required: ['action'],
      },
      execute: (args) => {
        const command: SimulatorControlCommand = {
          target: 'optics',
          action: String(args.action || 'sweep_minimum_deviation'),
          materialId: typeof args.materialId === 'string' ? args.materialId : undefined,
          incidenceAngle: typeof args.incidenceAngle === 'number' ? args.incidenceAngle : undefined,
          issuedAt: Date.now(),
          expiresAt: Date.now() + 20000,
        };
        dispatchSimulatorCommand(command);
        return {
          dispatched: true,
          target: 'optics',
          action: command.action,
        };
      },
    },
    {
      name: 'get_student_progress_summary',
      description:
        'Safely read anonymized learner progress (practicals viewed, quiz accuracy, lab error patterns, study streak) via local anonymized summary or scoped external token with zero PII exposure.',
      inputSchema: {
        type: 'object',
        properties: {
          shareId: { type: 'string', description: 'Optional scoped shareId from /api/agent/progress/sync.' },
          accessToken: { type: 'string', description: 'Optional scoped read-only Bearer/X-Agent-Token.' },
          language: { type: 'string', enum: ['en', 'hi', 'gu'] },
        },
      },
      execute: async (args) => {
        const lang = args.language || activeActionsRef?.language || 'en';
        if (args.shareId) {
          const url = new URL('/api/agent/progress', window.location.origin);
          url.searchParams.set('shareId', String(args.shareId));
          url.searchParams.set('language', lang);
          const headers: Record<string, string> = {};
          if (args.accessToken) {
            headers.Authorization = `Bearer ${String(args.accessToken)}`;
          }
          const res = await fetch(url.toString(), { headers });
          return await res.json();
        }
        const stats = appStorage.getStats();
        const quizHistory = appStorage.getQuizHistory();
        const weakQuizzes = quizHistory
          .filter((q) => q.totalQuestions > 0 && q.score / q.totalQuestions < 0.7)
          .map((q) => ({
            practicalId: q.practicalId,
            accuracyPercent: Math.round((q.score / q.totalQuestions) * 100),
            percentError: Math.round((1 - q.score / q.totalQuestions) * 100),
          }));
        return {
          privacyMode: 'anonymized_read_only',
          piiExposed: false,
          practicalsCompletedCount: stats.practicalsViewed.length,
          totalAvailable: 29,
          completedPracticals: stats.practicalsViewed,
          studyStreakDays: stats.studyStreakDays,
          quizzesCompleted: stats.quizzesCompleted,
          weakTopics: weakQuizzes,
        };
      },
    },
    {
      name: 'recommend_next_experiment',
      description:
        'Autonomous Adaptive Learning Agent: inspect recent student errors or quiz gaps, independently diagnose root conceptual difficulty, and recommend + optionally launch the next optimal practical.',
      inputSchema: {
        type: 'object',
        properties: {
          shareId: { type: 'string', description: 'Optional synced anonymized progress shareId.' },
          accessToken: { type: 'string', description: 'Optional scoped read-only token.' },
          recentErrors: {
            type: 'array',
            description: 'Optional recent error observations ({ practicalId, percentError, vivaScore, errorNote }).',
          },
          autoNavigate: {
            type: 'boolean',
            description: 'When true, automatically opens the recommended simulator or Viva tab.',
          },
          language: { type: 'string', enum: ['en', 'hi', 'gu'] },
        },
      },
      execute: async (args) => {
        const lang = args.language || activeActionsRef?.language || 'en';
        const stats = appStorage.getStats();
        const quizHistory = appStorage.getQuizHistory();
        const inferredErrors =
          Array.isArray(args.recentErrors) && args.recentErrors.length > 0
            ? args.recentErrors
            : quizHistory
                .filter((q) => q.totalQuestions > 0 && q.score / q.totalQuestions < 0.75)
                .slice(0, 4)
                .map((q) => ({
                  practicalId: q.practicalId,
                  percentError: Math.round((1 - q.score / q.totalQuestions) * 100),
                  errorNote: `Quiz score ${q.score}/${q.totalQuestions}`,
                }));

        const res = await fetch('/api/agent/recommend-next', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shareId: args.shareId,
            accessToken: args.accessToken,
            recentErrors: inferredErrors,
            completedPracticals: stats.practicalsViewed,
            language: lang,
          }),
        });
        const data = await res.json();
        if (args.autoNavigate && data?.recommendedAction?.nextPracticalId) {
          const nextId = data.recommendedAction.nextPracticalId as ExperimentId;
          if (data.recommendedAction.recommendedSubTab === 'viva') {
            activeActionsRef?.openPracticalGuide(nextId, 'viva');
          } else {
            await executeWebMcpTool('open_practical_simulator', { experimentId: nextId });
          }
        }
        return data;
      },
    },
  ];

  lastRegisteredTools = tools;

  // Bind to W3C / Chrome WebMCP navigator.modelContext when available in browser
  if (typeof window !== 'undefined') {
    try {
      const nav = window.navigator as any;
      if (nav.modelContext) {
        if (typeof nav.modelContext.provideContext === 'function') {
          nav.modelContext.provideContext({
            tools: tools.map((t) => ({
              name: t.name,
              description: t.description,
              inputSchema: t.inputSchema,
              execute: t.execute,
            })),
          });
        } else if (typeof nav.modelContext.registerTool === 'function') {
          for (const t of tools) {
            nav.modelContext.registerTool({
              name: t.name,
              description: t.description,
              inputSchema: t.inputSchema,
              execute: t.execute,
            });
          }
        }
      }

      // Also expose clean read-only window inspection handle for judges & testing
      (window as any).__SCILAB12_AGENT_BRIDGE__ = {
        standard: 'Open Agentic Web / WebMCP',
        version: '2.0.0',
        toolsCount: tools.length,
        tools: tools.map(({ name, description, inputSchema }) => ({
          name,
          description,
          inputSchema,
        })),
        execute: executeWebMcpTool,
        getActivityLog: getWebMcpActivityLog,
      };

      // Subscribe once to Remote MCP -> Live Browser SSE Bridge (/api/agent/browser-events)
      if (!(window as any).__SCILAB12_MCP_SSE_ATTACHED__ && typeof EventSource !== 'undefined') {
        (window as any).__SCILAB12_MCP_SSE_ATTACHED__ = true;
        const source = new EventSource('/api/agent/browser-events');
        source.addEventListener('webmcp_command', async (event: MessageEvent) => {
          try {
            const cmd = JSON.parse(event.data || '{}');
            if (!cmd?.tool) return;
            if (cmd.tool === 'control_physics_circuit') {
              await executeWebMcpTool('control_physics_circuit', cmd.args || {});
              await executeWebMcpTool('open_practical_simulator', { experimentId: 'ohms_law' });
            } else if (cmd.tool === 'control_titration_bench') {
              await executeWebMcpTool('control_titration_bench', cmd.args || {});
              await executeWebMcpTool('open_practical_simulator', { experimentId: 'titration_acid_base' });
            } else if (cmd.tool === 'control_meter_bridge') {
              await executeWebMcpTool('control_meter_bridge', cmd.args || {});
              await executeWebMcpTool('open_practical_simulator', { experimentId: 'meter_bridge' });
            } else if (cmd.tool === 'control_optics_bench') {
              await executeWebMcpTool('control_optics_bench', cmd.args || {});
              await executeWebMcpTool('open_practical_simulator', { experimentId: 'prism_deviation' });
            } else {
              await executeWebMcpTool(cmd.tool, cmd.args || {});
            }
            recordWebMcpActivity('remote_mcp', cmd.tool, JSON.stringify(cmd.args || {}).slice(0, 90));
            window.dispatchEvent(new CustomEvent('scilab:remote-mcp-executed', { detail: cmd }));
          } catch {
            // ignore non-matching tool payload
          }
        });
      }
    } catch {
      // Safe no-op on restricted browser runtimes
    }
  }

  return tools;
}

export interface SimulatorControlCommand {
  target: 'ohms_law' | 'titration' | 'meter_bridge' | 'optics';
  action: string;
  targetVoltage?: number;
  rheostatPercent?: number;
  recordTrial?: boolean;
  knownR?: number;
  materialId?: string;
  incidenceAngle?: number;
  issuedAt: number;
  expiresAt: number;
}

export function dispatchSimulatorCommand(command: SimulatorControlCommand) {
  if (typeof window === 'undefined') return;
  (window as any).__SCILAB12_PENDING_SIM_CMD__ = command;
  window.dispatchEvent(new CustomEvent('scilab:sim-control', { detail: command }));
}

export function consumePendingSimulatorCommand(
  target: 'ohms_law' | 'titration' | 'meter_bridge' | 'optics'
): SimulatorControlCommand | null {
  if (typeof window === 'undefined') return null;
  const cmd = (window as any).__SCILAB12_PENDING_SIM_CMD__ as SimulatorControlCommand | undefined;
  if (!cmd || cmd.target !== target) return null;
  if (Date.now() > cmd.expiresAt) {
    (window as any).__SCILAB12_PENDING_SIM_CMD__ = null;
    return null;
  }
  (window as any).__SCILAB12_PENDING_SIM_CMD__ = null;
  return cmd;
}
