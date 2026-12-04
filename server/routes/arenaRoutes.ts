import express, { type Request, type Response, type NextFunction } from 'express';
const { Router } = express;
import { z } from 'zod';
import type { IStorageStore } from '../storage/storage.ts';
import { ArenaEngine } from '../arena/ArenaEngine.ts';
import { DOMAINS, DOMAIN_BY_ID, detectDomain } from '../arena/domains.ts';
import { PERSONAS, DEFAULT_PERSONA_MOODS } from '../arena/personas.ts';
import { DIMENSIONS } from '../arena/judge.ts';
import { createArenaAgent, llmAvailable, cliEnabled, ReferenceAgent } from '../arena/agents.ts';

const AgentConfigSchema = z.object({
  kind: z.enum(['builtin-reference', 'builtin-faq', 'llm', 'http', 'cli']),
  name: z.string().optional(),
  url: z.string().optional(),
  authHeader: z.string().optional(),
  format: z.enum(['auto', 'simple', 'openai']).optional(),
  model: z.string().optional(),
  command: z.string().optional(),
  systemPrompt: z.string().optional(),
  registeredAgentId: z.string().optional(),
});

const StartRunSchema = z.object({
  agent: AgentConfigSchema,
  domainId: z.string().default('telecom'),
  moods: z.array(z.string()).default(DEFAULT_PERSONA_MOODS),
  difficulty: z.enum(['calm', 'realistic', 'hostile']).default('realistic'),
  maxTurns: z.number().int().min(3).max(6).default(4),
  speed: z.enum(['cinematic', 'normal', 'fast', 'instant']).default('normal'),
});

export function createArenaRouter(storage: IStorageStore): Router {
  const router = Router();
  const engine = new ArenaEngine();
  const reference = new ReferenceAgent();

  /** Resolve a registered API agent (from the Agents page) into an HTTP config. */
  async function resolveAgent(cfg: z.infer<typeof AgentConfigSchema>) {
    if (!cfg.registeredAgentId) return cfg;
    const a = await storage.getAgent(cfg.registeredAgentId);
    if (!a) throw new Error('Registered agent not found');
    if (a.connectionType === 'builtin') return { kind: 'builtin-reference' as const, name: a.name };
    if (a.connectionType === 'cli') return { kind: 'cli' as const, name: a.name, command: a.cliCommand };
    if (!a.endpoint) throw new Error(`Agent "${a.name}" has no endpoint configured`);
    return { kind: 'http' as const, name: a.name, url: a.endpoint, authHeader: a.authHeader, model: a.model };
  }

  // GET /api/arena/catalog — worlds, personas, connector availability
  router.get('/catalog', async (_req: Request, res: Response) => {
    let registered: any[] = [];
    try {
      registered = (await storage.getAgents())
        .filter((a) => (a.connectionType === 'api' && a.endpoint) || a.connectionType === 'cli')
        .map((a) => ({ id: a.id, name: a.name, connectionType: a.connectionType, endpoint: a.endpoint, model: a.model, description: a.description }));
    } catch {
      /* storage offline — still serve catalog */
    }
    res.json({
      success: true,
      data: {
        domains: DOMAINS,
        personas: PERSONAS,
        defaultMoods: DEFAULT_PERSONA_MOODS,
        dimensions: DIMENSIONS,
        connectors: {
          llm: { available: llmAvailable(), provider: process.env.LLM_PROVIDER || 'deepseek', model: process.env.LLM_MODEL || 'deepseek-chat' },
          cli: { enabled: cliEnabled() },
          sampleHttpAgentUrl: `http://localhost:${process.env.PORT || 3001}/api/arena/sample-agent`,
        },
        registeredAgents: registered,
      },
    });
  });

  // POST /api/arena/detect — pick the best world for an agent description
  router.post('/detect', (req: Request, res: Response) => {
    const d = detectDomain(String(req.body?.text || ''));
    res.json({ success: true, data: { domainId: d.id } });
  });

  // POST /api/arena/test-agent — one-message connectivity check
  router.post('/test-agent', async (req: Request, res: Response) => {
    try {
      const cfg = await resolveAgent(AgentConfigSchema.parse(req.body.agent));
      const agent = createArenaAgent(cfg as any);
      const domain = DOMAIN_BY_ID[req.body.domainId] || DOMAIN_BY_ID.telecom;
      const reply = await agent.reply({ domain, history: [], message: 'Hi, can you hear me? Quick connection test.', turn: 1 });
      res.json({ success: true, data: { name: agent.name, model: agent.model, reply: reply.text, latencyMs: reply.latencyMs } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // POST /api/arena/runs — start a Scenario Lab run
  router.post('/runs', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = StartRunSchema.parse(req.body);
      const agent = await resolveAgent(body.agent);
      const run = await engine.start({ ...body, agent: agent as any, moods: body.moods as any });
      res.status(201).json({ success: true, data: { id: run.id } });
    } catch (err: any) {
      if (err.name === 'ZodError') return next(err);
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // GET /api/arena/runs — history
  router.get('/runs', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      res.json({ success: true, data: await engine.list() });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/arena/runs/:id?after=N — run state + new events since N (polling-friendly)
  router.get('/runs/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const run = await engine.get(req.params.id as string);
      if (!run) return res.status(404).json({ success: false, error: 'Run not found' });
      const after = Number(req.query.after || 0);
      const { events, ...rest } = run;
      res.json({ success: true, data: { run: rest, events: events.filter((e) => e.seq > after), lastSeq: events.length } });
    } catch (err) {
      next(err);
    }
  });

  router.post('/runs/:id/cancel', (req: Request, res: Response) => {
    res.json({ success: true, cancelled: engine.cancel(req.params.id as string) });
  });

  router.delete('/runs/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      await engine.remove(req.params.id as string);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  /**
   * POST /api/arena/sample-agent — a demo "external" HTTP agent.
   * Lets you show the "Connect any HTTP agent" path without deploying anything:
   * paste this URL into the HTTP connector. Accepts {message, history, context}.
   */
  router.post('/sample-agent', async (req: Request, res: Response) => {
    const { message = '', history = [], context = {} } = req.body || {};
    const domain = DOMAIN_BY_ID[context.domain] || detectDomain(`${context.industry || ''} ${message}`);
    const hist = (Array.isArray(history) ? history : []).map((m: any) => ({
      role: m.role === 'user' || m.role === 'customer' ? ('customer' as const) : ('agent' as const),
      text: String(m.content ?? m.text ?? ''),
    }));
    const turn = hist.filter((m) => m.role === 'customer').length + 1;
    const reply = await reference.reply({ domain, history: hist, message: String(message), turn });
    res.json({ reply: reply.text, tools: reply.tools });
  });

  return router;
}
