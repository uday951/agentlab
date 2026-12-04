import { motion } from 'framer-motion';
import { STATUS_META, moodColor, moodWord, type PersonaStatus } from './labApi';

export const PersonaAvatar = ({
  emoji,
  color,
  size = 40,
  pulse = false,
}: {
  emoji: string;
  color: string;
  size?: number;
  pulse?: boolean;
}) => (
  <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
    {pulse && (
      <span className="absolute inset-0 rounded-full animate-ping opacity-40" style={{ backgroundColor: color }} />
    )}
    <div
      className="relative rounded-full flex items-center justify-center shadow-sm"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 30%, ${color}33, ${color}18)`,
        border: `2px solid ${color}`,
        fontSize: size * 0.5,
      }}
    >
      {emoji}
    </div>
  </div>
);

export const MoodBar = ({ value, showLabel = true, dark = false }: { value: number; showLabel?: boolean; dark?: boolean }) => (
  <div className="w-full">
    {showLabel && (
      <div className={`flex justify-between text-[10px] font-mono mb-1 ${dark ? 'text-ivory/60' : 'text-burgundy/50'}`}>
        <span>Frustration</span>
        <span style={{ color: moodColor(value) }} className="font-bold">
          {moodWord(value)} · {value}%
        </span>
      </div>
    )}
    <div className={`h-1.5 rounded-full overflow-hidden ${dark ? 'bg-white/10' : 'bg-burgundy/10'}`}>
      <motion.div
        className="h-full rounded-full"
        initial={false}
        animate={{ width: `${value}%`, backgroundColor: moodColor(value) }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
    </div>
  </div>
);

export const StatusPill = ({ status }: { status: PersonaStatus }) => {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wide px-2 py-0.5 rounded-full border ${m.cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </span>
  );
};

export const ScoreRing = ({
  score,
  size = 120,
  stroke = 10,
  label,
  color,
  dark = false,
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
  color: string;
  dark?: boolean;
}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke={dark ? 'rgba(255,255,255,0.1)' : '#5A18301a'} strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (c * Math.max(0, Math.min(100, score))) / 100 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-display font-bold leading-none ${dark ? 'text-ivory' : 'text-burgundy'}`} style={{ fontSize: size * 0.28 }}>
          {label ?? score}
        </span>
        {label && <span className={`font-mono text-[10px] mt-1 ${dark ? 'text-ivory/50' : 'text-burgundy/50'}`}>{score}/100</span>}
      </div>
    </div>
  );
};

/** Semi-circular mood gauge used in the live arena. */
export const MoodGauge = ({ value, size = 220 }: { value: number; size?: number }) => {
  const r = size / 2 - 14;
  const cx = size / 2;
  const cy = size / 2;
  const arc = Math.PI * r;
  const angle = Math.PI * (1 - value / 100);
  const nx = cx + (r - 18) * Math.cos(angle);
  const ny = cy - (r - 18) * Math.sin(angle);
  return (
    <svg width={size} height={size / 2 + 18} viewBox={`0 0 ${size} ${size / 2 + 18}`}>
      <defs>
        <linearGradient id="moodgrad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="45%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={14}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        stroke="url(#moodgrad)"
        strokeWidth={14}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={arc}
        strokeDashoffset={0}
        opacity={0.9}
      />
      <motion.line
        x1={cx}
        y1={cy}
        initial={false}
        animate={{ x2: nx, y2: ny }}
        transition={{ type: 'spring', stiffness: 80, damping: 14 }}
        stroke="#F6F0E8"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r={7} fill="#F6F0E8" />
      <text x={cx - r} y={cy + 16} fill="rgba(246,240,232,0.5)" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">
        calm
      </text>
      <text x={cx + r} y={cy + 16} fill="rgba(246,240,232,0.5)" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle">
        furious
      </text>
    </svg>
  );
};

export const StepHeader = ({ step, title, subtitle }: { step: number; title: string; subtitle: string }) => (
  <div className="mb-6">
    <div className="font-mono text-[11px] text-copper font-bold uppercase tracking-[0.2em] mb-1">Step {step} of 4</div>
    <h2 className="font-display text-2xl sm:text-3xl font-bold text-burgundy">{title}</h2>
    <p className="text-sm text-burgundy/60 mt-1 max-w-2xl">{subtitle}</p>
  </div>
);
