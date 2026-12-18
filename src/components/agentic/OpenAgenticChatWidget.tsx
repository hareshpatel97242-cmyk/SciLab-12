import React, { useState } from 'react';
import { Bot, Send, KeyRound, CheckCircle2, Sparkles, ChevronDown, ChevronUp, Loader2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  ByokProviderId,
  runAgenticChatTurn,
  AgentUiBridge,
  resolveProviderFromKeyOrSelection,
} from '../../lib/agenticRuntime';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  tools?: Array<{ name: string; ok: boolean }>;
  meta?: string;
}

interface OpenAgenticChatWidgetProps {
  bridge: AgentUiBridge;
}

export const OpenAgenticChatWidget: React.FC<OpenAgenticChatWidgetProps> = ({ bridge }) => {
  const { language } = useLanguage();
  const [prompt, setPrompt] = useState('');
  const [provider, setProvider] = useState<ByokProviderId>('publisher');
  const [apiKey, setApiKey] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [items, setItems] = useState<ChatItem[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSaveKey = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setProvider('publisher');
      setSavedNotice(
        language === 'gu'
          ? 'ફ્રી પબ્લિશર રાઉટર ચાલુ'
          : language === 'hi'
          ? 'मुफ़्त पब्लिशर राउटर सक्रिय'
          : 'Publisher Free Router Active'
      );
      return;
    }
    const resolved = resolveProviderFromKeyOrSelection(provider, trimmed);
    setProvider(resolved);
    setSavedNotice(
      language === 'gu'
        ? `BYOK ચાવી સેવ (${resolved.toUpperCase()})`
        : language === 'hi'
        ? `BYOK कुंजी सहेजी गई (${resolved.toUpperCase()})`
        : `BYOK Key Saved (${resolved.toUpperCase()})`
    );
  };

  const submitQuery = async (textToSend?: string) => {
    const q = (textToSend ?? prompt).trim();
    if (!q || isSending) return;

    setIsSending(true);
    setIsExpanded(true);
    if (!textToSend) setPrompt('');

    const userMsg: ChatItem = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: q,
    };
    const nextHistory = [...items, userMsg];
    setItems(nextHistory);

    try {
      const result = await runAgenticChatTurn(
        q,
        items.map((m) => ({ role: m.role, content: m.text })),
        { provider, apiKey, model: '' },
        bridge
      );
      setItems((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: result.reply,
          tools: result.toolsExecuted.map((t) => ({ name: t.name, ok: t.ok })),
          meta: `${result.providerLabel} · ${result.modelUsed}`,
        },
      ]);
    } catch (err: any) {
      setItems((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: err?.message || 'Unable to reach LLM router. Please verify your API key or network.',
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const inputPlaceholder =
    language === 'gu'
      ? 'SciLab 12 એજન્ટને પૂછો (દા.ત. Ohm Law ની રીત બતાવો અથવા 29 પ્રેક્ટિકલ શોધો)...'
      : language === 'hi'
      ? 'SciLab 12 एजेंट से पूछें (उदा. Ohm Law दिखाएँ या 29 प्रैक्टिकल सूचीबद्ध करें)...'
      : 'Ask SciLab 12 Agent (e.g. list practicals, calculate V=3.6 I=0.45, or open simulator)...';

  const sendLabel = language === 'gu' ? 'મોકલો' : language === 'hi' ? 'भेजें' : 'Send';

  return (
    <section
      aria-label="SciLab 12 Open Agentic Assistant"
      className="mb-3 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-lg px-3 py-2.5 sm:px-4"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitQuery();
        }}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-sky-600 flex items-center justify-center shrink-0 text-white shadow">
            <Bot className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            data-agent-check="input"
            aria-label="Ask SciLab 12 Agent"
            placeholder={inputPlaceholder}
            className="flex-1 min-w-0 bg-slate-950/90 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-1.5 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none"
          />
          <button
            type="submit"
            disabled={isSending}
            data-agent-check="send"
            className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer transition"
          >
            {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            <span>{sendLabel}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void submitQuery("List Class 12 Physics and Chemistry practicals and verify Ohm's Law for V=3.6V, I=0.45A.")}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-cyan-300 border border-slate-700 flex items-center gap-1 cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Demo Run</span>
          </button>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-label="Toggle Agent Conversation"
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </form>

      {/* Compact Always-Accessible BYOK / LLM Router Strip */}
      <div className="mt-2 pt-2 border-t border-slate-800/90 flex flex-wrap items-center gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{apiKey.trim() ? 'BYOK Browser-Direct' : 'Free Publisher Router'}</span>
        </span>

        <select
          aria-label="LLM Provider"
          value={provider}
          onChange={(e) => setProvider(e.target.value as ByokProviderId)}
          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-200 outline-none"
        >
          <option value="publisher">SciLab Free (Publisher Funded)</option>
          <option value="otari">Otari</option>
          <option value="openai">OpenAI</option>
          <option value="openrouter">OpenRouter</option>
          <option value="gemini">Gemini</option>
          <option value="anthropic">Anthropic</option>
          <option value="groq">Groq</option>
        </select>

        <div className="flex items-center gap-1 flex-1 min-w-[180px] max-w-sm">
          <KeyRound className="w-3 h-3 text-slate-400 shrink-0" />
          <input
            type="password"
            value={apiKey}
            onChange={(e) => {
              const val = e.target.value;
              setApiKey(val);
              if (val.trim() && provider === 'publisher') {
                setProvider(resolveProviderFromKeyOrSelection('publisher', val));
              } else if (!val.trim()) {
                setProvider('publisher');
              }
            }}
            data-agent-check="key"
            aria-label="Visitor BYOK API Key"
            placeholder="Optional API key (Otari / OpenAI / Gemini — stays in browser)"
            className="w-full bg-slate-950 border border-slate-700 focus:border-cyan-400 rounded-lg px-2 py-1 text-[11px] text-slate-200 placeholder:text-slate-500 outline-none"
          />
          <button
            type="button"
            onClick={handleSaveKey}
            data-agent-check="keySave"
            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-600 shrink-0 cursor-pointer"
          >
            Save
          </button>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1 text-cyan-300 font-semibold">
            <CheckCircle2 className="w-3 h-3" />
            {savedNotice}
          </span>
        )}
      </div>

      {/* Conversation & Grounded Tool Output Feed */}
      {isExpanded && items.length > 0 && (
        <div
          aria-live="polite"
          className="mt-2.5 pt-2.5 border-t border-slate-800 max-h-56 overflow-y-auto space-y-2 text-xs"
        >
          {items.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl px-3 py-2 ${
                item.role === 'user'
                  ? 'bg-sky-950/60 border border-sky-800/60 text-sky-100 ml-6'
                  : 'bg-slate-950/90 border border-slate-800 text-slate-200 mr-4'
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed">{item.text}</div>
              {item.tools && item.tools.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {item.tools.map((t, idx) => (
                    <span
                      key={`${item.id}_t_${idx}`}
                      className="px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-mono text-[10px]"
                    >
                      tool:{t.name} {t.ok ? '✓' : '✕'}
                    </span>
                  ))}
                </div>
              )}
              {item.meta && (
                <div className="mt-1 text-[10px] text-slate-500 font-mono">{item.meta}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
