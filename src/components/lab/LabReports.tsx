import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { GitCompare, Trash2, FileBarChart2, RotateCw, Trophy, FlaskConical } from 'lucide-react';
import { labApi, DIM_LABELS, gradeColor, withRetry, type LabRun, type Dimension } from './labApi';
import { ScoreRing, PersonaAvatar } from './ui';

interface Props {
  onOpen: (id: string) => void;
  onNewTest: () => void;
}

export const LabReports = ({ onOpen, onNewTest }: Props) => {
  const [runs, setRuns] = useState<LabRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [full, setFull] = useState<Record<string, LabRun>>({});

  const load = async () => {
    setLoading(true);
    try {
      const list = await withRetry(() => labApi.list());
      setRuns(list);
      if (picked.length === 0) {
        const done = list.filter((r) => r.summary);
        // Pre-select the two most recent runs of different agents for an instant comparison.
        const a = done[0];
        const b = done.find((r) => a && r.agent.name !== a.agent.name);
        if (a && b) setPicked([a.id, b.id]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    picked.forEach((id) => {
      if (!full[id]) labApi.poll(id, 1e9).then((r) => setFull((f) => ({ ...f, [id]: r.run })));
    });
  }, [picked]);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 2 ? [p[1], id] : [...p, id]));

  const [A, B] = picked.map((id) => full[id]).filter(Boolean) as LabRun[];

  const dimData = useMemo(
    () =>
      A && B && A.summary && B.summary
        ? (Object.keys(DIM_LABELS) as Dimension[]).map((d) => ({ dim: DIM_LABELS[d], A: A.summary!.dims[d], B: B.summary!.dims[d] }))
        : [],
    [A, B]
  );

  const personaRows = useMemo(() => {
    if (!A || !B) return [];
    const moods = Array.from(new Set([...A.personas.map((p) => p.mood), ...B.personas.map((p) => p.mood)]));
    return moods.map((m) => ({ a: A.personas.find((p) => p.mood === m), b: B.personas.find((p) => p.mood === m) }));
  }, [A, B]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-burgundy">Lab reports</h1>
          <p className="text-sm text-burgundy/60">Every Scenario Lab run. Select two to compare agents head-to-head.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="p-2.5 rounded-lg border border-copper/30 text-copper hover:bg-copper/10 cursor-pointer">
            <RotateCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>
          <button onClick={onNewTest} className="flex items-center gap-2 bg-burgundy text-ivory px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-burgundy-light cursor-pointer">
            <FlaskConical size={15} /> New test
          </button>
        </div>
      </div>

      {/* Comparison */}
      {A && B && A.summary && B.summary && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-copper/20 p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-5">
            <GitCompare size={17} className="text-copper" />
            <h3 className="font-display font-bold text-lg text-burgundy">Head-to-head</h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-center">
            <div className="lg:col-span-2 flex items-center justify-around gap-4">
              {[A, B].map((r, i) => {
                const win = r.summary!.overall >= (i === 0 ? B : A).summary!.overall;
                return (
                  <div key={r.id} className="text-center">
                    <div className="relative inline-block">
                      <ScoreRing score={r.summary!.overall} label={r.summary!.grade} size={110} color={i === 0 ? '#B66A45' : '#5A1830'} />
                      {win && <Trophy size={20} className="absolute -top-1 -right-1 text-amber-500" />}
                    </div>
                    <div className="font-display font-bold text-burgundy mt-2 text-sm">{r.agent.name}</div>
                    <div className="text-[11px] font-mono text-burgundy/50">
                      {r.world.icon} {r.world.company} · {r.summary!.passed}/{r.summary!.total} passed
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="lg:col-span-3 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dimData} barGap={3}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8DFD0" />
                  <XAxis dataKey="dim" tick={{ fontSize: 11, fill: '#5A1830' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#5A1830' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#3A0D1C', color: '#F6F0E8', border: 'none', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="A" name={A.agent.name} fill="#B66A45" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="B" name={B.agent.name} fill="#5A1830" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="font-mono text-[10px] uppercase tracking-wider text-burgundy/45 border-b border-copper/15">
                  <th className="text-left py-2">Persona</th>
                  <th className="text-left py-2" style={{ color: '#B66A45' }}>
                    {A.agent.name}
                  </th>
                  <th className="text-left py-2">{B.agent.name}</th>
                </tr>
              </thead>
              <tbody>
                {personaRows.map(({ a, b }, i) => {
                  const p = a || b!;
                  return (
                    <tr key={i} className="border-b border-copper/5">
                      <td className="py-2">
                        <div className="flex items-center gap-2">
                          <PersonaAvatar emoji={p.emoji} color={p.color} size={26} />
                          <span className="font-semibold text-burgundy">{p.label}</span>
                        </div>
                      </td>
                      {[a, b].map((x, k) => (
                        <td key={k} className="py-2">
                          {x ? (
                            <span className="flex items-center gap-2">
                              <span className="font-display font-bold w-7" style={{ color: gradeColor(x.score) }}>
                                {x.score}
                              </span>
                              <span className="text-xs text-burgundy/60 truncate max-w-[260px]">{x.verdict}</span>
                            </span>
                          ) : (
                            <span className="text-burgundy/30">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Run list */}
      <div className="bg-white rounded-2xl border border-copper/20 overflow-hidden">
        {runs.length === 0 && !loading && (
          <div className="p-12 text-center">
            <FlaskConical size={32} className="text-copper mx-auto mb-3" />
            <div className="font-display font-bold text-burgundy">No lab runs yet</div>
            <p className="text-sm text-burgundy/55 mb-4">Run your first Scenario Lab test to see a report here.</p>
            <button onClick={onNewTest} className="bg-copper text-white px-4 py-2 rounded-lg text-sm font-bold cursor-pointer">
              Start a test
            </button>
          </div>
        )}
        {runs.map((r) => {
          const on = picked.includes(r.id);
          return (
            <div key={r.id} className={`flex items-center gap-4 px-4 sm:px-5 py-3.5 border-b border-copper/10 ${on ? 'bg-copper/5' : ''}`}>
              <input
                type="checkbox"
                checked={on}
                disabled={!r.summary}
                onChange={() => toggle(r.id)}
                className="w-4 h-4 accent-[#B66A45] cursor-pointer"
                title="Select to compare"
              />
              <div className="w-12 flex justify-center">
                {r.summary ? (
                  <span className="font-display font-bold text-xl" style={{ color: gradeColor(r.summary.overall) }}>
                    {r.summary.grade}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono uppercase text-burgundy/40">{r.status}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-burgundy truncate">{r.agent.name}</div>
                <div className="text-[11px] font-mono text-burgundy/50 truncate">
                  {r.world.icon} {r.world.company} · {r.personas.length} personas · {new Date(r.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="hidden md:flex -space-x-1.5">
                {r.personas.slice(0, 10).map((p) => (
                  <div key={p.personaId} title={`${p.label}: ${p.status}`} className="relative">
                    <PersonaAvatar emoji={p.emoji} color={p.success ? '#16A34A' : p.status === 'queued' ? '#999' : '#DC2626'} size={24} />
                  </div>
                ))}
              </div>
              <div className="hidden sm:block w-20 text-right">
                {r.summary && (
                  <>
                    <div className="font-display font-bold text-burgundy">{r.summary.overall}</div>
                    <div className="text-[10px] font-mono text-burgundy/50">{r.summary.passRate}% pass</div>
                  </>
                )}
              </div>
              <button onClick={() => onOpen(r.id)} className="flex items-center gap-1.5 text-xs font-mono font-bold text-copper-dark hover:underline cursor-pointer">
                <FileBarChart2 size={14} /> {r.summary ? 'Report' : 'Open'}
              </button>
              <button
                onClick={async () => {
                  if (!confirm('Delete this run?')) return;
                  await labApi.remove(r.id);
                  setPicked((p) => p.filter((x) => x !== r.id));
                  load();
                }}
                className="text-burgundy/30 hover:text-red-600 cursor-pointer"
                title="Delete run"
              >
                <Trash2 size={15} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
