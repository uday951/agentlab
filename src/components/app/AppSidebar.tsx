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
} from 'lucide-react';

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
}

export const AppSidebar = ({ active, setActive, mobileMenuOpen, setMobileMenuOpen, isSimulating }: SidebarProps) => (
  <>
    {mobileMenuOpen && (
      <div onClick={() => setMobileMenuOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden transition-opacity" />
    )}

    <div
      className={`w-64 bg-[#2A0A15] h-screen fixed left-0 top-0 text-ivory flex flex-col border-r border-copper/15 z-50 transition-transform duration-300 ease-in-out ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      <div className="px-5 h-16 border-b border-white/5 flex items-center justify-between">
        <a href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-copper flex items-center justify-center shadow-lg shadow-copper/30">
            <FlaskConical size={16} className="text-white" />
          </div>
          <div>
            <div className="font-display font-bold text-lg leading-none tracking-tight group-hover:text-copper transition-colors">AgentLab</div>
            <div className="text-[9px] font-mono text-ivory/40 tracking-wider mt-0.5">AGENT TESTING PLATFORM</div>
          </div>
        </a>
        <button onClick={() => setMobileMenuOpen(false)} className="md:hidden text-ivory/60 hover:text-ivory p-1 cursor-pointer">
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-5">
        {navGroups.map((g, gi) => (
          <div key={gi}>
            {g.title && <div className="px-3 mb-1.5 text-[10px] font-mono uppercase tracking-[0.15em] text-ivory/30">{g.title}</div>}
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
                    className={`cursor-pointer w-full flex items-center justify-between px-3 py-2 text-[13px] font-sans rounded-lg transition-all ${
                      isActive ? 'bg-copper/15 text-ivory font-semibold shadow-inner' : 'text-ivory/55 hover:text-ivory hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon size={16} className={isActive ? 'text-copper' : ''} />
                      <span>{item.label}</span>
                    </div>
                    {live ? (
                      <span className="flex items-center gap-1 text-[9px] font-mono font-bold text-red-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> LIVE
                      </span>
                    ) : item.badge ? (
                      <span className="text-[9px] font-mono font-bold bg-copper text-white px-1.5 py-0.5 rounded">{item.badge}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-copper to-copper-dark flex items-center justify-center font-bold text-white text-xs">AL</div>
          <div className="overflow-hidden">
            <div className="text-xs font-sans text-ivory truncate">Major Project Workspace</div>
            <div className="text-[10px] text-ivory/40 font-mono truncate">Evaluation Admin</div>
          </div>
        </div>
      </div>
    </div>
  </>
);
