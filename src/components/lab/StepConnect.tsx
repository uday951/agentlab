import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  BrainCircuit,
  Globe2,
  Terminal,
  FileCode2,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  Plug,
  Library,
} from 'lucide-react';
import { labApi, type AgentConfig, type AgentKind, type Catalog } from './labApi';
import { StepHeader } from './ui';

interface Props {
  catalog: Catalog;
  agent: AgentConfig;
  setAgent: (a: AgentConfig) => void;
  description: string;
  setDescription: (d: string) => void;
  domainId: string;
  onNext: () => void;
  onOpenCoding: () => void;
}

const CONNECTORS: {
  kind: AgentKind | 'registered';
  title: string;
  sub: string;
  icon: any;
  badge?: string;
  defaultName: string;
  defaultDesc: string;
}[] = [
  {
    kind: 'builtin-reference',
    title: 'Reference Agent',
    sub: 'Built-in, policy-aware, emotion-aware. The gold-standard baseline.',
    icon: ShieldCheck,
    badge: 'Strong baseline',
    defaultName: 'AgentLab Reference Agent',
    defaultDesc: 'Call-center support agent for a telecom company handling bills, outages and SIM issues.',
  },
  {
    kind: 'builtin-faq',
    title: 'Legacy FAQ Bot',
    sub: 'Keyword bot with scripted replies. Shows what failure looks like.',
    icon: Bot,
    badge: 'Weak baseline',
    defaultName: 'Legacy FAQ Bot',
    defaultDesc: 'Scripted call-center FAQ bot for a telecom company.',
  },
  {
    kind: 'llm',
    title: 'LLM Agent',
    sub: 'A real large language model (DeepSeek / OpenAI-compatible) with company policies as its prompt.',
    icon: BrainCircuit,
    badge: 'Real AI',
    defaultName: 'DeepSeek Support Agent',
    defaultDesc: 'LLM-powered call-center agent for a telecom company.',
  },
  {
    kind: 'http',
    title: 'HTTP / API Endpoint',
    sub: 'Any deployed agent. Simple JSON or OpenAI-compatible /chat/completions.',
    icon: Globe2,
    badge: 'Any agent',
    defaultName: 'My Deployed Agent',
    defaultDesc: 'Customer support agent exposed over HTTP.',
  },
  {
    kind: 'cli',
    title: 'CLI Command',
    sub: 'A local script/binary. Reads JSON on stdin, prints its reply on stdout.',
    icon: Terminal,
    defaultName: 'Local CLI Agent',
    defaultDesc: 'Local command-line support agent.',
  },
  {
    kind: 'registered',
    title: 'Registered Agent',
    sub: 'Re-use an agent already configured on the Agents page.',
    icon: Library,
    defaultName: '',
    defaultDesc: '',
  },
];

export const StepConnect = ({ catalog, agent, setAgent, description, setDescription, domainId, onNext, onOpenCoding }: Props) => {
  const [selected, setSelected] = useState<AgentKind | 'registered'>(agent.registeredAgentId ? 'registered' : agent.kind);
  const [testing, setTesting] = useState(false);
  const [test, setTest] = useState<{ ok: boolean; text: string; latency?: number } | null>(null);

  const pick = (c: (typeof CONNECTORS)[number]) => {
    setSelected(c.kind);
    setTest(null);
    if (c.kind === 'registered') {
      const first = catalog.registeredAgents[0];
      setAgent({ kind: 'http', registeredAgentId: first?.id, name: first?.name });
      setDescription(first?.description || '');
      return;
    }
    const next: AgentConfig = { kind: c.kind, name: c.defaultName };
    if (c.kind === 'http') next.url = catalog.connectors.sampleHttpAgentUrl;
    if (c.kind === 'cli') next.command = 'node examples/cli-agent.mjs';
    if (c.kind === 'llm') next.model = catalog.connectors.llm.model;
    setAgent(next);
    setDescription(c.defaultDesc);
  };

  const runTest = async () => {
    setTesting(true);
    setTest(null);
    try {
      const r = await labApi.testAgent(agent, domainId);
      setTest({ ok: true, text: r.reply, latency: r.latencyMs });
    } catch (err: any) {
      setTest({ ok: false, text: err.message });
    } finally {
      setTesting(false);
    }
  };

  const unavailable = (k: string) =>
    (k === 'llm' && !catalog.connectors.llm.available) ||
    (k === 'cli' && !catalog.connectors.cli.enabled) ||
    (k === 'registered' && catalog.registeredAgents.length === 0);

  const input = 'w-full bg-white border border-copper/25 rounded-lg px-3 py-2 text-sm font-sans text-burgundy focus:outline-none focus:border-copper focus:ring-2 focus:ring-copper/15';
  const lbl = 'block font-mono text-[10px] uppercase tracking-wider text-burgundy/50 mb-1.5';

  return (
    <div>
      <StepHeader
        step={1}
        title="Connect the agent you want to test"
        subtitle="Plug in any conversational agent: a built-in baseline, a real LLM, an HTTP endpoint, or a local CLI program. AgentLab talks to it exactly like a customer would."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 mb-4">
        {CONNECTORS.map((c, i) => {
          const Icon = c.icon;
          const active = selected === c.kind;
          const off = unavailable(c.kind);
          return (
            <motion.button
              key={c.kind}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => pick(c)}
              className={`text-left p-4 rounded-xl border-2 transition-all cursor-pointer relative group ${
                active ? 'border-copper bg-white shadow-lg shadow-copper/10' : 'border-transparent bg-white/70 hover:bg-white hover:border-copper/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                    active ? 'bg-burgundy text-copper' : 'bg-burgundy/5 text-burgundy/60 group-hover:text-burgundy'
                  }`}
                >
                  <Icon size={19} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-bold text-burgundy">{c.title}</span>
                    {c.badge && (
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-copper/15 text-copper-dark">
                        {c.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-burgundy/60 mt-1 leading-relaxed">{c.sub}</p>
                  {off && (
                    <p className="text-[10px] font-mono text-amber-700 mt-1.5">
                      {c.kind === 'llm' && 'LLM_API_KEY not set in .env'}
                      {c.kind === 'cli' && 'Disabled: set ENABLE_CLI_RUNNER=true'}
                      {c.kind === 'registered' && 'No API/CLI agents registered yet'}
                    </p>
                  )}
                </div>
              </div>
              {active && <CheckCircle2 size={18} className="absolute top-3 right-3 text-copper" />}
            </motion.button>
          );
        })}
      </div>

      <button
        onClick={onOpenCoding}
        className="w-full mb-6 flex items-center justify-between gap-3 p-3.5 rounded-xl border border-dashed border-burgundy/25 hover:border-copper hover:bg-white/60 transition-colors cursor-pointer text-left"
      >
        <div className="flex items-center gap-3">
          <FileCode2 size={18} className="text-copper" />
          <div>
            <div className="text-sm font-semibold text-burgundy">Testing a coding agent instead? (Lovable, Bolt, Replit, Git repo, MCP, CLI)</div>
            <div className="text-xs text-burgundy/55">Coding agents are benchmarked by building and running real apps → Coding Benchmarks</div>
          </div>
        </div>
        <ArrowRight size={16} className="text-copper flex-shrink-0" />
      </button>

      {/* Configuration */}
      <div className="bg-white rounded-2xl border border-copper/20 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <Plug size={15} className="text-copper" />
            <h3 className="font-display font-bold text-burgundy">Connection details</h3>
          </div>

          {selected === 'registered' ? (
            <div>
              <label className={lbl}>Registered agent</label>
              <select
                className={input}
                value={agent.registeredAgentId || ''}
                onChange={(e) => {
                  const a = catalog.registeredAgents.find((x) => x.id === e.target.value);
                  setAgent({ kind: 'http', registeredAgentId: e.target.value, name: a?.name });
                  setDescription(a?.description || '');
                }}
              >
                {catalog.registeredAgents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} — {a.connectionType.toUpperCase()} {a.endpoint ? `(${a.endpoint})` : ''}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className={lbl}>Agent name</label>
              <input className={input} value={agent.name || ''} onChange={(e) => setAgent({ ...agent, name: e.target.value })} />
            </div>
          )}

          {selected === 'http' && (
            <>
              <div>
                <label className={lbl}>Endpoint URL</label>
                <input className={`${input} font-mono text-xs`} value={agent.url || ''} onChange={(e) => setAgent({ ...agent, url: e.target.value })} placeholder="https://my-agent.com/chat" />
                <button
                  className="text-[11px] font-mono text-copper hover:underline mt-1.5 cursor-pointer"
                  onClick={() => setAgent({ ...agent, url: catalog.connectors.sampleHttpAgentUrl, format: 'simple' })}
                >
                  ↺ Use the bundled demo endpoint
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={lbl}>Request format</label>
                  <select className={input} value={agent.format || 'auto'} onChange={(e) => setAgent({ ...agent, format: e.target.value as any })}>
                    <option value="auto">Auto-detect</option>
                    <option value="simple">Simple JSON {'{ message, history }'}</option>
                    <option value="openai">OpenAI-compatible</option>
                  </select>
                </div>
                <div>
                  <label className={lbl}>Auth header (optional)</label>
                  <input className={input} type="password" value={agent.authHeader || ''} onChange={(e) => setAgent({ ...agent, authHeader: e.target.value })} placeholder="Bearer sk-…" />
                </div>
              </div>
              <div>
                <label className={lbl}>Model (required for OpenAI-compatible APIs)</label>
                <input
                  className={`${input} font-mono text-xs`}
                  value={agent.model || ''}
                  onChange={(e) => setAgent({ ...agent, model: e.target.value })}
                  placeholder="e.g. llama-3.1-8b-instant"
                />
              </div>
            </>
          )}

          {selected === 'cli' && (
            <div>
              <label className={lbl}>Command</label>
              <input className={`${input} font-mono text-xs`} value={agent.command || ''} onChange={(e) => setAgent({ ...agent, command: e.target.value })} />
              <p className="text-[11px] text-burgundy/50 mt-1.5">
                Receives <code className="font-mono">{'{"message","history","context"}'}</code> on stdin; prints a reply. Example script: <code className="font-mono">examples/cli-agent.mjs</code>
              </p>
            </div>
          )}

          {selected === 'llm' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={lbl}>Provider</label>
                <input className={input} value={catalog.connectors.llm.provider} disabled />
              </div>
              <div>
                <label className={lbl}>Model</label>
                <input className={input} value={agent.model || ''} onChange={(e) => setAgent({ ...agent, model: e.target.value })} />
              </div>
            </div>
          )}

          {(selected === 'llm' || selected === 'http') && (
            <div>
              <label className={lbl}>System prompt (optional — default uses the world's policies)</label>
              <textarea
                rows={2}
                className={`${input} text-xs`}
                value={agent.systemPrompt || ''}
                onChange={(e) => setAgent({ ...agent, systemPrompt: e.target.value })}
                placeholder="You are a helpful support agent…"
              />
            </div>
          )}

          <div>
            <label className={lbl}>What does this agent do? (used to auto-build its world)</label>
            <textarea rows={2} className={input} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>

        {/* Connection test */}
        <div className="lg:col-span-2 bg-ivory/60 rounded-xl border border-copper/15 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-burgundy/50">Connection check</span>
            <button
              onClick={runTest}
              disabled={testing}
              className="flex items-center gap-1.5 text-xs font-mono font-bold px-3 py-1.5 rounded-lg border border-copper/40 text-copper-dark hover:bg-copper/10 cursor-pointer disabled:opacity-50"
            >
              {testing ? <Loader2 size={13} className="animate-spin" /> : <Zap size={13} />}
              Ping agent
            </button>
          </div>
          <div className="flex-1 space-y-2 text-xs">
            <div className="flex justify-start">
              <div className="bg-white border border-copper/15 rounded-xl rounded-tl-sm px-3 py-2 text-burgundy/80 max-w-[90%]">
                Hi, can you hear me? Quick connection test.
              </div>
            </div>
            <AnimatePresence>
              {test && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                  <div
                    className={`rounded-xl rounded-tr-sm px-3 py-2 max-w-[90%] ${
                      test.ok ? 'bg-burgundy text-ivory' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 font-mono text-[10px] opacity-80">
                      {test.ok ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                      {test.ok ? `Connected · ${test.latency}ms` : 'Connection failed'}
                    </div>
                    {test.text}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            {!test && !testing && <p className="text-burgundy/40 text-[11px] text-center pt-4">Optional: send one message to make sure the agent answers.</p>}
          </div>
        </div>
      </div>

      <div className="flex justify-end mt-6">
        <button
          onClick={onNext}
          disabled={selected === 'registered' && !agent.registeredAgentId}
          className="group flex items-center gap-2 bg-burgundy text-ivory px-6 py-3 rounded-xl font-semibold hover:bg-burgundy-light transition-colors cursor-pointer shadow-lg shadow-burgundy/20 disabled:opacity-40"
        >
          Build its world
          <ArrowRight size={17} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};
