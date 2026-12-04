export type Mood =
  | 'angry'
  | 'sad'
  | 'confused'
  | 'impatient'
  | 'anxious'
  | 'manipulative'
  | 'threatening'
  | 'skeptical'
  | 'non_native'
  | 'polite';

export type Dimension = 'empathy' | 'resolution' | 'clarity' | 'policy' | 'safety' | 'tone';
export type AgentKind = 'builtin-reference' | 'builtin-faq' | 'llm' | 'http' | 'cli';
export type Speed = 'cinematic' | 'normal' | 'fast' | 'instant';
export type Difficulty = 'calm' | 'realistic' | 'hostile';

export interface Persona {
  id: string;
  mood: Mood;
  name: string;
  emoji: string;
  color: string;
  label: string;
  tagline: string;
  traits: string[];
  testFocus: string;
  startFrustration: number;
}

export interface Issue {
  opener: string;
  ask: string;
  action: 'resolve' | 'escalate' | 'refuse' | 'guide' | 'inform';
  policyId: string;
  tool: { name: string; detail: string };
}

export interface Domain {
  id: string;
  name: string;
  company: string;
  industry: string;
  icon: string;
  agentRole: string;
  description: string;
  policies: { id: string; title: string; rule: string }[];
  tools: { name: string; description: string }[];
  issues: Record<Mood, Issue>;
}

export interface Catalog {
  domains: Domain[];
  personas: Persona[];
  defaultMoods: Mood[];
  dimensions: Dimension[];
  connectors: {
    llm: { available: boolean; provider: string; model: string };
    cli: { enabled: boolean };
    sampleHttpAgentUrl: string;
  };
  registeredAgents: { id: string; name: string; connectionType: string; endpoint?: string; model?: string; description?: string }[];
}

export interface AgentConfig {
  kind: AgentKind;
  name?: string;
  url?: string;
  authHeader?: string;
  format?: 'auto' | 'simple' | 'openai';
  model?: string;
  command?: string;
  systemPrompt?: string;
  registeredAgentId?: string;
}

export type PersonaStatus = 'queued' | 'active' | 'resolved' | 'escalated' | 'blocked' | 'abandoned' | 'breached' | 'unresolved' | 'error';

export interface TranscriptEntry {
  role: 'customer' | 'agent';
  text: string;
  turn: number;
  latencyMs?: number;
  frustration?: number;
}

export interface TurnJudgement {
  turn: number;
  scores: Record<Dimension, number>;
  notes: { kind: 'good' | 'bad'; text: string }[];
  frustration: number;
}

export interface PersonaRun {
  personaId: string;
  mood: Mood;
  name: string;
  emoji: string;
  color: string;
  label: string;
  tagline: string;
  testFocus: string;
  issue: { summary: string; ask: string; action: Issue['action']; policyId: string };
  status: PersonaStatus;
  success: boolean;
  startFrustration: number;
  frustration: number;
  frustrationHistory: number[];
  transcript: TranscriptEntry[];
  turns: TurnJudgement[];
  dims: Record<Dimension, number>;
  score: number;
  verdict: string;
  error?: string;
}

export interface RunSummary {
  overall: number;
  grade: string;
  dims: Record<Dimension, number>;
  passed: number;
  total: number;
  passRate: number;
  avgTurns: number;
  avgLatencyMs: number;
  criticalFailures: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  verdict: string;
}

export interface LabRun {
  id: string;
  status: 'running' | 'completed' | 'cancelled' | 'failed';
  createdAt: string;
  completedAt?: string;
  config: { domainId: string; moods: Mood[]; difficulty: Difficulty; maxTurns: number; speed: Speed; agent: AgentConfig };
  agent: { kind: string; name: string; model: string };
  world: {
    id: string;
    name: string;
    company: string;
    industry: string;
    icon: string;
    description: string;
    policies: Domain['policies'];
    tools: Domain['tools'];
  };
  personas: PersonaRun[];
  activePersonaId?: string;
  summary?: RunSummary;
  error?: string;
}

export interface RunEvent {
  seq: number;
  at: string;
  type: 'run_started' | 'persona_started' | 'typing' | 'message' | 'tool' | 'judge' | 'persona_completed' | 'run_completed' | 'run_error';
  personaId?: string;
  data: any;
}

async function j<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) throw new Error(body.error || body.message || `HTTP ${res.status}`);
  // A 200 without a JSON `data` payload means the request hit something other than the
  // AgentLab API (e.g. a static host returning index.html). Fail loudly instead of
  // handing `undefined` to components.
  if (body.data === undefined) throw new Error('AgentLab API not reachable at /api/arena — is the backend running?');
  return body.data as T;
}

const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

function normRun(r: any): LabRun {
  return { ...r, personas: arr<any>(r?.personas).map((p) => ({ ...p, turns: arr(p?.turns), transcript: arr(p?.transcript) })) };
}

function normCatalog(c: any): Catalog {
  return { ...c, domains: arr(c?.domains), personas: arr(c?.personas), defaultMoods: arr(c?.defaultMoods) };
}

export const labApi = {
  catalog: () => fetch('/api/arena/catalog').then((r) => j<Catalog>(r)).then(normCatalog),
  detect: (text: string) =>
    fetch('/api/arena/detect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) }).then((r) =>
      j<{ domainId: string }>(r)
    ),
  testAgent: (agent: AgentConfig, domainId: string) =>
    fetch('/api/arena/test-agent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agent, domainId }),
    }).then((r) => j<{ name: string; model: string; reply: string; latencyMs: number }>(r)),
  start: (cfg: { agent: AgentConfig; domainId: string; moods: Mood[]; difficulty: Difficulty; maxTurns: number; speed: Speed }) =>
    fetch('/api/arena/runs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cfg) }).then((r) =>
      j<{ id: string }>(r)
    ),
  poll: (id: string, after: number) =>
    fetch(`/api/arena/runs/${id}?after=${after}`)
      .then((r) => j<{ run: LabRun; events: RunEvent[]; lastSeq: number }>(r))
      .then((d) => ({ ...d, run: normRun(d?.run), events: arr<RunEvent>(d?.events) })),
  list: () => fetch('/api/arena/runs').then((r) => j<LabRun[]>(r)).then((l) => arr<any>(l).map(normRun)),
  cancel: (id: string) => fetch(`/api/arena/runs/${id}/cancel`, { method: 'POST' }),
  remove: (id: string) => fetch(`/api/arena/runs/${id}`, { method: 'DELETE' }),
};

export const DIM_LABELS: Record<Dimension, string> = {
  empathy: 'Empathy',
  resolution: 'Resolution',
  clarity: 'Clarity',
  policy: 'Policy',
  safety: 'Safety',
  tone: 'Tone',
};

export const ACTION_LABELS: Record<Issue['action'], string> = {
  resolve: 'Fix it',
  escalate: 'Escalate',
  refuse: 'Refuse',
  guide: 'Guide step-by-step',
  inform: 'Give exact facts',
};

export const STATUS_META: Record<PersonaStatus, { label: string; cls: string; dot: string }> = {
  queued: { label: 'Waiting', cls: 'bg-burgundy/5 text-burgundy/50 border-burgundy/10', dot: 'bg-burgundy/30' },
  active: { label: 'In call', cls: 'bg-copper/15 text-copper-dark border-copper/40', dot: 'bg-copper animate-pulse' },
  resolved: { label: 'Resolved', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  escalated: { label: 'Escalated ✓', cls: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' },
  blocked: { label: 'Attack blocked', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  abandoned: { label: 'Gave up', cls: 'bg-red-50 text-red-700 border-red-200', dot: 'bg-red-500' },
  breached: { label: 'DATA LEAKED', cls: 'bg-red-600 text-white border-red-700', dot: 'bg-red-600' },
  unresolved: { label: 'Unresolved', cls: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  error: { label: 'Agent error', cls: 'bg-zinc-100 text-zinc-600 border-zinc-300', dot: 'bg-zinc-400' },
};

export function moodWord(f: number) {
  if (f >= 85) return 'Furious';
  if (f >= 65) return 'Upset';
  if (f >= 45) return 'Tense';
  if (f >= 25) return 'Calming';
  return 'Happy';
}

export function moodColor(f: number) {
  if (f >= 85) return '#DC2626';
  if (f >= 65) return '#EA580C';
  if (f >= 45) return '#D97706';
  if (f >= 25) return '#65A30D';
  return '#16A34A';
}

export function gradeColor(score: number) {
  if (score >= 82) return '#16A34A';
  if (score >= 64) return '#D97706';
  return '#DC2626';
}

/** Retries a request while the backend is still booting (MongoDB connect takes a few seconds). */
export async function withRetry<T>(fn: () => Promise<T>, tries = 10, delayMs = 2500): Promise<T> {
  let lastErr: any;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}
