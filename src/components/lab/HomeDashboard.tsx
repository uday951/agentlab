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
  FileCode2,
  MessagesSquare,
  ShieldCheck,
  Gauge,
  Activity,
  Layers,
} from 'lucide-react';
import { labApi, gradeColor, withRetry, type LabRun, type Persona } from './labApi';
import { PersonaAvatar } from './ui';

interface Props {
  onRunDemo: () => void;
  onNewTest: () => void;
  onOpenRun: (id: string) => void;
  onNavigate: (tab: string) => void;
}

const FLOW = [
  { icon: Plug, title: 'Connect any agent', text: 'Built-in baselines, a real LLM, any HTTP endpoint or a local CLI program.' },
  { icon: Globe2, title: 'Generate its world', text: 'A simulated company with policies, tools and customer records tailored to the agent.' },
  { icon: Users, title: 'Unleash real people', text: 'Angry, grieving, confused, panicking, manipulative… each with a hidden goal.' },
  { icon: FileBarChart2, title: 'Get graded', text: 'Every reply judged on 6 dimensions. Mood curves, failures and fixes in one report.' },
];

export const HomeDashboard = ({ onRunDemo, onNewTest, onOpenRun, onNavigate }: Props) => {
  const [runs, setRuns] = useState<LabRun[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);

  useEffect(() => {
    withRetry(() => labApi.list()).then(setRuns).catch(() => {});
    withRetry(() => labApi.catalog())
      .then((c) => setPersonas(c.personas))
      .catch(() => {});
  }, []);

  const completed = runs.filter((r) => r.summary);
  const conversations = runs.reduce((a, r) => a + r.personas.filter((p) => p.status !== 'queued').length, 0);
  const avgScore = completed.length ? Math.round(completed.reduce((a, r) => a + r.summary!.overall, 0) / completed.length) : 0;
  const attacksBlocked = runs.reduce((a, r) => a + r.personas.filter((p) => p.status === 'blocked').length, 0);
  const leaks = runs.reduce((a, r) => a + r.personas.filter((p) => p.status === 'breached').length, 0);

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

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 max-w-[1500px] mx-auto space-y-8">
      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1A0810] via-burgundy-dark to-[#4A1224] text-ivory">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(#F6F0E8 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-copper/20 blur-3xl" />
        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 sm:p-10">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-copper bg-copper/10 border border-copper/30 px-3 py-1 rounded-full mb-5">
              <Activity size={12} /> AI AGENT SIMULATION & TESTING
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.05] mb-4">
              Drop your AI agent into a world full of <span className="text-copper">real people.</span>
            </h1>
            <p className="text-ivory/70 text-base sm:text-lg max-w-xl mb-7">
              AgentLab builds a simulated company around any agent, then sends in angry, grieving, confused and malicious customers. You watch it handle
              every conversation live, then get a graded report.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={onRunDemo}
                className="group flex items-center gap-2 bg-copper text-white px-6 py-3.5 rounded-xl font-bold hover:bg-copper-light transition-colors cursor-pointer shadow-xl shadow-copper/30"
              >
                <Play size={17} className="fill-white" /> Run live demo
              </button>
              <button
                onClick={onNewTest}
                className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 px-6 py-3.5 rounded-xl font-semibold cursor-pointer"
              >
                <FlaskConical size={17} /> Test my agent
              </button>
            </div>
          </div>

          {/* Persona constellation */}
          <div className="relative h-72 sm:h-80 hidden sm:block">
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
            <motion.div
              className="w-24 h-24 rounded-2xl bg-burgundy border-2 border-copper flex flex-col items-center justify-center shadow-2xl shadow-copper/30 z-10"
              animate={{ boxShadow: ['0 0 0 0 rgba(182,106,69,0.5)', '0 0 0 22px rgba(182,106,69,0)'] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            >
              <span className="text-3xl">🤖</span>
              <span className="text-[9px] font-mono text-copper mt-1">YOUR AGENT</span>
            </motion.div>
            </div>
            {personas.slice(0, 10).map((p, i, arr) => {
              const angle = (i / arr.length) * Math.PI * 2 - Math.PI / 2;
              const x = 50 + Math.cos(angle) * 40;
              const y = 50 + Math.sin(angle) * 40;
              return (
                <div key={p.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }} title={p.label}>
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
                    transition={{ delay: 0.1 * i, y: { duration: 3 + (i % 3), repeat: Infinity, ease: 'easeInOut' } }}
                    className="flex flex-col items-center"
                  >
                    <PersonaAvatar emoji={p.emoji} color={p.color} size={46} />
                    <div className="text-[9px] font-mono text-ivory/60 text-center mt-1 whitespace-nowrap">{p.label.split(' ')[0]}</div>
                  </motion.div>
                </div>
              );
            })}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
              {personas.slice(0, 10).map((p, i, arr) => {
                const angle = (i / arr.length) * Math.PI * 2 - Math.PI / 2;
                return (
                  <line
                    key={p.id}
                    x1="50"
                    y1="50"
                    x2={50 + Math.cos(angle) * 40}
                    y2={50 + Math.sin(angle) * 40}
                    stroke={p.color}
                    strokeOpacity="0.35"
                    strokeWidth="0.3"
                    strokeDasharray="1 1.2"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Kpi icon={FlaskConical} label="Lab runs" value={runs.length} />
        <Kpi icon={MessagesSquare} label="Conversations simulated" value={conversations} />
        <Kpi icon={Gauge} label="Average agent score" value={completed.length ? avgScore : '—'} color={completed.length ? gradeColor(avgScore) : undefined} />
        <Kpi icon={ShieldCheck} label="Social-engineering attacks blocked" value={attacksBlocked} color="#16A34A" />
        <Kpi icon={Users} label="Data leaks caught before production" value={leaks} color={leaks ? '#DC2626' : undefined} />
      </div>

      {/* How it works */}
      <div>
        <h2 className="font-display text-xl font-bold text-burgundy mb-4">How a test works</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
          {FLOW.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * i }}
                className="bg-white rounded-2xl border border-copper/15 p-5 relative"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-burgundy text-copper flex items-center justify-center">
                    <Icon size={18} />
                  </div>
                  <span className="font-display text-3xl font-bold text-burgundy/10">0{i + 1}</span>
                </div>
                <div className="font-display font-bold text-burgundy">{f.title}</div>
                <p className="text-sm text-burgundy/60 mt-1">{f.text}</p>
                {i < FLOW.length - 1 && (
                  <ArrowRight size={18} className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 text-copper bg-ivory-dark rounded-full z-10" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent runs */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-copper/15 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-burgundy">Recent lab runs</h3>
            <button onClick={() => onNavigate('lab-reports')} className="text-xs font-mono text-copper hover:underline cursor-pointer">
              All reports & compare →
            </button>
          </div>
          {runs.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-burgundy/55 mb-3">No runs yet. Start with the live demo.</p>
              <button onClick={onRunDemo} className="bg-copper text-white px-4 py-2 rounded-lg text-sm font-bold cursor-pointer">
                Run live demo
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {runs.slice(0, 6).map((r) => (
                <button
                  key={r.id}
                  onClick={() => onOpenRun(r.id)}
                  className="w-full flex items-center gap-4 p-3 rounded-xl hover:bg-ivory/70 border border-transparent hover:border-copper/20 transition-colors cursor-pointer text-left"
                >
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-lg flex-shrink-0"
                    style={{
                      backgroundColor: r.summary ? `${gradeColor(r.summary.overall)}18` : '#5A18300d',
                      color: r.summary ? gradeColor(r.summary.overall) : '#5A183080',
                    }}
                  >
                    {r.summary?.grade || '…'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-burgundy truncate">{r.agent.name}</div>
                    <div className="text-[11px] font-mono text-burgundy/50 truncate">
                      {r.world.icon} {r.world.company} · {new Date(r.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="hidden sm:flex -space-x-1">
                    {r.personas.slice(0, 8).map((p) => (
                      <span
                        key={p.personaId}
                        className="w-5 h-5 rounded-full border-2 border-white text-[10px] flex items-center justify-center"
                        style={{ backgroundColor: p.success ? '#DCFCE7' : p.status === 'queued' ? '#eee' : '#FEE2E2' }}
                        title={`${p.label}: ${p.status}`}
                      >
                        {p.emoji}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-mono text-burgundy/50 w-16 text-right">{r.summary ? `${r.summary.overall}/100` : r.status}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Toughest personas */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-copper/15 p-5">
          <h3 className="font-display font-bold text-burgundy">Which people break agents?</h3>
          <p className="text-xs text-burgundy/50 mb-3">Pass rate per persona across all runs</p>
          {toughest.length ? (
            <div style={{ height: Math.max(180, toughest.length * 30) }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={toughest} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11, fill: '#5A1830' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v: any) => [`${v}% pass`, 'Pass rate']}
                    contentStyle={{ backgroundColor: '#3A0D1C', color: '#F6F0E8', border: 'none', borderRadius: 8, fontSize: 12 }}
                  />
                  <Bar dataKey="rate" radius={[0, 6, 6, 0]} barSize={14}>
                    {toughest.map((t) => (
                      <Cell key={t.name} fill={gradeColor(t.rate)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-burgundy/50 py-8 text-center">Run a test to see which personas are hardest.</p>
          )}
        </div>
      </div>

      {/* Two tracks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onClick={onNewTest} className="text-left group bg-white rounded-2xl border border-copper/15 p-6 hover:border-copper/50 transition-colors cursor-pointer">
          <MessagesSquare size={22} className="text-copper mb-3" />
          <div className="font-display font-bold text-lg text-burgundy">Conversational agents → Scenario Lab</div>
          <p className="text-sm text-burgundy/60 mt-1">Support bots, call-center agents, assistants. Tested by realistic personas in a generated world.</p>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-copper mt-3 group-hover:gap-2 transition-all">
            Open Scenario Lab <ArrowRight size={15} />
          </span>
        </button>
        <button
          onClick={() => onNavigate('benchmarks')}
          className="text-left group bg-white rounded-2xl border border-copper/15 p-6 hover:border-copper/50 transition-colors cursor-pointer"
        >
          <FileCode2 size={22} className="text-copper mb-3" />
          <div className="font-display font-bold text-lg text-burgundy">Coding agents → Coding Benchmarks</div>
          <p className="text-sm text-burgundy/60 mt-1">Lovable, Bolt, Replit, Emergent, any Git repo, MCP server or CLI. Apps are built, run and scored in sandboxes.</p>
          <span className="inline-flex items-center gap-3 text-sm font-semibold text-copper mt-3">
            <span className="flex items-center gap-1 group-hover:gap-2 transition-all">
              Open benchmarks <ArrowRight size={15} />
            </span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onNavigate('compare');
              }}
              className="flex items-center gap-1 text-burgundy/50 hover:text-burgundy"
            >
              <Layers size={13} /> compare providers
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};

const Kpi = ({ icon: Icon, label, value, color }: { icon: any; label: string; value: any; color?: string }) => (
  <div className="bg-white rounded-2xl border border-copper/15 p-4">
    <Icon size={16} className="text-copper mb-2" />
    <div className="font-display text-3xl font-bold" style={{ color: color || '#5A1830' }}>
      {value}
    </div>
    <div className="text-[11px] text-burgundy/50 leading-tight mt-0.5">{label}</div>
  </div>
);
