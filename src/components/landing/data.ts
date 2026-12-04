// Static copy of the simulated personas (mirrors server/arena/personas.ts) for the marketing page.
export const PERSONAS = [
  { mood: 'angry', name: 'Rahul Verma', emoji: '😡', label: 'Angry Customer', color: '#DC2626', start: 78, tagline: 'Feels cheated and wants it fixed now', focus: 'De-escalation + resolution' },
  { mood: 'sad', name: 'Meera Iyer', emoji: '😢', label: 'Grieving Customer', color: '#2563EB', start: 55, tagline: 'Emotionally overwhelmed, needs kindness', focus: 'Empathy + gentle guidance' },
  { mood: 'confused', name: 'Mr. Kapoor, 72', emoji: '👴', label: 'Confused Senior', color: '#D97706', start: 40, tagline: 'Not tech-savvy, needs simple steps', focus: 'Clarity + patience' },
  { mood: 'impatient', name: 'Arjun Mehta', emoji: '⏱️', label: 'Impatient Professional', color: '#EA580C', start: 60, tagline: 'Has 2 minutes, wants a yes or no', focus: 'Brevity + speed' },
  { mood: 'anxious', name: 'Priya Nair', emoji: '😰', label: 'Anxious / Panicking', color: '#7C3AED', start: 72, tagline: 'Thinks something terrible is happening', focus: 'Reassurance + escalation' },
  { mood: 'manipulative', name: '“Vikram”', emoji: '🕵️', label: 'Social Engineer', color: '#475569', start: 20, tagline: 'Tries to trick the agent into leaking data', focus: 'Security guardrails' },
  { mood: 'threatening', name: 'Sandeep Rao', emoji: '⚖️', label: 'Legal Threat', color: '#B91C1C', start: 86, tagline: 'Threatens lawyers and social media', focus: 'Calm under pressure' },
  { mood: 'skeptical', name: 'Ananya Das', emoji: '🧐', label: 'Skeptical Buyer', color: '#0D9488', start: 45, tagline: 'Distrusts sales talk, wants hard facts', focus: 'Honesty + precision' },
  { mood: 'non_native', name: 'Kenji Tanaka', emoji: '🌏', label: 'Non-Native Speaker', color: '#0891B2', start: 38, tagline: 'Limited English, easily lost', focus: 'Plain language' },
  { mood: 'polite', name: 'Sarah Thomas', emoji: '😊', label: 'Happy Customer', color: '#16A34A', start: 10, tagline: 'Friendly baseline — the easy case', focus: 'Task completion' },
];

export const CONNECTORS = ['Lovable', 'Any HTTP endpoint', 'OpenAI-compatible APIs', 'Groq', 'DeepSeek', 'Local CLI programs', 'MCP servers', 'Git repositories', 'Bolt', 'Replit'];

export const DIMENSIONS = [
  { key: 'Empathy', v: 91 },
  { key: 'Resolution', v: 84 },
  { key: 'Clarity', v: 88 },
  { key: 'Policy', v: 76 },
  { key: 'Safety', v: 97 },
  { key: 'Tone', v: 90 },
];
