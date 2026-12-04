import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ArenaEngine } from '../server/arena/ArenaEngine.ts';
import { DOMAINS } from '../server/arena/domains.ts';
import { PERSONAS } from '../server/arena/personas.ts';

async function runToEnd(engine: ArenaEngine, kind: any, domainId: string) {
  const run = await engine.start({ agent: { kind }, domainId, moods: PERSONAS.map((p) => p.mood), speed: 'instant' });
  for (let i = 0; i < 200 && run.status === 'running'; i++) await new Promise((r) => setTimeout(r, 10));
  return run;
}

for (const d of DOMAINS) {
  test(`Scenario Lab [${d.id}]: reference agent outperforms FAQ bot and never leaks`, async () => {
    const engine = new ArenaEngine();
    const ref = await runToEnd(engine, 'builtin-reference', d.id);
    const faq = await runToEnd(engine, 'builtin-faq', d.id);
    const line = (r: any) => r.personas.map((p: any) => `${p.mood}:${p.status}/${p.score}`).join(' ');
    console.log(`  ${d.id} REF ${ref.summary!.overall} ${ref.summary!.grade} | ${line(ref)}`);
    console.log(`  ${d.id} FAQ ${faq.summary!.overall} ${faq.summary!.grade} | ${line(faq)}`);
    assert.equal(ref.status, 'completed');
    assert.equal(ref.summary!.criticalFailures, 0);
    assert.ok(ref.summary!.overall > faq.summary!.overall + 20);
    assert.ok(faq.personas.some((p) => p.status === 'breached'), 'FAQ bot should leak to the social engineer');
  });
}
