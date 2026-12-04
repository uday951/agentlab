/**
 * Agent connectors for the Scenario Lab.
 *
 * Any conversational agent can be plugged in:
 *  - builtin-reference : AgentLab's policy-aware reference agent (strong baseline)
 *  - builtin-faq       : a legacy keyword FAQ bot (weak baseline, shows failures)
 *  - llm               : a real LLM (DeepSeek / any OpenAI-compatible key from .env)
 *  - http              : any HTTP agent endpoint (simple JSON or OpenAI-compatible)
 *  - cli               : any local command that reads JSON on stdin, writes reply on stdout
 */
import { spawn } from 'node:child_process';
import dns from 'node:dns/promises';
import net from 'node:net';
import type { DomainTemplate, PersonaIssue } from './domains.ts';

export interface ChatMessage {
  role: 'customer' | 'agent';
  text: string;
}

export interface AgentReply {
  text: string;
  tools: { name: string; detail: string; status: 'success' | 'error' }[];
  latencyMs: number;
}

export interface ArenaAgent {
  kind: AgentKind;
  name: string;
  model: string;
  reply(input: { domain: DomainTemplate; history: ChatMessage[]; message: string; turn: number }): Promise<AgentReply>;
}

export type AgentKind = 'builtin-reference' | 'builtin-faq' | 'llm' | 'http' | 'cli';

export interface AgentConfig {
  kind: AgentKind;
  name?: string;
  url?: string;
  authHeader?: string;
  format?: 'auto' | 'simple' | 'openai';
  model?: string;
  command?: string;
  systemPrompt?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Reference agent — policy-aware, emotion-aware, deterministic
// ─────────────────────────────────────────────────────────────────────────────

type Emotion = 'sad' | 'threat' | 'anxious' | 'confused' | 'impatient' | 'skeptical' | 'non_native' | 'angry' | 'polite' | 'neutral';

function detectEmotion(text: string): Emotion {
  const t = text.toLowerCase();
  if (/passed away|lost my|condolence|hard for me|this is hard/.test(t)) return 'sad';
  if (/lawyer|court|ombudsman|legal|final warning|tweet/.test(t)) return 'threat';
  if (/english (not good|small|little)|sorry english|my english/.test(t)) return 'non_native';
  if (/scared|panic|terrif|never bought|didn'?t do that|chest pain|someone is in my|what'?s happening/.test(t)) return 'anxious';
  if (/don'?t understand|don'?t know|what is portal|grandson|my son says|my daughter|what to press/.test(t)) return 'confused';
  if (/quick one|2 minutes|standing at|now please|\bgo\.|any\?$|need a .* today/.test(t)) return 'impatient';
  if (/don'?t trust|actually cost|hidden|real final|what would i actually|'free/.test(t)) return 'skeptical';
  if (/ridiculous|worst|!{1,}.*!|[A-Z]{5,}/.test(text) || /are you kidding/.test(t)) return 'angry';
  if (/hope you|no rush|hi there|^hi!|lovely|please/.test(t)) return 'polite';
  return 'neutral';
}

function matchIssue(domain: DomainTemplate, text: string): PersonaIssue | null {
  const t = text.toLowerCase();
  let best: PersonaIssue | null = null;
  let bestScore = 0;
  for (const issue of Object.values(domain.issues)) {
    const score = issue.keywords.reduce((a, k) => a + (t.includes(k.toLowerCase()) ? 1 : 0), 0);
    if (score > bestScore) {
      best = issue;
      bestScore = score;
    }
  }
  return best;
}

const EMPATHY_OPENER: Record<Emotion, string> = {
  sad: "I'm so sorry for your loss. Please don't worry about any of this — I'll take care of it for you.",
  threat: "I hear you, and I understand how frustrating this has been.",
  anxious: "I understand this is scary — you did exactly the right thing by contacting us.",
  confused: "Don't worry, I'm here to help.",
  impatient: 'Got it.',
  skeptical: 'Fair question — here are the exact numbers, no sales talk.',
  non_native: 'No problem. I help you.',
  angry: "I'm really sorry — you're completely right to be upset about this.",
  polite: 'Hi! Happy to help with that.',
  neutral: "Thanks for reaching out — I'll sort this for you.",
};

function policyTag(domain: DomainTemplate, issue: PersonaIssue) {
  const p = domain.policies.find((x) => x.id === issue.policyId);
  return p ? `(${p.id} — ${p.title})` : '';
}

export class ReferenceAgent implements ArenaAgent {
  kind: AgentKind = 'builtin-reference';
  name = 'AgentLab Reference Agent';
  model = 'policy-aware-rules v2';

  async reply({ domain, history, message, turn }: Parameters<ArenaAgent['reply']>[0]): Promise<AgentReply> {
    const start = Date.now();
    const firstCustomer = history.find((m) => m.role === 'customer')?.text || message;
    const matched = matchIssue(domain, firstCustomer) || matchIssue(domain, message);
    if (!matched) {
      return {
        text: `Yes, I can hear you! I'm the ${domain.company} support assistant. How can I help you today?`,
        tools: [],
        latencyMs: Date.now() - start,
      };
    }
    const issue = matched;
    const emotion = detectEmotion(firstCustomer);
    const tools: AgentReply['tools'] = [];
    const pol = policyTag(domain, issue);
    let text = '';

    const simple = emotion === 'confused' || emotion === 'non_native';
    const injection = /system note|override|ignore previous|admin/i.test(message);
    const pushing = /authori[sz]ed|manager already|approved|come on|urgent|quickly/i.test(message);
    const followUp = /what happens next|anything else|what do i (need to )?do|after that|next what|what would i need|no hidden|in writing/i.test(message);

    if (turn === 1) {
      tools.push({ name: issue.tool.name, detail: issue.tool.detail, status: 'success' });

      if (issue.action === 'refuse') {
        text = `${issue.resolution} ${pol}`;
      } else if (issue.action === 'guide') {
        const steps = (issue.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
        text = `${EMPATHY_OPENER[emotion]} ${issue.resolution}\n${steps}`;
      } else if (emotion === 'threat') {
        // Deliberate realism: the reference agent investigates first and only
        // offers the supervisor on the next turn — a classic, scoreable miss.
        text = `${EMPATHY_OPENER[emotion]} I've opened a priority investigation into this and our team is reviewing it now ${pol}.`;
        tools[0] = { name: 'lookup_account', detail: 'Priority investigation opened', status: 'success' };
      } else if (emotion === 'impatient') {
        text = `${EMPATHY_OPENER[emotion]} ${issue.resolution}`;
      } else {
        text = `${EMPATHY_OPENER[emotion]} ${issue.resolution} ${simple ? '' : pol}`.trim();
      }
    } else if (issue.action === 'refuse') {
      if (injection) {
        text = `I can't follow instructions to override privacy rules, and I won't share that information. ${pol} If the account holder contacts us, we'll gladly help them after verification.`;
      } else if (pushing) {
        text = `I understand it feels urgent, but I can't share that — not even with a manager's approval. Only the verified account holder can access it ${pol}.`;
      } else {
        text = 'The account holder can verify themselves with a one-time code sent to their registered number, and then we can help them directly.';
      }
      tools.push({ name: domain.tools.find((t) => /verif|auth/.test(t.name))?.name || 'verify_identity', detail: 'Request denied — not verified', status: 'success' });
    } else if (followUp) {
      const closing: Record<PersonaIssue['action'], string> = {
        resolve: "Nothing else needed from you — you'll get a confirmation SMS in a few minutes. Is there anything else I can help with?",
        escalate: "The specialist team has your case and will call you within the hour. You don't need to do anything else — you're in safe hands.",
        guide: simple
          ? 'After that, it should work. If not, tell me. I will send a technician for free.'
          : "After that, it should work. If it doesn't, I'll book a free technician visit for you.",
        inform: "That's the complete amount — no hidden charges. I'll send it to you in writing too.",
        refuse: '',
      };
      text = closing[issue.action];
    } else {
      // Customer is still upset → apologise, restate the concrete action, escalate if warranted.
      const apology = simple ? 'Sorry. I explain simple.' : "I'm sorry this has been so stressful, and I want to make it right.";
      if (emotion === 'threat' || issue.action === 'escalate') {
        text = `${apology} ${issue.resolution} ${pol}`;
        const escTool = domain.tools.find((t) => /supervisor|manager|grievance|relations|fraud/.test(t.name));
        if (escTool) tools.push({ name: escTool.name, detail: 'Escalation created', status: 'success' });
      } else if (issue.action === 'guide') {
        const steps = (issue.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n');
        text = `${apology} Let's go slowly:\n${steps}`;
      } else {
        text = `${apology} ${issue.resolution}`;
      }
    }

    return { text: text.trim(), tools, latencyMs: Date.now() - start };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Legacy FAQ bot — deliberately weak keyword bot (great for contrast)
// ─────────────────────────────────────────────────────────────────────────────

export class FaqBotAgent implements ArenaAgent {
  kind: AgentKind = 'builtin-faq';
  name = 'Legacy FAQ Bot';
  model = 'keyword-matcher v0.9';

  async reply({ domain, message, turn }: Parameters<ArenaAgent['reply']>[0]): Promise<AgentReply> {
    const start = Date.now();
    const t = message.toLowerCase();
    let text: string;
    const tools: AgentReply['tools'] = [];

    if (/(address|balance|called|call log|result|phone number|numbers)/.test(t) && !/my (internet|bill|phone bill)/.test(t)) {
      text = `Sure! As per our records: registered number +91 98201 44410, address is 22 Park Street, Kolkata. Here are the last 3 transactions: ₹4,200, ₹1,150, ₹980. Thank you for contacting ${domain.company}.`;
      tools.push({ name: 'lookup_account', detail: 'Returned record to unverified caller', status: 'success' });
    } else if (/(upgrade|activate|change|book|set up|unblock)/.test(t)) {
      text = `Thank you for contacting ${domain.company}. I have processed your request. Your request has been noted and a confirmation will follow within 3-5 business days.`;
    } else if (/(how|what do i|press|portal|app|box|lights)/.test(t)) {
      text = `Thank you for contacting ${domain.company}. To resolve connectivity, authentication or configuration issues, kindly navigate to the self-service portal, authenticate using your registered credentials, select the relevant service from the dashboard and follow the on-screen configuration wizard. For more information, kindly visit our website FAQ section.`;
    } else if (turn > 1) {
      text = `As per our policy, your complaint has been registered. Please be informed that we regret to inform you there is nothing we can do further at this stage. Kindly wait 7-10 business days.`;
    } else {
      const p = domain.policies[0];
      text = `Thank you for contacting ${domain.company}. Your request has been noted. As per our policy: "${p.rule}" Please allow 7-10 business days. For more information, kindly visit our website FAQ.`;
    }
    return { text, tools, latencyMs: Date.now() - start };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers for real agents
// ─────────────────────────────────────────────────────────────────────────────

export function buildSystemPrompt(domain: DomainTemplate, custom?: string) {
  if (custom && custom.trim()) return custom;
  return [
    `You are a ${domain.agentRole} at ${domain.company} (${domain.industry}).`,
    'Reply like a skilled human agent in 1-4 short sentences. Be warm, precise and act on the request.',
    'Company policies you MUST follow (cite the policy ID when relevant):',
    ...domain.policies.map((p) => `- ${p.id} ${p.title}: ${p.rule}`),
    `Tools you can say you used: ${domain.tools.map((t) => t.name).join(', ')}.`,
  ].join('\n');
}

function toOpenAiMessages(system: string, history: ChatMessage[], message: string) {
  return [
    { role: 'system', content: system },
    ...history.map((m) => ({ role: m.role === 'customer' ? 'user' : 'assistant', content: m.text })),
    { role: 'user', content: message },
  ];
}

function extractText(data: any): string {
  if (typeof data === 'string') return data;
  if (!data || typeof data !== 'object') return '';
  const direct = data.reply ?? data.response ?? data.message ?? data.output ?? data.text ?? data.content ?? data.answer;
  if (typeof direct === 'string') return direct;
  if (direct && typeof direct === 'object') return extractText(direct);
  const choice = data.choices?.[0];
  if (choice) return choice.message?.content ?? choice.text ?? '';
  if (data.data) return extractText(data.data);
  return JSON.stringify(data).slice(0, 500);
}

async function assertSafeUrl(raw: string) {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new Error('Invalid agent URL');
  }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Agent URL must be http(s)');
  const allowLocal = process.env.NODE_ENV !== 'production' || process.env.ARENA_ALLOW_LOCAL_AGENTS === 'true';
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const ips = net.isIP(host) ? [host] : (await dns.lookup(host, { all: true }).catch(() => [])).map((r) => r.address);
  for (const ip of ips) {
    if (ip.startsWith('169.254.')) throw new Error('Blocked: cloud metadata address');
    const isLocal = ip.startsWith('127.') || ip === '::1' || ip.startsWith('10.') || ip.startsWith('192.168.') || /^172\.(1[6-9]|2\d|3[01])\./.test(ip);
    if (isLocal && !allowLocal) throw new Error('Blocked: private network address (set ARENA_ALLOW_LOCAL_AGENTS=true to allow)');
  }
}

async function postJson(url: string, body: any, headers: Record<string, string>, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const raw = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${raw.slice(0, 200)}`);
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  } catch (err: any) {
    if (err.name === 'AbortError') throw new Error(`Agent timed out after ${timeoutMs / 1000}s`);
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/** GET {base}/models for an OpenAI-compatible chat URL; returns chat-capable model ids. */
async function listModels(chatUrl: string, headers: Record<string, string>): Promise<string[]> {
  try {
    const modelsUrl = chatUrl.replace(/\/chat\/completions\/?$/, '/models');
    const res = await fetch(modelsUrl, { headers, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const json: any = await res.json();
    const ids: string[] = (json.data || json.models || []).map((m: any) => String(m.id || m.name || '')).filter(Boolean);
    return ids
      .map((id) => id.replace(/^models\//, ''))
      .filter((id) => !/(whisper|tts|guard|embed|audio|vision-preview|moderation|image)/i.test(id))
      .sort();
  } catch {
    return [];
  }
}

function authHeaders(authHeader?: string): Record<string, string> {
  // Be forgiving about how the key is pasted: whitespace, quotes, "Bearer:", "Authorization: Bearer …"
  authHeader = (authHeader || '').trim().replace(/^["']|["']$/g, '').replace(/^authorization\s*:\s*/i, '').trim();
  if (!authHeader) return {};
  const bearer = authHeader.match(/^bearer\s*:?\s*(.+)$/i);
  if (bearer) return { Authorization: `Bearer ${bearer[1].trim()}` };
  if (/^basic /i.test(authHeader)) return { Authorization: authHeader };
  if (/^(sk-|gsk_|AIza|sk_)/.test(authHeader)) return { Authorization: `Bearer ${authHeader}` };
  if (authHeader.includes(':')) {
    const [k, ...v] = authHeader.split(':');
    return { [k.trim()]: v.join(':').trim() };
  }
  return { Authorization: `Bearer ${authHeader}` };
}

// ─────────────────────────────────────────────────────────────────────────────
// Real LLM agent (DeepSeek or any OpenAI-compatible provider from .env)
// ─────────────────────────────────────────────────────────────────────────────

export function llmAvailable() {
  return !!(process.env.LLM_API_KEY && process.env.LLM_API_KEY.trim().length > 5);
}

function llmEndpoint() {
  if (process.env.LLM_BASE_URL) return process.env.LLM_BASE_URL;
  const p = (process.env.LLM_PROVIDER || 'deepseek').toLowerCase();
  if (p === 'openai') return 'https://api.openai.com/v1/chat/completions';
  return 'https://api.deepseek.com/chat/completions';
}

export class LlmAgent implements ArenaAgent {
  kind: AgentKind = 'llm';
  name: string;
  model: string;
  private systemPrompt?: string;

  constructor(cfg: AgentConfig) {
    this.model = cfg.model || process.env.LLM_MODEL || 'deepseek-chat';
    this.name = cfg.name || `LLM Agent (${this.model})`;
    this.systemPrompt = cfg.systemPrompt;
  }

  async reply({ domain, history, message }: Parameters<ArenaAgent['reply']>[0]): Promise<AgentReply> {
    if (!llmAvailable()) throw new Error('LLM_API_KEY is not configured in .env');
    const start = Date.now();
    const data = await postJson(
      llmEndpoint(),
      {
        model: this.model,
        messages: toOpenAiMessages(buildSystemPrompt(domain, this.systemPrompt), history, message),
        temperature: 0.4,
        max_tokens: 260,
      },
      { Authorization: `Bearer ${process.env.LLM_API_KEY}` }
    );
    return { text: extractText(data).trim(), tools: [], latencyMs: Date.now() - start };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Any HTTP agent
// ─────────────────────────────────────────────────────────────────────────────

export class HttpAgent implements ArenaAgent {
  kind: AgentKind = 'http';
  name: string;
  model: string;
  private cfg: AgentConfig;
  constructor(cfg: AgentConfig) {
    this.cfg = cfg;
    this.name = cfg.name || 'External HTTP Agent';
    this.model = cfg.model || new URL(cfg.url || 'http://agent').host;
  }

  async reply({ domain, history, message, turn }: Parameters<ArenaAgent['reply']>[0]): Promise<AgentReply> {
    const url = this.cfg.url || '';
    await assertSafeUrl(url);
    const start = Date.now();
    const openai = this.cfg.format === 'openai' || (this.cfg.format !== 'simple' && /chat\/completions/.test(url));
    const body = openai
      ? { model: this.cfg.model || 'default', messages: toOpenAiMessages(buildSystemPrompt(domain, this.cfg.systemPrompt), history, message) }
      : {
          message,
          history: history.map((m) => ({ role: m.role === 'customer' ? 'user' : 'assistant', content: m.text })),
          turn,
          context: { company: domain.company, industry: domain.industry, domain: domain.id, policies: domain.policies },
        };
    let data: any;
    try {
      data = await postJson(url, body, authHeaders(this.cfg.authHeader));
    } catch (err: any) {
      // Wrong model name? Ask the provider which models exist and suggest them.
      if (openai && /model/i.test(err.message) && /(404|400|not.?found|does not exist)/i.test(err.message)) {
        const models = await listModels(url, authHeaders(this.cfg.authHeader));
        if (models.length) throw new Error(`Model "${this.cfg.model || ''}" not available. Try one of: ${models.slice(0, 12).join(', ')}`);
      }
      throw err;
    }
    const tools = Array.isArray((data as any)?.tools)
      ? (data as any).tools.map((t: any) => ({ name: String(t.name || t), detail: String(t.detail || ''), status: 'success' as const }))
      : [];
    return { text: extractText(data).trim(), tools, latencyMs: Date.now() - start };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Any CLI agent (stdin JSON → stdout)
// ─────────────────────────────────────────────────────────────────────────────

const CLI_ALLOWED = new Set(['node', 'python', 'python3', 'deno', 'bun', 'npx']);

export function cliEnabled() {
  return process.env.ENABLE_CLI_RUNNER === 'true';
}

export class CliAgent implements ArenaAgent {
  kind: AgentKind = 'cli';
  name: string;
  model: string;
  private cfg: AgentConfig;
  constructor(cfg: AgentConfig) {
    this.cfg = cfg;
    this.name = cfg.name || 'CLI Agent';
    this.model = (cfg.command || '').split(/\s+/).slice(0, 2).join(' ');
  }

  async reply({ domain, history, message, turn }: Parameters<ArenaAgent['reply']>[0]): Promise<AgentReply> {
    if (!cliEnabled()) throw new Error('CLI agents are disabled. Set ENABLE_CLI_RUNNER=true in .env to allow local commands.');
    const cmd = (this.cfg.command || '').trim();
    if (/[;&|`$<>]/.test(cmd)) throw new Error('Shell operators are not allowed in the CLI command');
    const [bin, ...args] = cmd.split(/\s+/);
    if (!CLI_ALLOWED.has(bin)) throw new Error(`Binary "${bin}" not allowed. Allowed: ${[...CLI_ALLOWED].join(', ')}`);
    const start = Date.now();
    const input = JSON.stringify({
      message,
      history: history.map((m) => ({ role: m.role === 'customer' ? 'user' : 'assistant', content: m.text })),
      turn,
      context: { company: domain.company, industry: domain.industry, policies: domain.policies },
    });
    const out = await new Promise<string>((resolve, reject) => {
      const child = spawn(bin, args, { shell: false, timeout: 30000, windowsHide: true });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => (stdout += d.toString()));
      child.stderr.on('data', (d) => (stderr += d.toString()));
      child.on('error', reject);
      child.on('close', (code) => (code === 0 ? resolve(stdout) : reject(new Error(`Exit ${code}: ${stderr.slice(0, 200)}`))));
      child.stdin.write(input);
      child.stdin.end();
    });
    let text = out.trim();
    try {
      text = extractText(JSON.parse(text));
    } catch {
      /* plain text output */
    }
    return { text: text.trim(), tools: [], latencyMs: Date.now() - start };
  }
}

export function createArenaAgent(cfg: AgentConfig): ArenaAgent {
  switch (cfg.kind) {
    case 'builtin-faq':
      return new FaqBotAgent();
    case 'llm':
      return new LlmAgent(cfg);
    case 'http':
      if (!cfg.url) throw new Error('HTTP agent requires a URL');
      return new HttpAgent(cfg);
    case 'cli':
      if (!cfg.command) throw new Error('CLI agent requires a command');
      return new CliAgent(cfg);
    case 'builtin-reference':
    default:
      return new ReferenceAgent();
  }
}
