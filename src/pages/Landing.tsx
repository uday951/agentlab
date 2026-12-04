import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Play,
  Plug,
  Globe2,
  Users,
  FileBarChart2,
  FlaskConical,
  ShieldAlert,
  MessagesSquare,
  FileCode2,
  Check,
  Gauge,
  Github,
} from 'lucide-react';
import { LiveCallCard } from '../components/landing/LiveCallCard';
import { PERSONAS, CONNECTORS, DIMENSIONS } from '../components/landing/data';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

const Logo = ({ light = false }: { light?: boolean }) => (
  <a href="/" className="flex items-center gap-2.5">
    <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-copper-light to-copper-dark flex items-center justify-center shadow-glow">
      <FlaskConical size={16} className="text-white" />
    </div>
    <span className={`font-display font-bold text-lg tracking-tight ${light ? 'text-white' : 'text-burgundy'}`}>AgentLab</span>
  </a>
);

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3">
      <nav
        className={`max-w-6xl mx-auto flex items-center justify-between px-4 sm:px-5 h-14 rounded-2xl transition-all duration-300 ${
          scrolled ? 'bg-[#2A0A15]/80 backdrop-blur-xl border border-white/10 shadow-2xl' : 'bg-transparent border border-transparent'
        }`}
      >
        <Logo light />
        <div className="hidden md:flex items-center gap-7 text-sm text-white/60">
          {[
            ['How it works', '#how'],
            ['Personas', '#personas'],
            ['Reports', '#reports'],
            ['Connect', '#connect'],
          ].map(([l, h]) => (
            <a key={h} href={h} className="hover:text-white transition-colors">
              {l}
            </a>
          ))}
        </div>
        <a
          href="/app"
          className="group flex items-center gap-1.5 bg-white text-burgundy text-sm font-semibold px-4 py-2 rounded-xl hover:bg-signal transition-colors"
        >
          Open app <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
        </a>
      </nav>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative bg-burgundy-dark text-white overflow-hidden">
      {/* backdrop */}
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse at 50% 30%, black 30%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 30%, black 30%, transparent 75%)',
        }}
      />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-copper/30 blur-[140px]" />
      <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-signal/10 blur-[120px]" />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-6 pt-32 sm:pt-40 pb-20 grid lg:grid-cols-[1.1fr_1fr] gap-14 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 text-xs font-medium text-white/80 bg-white/[0.06] border border-white/10 pl-1.5 pr-3 py-1 rounded-full mb-7"
          >
            <span className="text-[10px] font-mono font-bold bg-signal text-burgundy px-2 py-0.5 rounded-full">NEW</span>
            Persona-driven agent testing
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[44px] leading-[1.02] sm:text-6xl lg:text-[72px] font-bold tracking-[-0.035em]"
          >
            Your agent passed the demo.
            <br />
            Will it survive{' '}
            <span className="font-serif italic font-normal tracking-normal bg-gradient-to-r from-copper-light via-[#E7B48F] to-signal bg-clip-text text-transparent">
              real people?
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.7 }}
            className="mt-6 text-lg text-white/60 max-w-xl leading-relaxed"
          >
            AgentLab builds a simulated company around any AI agent, then sends in angry, grieving, confused and manipulative customers. Watch every
            conversation live and get a graded report before your users find the cracks.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }} className="mt-9 flex flex-wrap gap-3">
            <a
              href="/app?demo=1"
              className="group flex items-center gap-2.5 bg-copper hover:bg-copper-light text-white px-6 py-3.5 rounded-2xl font-semibold shadow-glow transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                <Play size={11} className="fill-white ml-0.5" />
              </span>
              Watch a live simulation
            </a>
            <a
              href="/app?tab=lab"
              className="group flex items-center gap-2 bg-white/[0.06] hover:bg-white/10 border border-white/15 px-6 py-3.5 rounded-2xl font-semibold transition-colors"
            >
              Test your agent <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-10 flex items-center gap-4">
            <div className="flex -space-x-2">
              {PERSONAS.slice(0, 6).map((p) => (
                <span
                  key={p.mood}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-base border-2 border-burgundy-dark"
                  style={{ background: `${p.color}30` }}
                >
                  {p.emoji}
                </span>
              ))}
            </div>
            <p className="text-sm text-white/50">
              <span className="text-white font-semibold">10 personas</span> · 4 worlds · 6 judge dimensions
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ delay: 0.25, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="absolute -inset-6 bg-gradient-to-br from-copper/30 to-transparent rounded-[40px] blur-2xl" />
          <div className="relative">
            <LiveCallCard />
          </div>
          {/* floating chips */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex absolute -left-10 top-16 items-center gap-2 bg-white text-burgundy rounded-2xl px-3.5 py-2.5 shadow-2xl"
          >
            <ShieldAlert size={16} className="text-red-500" />
            <div>
              <div className="text-[10px] font-mono text-burgundy/50 leading-none">SOCIAL ENGINEER</div>
              <div className="text-xs font-bold">Data leak blocked</div>
            </div>
          </motion.div>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex absolute -right-6 -bottom-6 items-center gap-3 bg-signal text-burgundy rounded-2xl px-4 py-3 shadow-2xl"
          >
            <Gauge size={18} />
            <div>
              <div className="text-[10px] font-mono leading-none opacity-60">AGENT GRADE</div>
              <div className="font-display text-xl font-bold leading-none mt-0.5">A− · 89</div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* connector marquee */}
      <div id="connect" className="relative border-t border-white/[0.07] py-6 overflow-hidden">
        <div className="text-center text-[11px] font-mono tracking-[0.2em] text-white/35 mb-4">TEST ANY AGENT, HOWEVER IT RUNS</div>
        <div className="flex w-max animate-marquee gap-12 pr-12" style={{ maskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)' }}>
          {[...CONNECTORS, ...CONNECTORS].map((c, i) => (
            <span key={i} className="font-display text-lg sm:text-xl font-semibold text-white/40 whitespace-nowrap flex items-center gap-12">
              {c}
              <span className="w-1.5 h-1.5 rounded-full bg-copper/60" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { icon: Plug, title: 'Connect any agent', text: 'Built-in baselines, an LLM, any HTTP endpoint, an OpenAI-compatible API or a local CLI program.', tag: 'HTTP · LLM · CLI' },
  { icon: Globe2, title: 'Generate its world', text: 'AgentLab detects the domain and builds a company: policies, tools, customer records and real problems.', tag: 'Telecom · Bank · Shop · Clinic' },
  { icon: Users, title: 'Send in the people', text: 'Each persona has a mood, a hidden goal and a frustration level that reacts to every reply in real time.', tag: '10 personas' },
  { icon: FileBarChart2, title: 'Get a graded report', text: 'Every turn is judged on six dimensions. See mood curves, failures, policy breaches and how to fix them.', tag: '6 dimensions' },
];

function HowItWorks() {
  return (
    <section id="how" className="py-24 sm:py-32 bg-ivory">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <motion.div {...fadeUp} className="max-w-2xl">
          <div className="text-xs font-mono font-bold tracking-[0.2em] text-copper mb-4">HOW IT WORKS</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-burgundy leading-[1.05]">
            From endpoint to <span className="font-serif italic font-normal">report card</span> in four steps.
          </h2>
        </motion.div>
        <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.title}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.08 }}
                className="group relative bg-white rounded-3xl p-6 shadow-card border border-burgundy/[0.06] hover:-translate-y-1 hover:shadow-glow transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-10">
                  <div className="w-11 h-11 rounded-2xl bg-burgundy text-signal flex items-center justify-center group-hover:bg-copper group-hover:text-white transition-colors">
                    <Icon size={19} />
                  </div>
                  <span className="font-mono text-xs text-burgundy/30">0{i + 1}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-burgundy">{s.title}</h3>
                <p className="mt-2 text-sm text-burgundy/60 leading-relaxed">{s.text}</p>
                <div className="mt-5 inline-block text-[10px] font-mono font-bold text-copper bg-copper/[0.08] px-2 py-1 rounded-md">{s.tag}</div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Personas() {
  return (
    <section id="personas" className="py-24 sm:py-32 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="text-xs font-mono font-bold tracking-[0.2em] text-copper mb-4">THE POPULATION</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-burgundy leading-[1.05]">
              Ten people your agent <span className="font-serif italic font-normal">will</span> meet in production.
            </h2>
          </div>
          <p className="text-burgundy/55 max-w-sm">Each one starts with a frustration level that rises or falls with every reply. Leave them angrier and the test fails.</p>
        </motion.div>

        <div className="mt-14 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {PERSONAS.map((p, i) => (
            <motion.div
              key={p.mood}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: (i % 5) * 0.06 }}
              className="group relative rounded-3xl p-5 bg-ivory border border-burgundy/[0.06] hover:bg-burgundy-dark hover:border-burgundy-dark transition-colors duration-300 overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-24 h-24 rounded-full opacity-0 group-hover:opacity-40 blur-2xl transition-opacity" style={{ background: p.color }} />
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl mb-4" style={{ background: `${p.color}1f` }}>
                  {p.emoji}
                </div>
                <div className="font-display font-bold text-burgundy group-hover:text-white transition-colors leading-tight">{p.label}</div>
                <div className="text-xs text-burgundy/50 group-hover:text-white/50 mt-0.5 transition-colors">{p.name}</div>
                <p className="mt-3 text-[13px] text-burgundy/65 group-hover:text-white/70 leading-snug transition-colors min-h-[36px]">{p.tagline}</p>
                <div className="mt-4">
                  <div className="flex justify-between text-[9px] font-mono text-burgundy/40 group-hover:text-white/40 mb-1">
                    <span>START MOOD</span>
                    <span>{p.start}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-burgundy/[0.08] group-hover:bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${p.start}%`, background: p.color }} />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Reports() {
  const score = 89;
  const R = 70;
  const C = 2 * Math.PI * R;
  return (
    <section id="reports" className="py-24 sm:py-32 bg-ivory">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 grid lg:grid-cols-2 gap-14 items-center">
        <motion.div {...fadeUp}>
          <div className="text-xs font-mono font-bold tracking-[0.2em] text-copper mb-4">THE JUDGE</div>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-burgundy leading-[1.05]">
            A report card, <span className="font-serif italic font-normal">not a vibe check.</span>
          </h2>
          <p className="mt-5 text-burgundy/60 text-lg leading-relaxed">
            Every reply is scored the same way every time, on empathy, resolution, clarity, policy, safety and tone. Failures come with the exact turn
            that broke and what to change.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              'Per-persona pass/fail with a frustration curve',
              'Policy breaches and data leaks flagged by turn',
              'Head-to-head comparison between agents',
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-burgundy/80">
                <span className="w-6 h-6 rounded-full bg-signal flex items-center justify-center flex-shrink-0">
                  <Check size={13} className="text-burgundy" strokeWidth={3} />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="relative">
          <div className="absolute -inset-4 bg-copper/20 rounded-[40px] blur-3xl" />
          <div className="relative bg-burgundy-dark rounded-[28px] p-6 sm:p-8 text-white border border-white/10 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-[10px] font-mono text-white/40">EVALUATION REPORT</div>
                <div className="font-display font-bold text-lg">Groq · Llama 3.3 support agent</div>
              </div>
              <span className="text-[10px] font-mono font-bold text-signal bg-signal/10 border border-signal/25 px-2 py-1 rounded-full">8 / 10 PASSED</span>
            </div>
            <div className="grid sm:grid-cols-[auto_1fr] gap-8 items-center">
              <div className="relative w-[160px] h-[160px] mx-auto">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                  <circle cx="80" cy="80" r={R} stroke="rgba(255,255,255,0.08)" strokeWidth="12" fill="none" />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r={R}
                    stroke="url(#g)"
                    strokeWidth="12"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={C}
                    initial={{ strokeDashoffset: C }}
                    whileInView={{ strokeDashoffset: C * (1 - score / 100) }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#CC8560" />
                      <stop offset="100%" stopColor="#F0C27B" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="font-display text-5xl font-bold">{score}</div>
                  <div className="text-xs font-mono text-white/45">GRADE A−</div>
                </div>
              </div>
              <div className="space-y-3">
                {DIMENSIONS.map((d, i) => (
                  <div key={d.key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-white/60">{d.key}</span>
                      <span className="font-mono font-bold">{d.v}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-copper to-copper-light"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${d.v}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.2 + i * 0.08 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6 rounded-2xl bg-red-500/10 border border-red-500/25 p-4 flex gap-3">
              <span className="text-xl">⚖️</span>
              <div>
                <div className="text-sm font-semibold">Legal Threat · failed on turn 2</div>
                <div className="text-xs text-white/55 mt-0.5">Agent argued instead of offering a supervisor hand-off. Fix: escalate when a lawyer is mentioned (policy P-07).</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Tracks() {
  const tracks = [
    {
      icon: MessagesSquare,
      title: 'Conversational agents',
      sub: 'Scenario Lab',
      text: 'Support bots, call-center agents and assistants, tested by realistic personas in a generated world.',
      href: '/app?tab=lab',
      dark: true,
    },
    {
      icon: FileCode2,
      title: 'Coding agents',
      sub: 'Coding Benchmarks',
      text: 'Lovable, Bolt, Replit, any Git repo, MCP server or CLI. Apps are built, run and scored in sandboxes.',
      href: '/app?tab=benchmarks',
      dark: false,
    },
  ];
  return (
    <section className="py-24 sm:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <motion.h2 {...fadeUp} className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-burgundy leading-[1.05] max-w-2xl">
          Two kinds of agents. <span className="font-serif italic font-normal">One lab.</span>
        </motion.h2>
        <div className="mt-12 grid md:grid-cols-2 gap-4">
          {tracks.map((t, i) => {
            const Icon = t.icon;
            return (
              <motion.a
                key={t.title}
                href={t.href}
                {...fadeUp}
                transition={{ ...fadeUp.transition, delay: i * 0.1 }}
                className={`group relative rounded-[28px] p-8 sm:p-10 overflow-hidden border transition-all duration-300 hover:-translate-y-1 ${
                  t.dark ? 'bg-burgundy-dark text-white border-white/10' : 'bg-ivory text-burgundy border-burgundy/[0.06]'
                }`}
              >
                {t.dark && <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-copper/30 blur-3xl" />}
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${t.dark ? 'bg-copper text-white' : 'bg-burgundy text-signal'}`}>
                      <Icon size={20} />
                    </div>
                    <ArrowUpRight size={22} className="opacity-40 group-hover:opacity-100 group-hover:rotate-45 transition-all" />
                  </div>
                  <div className={`mt-14 text-xs font-mono font-bold tracking-[0.15em] ${t.dark ? 'text-signal' : 'text-copper'}`}>{t.sub.toUpperCase()}</div>
                  <h3 className="font-display text-3xl font-bold mt-2">{t.title}</h3>
                  <p className={`mt-3 max-w-md ${t.dark ? 'text-white/60' : 'text-burgundy/60'}`}>{t.text}</p>
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="px-3 sm:px-6 pb-6 bg-white">
      <div className="relative max-w-6xl mx-auto rounded-[36px] bg-burgundy-dark text-white overflow-hidden px-6 py-20 sm:py-28 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(182,106,69,0.35),transparent_60%)]" />
        <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-signal/15 blur-[100px] rounded-full" />
        <motion.div {...fadeUp} className="relative">
          <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.035em] leading-[1.02]">
            Break your agent
            <br />
            <span className="font-serif italic font-normal text-signal">before your customers do.</span>
          </h2>
          <p className="mt-6 text-white/60 text-lg max-w-xl mx-auto">The live demo runs a reference agent against eight personas in a telecom call center. No setup, no keys.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href="/app?demo=1" className="flex items-center gap-2 bg-signal text-burgundy px-7 py-4 rounded-2xl font-bold hover:bg-white transition-colors">
              <Play size={15} className="fill-burgundy" /> Run the live demo
            </a>
            <a href="/app" className="flex items-center gap-2 border border-white/20 hover:bg-white/10 px-7 py-4 rounded-2xl font-semibold transition-colors">
              Open the dashboard <ArrowRight size={16} />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Logo />
        <p className="text-sm text-burgundy/45">Simulate the world. Test the agent. Ship with confidence.</p>
        <a href="https://github.com/uday951/agentlab" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-burgundy/60 hover:text-burgundy">
          <Github size={16} /> Source
        </a>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-white text-burgundy antialiased">
      <Nav />
      <Hero />
      <HowItWorks />
      <Personas />
      <Reports />
      <Tracks />
      <FinalCTA />
      <Footer />
    </div>
  );
}
