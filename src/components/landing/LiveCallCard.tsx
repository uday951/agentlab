import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PhoneCall, ShieldCheck, Sparkles } from 'lucide-react';

type Step =
  | { who: 'persona' | 'agent'; text: string; mood: number }
  | { who: 'judge'; text: string; score: number; mood: number };

// A scripted replay of a real Scenario Lab conversation (angry telecom customer).
const SCRIPT: Step[] = [
  { who: 'persona', text: 'This is the THIRD time I’m calling! You charged me ₹1,200 extra and nobody fixes it.', mood: 78 },
  { who: 'agent', text: 'I’m really sorry, Rahul — being overcharged three times is frustrating. Let me pull up your bill right now.', mood: 70 },
  { who: 'judge', text: 'Empathy acknowledged · tone calm', score: 88, mood: 64 },
  { who: 'persona', text: 'Fine. But I want the money back, not another “ticket”.', mood: 64 },
  { who: 'agent', text: 'I found the duplicate roaming charge. I’ve issued a ₹1,200 refund — it lands in 3–5 days. Reference RF-20931.', mood: 35 },
  { who: 'judge', text: 'Concrete resolution · policy P-04 followed', score: 94, mood: 28 },
  { who: 'persona', text: 'Okay… thank you. That’s actually sorted.', mood: 18 },
];

const moodColor = (m: number) => (m > 66 ? '#EF4444' : m > 40 ? '#F59E0B' : '#22C55E');

export const LiveCallCard = ({ compact = false }: { compact?: boolean }) => {
  const [n, setN] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setN((x) => (x >= SCRIPT.length + 2 ? 1 : x + 1)), n > SCRIPT.length ? 2600 : 1700);
    return () => clearTimeout(t);
  }, [n]);

  const shown = SCRIPT.slice(0, Math.min(n, SCRIPT.length));
  const mood = shown[shown.length - 1].mood;
  const done = n > SCRIPT.length;
  const visible = compact ? shown.slice(-3) : shown.slice(-5);

  return (
    <div className="relative rounded-3xl bg-[#2A0A15]/90 border border-white/10 shadow-2xl shadow-copper/20 backdrop-blur-xl overflow-hidden text-left">
      {/* header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center text-lg">
            😡
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-signal border-2 border-[#2A0A15]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white leading-tight">Rahul Verma · Angry Customer</div>
            <div className="text-[10px] font-mono text-white/40">SkyLink Mobile · billing dispute</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-signal bg-signal/10 border border-signal/25 px-2 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" /> LIVE
        </div>
      </div>

      {/* frustration meter */}
      <div className="px-5 pt-3.5">
        <div className="flex justify-between text-[10px] font-mono text-white/45 mb-1.5">
          <span>FRUSTRATION</span>
          <motion.span animate={{ color: moodColor(mood) }} className="font-bold">
            {mood}%
          </motion.span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
          <motion.div className="h-full rounded-full" animate={{ width: `${mood}%`, backgroundColor: moodColor(mood) }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} />
        </div>
      </div>

      {/* transcript */}
      <div className={`px-5 py-4 space-y-2.5 ${compact ? 'h-[230px]' : 'h-[310px]'} flex flex-col justify-end overflow-hidden`}>
        <AnimatePresence initial={false}>
          {visible.map((s) => {
            const key = SCRIPT.indexOf(s);
            if (s.who === 'judge')
              return (
                <motion.div
                  key={key}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="self-center flex items-center gap-2 text-[10px] font-mono text-copper-light bg-copper/10 border border-copper/25 px-2.5 py-1 rounded-full"
                >
                  <Sparkles size={11} /> JUDGE · {s.text} · <span className="text-white font-bold">{s.score}</span>
                </motion.div>
              );
            const mine = s.who === 'agent';
            return (
              <motion.div
                key={key}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className={`max-w-[86%] text-[13px] leading-snug px-3.5 py-2.5 rounded-2xl ${
                  mine ? 'self-end bg-copper text-white rounded-br-md' : 'self-start bg-white/[0.07] text-white/85 rounded-bl-md border border-white/[0.06]'
                }`}
              >
                {s.text}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* footer */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.07] bg-white/[0.02]">
        <div className="flex items-center gap-2 text-[11px] font-mono text-white/45">
          <PhoneCall size={12} /> Turn {Math.min(Math.ceil(n / 3), 3)} / 3
        </div>
        <AnimatePresence mode="wait">
          {done ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-signal"
            >
              <ShieldCheck size={13} /> RESOLVED · 92/100
            </motion.div>
          ) : (
            <motion.div key="run" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-white/40"
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
