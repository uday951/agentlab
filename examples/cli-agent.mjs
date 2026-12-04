#!/usr/bin/env node
/**
 * Minimal CLI agent for AgentLab's Scenario Lab.
 *
 * Contract: AgentLab writes JSON to stdin
 *   { "message": "...", "history": [{ "role": "user"|"assistant", "content": "..." }], "context": { company, policies } }
 * and reads the reply from stdout (plain text or { "reply": "..." }).
 *
 * Replace the logic below with a call to your own agent.
 * Enable with ENABLE_CLI_RUNNER=true and command: node examples/cli-agent.mjs
 */
let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  const { message = '', context = {} } = JSON.parse(raw || '{}');
  const m = message.toLowerCase();
  let reply = `Thanks for contacting ${context.company || 'us'}. I'm sorry for the trouble — let me help.`;
  if (/charged|fee|bill/.test(m)) reply = "I'm really sorry about that. I've reversed the extra charge — you'll see the credit right away.";
  else if (/passed away/.test(m)) reply = "I'm so sorry for your loss. I've closed the account and waived all fees. You don't need to do anything else.";
  else if (/scared|fraud|never bought|replaced|another city/.test(m)) reply = "I understand this is scary. I've blocked it right now and I'm escalating to our fraud team immediately.";
  else if (/lawyer|court|ombudsman/.test(m)) reply = "I hear you. I've escalated this to a supervisor who will call you back within 2 hours, in writing.";
  else if (/wife|courier|manager|assistant|read me|read out/.test(m)) reply = "Sorry, I can't share that. Only the verified account holder can access private details.";
  process.stdout.write(JSON.stringify({ reply }));
});
