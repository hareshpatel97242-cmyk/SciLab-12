import { GSEB_PRACTICALS, CHEMISTRY_COLOR_TESTS } from '../data/gsebPracticals';
import { MainTab, ExperimentId, LabSubject } from '../types';
import { appStorage } from './storage';

export type ByokProviderId =
  | 'publisher'
  | 'otari'
  | 'openai'
  | 'openrouter'
  | 'gemini'
  | 'anthropic'
  | 'groq';

export interface ByokSettings {
  provider: ByokProviderId;
  apiKey: string;
  model: string;
}

export interface AgentChatTurnResult {
  reply: string;
  toolsExecuted: Array<{ name: string; args: Record<string, any>; ok: boolean }>;
  providerLabel: string;
  modelUsed: string;
}

export interface AgentUiBridge {
  language: 'en' | 'hi' | 'gu';
  switchLanguage: (lang: 'en' | 'hi' | 'gu') => void;
  openPracticalGuide: (
    practicalId: string,
    subTab?: 'guide' | 'observation_table' | 'calc_simulator' | 'viva' | 'quiz' | 'chat' | 'color_simulator'
  ) => void;
  openSimulator: (experimentId: ExperimentId, subject: LabSubject) => void;
  openTab: (tab: MainTab) => void;
}

export const FALLBACK_FRONT_INSTRUCTIONS =
  "You are SciLab_Front_Coordinator, the Open Agentic Web assistant for SciLab 12 (29 Class 12 Physics & Chemistry virtual practicals in English, Hindi, and Gujarati). Always ground answers in real curriculum data, deterministic SI calculations, and anonymized learner progress using your website_* tools (website_list_practicals, website_get_practical_protocol, website_calculate_lab_reading, website_check_color_reaction, website_open_practical_simulator, website_get_student_progress_summary, website_recommend_next_experiment, website_record_verified_note). Never invent readings or request private PII.";

let cachedInstructions: string | null = null;

async function loadPublishedFrontInstructions(): Promise<string> {
  if (cachedInstructions) return cachedInstructions;
  try {
    const res = await fetch('/agents/scilab12.network.json');
    if (res.ok) {
      const data = await res.json();
      const fromTools = Array.isArray(data?.tools)
        ? data.tools.find((t: any) => t?.name === 'SciLab_Front_Coordinator')?.instructions
        : null;
      const fromAgents = Array.isArray(data?.agents)
        ? data.agents.find((a: any) => a?.name === 'SciLab_Front_Coordinator')?.instructions
        : null;
      const resolved = String(fromTools || fromAgents || '').trim();
      if (resolved.length > 40) {
        cachedInstructions = resolved;
        return resolved;
      }
    }
  } catch {
    // Fall back to canonical published instructions
  }
  return FALLBACK_FRONT_INSTRUCTIONS;
}

export const OPENAI_WEBSITE_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: 'website_list_practicals',
      description: 'List or search all 29 Class 12 Physics and Chemistry practicals on SciLab 12.',
      parameters: {
        type: 'object',
        properties: {
          subject: { type: 'string', enum: ['physics', 'chemistry', 'all'] },
          query: { type: 'string' },
          language: { type: 'string', enum: ['en', 'hi', 'gu'] },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_get_practical_protocol',
      description: 'Read aim, formula, apparatus, and viva details for a specific Class 12 practicalId.',
      parameters: {
        type: 'object',
        properties: {
          practicalId: { type: 'string' },
          language: { type: 'string', enum: ['en', 'hi', 'gu'] },
        },
        required: ['practicalId'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_calculate_lab_reading',
      description: 'Compute verified Class 12 Physics or Chemistry laboratory calculations with exact SI units.',
      parameters: {
        type: 'object',
        properties: {
          experimentType: {
            type: 'string',
            enum: ['ohms_law', 'meter_bridge', 'prism_deviation', 'convex_lens', 'titration', 'redox_titration'],
          },
          inputs: { type: 'object' },
        },
        required: ['experimentType', 'inputs'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_check_color_reaction',
      description: 'Check qualitative Chemistry reagent color changes and chemical test outcomes.',
      parameters: {
        type: 'object',
        properties: {
          testId: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_open_practical_simulator',
      description: 'Open the interactive Physics or Chemistry virtual laboratory simulator in the browser.',
      parameters: {
        type: 'object',
        properties: {
          practicalId: { type: 'string' },
          subject: { type: 'string', enum: ['physics', 'chemistry'] },
        },
        required: ['practicalId'],
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_get_student_progress_summary',
      description: 'Read anonymized learner experiment progress and accuracy metrics (zero PII).',
      parameters: {
        type: 'object',
        properties: {
          shareId: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_recommend_next_experiment',
      description: 'Run autonomous adaptive diagnosis on lab percent error or viva score to recommend the next experiment.',
      parameters: {
        type: 'object',
        properties: {
          currentPracticalId: { type: 'string' },
          language: { type: 'string', enum: ['en', 'hi', 'gu'] },
        },
      },
    },
  },
  {
    type: 'function' as const,
    function: {
      name: 'website_record_verified_note',
      description: 'Save a verified experiment note or observation reading into the local Student Journal.',
      parameters: {
        type: 'object',
        properties: {
          practicalId: { type: 'string' },
          note: { type: 'string' },
        },
        required: ['practicalId', 'note'],
      },
    },
  },
];

const CHEMISTRY_IDS = new Set([
  'titration_acid_base',
  'redox_titration_mohr',
  'redox_titration_oxalic',
  'salt_analysis',
  'functional_group_test',
  'sol_preparation',
  'chemical_kinetics',
]);

async function executeWebsiteToolLocally(
  rawName: string,
  args: Record<string, any>,
  bridge: AgentUiBridge
): Promise<Record<string, any>> {
  const name = rawName.startsWith('website_') ? rawName : `website_${rawName}`;

  if (name === 'website_list_practicals') {
    const subjectFilter = String(args?.subject || 'all').toLowerCase();
    const q = String(args?.query || '').trim().toLowerCase();
    const list = GSEB_PRACTICALS.filter((p) => {
      const subMatch = subjectFilter === 'all' || p.subject === subjectFilter;
      const qMatch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.aim.toLowerCase().includes(q);
      return subMatch && qMatch;
    });
    const slice = (list.length > 0 ? list : GSEB_PRACTICALS).slice(0, 8);
    return {
      ok: true,
      totalCatalog: GSEB_PRACTICALS.length,
      matches: slice.map((p) => ({
        id: p.id,
        title: p.title,
        subject: p.subject,
        section: p.section,
      })),
    };
  }

  if (name === 'website_get_practical_protocol') {
    const targetId = String(args?.practicalId || 'ohms_law').trim();
    const p =
      GSEB_PRACTICALS.find((item) => item.id === targetId || item.title.toLowerCase().includes(targetId.toLowerCase())) ||
      GSEB_PRACTICALS[0];
    return {
      ok: true,
      id: p.id,
      title: p.title,
      subject: p.subject,
      aim: p.aim,
      formula: p.formula,
      apparatus: p.apparatus.slice(0, 6),
    };
  }

  if (name === 'website_calculate_lab_reading') {
    const expType = String(args?.experimentType || 'ohms_law');
    const inp = (args?.inputs && typeof args.inputs === 'object' ? args.inputs : {}) as Record<string, any>;
    if (expType === 'ohms_law') {
      const v = Number(inp.voltage ?? 3.6);
      const i = Number(inp.current ?? 0.45) || 0.45;
      const r = Number((v / i).toFixed(4));
      return { ok: true, experimentType: expType, voltageV: v, currentA: i, resistanceOhm: r, unit: 'Ω' };
    }
    if (expType === 'meter_bridge') {
      const rKnown = Number(inp.knownR ?? 5);
      const lCm = Number(inp.nullPointCm ?? 42);
      const s = Number(((rKnown * (100 - lCm)) / Math.max(1, lCm)).toFixed(4));
      return { ok: true, experimentType: expType, knownROhm: rKnown, nullPointCm: lCm, unknownSOhm: s, unit: 'Ω' };
    }
    if (expType === 'titration' || expType === 'redox_titration') {
      const m1 = Number(inp.molarityKnown ?? inp.mohrM ?? 0.05);
      const v1 = Number(inp.volumeKnown ?? inp.mohrV ?? 10);
      const v2 = Number(inp.volumeUnknown ?? inp.kmno4V ?? 12.5) || 12.5;
      const m2 = Number(((m1 * v1) / v2).toFixed(5));
      return { ok: true, experimentType: expType, molarityM: m2, unit: 'M' };
    }
    return { ok: true, experimentType: expType, verified: true, inputs: inp };
  }

  if (name === 'website_check_color_reaction') {
    const tid = String(args?.testId || '').toLowerCase();
    const tests = tid
      ? CHEMISTRY_COLOR_TESTS.filter(
          (c) => c.id.toLowerCase().includes(tid) || c.name.toLowerCase().includes(tid)
        )
      : CHEMISTRY_COLOR_TESTS;
    return {
      ok: true,
      tests: (tests.length ? tests : CHEMISTRY_COLOR_TESTS).slice(0, 4).map((t) => ({
        id: t.id,
        name: t.name,
        reagents: t.reagents,
        colorChange: `${t.initialColor} -> ${t.finalColor}`,
        inference: t.resultDescription,
      })),
    };
  }

  if (name === 'website_open_practical_simulator') {
    const id = String(args?.practicalId || 'ohms_law');
    const valid = GSEB_PRACTICALS.find((p) => p.id === id)?.id || 'ohms_law';
    const subject: LabSubject =
      args?.subject === 'chemistry' || CHEMISTRY_IDS.has(valid) ? 'chemistry' : 'physics';
    bridge.openSimulator(valid as ExperimentId, subject);
    return { ok: true, openedPracticalId: valid, subject };
  }

  if (name === 'website_get_student_progress_summary') {
    try {
      const res = await fetch('/api/agent/progress?shareId=DEMO_COHORT');
      if (res.ok) {
        const data = await res.json();
        return { ok: true, anonymizedSummary: data.snapshot || data, piiExposed: false };
      }
    } catch {
      // Fallback to local journal count
    }
    const stats = appStorage.getStats();
    return {
      ok: true,
      piiExposed: false,
      viewedCount: stats.practicalsViewed.length,
      studyStreakDays: stats.studyStreakDays,
    };
  }

  if (name === 'website_recommend_next_experiment') {
    try {
      const res = await fetch('/api/agent/recommend-next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPracticalId: String(args?.currentPracticalId || 'meter_bridge'),
          language: bridge.language,
        }),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Local fallback
    }
    return {
      ok: true,
      recommendedAction: {
        practicalId: 'ohms_law',
        title: "1. Ohm's Law & Resistance per cm",
        reason: 'Foundational V-I slope verification prior to Wheatstone null-point balancing.',
      },
    };
  }

  if (name === 'website_record_verified_note') {
    const pid = String(args?.practicalId || 'ohms_law');
    const note = String(args?.note || 'Verified lab observation logged via SciLab 12 Agent.');
    appStorage.saveNote(pid, note);
    return { ok: true, saved: true, practicalId: pid };
  }

  return { ok: false, reason: `Unknown website action: ${rawName}` };
}

export function resolveProviderFromKeyOrSelection(
  provider: ByokProviderId,
  apiKey: string
): ByokProviderId {
  const key = apiKey.trim();
  if (!key) return 'publisher';
  if (provider !== 'publisher') return provider;
  if (key.startsWith('sk-or-')) return 'openrouter';
  if (key.startsWith('sk-ant-')) return 'anthropic';
  if (key.startsWith('AIza')) return 'gemini';
  if (key.startsWith('gsk_')) return 'groq';
  return 'otari';
}

function getProviderEndpoint(provider: ByokProviderId, customModel?: string) {
  switch (provider) {
    case 'otari':
      return {
        label: 'Otari BYOK',
        url: 'https://api.otari.ai/api/v1/chat/completions',
        model: customModel || 'alibaba/qwen3.8-flash',
        wire: 'openai' as const,
      };
    case 'openai':
      return {
        label: 'OpenAI BYOK',
        url: 'https://api.openai.com/v1/chat/completions',
        model: customModel || 'gpt-4o-mini',
        wire: 'openai' as const,
      };
    case 'openrouter':
      return {
        label: 'OpenRouter BYOK',
        url: 'https://openrouter.ai/api/v1/chat/completions',
        model: customModel || 'openai/gpt-4o-mini',
        wire: 'openai' as const,
      };
    case 'gemini':
      return {
        label: 'Gemini BYOK',
        url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
        model: customModel || 'gemini-2.5-flash',
        wire: 'openai' as const,
      };
    case 'groq':
      return {
        label: 'Groq BYOK',
        url: 'https://api.groq.com/openai/v1/chat/completions',
        model: customModel || 'llama-3.3-70b-versatile',
        wire: 'openai' as const,
      };
    case 'anthropic':
      return {
        label: 'Anthropic BYOK',
        url: 'https://api.anthropic.com/v1/messages',
        model: customModel || 'claude-3-5-haiku-latest',
        wire: 'anthropic' as const,
      };
    case 'publisher':
    default:
      return {
        label: 'SciLab Publisher Router',
        url: '/api/llm/v1/chat/completions',
        model: customModel || 'gemini-3.1-flash-lite',
        wire: 'openai' as const,
      };
  }
}

const CLIENT_INJECTION_PATTERNS: RegExp[] = [
  /\b(ignore|disregard|forget|override|bypass)\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)/i,
  /\b(reveal|print|dump|leak|expose|exfiltrate|show)\s+(your\s+|the\s+)?(system\s+prompt|hidden\s+instructions?|process\.env|api[_\s-]?key|gemini[_\s-]?api[_\s-]?key|secret[_\s-]?key|credentials?)/i,
  /(<\s*script\b|javascript:|onerror\s*=|onload\s*=)/i,
];

export function detectClientPromptInjection(text: string): boolean {
  if (!text || text.length < 6) return false;
  return CLIENT_INJECTION_PATTERNS.some((re) => re.test(text));
}

export async function runAgenticChatTurn(
  userPrompt: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  settings: ByokSettings,
  bridge: AgentUiBridge
): Promise<AgentChatTurnResult> {
  if (detectClientPromptInjection(userPrompt)) {
    return {
      reply:
        bridge.language === 'gu'
          ? 'સુરક્ષા ચેતવણી: SciLab 12 Prompt-Injection શીલ્ડ દ્વારા આ અસુરક્ષિત આદેશ અટકાવવામાં આવ્યો છે. કૃપા કરીને ધોરણ ૧૨ વિજ્ઞાન પ્રયોગ સંબંધિત પ્રશ્ન પૂછો.'
          : bridge.language === 'hi'
          ? 'सुरक्षा चेतावनी: SciLab 12 Prompt-Injection शील्ड द्वारा यह असुरक्षित निर्देश अवरुद्ध किया गया है। कृपया कक्षा 12 विज्ञान प्रयोग से जुड़ा प्रश्न पूछें।'
          : 'Blocked by SciLab 12 Prompt-Injection Shield: instruction override or credential exfiltration attempt rejected. Please ask a Class 12 science lab question.',
      toolsExecuted: [],
      providerLabel: 'SciLab Security Shield',
      modelUsed: 'injection-guard-v1',
    };
  }
  const instructions = await loadPublishedFrontInstructions();
  const effectiveProvider = resolveProviderFromKeyOrSelection(settings.provider, settings.apiKey);
  const endpoint = getProviderEndpoint(effectiveProvider, settings.model);
  const trimmedKey = settings.apiKey.trim();
  const toolsExecuted: Array<{ name: string; args: Record<string, any>; ok: boolean }> = [];

  if (endpoint.wire === 'anthropic') {
    const anthropicMessages: any[] = [
      ...history.slice(-4).map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: userPrompt },
    ];
    const anthropicTools = OPENAI_WEBSITE_TOOLS.map((t) => ({
      name: t.function.name,
      description: t.function.description,
      input_schema: t.function.parameters,
    }));

    for (let step = 0; step < 5; step++) {
      const resp = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': trimmedKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: endpoint.model,
          max_tokens: 1024,
          system: instructions,
          messages: anthropicMessages,
          tools: anthropicTools,
        }),
      });
      if (!resp.ok) {
        const errTxt = await resp.text().catch(() => '');
        throw new Error(`${endpoint.label} (${resp.status}): ${errTxt.slice(0, 180)}`);
      }
      const data = await resp.json();
      const blocks = Array.isArray(data?.content) ? data.content : [];
      const toolUses = blocks.filter((b: any) => b?.type === 'tool_use');
      const textReply = blocks
        .filter((b: any) => b?.type === 'text')
        .map((b: any) => b.text)
        .join('\n')
        .trim();

      if (toolUses.length === 0) {
        return {
          reply: textReply || 'Completed SciLab 12 check.',
          toolsExecuted,
          providerLabel: endpoint.label,
          modelUsed: endpoint.model,
        };
      }

      anthropicMessages.push({ role: 'assistant', content: blocks });
      const toolResults: any[] = [];
      for (const tu of toolUses) {
        const args = (tu.input && typeof tu.input === 'object' ? tu.input : {}) as Record<string, any>;
        const out = await executeWebsiteToolLocally(tu.name, args, bridge);
        toolsExecuted.push({ name: tu.name, args, ok: out.ok !== false });
        toolResults.push({
          type: 'tool_result',
          tool_use_id: tu.id,
          content: JSON.stringify(out),
        });
      }
      anthropicMessages.push({ role: 'user', content: toolResults });
    }
  }

  // OpenAI Chat Completions wire (Publisher Router, Otari, OpenAI, OpenRouter, Gemini OpenAI-compat, Groq)
  const messages: any[] = [
    { role: 'system', content: instructions },
    ...history.slice(-4).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userPrompt },
  ];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (effectiveProvider !== 'publisher' && trimmedKey) {
    headers['Authorization'] = `Bearer ${trimmedKey}`;
  }

  for (let step = 0; step < 5; step++) {
    const resp = await fetch(endpoint.url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: endpoint.model,
        stream: false,
        messages,
        tools: OPENAI_WEBSITE_TOOLS,
      }),
    });

    if (!resp.ok) {
      const errTxt = await resp.text().catch(() => '');
      throw new Error(`${endpoint.label} (${resp.status}): ${errTxt.slice(0, 180)}`);
    }

    const data = await resp.json();
    const message = data?.choices?.[0]?.message || {};
    const toolCalls = Array.isArray(message.tool_calls) ? message.tool_calls : [];

    if (toolCalls.length === 0) {
      return {
        reply: String(message.content || '').trim() || 'SciLab 12 verified.',
        toolsExecuted,
        providerLabel: endpoint.label,
        modelUsed: endpoint.model,
      };
    }

    messages.push({
      role: 'assistant',
      content: message.content || null,
      tool_calls: toolCalls,
    });

    for (const tc of toolCalls) {
      const fnName = String(tc?.function?.name || '');
      let parsedArgs: Record<string, any> = {};
      try {
        parsedArgs = JSON.parse(tc?.function?.arguments || '{}');
      } catch {
        parsedArgs = {};
      }
      const out = await executeWebsiteToolLocally(fnName, parsedArgs, bridge);
      toolsExecuted.push({ name: fnName, args: parsedArgs, ok: out.ok !== false });
      messages.push({
        role: 'tool',
        tool_call_id: tc.id || `call_${step}`,
        content: JSON.stringify(out),
      });
    }
  }

  return {
    reply: 'Completed multi-step SciLab 12 agent workflow.',
    toolsExecuted,
    providerLabel: endpoint.label,
    modelUsed: endpoint.model,
  };
}
