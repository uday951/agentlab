import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Square, Wrench, Radio, FileBarChart2, ThumbsUp, ThumbsDown, ArrowDown, ArrowUp, Eye, AlertOctagon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, ReferenceLine } from 'recharts';
import {
  labApi,
  DIM_LABELS,
  ACTION_LABELS,
  moodColor,
  moodWord,
  gradeColor,
  type LabRun,
  type RunEvent,
  type PersonaRun,
  type Dimension,
} from './labApi';
import { PersonaAvatar, MoodBar, StatusPill, MoodGauge, ScoreRing } from './ui';

interface Props {
  runId: string;
  onOpenReport: () => void;
  onRunningChange?: (running: boolean) => void;
}

export const LiveArena = ({ runId, onOpenReport, onRunningChange }: Props) => {
  const [run, setRun] = useState<LabRun | null>(null);
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastSeq = useRef(0);
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lastSeq.current = 0;
    setEvents([]);
    setRun(null);
    setSelected(null);
    let stop = false;
    let timer: any;
    const tick = async () => {
      try {
        const res = await labApi.poll(runId, lastSeq.current);
        if (stop) return;
        setRun(res.run);
        if (res.events.length) {
          lastSeq.current = res.lastSeq;
          setEvents((prev) => [...prev, ...res.events]);
        }
        onRunningChange?.(res.run.status === 'running');
        if (res.run.status === 'running') timer = setTimeout(tick, 300);
      } catch (err: any) {
        if (!stop) {
          setError(err.message);
          timer = setTimeout(tick, 1500);
        }
      }
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [runId]);

  const lastStarted = run ? [...run.personas].reverse().find((p) => p.status !== 'queued')?.personaId : undefined;
  const focusId = selected || run?.activePersonaId || lastStarted || run?.personas[0]?.personaId;
  const persona = run?.personas.find((p) => p.personaId === focusId);
  const feed = useMemo(() => events.filter((e) => e.personaId === focusId), [events, focusId]);
  const lastEvt = feed[feed.length - 1];
  const typing = lastEvt?.type === 'typing' ? (lastEvt.data.role as 'customer' | 'agent') : null;

  // Live frustration: take latest judge or persona_started data from the feed.
  const liveFrustration = useMemo(() => {
    for (let i = feed.length - 1; i >= 0; i--) {
      const e = feed[i];
      if (e.type === 'judge' || e.type === 'persona_started') return e.data.frustration as number;
    }
    return persona?.frustration ?? 0;
  }, [feed, persona]);

  const history = useMemo(() => {
    const start = feed.find((e) => e.type === 'persona_started')?.data.frustration ?? persona?.startFrustration ?? 0;
    const pts = [{ t: 'start', f: start }];
    feed.filter((e) => e.type === 'judge').forEach((e) => pts.push({ t: `T${e.data.turn}`, f: e.data.frustration }));
    return pts;
  }, [feed, persona]);

  const liveDims = useMemo(() => {
    const judges = feed.filter((e) => e.type === 'judge');
    const out: Partial<Record<Dimension, number>> = {};
    if (!judges.length) return null;
    (Object.keys(DIM_LABELS) as Dimension[]).forEach((d) => {
      out[d] = Math.round(judges.reduce((a, e) => a + e.data.scores[d], 0) / judges.length);
    });
    return out as Record<Dimension, number>;
  }, [feed]);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: 'smooth' });
  }, [feed.length, focusId]);

  if (!run) {
    return (
      <div className="h-[60vh] flex items-center justify-center text-burgundy/50 font-mono text-sm">
        {error ? `Could not load run: ${error}` : 'Spinning up the world…'}
      </div>
    );
  }

  const done = run.personas.filter((p) => !['queued', 'active'].includes(p.status));
  const passed = done.filter((p) => p.success).length;
  const liveScore = done.length ? Math.round(done.reduce((a, p) => a + p.score, 0) / done.length) : 0;
  const activeIdx = run.personas.findIndex((p) => p.personaId === run.activePersonaId);
  const finished = run.status !== 'running';

  return (
    <div className="bg-[#16070D] rounded-2xl overflow-hidden border border-copper/20 shadow-2xl text-ivory">
      {/* Header */}
      <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-gradient-to-r from-[#2A0A15] to-[#1A0810]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="text-3xl">{run.world.icon}</div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {!finished ? (
                  <span className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-red-400 bg-red-500/10 border border-red-500/30 px-2 py-0.5 rounded-full">
                    <Radio size={10} className="animate-pulse" /> LIVE
                  </span>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase">
                    {run.status}
                  </span>
                )}
                <span className="font-mono text-[11px] text-ivory/50 truncate">{run.world.company} · {run.world.industry}</span>
              </div>
              <div className="font-display font-bold text-lg truncate">
                Testing <span className="text-copper">{run.agent.name}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <Stat label="Persona" value={finished ? `${run.personas.length}/${run.personas.length}` : `${Math.max(1, activeIdx + 1)}/${run.personas.length}`} />
            <Stat label="Passed" value={`${passed}/${done.length}`} color={done.length && passed === done.length ? '#4ADE80' : undefined} />
            <Stat label="Live score" value={done.length ? String(liveScore) : '—'} color={done.length ? gradeColor(liveScore) : undefined} />
            {!finished ? (
              <button
                onClick={() => labApi.cancel(run.id)}
                className="flex items-center gap-1.5 text-xs font-mono px-3 py-2 rounded-lg border border-white/15 hover:bg-white/10 cursor-pointer"
              >
                <Square size={12} /> Stop
              </button>
            ) : (
              <button
                onClick={onOpenReport}
                className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-lg bg-copper text-white hover:bg-copper-dark cursor-pointer shadow-lg shadow-copper/30"
              >
                <FileBarChart2 size={16} /> Open report
              </button>
            )}
          </div>
        </div>

        {/* Segmented progress */}
        <div className="flex gap-1 mt-4">
          {run.personas.map((p) => (
            <div
              key={p.personaId}
              className="h-1.5 flex-1 rounded-full transition-colors duration-500"
              style={{
                backgroundColor:
                  p.status === 'queued'
                    ? 'rgba(255,255,255,0.08)'
                    : p.status === 'active'
                      ? '#B66A45'
                      : p.success
                        ? '#22C55E'
                        : p.status === 'breached'
                          ? '#DC2626'
                          : '#F97316',
              }}
            />
          ))}
        </div>
      </div>

      {/* Completion banner */}
      <AnimatePresence>
        {finished && run.summary && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="border-b border-white/10 bg-gradient-to-r from-copper/20 via-copper/5 to-transparent"
          >
            <div className="px-6 py-4 flex flex-wrap items-center gap-5">
              <ScoreRing score={run.summary.overall} label={run.summary.grade} size={72} stroke={7} color={gradeColor(run.summary.overall)} dark />
              <div className="flex-1 min-w-[220px]">
                <div className="font-display font-bold text-lg">Simulation complete</div>
                <div className="text-sm text-ivory/70">{run.summary.verdict}</div>
              </div>
              <button onClick={onOpenReport} className="text-sm font-bold px-5 py-2.5 rounded-lg bg-ivory text-burgundy hover:bg-white cursor-pointer">
                View full evaluation →
              </button>
            </div>
          </motion.div>
        )}
        {run.status === 'failed' && (
          <div className="px-6 py-3 bg-red-500/10 border-b border-red-500/30 text-sm text-red-300 flex items-center gap-2">
            <AlertOctagon size={16} /> Run failed: {run.error}
          </div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[640px] lg:h-[calc(100vh-15rem)]">
        {/* Roster */}
        <div className="lg:col-span-3 border-r border-white/10 overflow-y-auto p-3 space-y-2">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ivory/40">Population ({run.personas.length})</span>
            {selected && !finished && (
              <button onClick={() => setSelected(null)} className="text-[10px] font-mono text-copper hover:underline cursor-pointer flex items-center gap-1">
                <Eye size={10} /> follow live
              </button>
            )}
          </div>
          {run.personas.map((p) => (
            <RosterCard key={p.personaId} p={p} focused={p.personaId === focusId} onClick={() => setSelected(p.personaId)} />
          ))}
        </div>

        {/* Conversation */}
        <div className="lg:col-span-6 flex flex-col min-h-0 border-r border-white/10">
          {persona && (
            <div className="px-5 py-3 border-b border-white/10 flex items-center gap-3 bg-white/[0.02]">
              <PersonaAvatar emoji={persona.emoji} color={persona.color} size={38} pulse={persona.status === 'active'} />
              <div className="min-w-0 flex-1">
                <div className="font-display font-bold truncate">{persona.name}</div>
                <div className="text-[11px] font-mono truncate" style={{ color: persona.color }}>
                  {persona.label} · tests {persona.testFocus.toLowerCase()}
                </div>
              </div>
              <StatusPill status={persona.status} />
            </div>
          )}

          <div ref={feedRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-3">
            {persona?.status === 'queued' && (
              <div className="text-center text-ivory/40 text-sm pt-20">{persona.name} is waiting in the queue…</div>
            )}
            <AnimatePresence initial={false}>
              {feed.map((e) => {
                if (e.type === 'message') {
                  const isCustomer = e.data.role === 'customer';
                  return (
                    <motion.div
                      key={e.seq}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={`flex gap-2.5 ${isCustomer ? 'justify-start' : 'justify-end'}`}
                    >
                      {isCustomer && persona && <PersonaAvatar emoji={persona.emoji} color={persona.color} size={30} />}
                      <div className={`max-w-[78%] ${isCustomer ? '' : 'items-end flex flex-col'}`}>
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-[13.5px] leading-relaxed whitespace-pre-line ${
                            isCustomer ? 'rounded-tl-sm bg-white/[0.07] border border-white/10' : 'rounded-tr-sm bg-copper text-white shadow-lg shadow-copper/20'
                          }`}
                          style={isCustomer ? { borderLeft: `3px solid ${moodColor(e.data.frustration ?? 50)}` } : {}}
                        >
                          {e.data.text}
                        </div>
                        <div className="text-[10px] font-mono text-ivory/35 mt-1 px-1">
                          {isCustomer ? `${moodWord(e.data.frustration ?? 0)} · turn ${e.data.turn}` : `${run.agent.name} · ${e.data.latencyMs ?? 0}ms`}
                        </div>
                      </div>
                      {!isCustomer && (
                        <div className="w-[30px] h-[30px] rounded-full bg-burgundy border-2 border-copper flex items-center justify-center flex-shrink-0">
                          <Bot size={15} className="text-copper" />
                        </div>
                      )}
                    </motion.div>
                  );
                }
                if (e.type === 'tool') {
                  return (
                    <motion.div key={e.seq} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-end pr-10">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2.5 py-1">
                        <Wrench size={11} />
                        <span className="font-bold">{e.data.name}()</span>
                        <span className="text-emerald-200/60 truncate max-w-[260px]">{e.data.detail}</span>
                      </div>
                    </motion.div>
                  );
                }
                if (e.type === 'judge') {
                  const delta: number = e.data.delta;
                  return (
                    <motion.div key={e.seq} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center">
                      <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[92%]">
                        <span
                          className="flex items-center gap-1 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
                          style={{ color: delta <= 0 ? '#4ADE80' : '#F87171', backgroundColor: delta <= 0 ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)' }}
                        >
                          {delta <= 0 ? <ArrowDown size={10} /> : <ArrowUp size={10} />}
                          frustration {delta <= 0 ? '' : '+'}
                          {delta}
                        </span>
                        {e.data.notes.slice(0, 4).map((n: any, i: number) => (
                          <span
                            key={i}
                            className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full border ${
                              n.kind === 'good' ? 'text-emerald-300 border-emerald-500/25 bg-emerald-500/5' : 'text-red-300 border-red-500/25 bg-red-500/5'
                            }`}
                          >
                            {n.kind === 'good' ? <ThumbsUp size={9} /> : <ThumbsDown size={9} />}
                            {n.text}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  );
                }
                if (e.type === 'persona_completed') {
                  return (
                    <motion.div key={e.seq} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center pt-2">
                      <div
                        className={`text-xs font-bold px-4 py-2 rounded-xl border ${
                          e.data.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-red-500/10 border-red-500/30 text-red-300'
                        }`}
                      >
                        {e.data.success ? '✓ PASS' : '✗ FAIL'} · {e.data.verdict} · score {e.data.score}
                      </div>
                    </motion.div>
                  );
                }
                return null;
              })}
            </AnimatePresence>
            {typing && persona && (
              <div className={`flex ${typing === 'customer' ? 'justify-start pl-10' : 'justify-end pr-10'}`}>
                <div className={`flex items-center gap-1 px-4 py-3 rounded-2xl ${typing === 'customer' ? 'bg-white/[0.07]' : 'bg-copper/40'}`}>
                  <span className="text-[10px] font-mono text-ivory/50 mr-1">{typing === 'customer' ? persona.name.split(' ')[0] : 'agent'} typing</span>
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-ivory/70"
                      animate={{ opacity: [0.2, 1, 0.2] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Insights */}
        <div className="lg:col-span-3 overflow-y-auto p-4 space-y-4">
          {persona && (
            <>
              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-center">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ivory/40 mb-1">Customer mood</div>
                <div className="flex justify-center">
                  <MoodGauge value={liveFrustration} size={200} />
                </div>
                <div className="font-display font-bold text-xl -mt-1" style={{ color: moodColor(liveFrustration) }}>
                  {moodWord(liveFrustration)} · {liveFrustration}%
                </div>
              </div>

              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ivory/40 mb-2">Frustration over the call</div>
                <div className="h-24">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={history} margin={{ top: 5, right: 8, left: -28, bottom: 0 }}>
                      <XAxis dataKey="t" tick={{ fontSize: 9, fill: 'rgba(246,240,232,0.4)' }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: 'rgba(246,240,232,0.4)' }} axisLine={false} tickLine={false} />
                      <ReferenceLine y={50} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 3" />
                      <Line type="monotone" dataKey="f" stroke={persona.color} strokeWidth={2.5} dot={{ r: 3, fill: persona.color }} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ivory/40 mb-3">Judge rubric (this call)</div>
                <div className="space-y-2">
                  {(Object.keys(DIM_LABELS) as Dimension[]).map((d) => {
                    const v = liveDims?.[d];
                    return (
                      <div key={d}>
                        <div className="flex justify-between text-[11px] mb-0.5">
                          <span className="text-ivory/70">{DIM_LABELS[d]}</span>
                          <span className="font-mono font-bold" style={{ color: v != null ? gradeColor(v) : 'rgba(255,255,255,0.3)' }}>
                            {v ?? '—'}
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            className="h-full rounded-full"
                            initial={false}
                            animate={{ width: `${v ?? 0}%`, backgroundColor: v != null ? gradeColor(v) : '#555' }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4 text-xs space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-wider text-ivory/40">Hidden success criteria</div>
                <div>
                  <span className="text-ivory/50">Correct action: </span>
                  <span className="font-bold text-copper">{ACTION_LABELS[persona.issue.action]}</span>
                </div>
                <div>
                  <span className="text-ivory/50">Policy: </span>
                  <span className="font-mono">{persona.issue.policyId}</span> — {run.world.policies.find((x) => x.id === persona.issue.policyId)?.title}
                </div>
                <div className="text-ivory/50">…and finish with the customer calmer than {persona.status === 'queued' ? 'they started' : 'when they called'}.</div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

const Stat = ({ label, value, color }: { label: string; value: string; color?: string }) => (
  <div className="text-right">
    <div className="font-mono text-[9px] uppercase tracking-wider text-ivory/40">{label}</div>
    <div className="font-display font-bold text-xl leading-tight" style={{ color }}>
      {value}
    </div>
  </div>
);

const RosterCard = ({ p, focused, onClick }: { p: PersonaRun; focused: boolean; onClick: () => void }) => (
  <motion.button
    layout
    onClick={onClick}
    className={`w-full text-left rounded-xl p-3 border transition-all cursor-pointer ${
      focused ? 'bg-white/[0.08] border-copper/60 shadow-lg' : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05]'
    } ${p.status === 'queued' ? 'opacity-50' : ''}`}
  >
    <div className="flex items-center gap-2.5">
      <PersonaAvatar emoji={p.emoji} color={p.color} size={34} pulse={p.status === 'active'} />
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold truncate">{p.name}</div>
        <div className="text-[10px] font-mono truncate" style={{ color: p.color }}>
          {p.label}
        </div>
      </div>
      {!['queued', 'active'].includes(p.status) && (
        <span className="font-display font-bold text-base" style={{ color: gradeColor(p.score) }}>
          {p.score}
        </span>
      )}
    </div>
    <div className="mt-2 flex items-center justify-between gap-2">
      <StatusPill status={p.status} />
    </div>
    {p.status !== 'queued' && (
      <div className="mt-2">
        <MoodBar value={p.frustration} showLabel={false} dark />
      </div>
    )}
  </motion.button>
);
