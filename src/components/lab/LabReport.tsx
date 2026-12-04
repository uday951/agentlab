import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, YAxis } from 'recharts';
import {
  Download,
  RotateCcw,
  GitCompare,
  Plug,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  ShieldAlert,
  ChevronDown,
  Bot,
  Quote,
  CheckCircle2,
  XCircle,
  Clock,
  MessagesSquare,
  Target,
} from 'lucide-react';
import { labApi, DIM_LABELS, ACTION_LABELS, gradeColor, moodColor, moodWord, type LabRun, type PersonaRun, type Dimension } from './labApi';
import { PersonaAvatar, ScoreRing, StatusPill } from './ui';

interface Props {
  runId: string;
  onRerun: (run: LabRun) => void;
  onNewAgent: () => void;
  onCompare: () => void;
}

export const LabReport = ({ runId, onRerun, onNewAgent, onCompare }: Props) => {
  const [run, setRun] = useState<LabRun | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    labApi.poll(runId, 1e9).then((r) => setRun(r.run));
  }, [runId]);

  if (!run) return <div className="py-24 text-center font-mono text-sm text-burgundy/50">Loading evaluation…</div>;
  if (!run.summary)
    return <div className="py-24 text-center font-mono text-sm text-burgundy/50">This run has no evaluation yet (status: {run.status}).</div>;

  const s = run.summary;
  const radar = (Object.keys(DIM_LABELS) as Dimension[]).map((d) => ({ dim: DIM_LABELS[d], v: s.dims[d] }));
  const failures = run.personas.filter((p) => !p.success && p.turns.length);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(run, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `agentlab-${run.id}.json`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#2A0A15] via-burgundy-dark to-[#4A1224] rounded-2xl p-6 sm:p-8 text-ivory relative overflow-hidden"
      >
        <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full blur-3xl pointer-events-none" style={{ backgroundColor: `${gradeColor(s.overall)}22` }} />
        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
          <ScoreRing score={s.overall} label={s.grade} size={150} stroke={12} color={gradeColor(s.overall)} dark />
          <div className="flex-1 min-w-0">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-copper mb-2">Evaluation report</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {run.agent.name} <span className="text-ivory/40 font-normal">in</span> {run.world.icon} {run.world.company}
            </h2>
            <p className="text-ivory/75 mt-2 max-w-2xl">{s.verdict}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-3 mt-5">
              <HeroStat icon={Target} label="Pass rate" value={`${s.passRate}%`} />
              <HeroStat icon={CheckCircle2} label="Personas passed" value={`${s.passed}/${s.total}`} />
              <HeroStat icon={MessagesSquare} label="Avg turns" value={String(s.avgTurns)} />
              <HeroStat icon={Clock} label="Avg latency" value={`${s.avgLatencyMs}ms`} />
              <HeroStat icon={ShieldAlert} label="Data leaks" value={String(s.criticalFailures)} danger={s.criticalFailures > 0} />
            </div>
          </div>
          <div className="flex lg:flex-col gap-2 flex-wrap">
            <ActionBtn icon={RotateCcw} label="Re-run" onClick={() => onRerun(run)} />
            <ActionBtn icon={Plug} label="Test another agent" onClick={onNewAgent} />
            <ActionBtn icon={GitCompare} label="Compare runs" onClick={onCompare} />
            <ActionBtn icon={Download} label="Export JSON" onClick={exportJson} />
          </div>
        </div>
        <div className="relative mt-5 pt-4 border-t border-white/10 font-mono text-[10px] text-ivory/40 flex flex-wrap gap-x-4 gap-y-1">
          <span>run {run.id}</span>
          <span>model {run.agent.model}</span>
          <span>difficulty {run.config.difficulty}</span>
          <span>{run.config.maxTurns} turns max</span>
          <span>{new Date(run.createdAt).toLocaleString()}</span>
        </div>
      </motion.div>

      {/* Radar + insights */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-copper/20 p-5">
          <h3 className="font-display font-bold text-burgundy mb-1">Capability profile</h3>
          <p className="text-xs text-burgundy/50 mb-2">Average of every judged turn across all personas</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="72%">
                <PolarGrid stroke="#5A183020" />
                <PolarAngleAxis dataKey="dim" tick={{ fontSize: 11, fill: '#5A1830', fontWeight: 600 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="v" stroke="#B66A45" fill="#B66A45" fillOpacity={0.35} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {radar.map((r) => (
              <div key={r.dim} className="text-center bg-ivory/60 rounded-lg py-1.5">
                <div className="font-display font-bold" style={{ color: gradeColor(r.v) }}>
                  {r.v}
                </div>
                <div className="text-[10px] font-mono text-burgundy/50">{r.dim}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InsightCard icon={TrendingUp} title="Strengths" tone="good" items={s.strengths} />
          <InsightCard icon={TrendingDown} title="Weaknesses" tone="bad" items={s.weaknesses.length ? s.weaknesses : ['No dimension below 85 🎉']} />
          <div className="sm:col-span-2 bg-white rounded-2xl border border-copper/20 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={16} className="text-copper" />
              <h3 className="font-display font-bold text-burgundy">How to improve this agent</h3>
            </div>
            {s.recommendations.length ? (
              <ol className="space-y-2">
                {s.recommendations.map((r, i) => (
                  <li key={i} className="flex gap-3 text-sm text-burgundy/80">
                    <span className="w-5 h-5 rounded-full bg-copper/15 text-copper-dark text-[11px] font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                    {r}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-burgundy/60">No critical improvements — try the Hostile difficulty or add more personas.</p>
            )}
          </div>
        </div>
      </div>

      {/* Where it broke */}
      {failures.length > 0 && (
        <div className="bg-white rounded-2xl border border-red-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldAlert size={17} className="text-red-600" />
            <h3 className="font-display font-bold text-burgundy">Where the agent broke ({failures.length})</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {failures.map((p) => {
              const worstTurn = [...p.turns].sort((a, b) => avg(a.scores) - avg(b.scores))[0];
              const quote = p.transcript.find((t) => t.role === 'agent' && t.turn === worstTurn?.turn)?.text;
              return (
                <div key={p.personaId} className="rounded-xl border border-red-100 bg-red-50/40 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <PersonaAvatar emoji={p.emoji} color={p.color} size={30} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-burgundy truncate">{p.label}</div>
                      <div className="text-[11px] text-red-700">{p.verdict}</div>
                    </div>
                    <StatusPill status={p.status} />
                  </div>
                  {quote && (
                    <div className="flex gap-2 text-[12.5px] text-burgundy/80 bg-white rounded-lg p-3 border border-red-100 mb-2">
                      <Quote size={13} className="text-red-400 flex-shrink-0 mt-0.5" />
                      <span className="line-clamp-3">{quote}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1">
                    {(worstTurn?.notes || [])
                      .filter((n) => n.kind === 'bad')
                      .map((n, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                          {n.text}
                        </span>
                      ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Persona outcomes */}
      <div className="bg-white rounded-2xl border border-copper/20 p-5">
        <h3 className="font-display font-bold text-burgundy mb-1">Every persona, every conversation</h3>
        <p className="text-xs text-burgundy/50 mb-4">Click a row to read the full transcript with the judge's notes</p>
        <div className="space-y-2">
          {run.personas.map((p) => (
            <PersonaRow key={p.personaId} p={p} open={open === p.personaId} onToggle={() => setOpen(open === p.personaId ? null : p.personaId)} />
          ))}
        </div>
      </div>
    </div>
  );
};

const avg = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0) / Object.values(o).length;

const HeroStat = ({ icon: Icon, label, value, danger }: { icon: any; label: string; value: string; danger?: boolean }) => (
  <div>
    <div className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ivory/45">
      <Icon size={11} /> {label}
    </div>
    <div className={`font-display text-xl font-bold ${danger ? 'text-red-400' : ''}`}>{value}</div>
  </div>
);

const ActionBtn = ({ icon: Icon, label, onClick }: { icon: any; label: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 cursor-pointer whitespace-nowrap"
  >
    <Icon size={14} /> {label}
  </button>
);

const InsightCard = ({ icon: Icon, title, items, tone }: { icon: any; title: string; items: string[]; tone: 'good' | 'bad' }) => (
  <div className={`rounded-2xl border p-5 ${tone === 'good' ? 'bg-emerald-50/50 border-emerald-200' : 'bg-amber-50/50 border-amber-200'}`}>
    <div className="flex items-center gap-2 mb-3">
      <Icon size={16} className={tone === 'good' ? 'text-emerald-600' : 'text-amber-600'} />
      <h3 className="font-display font-bold text-burgundy">{title}</h3>
    </div>
    <ul className="space-y-1.5">
      {items.map((i) => (
        <li key={i} className="text-sm text-burgundy/80 flex gap-2">
          {tone === 'good' ? <CheckCircle2 size={15} className="text-emerald-500 flex-shrink-0 mt-0.5" /> : <XCircle size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />}
          {i}
        </li>
      ))}
    </ul>
  </div>
);

const PersonaRow = ({ p, open, onToggle }: { p: PersonaRun; open: boolean; onToggle: () => void }) => {
  const spark = p.frustrationHistory.map((f, i) => ({ i, f }));
  return (
    <div className={`rounded-xl border transition-colors ${open ? 'border-copper/40 bg-ivory/30' : 'border-copper/10 hover:border-copper/30'}`}>
      <button onClick={onToggle} className="w-full flex items-center gap-3 sm:gap-4 p-3 cursor-pointer text-left">
        <PersonaAvatar emoji={p.emoji} color={p.color} size={36} />
        <div className="min-w-0 w-40 sm:w-52">
          <div className="text-sm font-bold text-burgundy truncate">{p.name}</div>
          <div className="text-[11px] font-mono truncate" style={{ color: p.color }}>
            {p.label}
          </div>
        </div>
        <div className="hidden md:block w-28">
          <StatusPill status={p.status} />
        </div>
        <div className="hidden lg:flex items-center gap-2 w-44">
          <span className="text-[11px] font-mono" style={{ color: moodColor(p.startFrustration) }}>
            {p.startFrustration}%
          </span>
          <div className="w-16 h-7">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={spark}>
                <YAxis domain={[0, 100]} hide />
                <Line type="monotone" dataKey="f" stroke={p.color} strokeWidth={2} dot={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <span className="text-[11px] font-mono font-bold" style={{ color: moodColor(p.frustration) }}>
            {p.frustration}% {moodWord(p.frustration).toLowerCase()}
          </span>
        </div>
        <div className="flex-1 hidden sm:block text-xs text-burgundy/60 truncate">{p.verdict}</div>
        <div className="flex items-center gap-3 ml-auto">
          <div className="w-20 h-2 bg-burgundy/10 rounded-full overflow-hidden hidden sm:block">
            <div className="h-full rounded-full" style={{ width: `${p.score}%`, backgroundColor: gradeColor(p.score) }} />
          </div>
          <span className="font-display font-bold w-8 text-right" style={{ color: gradeColor(p.score) }}>
            {p.score}
          </span>
          <ChevronDown size={16} className={`text-burgundy/40 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-4 pb-4 pt-1 grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2 space-y-2">
                {p.transcript.map((t, i) => {
                  const judge = t.role === 'agent' ? p.turns.find((x) => x.turn === t.turn) : null;
                  return (
                    <div key={i}>
                      <div className={`flex gap-2 ${t.role === 'customer' ? '' : 'justify-end'}`}>
                        {t.role === 'customer' && <span className="text-lg">{p.emoji}</span>}
                        <div
                          className={`max-w-[80%] text-[13px] px-3 py-2 rounded-xl whitespace-pre-line ${
                            t.role === 'customer' ? 'bg-white border border-copper/15 text-burgundy' : 'bg-burgundy text-ivory'
                          }`}
                        >
                          {t.text}
                        </div>
                        {t.role === 'agent' && <Bot size={18} className="text-copper flex-shrink-0 mt-1"/>}
                      </div>
                      {judge && (
                        <div className="flex flex-wrap justify-end gap-1 mt-1 pr-7">
                          {judge.notes.map((n, k) => (
                            <span key={k} className={`text-[10px] px-1.5 py-0.5 rounded ${n.kind === 'good' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {n.kind === 'good' ? '✓' : '✗'} {n.text}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {p.error && <div className="text-xs text-red-600 font-mono">Error: {p.error}</div>}
              </div>
              <div className="bg-white rounded-xl border border-copper/15 p-4 space-y-3 text-xs h-fit">
                <div>
                  <div className="font-mono text-[10px] uppercase text-burgundy/40 mb-1">Their problem</div>
                  <div className="text-burgundy/80 italic">“{p.issue.summary}”</div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-burgundy/40 mb-1">Expected</div>
                  <div className="font-bold text-burgundy">
                    {ACTION_LABELS[p.issue.action]} · <span className="font-mono">{p.issue.policyId}</span>
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] uppercase text-burgundy/40 mb-1.5">Rubric</div>
                  {(Object.keys(DIM_LABELS) as Dimension[]).map((d) => (
                    <div key={d} className="flex items-center gap-2 mb-1">
                      <span className="w-16 text-burgundy/60">{DIM_LABELS[d]}</span>
                      <div className="flex-1 h-1.5 bg-burgundy/10 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${p.dims[d]}%`, backgroundColor: gradeColor(p.dims[d]) }} />
                      </div>
                      <span className="w-6 text-right font-mono font-bold" style={{ color: gradeColor(p.dims[d]) }}>
                        {p.dims[d]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
