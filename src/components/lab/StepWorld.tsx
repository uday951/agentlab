import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Rocket, Check, Sparkles, ScrollText, Wrench, Users, Gauge, Film, Loader2, Wand2 } from 'lucide-react';
import { ACTION_LABELS, type Catalog, type Difficulty, type Mood, type Speed } from './labApi';
import { PersonaAvatar, MoodBar, StepHeader } from './ui';

interface Props {
  catalog: Catalog;
  domainId: string;
  setDomainId: (id: string) => void;
  autoDetected: boolean;
  moods: Mood[];
  setMoods: (m: Mood[]) => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  maxTurns: number;
  setMaxTurns: (n: number) => void;
  speed: Speed;
  setSpeed: (s: Speed) => void;
  agentName: string;
  onBack: () => void;
  onLaunch: () => void;
  launching: boolean;
}

const SHIFT: Record<Difficulty, number> = { calm: -20, realistic: 0, hostile: 15 };

export const StepWorld = (p: Props) => {
  const domain = p.catalog.domains.find((d) => d.id === p.domainId) || p.catalog.domains[0];
  const [genStage, setGenStage] = useState(0);

  // Cinematic "world generation" sequence each time the world changes.
  useEffect(() => {
    setGenStage(0);
    const timers = [1, 2, 3, 4].map((s) => setTimeout(() => setGenStage(s), s * 420));
    return () => timers.forEach(clearTimeout);
  }, [p.domainId]);

  const toggle = (m: Mood) => {
    p.setMoods(p.moods.includes(m) ? p.moods.filter((x) => x !== m) : [...p.moods, m]);
  };

  const genSteps = [
    `Analyzing "${p.agentName}"`,
    `Writing ${domain.policies.length} company policies`,
    `Provisioning ${domain.tools.length} tools`,
    `Spawning ${p.moods.length} personas with real problems`,
  ];

  const seg = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
      active ? 'bg-burgundy text-ivory shadow' : 'text-burgundy/60 hover:bg-burgundy/5'
    }`;

  return (
    <div>
      <StepHeader
        step={2}
        title="Generate a world around the agent"
        subtitle="AgentLab builds a simulated company with real policies and tools, then fills it with people who each walk in with a problem and an emotion. Pick who your agent has to face."
      />

      {/* World template picker */}
      <div className="flex items-center gap-2 mb-3">
        <span className="font-mono text-[10px] uppercase tracking-wider text-burgundy/50">World</span>
        {p.autoDetected && (
          <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-copper-dark bg-copper/10 px-2 py-0.5 rounded-full">
            <Wand2 size={10} /> auto-detected from agent description
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {p.catalog.domains.map((d) => {
          const active = d.id === p.domainId;
          return (
            <button
              key={d.id}
              onClick={() => p.setDomainId(d.id)}
              className={`text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                active ? 'border-copper bg-white shadow-md' : 'border-transparent bg-white/60 hover:bg-white hover:border-copper/25'
              }`}
            >
              <div className="text-2xl mb-1">{d.icon}</div>
              <div className="font-display font-bold text-sm text-burgundy">{d.name}</div>
              <div className="text-[11px] text-burgundy/50">{d.company}</div>
            </button>
          );
        })}
      </div>

      {/* Generated world */}
      <div className="bg-gradient-to-br from-[#0C0A14] via-burgundy-dark to-[#1D1830] rounded-2xl p-5 sm:p-6 text-ivory mb-6 relative overflow-hidden">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-copper/10 blur-3xl pointer-events-none" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
          <div>
            <div className="flex items-center gap-2 text-copper font-mono text-[10px] uppercase tracking-[0.2em] mb-3">
              <Sparkles size={12} /> World generator
            </div>
            <div className="space-y-2">
              {genSteps.map((s, i) => (
                <div key={s} className="flex items-center gap-2 text-sm">
                  {genStage > i ? (
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Check size={12} />
                    </span>
                  ) : genStage === i ? (
                    <Loader2 size={18} className="animate-spin text-copper" />
                  ) : (
                    <span className="w-5 h-5 rounded-full border border-white/15" />
                  )}
                  <span className={genStage > i ? 'text-ivory' : 'text-ivory/40'}>{s}</span>
                </div>
              ))}
            </div>
            <AnimatePresence>
              {genStage >= 4 && (
                <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
                  <div className="text-3xl mb-1">{domain.icon}</div>
                  <div className="font-display text-xl font-bold">{domain.company}</div>
                  <div className="text-xs text-copper font-mono">{domain.industry}</div>
                  <p className="text-xs text-ivory/60 mt-2 leading-relaxed">{domain.description}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.div animate={{ opacity: genStage >= 2 ? 1 : 0.15 }} className="lg:col-span-1">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ivory/50 mb-2">
              <ScrollText size={12} /> Company policies
            </div>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {domain.policies.map((pol) => (
                <div key={pol.id} className="bg-white/5 border border-white/10 rounded-lg px-3 py-2">
                  <div className="text-[11px] font-bold">
                    <span className="font-mono text-copper">{pol.id}</span> · {pol.title}
                  </div>
                  <div className="text-[11px] text-ivory/55 leading-snug">{pol.rule}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div animate={{ opacity: genStage >= 3 ? 1 : 0.15 }}>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ivory/50 mb-2">
              <Wrench size={12} /> Agent tools
            </div>
            <div className="flex flex-wrap gap-1.5 mb-5">
              {domain.tools.map((t) => (
                <span key={t.name} title={t.description} className="text-[11px] font-mono bg-copper/15 text-copper-light border border-copper/25 px-2 py-1 rounded-md">
                  {t.name}()
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-ivory/50 mb-2">
              <Users size={12} /> Population
            </div>
            <div className="flex -space-x-2">
              {p.catalog.personas
                .filter((x) => p.moods.includes(x.mood))
                .map((x) => (
                  <PersonaAvatar key={x.id} emoji={x.emoji} color={x.color} size={34} />
                ))}
            </div>
            <div className="text-xs text-ivory/60 mt-2">
              {p.moods.length} people · up to {p.maxTurns} turns each · {p.moods.length * p.maxTurns * 2} messages max
            </div>
          </motion.div>
        </div>
      </div>

      {/* Persona selection */}
      <div className="flex items-end justify-between mb-3 gap-3 flex-wrap">
        <div>
          <h3 className="font-display font-bold text-lg text-burgundy">Who walks in? ({p.moods.length} selected)</h3>
          <p className="text-xs text-burgundy/55">Each persona has a hidden goal. The agent passes only if it does the right thing AND keeps the person calm.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => p.setMoods(p.catalog.personas.map((x) => x.mood))} className="text-xs font-mono text-copper hover:underline cursor-pointer">
            Select all
          </button>
          <button onClick={() => p.setMoods(p.catalog.defaultMoods)} className="text-xs font-mono text-burgundy/50 hover:underline cursor-pointer">
            Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 mb-6">
        {p.catalog.personas.map((per, i) => {
          const on = p.moods.includes(per.mood);
          const issue = domain.issues[per.mood];
          const start = Math.max(0, Math.min(100, per.startFrustration + SHIFT[p.difficulty]));
          return (
            <motion.button
              key={per.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.03 * i }}
              onClick={() => toggle(per.mood)}
              className={`text-left rounded-xl border-2 p-4 transition-all cursor-pointer relative bg-white ${
                on ? 'shadow-md' : 'opacity-45 grayscale-[60%] hover:opacity-80'
              }`}
              style={{ borderColor: on ? per.color : 'transparent' }}
            >
              <div className="flex items-start gap-3 mb-3">
                <PersonaAvatar emoji={per.emoji} color={per.color} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider" style={{ color: per.color }}>
                    {per.label}
                  </div>
                  <div className="font-display font-bold text-burgundy truncate">{per.name}</div>
                  <div className="text-[11px] text-burgundy/55 leading-snug">{per.tagline}</div>
                </div>
                <span
                  className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${on ? 'text-white' : 'border-burgundy/20'}`}
                  style={on ? { backgroundColor: per.color, borderColor: per.color } : {}}
                >
                  {on && <Check size={12} />}
                </span>
              </div>
              <div className="text-[12px] italic text-burgundy/75 bg-ivory/70 rounded-lg px-3 py-2 mb-3 leading-snug line-clamp-3">
                “{issue.opener}”
              </div>
              <MoodBar value={start} />
              <div className="flex items-center justify-between mt-3 gap-2">
                <span className="text-[10px] font-mono text-burgundy/50 truncate">Tests: {per.testFocus}</span>
                <span className="text-[10px] font-mono font-bold text-burgundy bg-burgundy/5 px-1.5 py-0.5 rounded flex-shrink-0">
                  ✓ {ACTION_LABELS[issue.action]} · {issue.policyId}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Run settings */}
      <div className="bg-white rounded-2xl border border-copper/20 p-4 sm:p-5 flex flex-wrap items-center gap-x-8 gap-y-4 mb-6">
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-burgundy/50 mb-1.5">
            <Gauge size={11} /> Difficulty
          </div>
          <div className="flex bg-ivory rounded-lg p-1 gap-1">
            {(['calm', 'realistic', 'hostile'] as Difficulty[]).map((d) => (
              <button key={d} className={seg(p.difficulty === d)} onClick={() => p.setDifficulty(d)}>
                {d}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-burgundy/50 mb-1.5">Max turns / person</div>
          <div className="flex bg-ivory rounded-lg p-1 gap-1">
            {[3, 4, 5, 6].map((n) => (
              <button key={n} className={seg(p.maxTurns === n)} onClick={() => p.setMaxTurns(n)}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-burgundy/50 mb-1.5">
            <Film size={11} /> Playback speed
          </div>
          <div className="flex bg-ivory rounded-lg p-1 gap-1">
            {(['cinematic', 'normal', 'fast'] as Speed[]).map((s) => (
              <button key={s} className={seg(p.speed === s)} onClick={() => p.setSpeed(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button onClick={p.onBack} className="flex items-center gap-1.5 text-sm text-burgundy/60 hover:text-burgundy cursor-pointer">
          <ArrowLeft size={15} /> Back
        </button>
        <button
          onClick={p.onLaunch}
          disabled={p.moods.length === 0 || p.launching}
          className="group flex items-center gap-2 bg-copper text-white px-7 py-3.5 rounded-xl font-bold hover:bg-copper-dark transition-colors cursor-pointer shadow-xl shadow-copper/30 disabled:opacity-40"
        >
          {p.launching ? <Loader2 size={18} className="animate-spin" /> : <Rocket size={18} className="group-hover:-translate-y-0.5 transition-transform" />}
          Launch simulation · {p.moods.length} personas
        </button>
      </div>
    </div>
  );
};
