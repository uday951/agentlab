import {
  LayoutDashboard,
  Globe,
  Bot,
  List,
  Play,
  BarChart2,
  Database,
  Settings,
  Cpu,
  X,
  FileCode2,
  Layers,
  FlaskConical,
  FileBarChart2,
  ChevronDown,
  ArrowUpRight,
} from 'lucide-react';
import { useState } from 'react';

export const navGroups = [
  {
    title: null,
    items: [{ id: 'overview', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    title: 'Agent Testing',
    items: [
      { id: 'lab', icon: FlaskConical, label: 'Scenario Lab', badge: 'NEW' },
      { id: 'lab-reports', icon: FileBarChart2, label: 'Reports & Compare' },
    ],
  },
  {
    title: 'Coding Agents',
    items: [
      { id: 'benchmarks', icon: FileCode2, label: 'Coding Benchmarks' },
      { id: 'compare', icon: Layers, label: 'Compare Providers' },
    ],
  },
  {
    title: 'Advanced Engine',
    collapsible: true,
    items: [
      { id: 'agents', icon: Bot, label: 'Agent Registry' },
      { id: 'worlds', icon: Globe, label: 'Worlds' },
      { id: 'experiments', icon: List, label: 'Experiments' },
      { id: 'simulations', icon: Play, label: 'Trace Simulations' },
      { id: 'results', icon: BarChart2, label: 'Experiment Results' },
      { id: 'knowledge', icon: Database, label: 'Knowledge (RAG)' },
    ],
  },
  {
    title: 'System',
    items: [
      { id: 'infrastructure', icon: Cpu, label: 'Infrastructure' },
      { id: 'settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export const navItems = navGroups.flatMap((g) => g.items);

interface SidebarProps {
  active: string;
  setActive: (v: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  isSimulating?: boolean;
  onRunDemo?: () => void;
}

export const AppSidebar = ({ active, setActive, mobileMenuOpen, setMobileMenuOpen, isSimulating, onRunDemo }: SidebarProps) => {
  const advancedActive = navGroups.find((g: any) => g.collapsible)?.items.some((i) => i.id === active);
  const [openAdvanced, setOpenAdvanced] = useState(!!advancedActive);

  return (
    <>
      {mobileMenuOpen && (
        <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity" />
      )}

      <aside
        className={`w-64 bg-burgundy-dark h-screen fixed left-0 top-0 text-white flex flex-col border-r border-white/[0.06] z-50 transition-transform duration-300 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* ambient glow */}
        <div className="pointer-events-none absolute -top-24 -left-16 w-64 h-64 rounded-full bg-copper/20 blur-3xl" />

        <div className="relative px-5 h-16 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-copper-light to-copper-dark flex items-center justify-center shadow-glow">
              <FlaskConical size={15} className="text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-[17px] leading-none tracking-tight">AgentLab</div>
              <div className="text-[9px] font-mono text-white/35 tracking-[0.18em] mt-1">AGENT TESTING</div>
            </div>
          </a>
          <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-white/60 hover:text-white p-1 cursor-pointer">
            <X size={18} />
          </button>
        </div>

        <nav className="relative flex-1 py-3 px-3 overflow-y-auto space-y-5">
          {navGroups.map((g: any, gi) => {
            const collapsed = g.collapsible && !openAdvanced;
            return (
              <div key={gi}>
                {g.title &&
                  (g.collapsible ? (
                    <button
                      onClick={() => setOpenAdvanced((o) => !o)}
                      className="w-full flex items-center justify-between px-3 mb-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-white/30 hover:text-white/60 cursor-pointer"
                    >
                      {g.title}
                      <ChevronDown size={12} className={`transition-transform ${openAdvanced ? '' : '-rotate-90'}`} />
                    </button>
                  ) : (
                    <div className="px-3 mb-1.5 text-[10px] font-mono uppercase tracking-[0.16em] text-white/30">{g.title}</div>
                  ))}
                {!collapsed && (
                  <div className="space-y-0.5">
                    {g.items.map((item: any) => {
                      const Icon = item.icon;
                      const isActive = active === item.id;
                      const live = item.id === 'lab' && isSimulating;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActive(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`group relative cursor-pointer w-full flex items-center justify-between px-3 py-2 text-[13px] rounded-xl transition-all ${
                            isActive ? 'bg-white/[0.08] text-white font-semibold' : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                          }`}
                        >
                          {isActive && <span className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-copper-light" />}
                          <div className="flex items-center gap-3">
                            <Icon size={16} className={isActive ? 'text-copper-light' : 'text-white/40 group-hover:text-white/70'} />
                            <span>{item.label}</span>
                          </div>
                          {live ? (
                            <span className="flex items-center gap-1 text-[9px] font-mono font-bold text-signal">
                              <span className="w-1.5 h-1.5 rounded-full bg-signal animate-pulse" /> LIVE
                            </span>
                          ) : item.badge ? (
                            <span className="text-[9px] font-mono font-bold bg-signal text-burgundy px-1.5 py-0.5 rounded-md">{item.badge}</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Demo card */}
        {onRunDemo && (
          <div className="relative mx-3 mb-3 rounded-2xl p-4 overflow-hidden border border-white/[0.08] bg-gradient-to-br from-copper/25 via-copper/10 to-transparent">
            <div className="text-[13px] font-semibold">See it in action</div>
            <p className="text-[11px] text-white/50 mt-0.5 leading-snug">8 personas vs. a reference agent in a live call center.</p>
            <button
              onClick={() => {
                onRunDemo();
                setMobileMenuOpen(false);
              }}
              disabled={isSimulating}
              className="mt-3 w-full flex items-center justify-center gap-1.5 bg-white text-burgundy text-xs font-bold py-2 rounded-lg hover:bg-signal transition-colors cursor-pointer disabled:opacity-50"
            >
              <Play size={11} className="fill-burgundy" /> {isSimulating ? 'Simulation running…' : 'Run live demo'}
            </button>
          </div>
        )}

        <div className="relative px-4 py-3.5 border-t border-white/[0.06] flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-signal to-copper-light flex items-center justify-center font-bold text-burgundy text-[11px]">AL</div>
          <div className="overflow-hidden flex-1">
            <div className="text-xs text-white truncate">Major Project Workspace</div>
            <div className="text-[10px] text-white/35 font-mono truncate">Evaluation admin</div>
          </div>
          <a href="/" title="Back to site" className="text-white/30 hover:text-white">
            <ArrowUpRight size={15} />
          </a>
        </div>
      </aside>
    </>
  );
};
