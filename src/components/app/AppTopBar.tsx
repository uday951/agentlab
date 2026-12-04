import { useEffect, useState } from 'react';
import { Menu, Play, Plus, Database, Radio } from 'lucide-react';
import { navGroups } from './AppSidebar';
import { api, type SystemHealth } from '../../lib/api';

interface TopBarProps {
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (v: boolean) => void;
  onRunQuickDemo: () => void;
  onNewExperiment: () => void;
  activeExperimentId?: string;
  isSimulating: boolean;
  activeTab?: string;
}

export const AppTopBar = ({ mobileMenuOpen, setMobileMenuOpen, onRunQuickDemo, onNewExperiment, isSimulating, activeTab }: TopBarProps) => {
  const group = navGroups.find((g) => g.items.some((i) => i.id === activeTab));
  const pageLabel = group?.items.find((n) => n.id === activeTab)?.label || 'Dashboard';
  const section = group?.title || 'Workspace';
  const [health, setHealth] = useState<SystemHealth | null>(null);

  useEffect(() => {
    const check = () => api.getHealth().then(setHealth).catch(() => {});
    check();
    const timer = setInterval(check, 15000);
    return () => clearInterval(timer);
  }, []);

  const dbOk = !!health?.database?.connected;

  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 z-30 h-16 bg-ivory/80 backdrop-blur-xl border-b border-burgundy/[0.07] flex items-center px-4 md:px-8 justify-between">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="cursor-pointer md:hidden p-2 -ml-2 rounded-lg text-burgundy hover:bg-burgundy/5"
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-burgundy/40 leading-none hidden sm:block">{section}</div>
          <div className="font-display font-bold text-[17px] text-burgundy leading-tight truncate sm:mt-1">{pageLabel}</div>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="hidden lg:flex items-center gap-1 p-1 rounded-full bg-white border border-burgundy/[0.07] shadow-card">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium text-burgundy/70">
            <Database size={12} className={dbOk ? 'text-emerald-600' : 'text-amber-600'} />
            {health ? (dbOk ? 'Database online' : 'Database offline') : 'Connecting…'}
          </span>
          <span
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              isSimulating ? 'bg-burgundy text-signal' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {isSimulating ? <Radio size={12} className="animate-pulse" /> : <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
            {isSimulating ? 'Simulation live' : 'Engine ready'}
          </span>
        </div>

        <button
          onClick={onRunQuickDemo}
          disabled={isSimulating}
          className="cursor-pointer flex items-center gap-2 bg-white border border-burgundy/10 text-burgundy px-3 sm:px-4 h-9 text-xs font-semibold hover:border-copper/40 hover:text-copper transition-all rounded-xl shadow-card disabled:opacity-50"
          title="Reference agent vs 8 personas in a telecom call center, played at cinematic speed"
        >
          <Play size={12} className="fill-current" />
          <span className="hidden sm:inline">Live demo</span>
        </button>
        <button
          onClick={onNewExperiment}
          className="cursor-pointer flex items-center gap-1.5 bg-burgundy text-white px-3 sm:px-4 h-9 text-xs font-semibold hover:bg-copper transition-colors rounded-xl shadow-card"
        >
          <Plus size={14} />
          <span className="hidden sm:inline">New test</span>
        </button>
      </div>
    </header>
  );
};
