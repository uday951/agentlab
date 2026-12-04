import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plug, Globe2, Radio, FileBarChart2, Check } from 'lucide-react';
import { labApi, withRetry, type AgentConfig, type Catalog, type Difficulty, type LabRun, type Mood, type Speed } from './labApi';
import { StepConnect } from './StepConnect';
import { StepWorld } from './StepWorld';
import { LiveArena } from './LiveArena';
import { LabReport } from './LabReport';

export interface LabPreset {
  agent: AgentConfig;
  domainId?: string;
  speed?: Speed;
  autoLaunch?: boolean;
}

interface Props {
  initialRunId?: string;
  initialView?: 'live' | 'report';
  preset?: LabPreset | null;
  onPresetConsumed?: () => void;
  onOpenCoding: () => void;
  onOpenReports: () => void;
  onRunningChange?: (running: boolean) => void;
}

const STEPS = [
  { icon: Plug, label: 'Connect agent' },
  { icon: Globe2, label: 'Build world' },
  { icon: Radio, label: 'Live simulation' },
  { icon: FileBarChart2, label: 'Evaluation' },
];

function setUrl(params: Record<string, string | undefined>) {
  const u = new URL(window.location.href);
  Object.entries(params).forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
  window.history.replaceState(null, '', u.toString());
}

export const ScenarioLab = ({ initialRunId, initialView, preset, onPresetConsumed, onOpenCoding, onOpenReports, onRunningChange }: Props) => {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [step, setStep] = useState(initialRunId ? (initialView === 'report' ? 3 : 2) : 0);
  const [agent, setAgent] = useState<AgentConfig>({ kind: 'builtin-reference', name: 'AgentLab Reference Agent' });
  const [description, setDescription] = useState('Call-center support agent for a telecom company handling bills, outages and SIM issues.');
  const [domainId, setDomainId] = useState('telecom');
  const [autoDetected, setAutoDetected] = useState(true);
  const [moods, setMoods] = useState<Mood[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>('realistic');
  const [maxTurns, setMaxTurns] = useState(4);
  const [speed, setSpeed] = useState<Speed>('normal');
  const [runId, setRunId] = useState<string | undefined>(initialRunId);
  const [launching, setLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    withRetry(() => labApi.catalog())
      .then((c) => {
        setCatalog(c);
        setMoods(c.defaultMoods);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (initialRunId && initialRunId !== runId) {
      setRunId(initialRunId);
      setStep(initialView === 'report' ? 3 : 2);
    }
  }, [initialRunId, initialView]);

  const launch = async (override?: Partial<{ agent: AgentConfig; domainId: string; speed: Speed; moods: Mood[] }>) => {
    setLaunching(true);
    setError(null);
    try {
      const { id } = await labApi.start({
        agent: override?.agent || agent,
        domainId: override?.domainId || domainId,
        moods: override?.moods || moods,
        difficulty,
        maxTurns,
        speed: override?.speed || speed,
      });
      setRunId(id);
      setStep(2);
      setUrl({ tab: 'lab', run: id, view: 'live' });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLaunching(false);
    }
  };

  // Presets (e.g. "Run live demo" from the dashboard)
  useEffect(() => {
    if (!preset || !catalog) return;
    setAgent(preset.agent);
    if (preset.domainId) setDomainId(preset.domainId);
    if (preset.speed) setSpeed(preset.speed);
    onPresetConsumed?.();
    if (preset.autoLaunch) launch({ agent: preset.agent, domainId: preset.domainId, speed: preset.speed, moods: catalog.defaultMoods });
    else setStep(0);
  }, [preset, catalog]);

  const goWorld = async () => {
    setStep(1);
    try {
      const { domainId: detected } = await labApi.detect(`${agent.name || ''} ${description}`);
      setDomainId(detected);
      setAutoDetected(true);
    } catch {
      /* keep current */
    }
  };

  const rerun = (r: LabRun) => {
    setAgent(r.config.agent.authHeader ? { ...r.config.agent, authHeader: undefined } : r.config.agent);
    setDomainId(r.config.domainId);
    setMoods(r.config.moods);
    setDifficulty(r.config.difficulty);
    setMaxTurns(r.config.maxTurns);
    setSpeed(r.config.speed);
    launch({ agent: r.config.agent, domainId: r.config.domainId, moods: r.config.moods, speed: r.config.speed });
  };

  const canGo = (i: number) => i <= 1 || !!runId;

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 max-w-[1500px] mx-auto">
      {/* Stepper */}
      <div className="flex items-center gap-1 sm:gap-2 mb-8 overflow-x-auto pb-1">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const active = step === i;
          const done = step > i;
          return (
            <div key={s.label} className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <button
                disabled={!canGo(i)}
                onClick={() => {
                  setStep(i);
                  if (runId && i >= 2) setUrl({ tab: 'lab', run: runId, view: i === 3 ? 'report' : 'live' });
                }}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:cursor-not-allowed ${
                  active
                    ? 'bg-burgundy text-ivory shadow-lg shadow-burgundy/20'
                    : done
                      ? 'bg-copper/15 text-copper-dark hover:bg-copper/25'
                      : 'text-burgundy/40 hover:text-burgundy/70'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] ${
                    active ? 'bg-copper text-white' : done ? 'bg-copper text-white' : 'border border-burgundy/20'
                  }`}
                >
                  {done ? <Check size={13} /> : <Icon size={12} />}
                </span>
                <span className="hidden sm:inline">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && <div className={`w-6 sm:w-12 h-0.5 rounded ${step > i ? 'bg-copper' : 'bg-burgundy/10'}`} />}
            </div>
          );
        })}
      </div>

      {error && <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>}

      {!catalog ? (
        <div className="py-24 text-center font-mono text-sm text-burgundy/50">Loading lab…</div>
      ) : (
        <motion.div key={step} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {step === 0 && (
            <StepConnect
              catalog={catalog}
              agent={agent}
              setAgent={setAgent}
              description={description}
              setDescription={setDescription}
              domainId={domainId}
              onNext={goWorld}
              onOpenCoding={onOpenCoding}
            />
          )}
          {step === 1 && (
            <StepWorld
              catalog={catalog}
              domainId={domainId}
              setDomainId={(id) => {
                setDomainId(id);
                setAutoDetected(false);
              }}
              autoDetected={autoDetected}
              moods={moods}
              setMoods={setMoods}
              difficulty={difficulty}
              setDifficulty={setDifficulty}
              maxTurns={maxTurns}
              setMaxTurns={setMaxTurns}
              speed={speed}
              setSpeed={setSpeed}
              agentName={agent.name || 'agent'}
              onBack={() => setStep(0)}
              onLaunch={() => launch()}
              launching={launching}
            />
          )}
          {step === 2 && runId && (
            <LiveArena
              runId={runId}
              onRunningChange={onRunningChange}
              onOpenReport={() => {
                setStep(3);
                setUrl({ tab: 'lab', run: runId, view: 'report' });
              }}
            />
          )}
          {step === 3 && runId && (
            <LabReport
              runId={runId}
              onRerun={rerun}
              onNewAgent={() => {
                setStep(0);
                setUrl({ tab: 'lab', run: undefined, view: undefined });
              }}
              onCompare={onOpenReports}
            />
          )}
        </motion.div>
      )}
    </div>
  );
};
