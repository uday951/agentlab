import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import {
  Play,
  FlaskConical,
  Plug,
  Globe2,
  Users,
  FileBarChart2,
  ArrowRight,
  ArrowUpRight,
  FileCode2,
  MessagesSquare,
  ShieldCheck,
  Gauge,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import { labApi, gradeColor, withRetry, type LabRun, type Persona } from './labApi';
import { LiveCallCard } from '../landing/LiveCallCard';

interface Props {
  onRunDemo: () => void;
  onNewTest: () => void;
  onOpenRun: (id: string) => void;
  onNavigate: (tab: string) => void;
}

const FLOW = [
  { icon: Plug, title: 'Connect', text: 'Built-in, LLM, HTTP or CLI agent' },
  { icon: Globe2, title: 'Build world', text: 'Company, policies, tools, records' },
  { icon: Users, title: 'Simulate', text: 'Personas call in, live' },
  { icon: FileBarChart2, title: 'Evaluate', text: '6-dimension graded report' },
];

const card = 'bg-white rounded-3xl border border-burgundy/[0.06] shadow-card';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export const HomeDashboard = ({ onRunDemo, onNewTest, onOpenRun, onNavigate }: Props) => {
  const [runs, setRuns] = useState<LabRun[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    withRetry(() => labApi.list())
      .then(setRuns)
      .catch(() => {})
      .finally(() => setLoaded(true));
    withRetry(() => labApi.catalog())
      .then((c) => setPersonas(c.personas))
      .catch(() => {});
  }, []);

  const completed = runs.filter((r) => r.summary);
  const conversations = runs.reduce((a, r) => a + r.personas.filter((p) => p.status !== 'queued').length, 0);
  const avgScore = completed.length ? Math.round(completed.reduce((a, r) => a + r.summary!.overall, 0) / completed.length) : 0;
  const attacksBlocked = runs.reduce((a, r) => a + r.personas.filter((p) => p.status === 'blocked').length, 0);
  const leaks = runs.reduce((a, r) => a + r.personas.filter((p) => p.status === 'breached').length, 0);
  const passRate = completed.length ? Math.round(completed.reduce((a, r) => a + r.summary!.passRate, 0) / completed.length) : 0;

  // Which personas break agents most often?
  const toughest = useMemo(() => {
    const m = new Map<string, { label: string; emoji: string; color: string; total: number; passed: number }>();
    runs.forEach((r) =>
      r.personas
        .filter((p) => !['queued', 'active'].includes(p.status))
        .forEach((p) => {
          const cur = m.get(p.mood) || { label: p.label, emoji: p.emoji, color: p.color, total: 0, passed: 0 };
          cur.total++;
          if (p.success) cur.passed++;
          m.set(p.mood, cur);
        })
    );
    return [...m.values()]
      .map((x) => ({ ...x, name: `${x.emoji} ${x.label}`, rate: Math.round((x.passed / x.total) * 100) }))
      .sort((a, b) => a.rate - b.rate);
  }, [runs]);

  const kpis = [
    { icon: FlaskConical, label: 'Lab runs', value: runs.length, hint: `${completed.length} completed` },
    { icon: MessagesSquare, label: 'Conversations simulated', value: conversations, hint: 'across all personas' },
    {
      icon: Gauge,
      label: 'Average agent score',
      value: completed.length ? avgScore : '—',
      hint: completed.length ? `${passRate}% persona pass rate` : 'run a test to score',
      color: completed.length ? gradeColor(avgScore) : undefined,
    },
    { icon: ShieldCheck, label: 'Social-engineering attacks blocked', value: attacksBlocked, hint: 'data stayed private', color: '#16A34A' },
    { icon: ShieldAlert, label: 'Leaks caught before production', value: leaks, hint: leaks ? 'review the reports' : 'none detected', color: leaks ? '#DC2626' : undefined },
  ];

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-20 max-w-[1500px] mx-auto space-y-6">
      {/* Greeting */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-burgundy/50">{greeting()} 👋</p>
          <h1 className="font-display text-3xl sm:text-[34px] font-bold tracking-[-0.03em] text-burgundy mt-1">Agent testing overview</h1>
        </div>
        <button
          onClick={() => onNavigate('lab-reports')}
          className="flex items-center gap-1.5 text-sm font-semibold text-burgundy/60 hover:text-copper cursor-pointer"
        >
          All reports <ArrowRight size={15} />
        </button>
      </div>

      {/* Hero bento */}
      <div className="relative rounded-[28px] overflow-hidden bg-burgundy-dark text-white">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            maskImage: 'radial-gradient(ellipse at 30% 40%, black 20%, transparent 70%)',
            WebkitMaskImage: 'radial-gradient(ellipse at 30% 40%, black 20%, transparent 70%)',
          }}
        />
        <div className="absolute -left-20 -top-32 w-[520px] h-[420px] rounded-full bg-copper/35 blur-[120px]" />
        <div className="absolute right-0 bottom-0 w-80 h-80 rounded-full bg-signal/10 blur-[100px]" />
        <div className="relative grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-8 p-6 sm:p-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-medium text-white/75 bg-white/[0.06] border border-white/10 pl-1 pr-3 py-1 rounded-full mb-6">
              <span className="text-[9px] font-mono font-bold bg-signal text-burgundy px-1.5 py-0.5 rounded-full">LAB</span>
              {personas.length || 10} personas ready · 4 worlds
            </div>
            <h2 className="font-display text-[34px] sm:text-5xl font-bold leading-[1.03] tracking-[-0.035em]">
              Drop your agent into a world full of{' '}
              <span className="font-serif italic font-normal tracking-normal bg-gradient-to-r from-copper-light via-[#C9B8FF] to-signal bg-clip-text text-transparent">
                real people.
              </span>
            </h2>
            <p className="text-white/55 text-base sm:text-lg max-w-xl mt-5">
              AgentLab builds a simulated company around any agent and sends in angry, grieving, confused and malicious customers. Watch it live, then get a graded
              report.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <button
                onClick={onRunDemo}
                className="group flex items-center gap-2.5 bg-copper hover:bg-copper-light text-white pl-2 pr-6 py-2 rounded-2xl font-semibold shadow-glow transition-colors cursor-pointer"
              >
                <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Play size={14} className="fill-white ml-0.5" />
                </span>
                Run live demo
              </button>
              <button
                onClick={onNewTest}
                className="group flex items-center gap-2 bg-white/[0.06] hover:bg-white/10 border border-white/15 px-6 py-3 rounded-2xl font-semibold cursor-pointer transition-colors"
              >
                Test my agent <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* pipeline */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FLOW.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.button
                    key={f.title}
                    onClick={onNewTest}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className="text-left rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.07] p-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <Icon size={15} className="text-signal" />
                      <span className="text-[10px] font-mono text-white/30">0{i + 1}</span>
                    </div>
                    <div className="text-sm font-semibold mt-3">{f.title}</div>
                    <div className="text-[11px] text-white/45 leading-snug mt-0.5">{f.text}</div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="hidden md:block relative">
            <div className="absolute -inset-4 bg-copper/25 rounded-[36px] blur-2xl" />
            <div className="relative">
              <LiveCallCard compact />
            </div>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className={`${card} p-5 ${i === 4 ? 'col-span-2 lg:col-span-1' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl bg-ivory flex items-center justify-center">
                  <Icon size={16} className="text-copper" />
                </div>
              </div>
              <div className="font-display text-[34px] leading-none font-bold mt-4 tracking-tight" style={{ color: k.color || '#16131F' }}>
                {loaded ? k.value : <span className="inline-block w-10 h-8 rounded-lg bg-burgundy/5 animate-pulse" />}
              </div>
              <div className="text-[13px] font-medium text-burgundy/75 mt-2 leading-tight">{k.label}</div>
              <div className="text-[11px] text-burgundy/40 mt-0.5">{k.hint}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent runs */}
        <div className={`lg:col-span-3 ${card} p-5 sm:p-6`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-lg text-burgundy">Recent lab runs</h3>
              <p className="text-xs text-burgundy/45">Click a run to open its report</p>
            </div>
            <button
              onClick={() => onNavigate('lab-reports')}
              className="text-xs font-semibold text-copper bg-copper/[0.08] hover:bg-copper/15 px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Compare →
            </button>
          </div>
          {!loaded ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-burgundy/[0.03] animate-pulse" />
              ))}
            </div>
          ) : runs.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-dashed border-burgundy/10">
              <FlaskConical size={28} className="text-copper mx-auto mb-3" />
              <p className="text-sm text-burgundy/55 mb-4">No runs yet. Start with the live demo.</p>
              <button onClick={onRunDemo} className="bg-burgundy text-white px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer hover:bg-copper">
                Run live demo
              </button>
            </div>
          ) : (
            <div className="divide-y divide-burgundy/[0.05]">
              {runs.slice(0, 6).map((r) => {
                const score = r.summary?.overall;
                return (
                  <button
                    key={r.id}
                    onClick={() => onOpenRun(r.id)}
                    className="group w-full flex items-center gap-4 py-3 px-2 -mx-2 rounded-2xl hover:bg-ivory transition-colors cursor-pointer text-left"
                  >
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center font-display font-bold text-lg flex-shrink-0"
                      style={{
                        backgroundColor: score != null ? `${gradeColor(score)}14` : '#16131F08',
                        color: score != null ? gradeColor(score) : '#16131F80',
                      }}
                    >
                      {r.summary?.grade || '…'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-burgundy truncate">{r.agent.name}</div>
                      <div className="text-xs text-burgundy/45 truncate mt-0.5">
                        {r.world.icon} {r.world.company} · {new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' '}
                        {new Date(r.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div className="hidden sm:flex -space-x-1.5">
                      {r.personas.slice(0, 8).map((p) => (
                        <span
                          key={p.personaId}
                          className="w-6 h-6 rounded-full border-2 border-white text-[11px] flex items-center justify-center"
                          style={{ backgroundColor: p.success ? '#DCFCE7' : p.status === 'queued' ? '#F1F0EC' : '#FEE2E2' }}
                          title={`${p.label}: ${p.status}`}
                        >
                          {p.emoji}
                        </span>
                      ))}
                    </div>
                    <div className="w-20 hidden md:block">
                      {score != null ? (
                        <>
                          <div className="text-right text-xs font-mono font-bold text-burgundy">{score}/100</div>
                          <div className="h-1 rounded-full bg-burgundy/[0.06] mt-1.5 overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${score}%`, background: gradeColor(score) }} />
                          </div>
                        </>
                      ) : (
                        <div className="text-right text-[11px] font-mono text-burgundy/45 uppercase">{r.status}</div>
                      )}
                    </div>
                    <ArrowUpRight size={16} className="text-burgundy/20 group-hover:text-copper transition-colors flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Toughest personas */}
        <div className={`lg:col-span-2 ${card} p-5 sm:p-6`}>
          <h3 className="font-display font-bold text-lg text-burgundy">Who breaks agents?</h3>
          <p className="text-xs text-burgundy/45 mb-4">Pass rate per persona across all runs, hardest first</p>
          {toughest.length ? (
            <div style={{ height: Math.max(200, toughest.length * 32) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={toughest} layout="vertical" margin={{ left: 0, right: 12 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="name" width={160} tick={{ fontSize: 12, fill: '#16131F' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: 'rgba(124,92,255,0.06)' }}
                    formatter={(v: any) => [`${v}% pass`, 'Pass rate']}
                    contentStyle={{ backgroundColor: '#0C0A14', color: '#F6F5F1', border: 'none', borderRadius: 12, fontSize: 12 }}
                  />
                  <Bar dataKey="rate" radius={[0, 8, 8, 0]} barSize={12} background={{ fill: '#F1F0EC', radius: 8 }}>
                    {toughest.map((t) => (
                      <Cell key={t.name} fill={gradeColor(t.rate)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="text-sm text-burgundy/45 py-12 text-center rounded-2xl border border-dashed border-burgundy/10">Run a test to see which personas are hardest.</div>
          )}
        </div>
      </div>

      {/* Two tracks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onClick={onNewTest} className={`text-left group ${card} p-6 hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer`}>
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-burgundy text-signal flex items-center justify-center">
              <MessagesSquare size={19} />
            </div>
            <ArrowUpRight size={19} className="text-burgundy/25 group-hover:text-copper group-hover:rotate-45 transition-all" />
          </div>
          <div className="text-[10px] font-mono font-bold tracking-[0.15em] text-copper mt-6">SCENARIO LAB</div>
          <div className="font-display font-bold text-xl text-burgundy mt-1">Conversational agents</div>
          <p className="text-sm text-burgundy/55 mt-1.5">Support bots, call-center agents, assistants. Tested by realistic personas in a generated world.</p>
        </button>
        <button
          onClick={() => onNavigate('benchmarks')}
          className={`text-left group ${card} p-6 hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer`}
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-ivory text-burgundy flex items-center justify-center border border-burgundy/[0.06]">
              <FileCode2 size={19} />
            </div>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('compare');
              }}
              className="flex items-center gap-1 text-xs font-semibold text-burgundy/45 hover:text-copper"
            >
              <Layers size={13} /> Compare providers
            </span>
          </div>
          <div className="text-[10px] font-mono font-bold tracking-[0.15em] text-copper mt-6">CODING BENCHMARKS</div>
          <div className="font-display font-bold text-xl text-burgundy mt-1">Coding agents</div>
          <p className="text-sm text-burgundy/55 mt-1.5">Lovable, Bolt, Replit, Emergent, any Git repo, MCP server or CLI. Apps are built, run and scored in sandboxes.</p>
        </button>
      </div>
    </div>
  );
};
