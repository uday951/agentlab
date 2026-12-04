import { useState, useEffect } from 'react';
import { AppSidebar } from '../components/app/AppSidebar';
import { AppTopBar } from '../components/app/AppTopBar';
import { OverviewPanel } from '../components/app/OverviewPanel';
import { AgentBuilder } from '../components/app/AgentBuilder';
import { EnvironmentBuilder } from '../components/app/EnvironmentBuilder';
import { ExperimentCreator } from '../components/app/ExperimentCreator';
import { SimulationCenter } from '../components/app/SimulationCenter';
import { ResultsView } from '../components/app/ResultsView';
import { KnowledgeView } from '../components/app/KnowledgeView';
import { SettingsView } from '../components/app/SettingsView';
import { InfrastructureView } from '../components/app/InfrastructureView';
import { BenchmarkDashboard } from '../components/app/BenchmarkDashboard';
import { ProviderComparisonView } from '../components/app/ProviderComparisonView';
import { ScenarioLab, type LabPreset } from '../components/lab/ScenarioLab';
import { LabReports } from '../components/lab/LabReports';
import { HomeDashboard } from '../components/lab/HomeDashboard';
import { api, type SystemHealth } from '../lib/api';
import { AlertTriangle, Database } from 'lucide-react';

export default function AppPage() {
  const [active, setActive] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam) return tabParam;
    }
    return 'overview';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeExperimentId, setActiveExperimentId] = useState<string | undefined>(undefined);
  const [isSimulating, setIsSimulating] = useState(false);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [labRunId, setLabRunId] = useState<string | undefined>(() =>
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('run') || undefined : undefined
  );
  const [labView, setLabView] = useState<'live' | 'report' | undefined>(() =>
    typeof window !== 'undefined' ? ((new URLSearchParams(window.location.search).get('view') as any) || undefined) : undefined
  );
  const [labPreset, setLabPreset] = useState<LabPreset | null>(null);
  const [labKey, setLabKey] = useState(0);
  const [labLive, setLabLive] = useState(false);

  const go = (tab: string, keepRun = false) => {
    setActive(tab);
    const u = new URL(window.location.href);
    u.searchParams.set('tab', tab);
    if (tab !== 'lab' || !keepRun) {
      u.searchParams.delete('run');
      u.searchParams.delete('view');
    }
    window.history.replaceState(null, '', u.toString());
    window.scrollTo({ top: 0 });
  };

  const runLiveDemo = () => {
    setLabRunId(undefined);
    setLabView(undefined);
    setLabPreset({ agent: { kind: 'builtin-reference', name: 'AgentLab Reference Agent' }, domainId: 'telecom', speed: 'cinematic', autoLaunch: true });
    setLabKey((k) => k + 1);
    go('lab');
  };

  const newLabTest = () => {
    setLabRunId(undefined);
    setLabView(undefined);
    setLabPreset(null);
    setLabKey((k) => k + 1);
    go('lab');
  };

  const openLabRun = (id: string, view: 'live' | 'report' = 'report') => {
    setLabRunId(id);
    setLabView(view);
    setLabPreset(null);
    setLabKey((k) => k + 1);
    go('lab', true);
    const u = new URL(window.location.href);
    u.searchParams.set('run', id);
    u.searchParams.set('view', view);
    window.history.replaceState(null, '', u.toString());
  };

  // Deep link from the landing page: /app?demo=1 launches the cinematic live demo.
  useEffect(() => {
    const u = new URL(window.location.href);
    if (u.searchParams.get('demo') === '1') {
      u.searchParams.delete('demo');
      window.history.replaceState(null, '', u.toString());
      runLiveDemo();
    }
  }, []);

  useEffect(() => {
    const check = () => api.getHealth().then(setHealth).catch(() => {});
    check();
    const t = setInterval(check, 8000);
    return () => clearInterval(t);
  }, []);

  const handleRunQuickDemo = async () => {
    setIsSimulating(true);
    try {
      const res = await api.runQuickDemo();
      if (res.success && res.experiment) {
        setActiveExperimentId(res.experiment.id);
        setActive('simulations');
      }
    } catch (err: any) {
      alert(`Demo execution error: ${err.message}`);
      setIsSimulating(false);
    }
  };

  const handleExperimentStarted = (expId: string) => {
    setActiveExperimentId(expId);
    setIsSimulating(true);
    setActive('simulations');
  };

  const handleViewResults = (expId: string) => {
    setActiveExperimentId(expId);
    setIsSimulating(false);
    setActive('results');
  };

  const handleNavigate = (tab: string, expId?: string) => {
    if (expId) setActiveExperimentId(expId);
    setActive(tab);
  };

  const renderContent = () => {
    switch (active) {
      case 'overview':
        return <HomeDashboard onRunDemo={runLiveDemo} onNewTest={newLabTest} onOpenRun={(id) => openLabRun(id)} onNavigate={go} />;
      case 'lab':
        return (
          <ScenarioLab
            key={labKey}
            initialRunId={labRunId}
            initialView={labView}
            preset={labPreset}
            onPresetConsumed={() => setLabPreset(null)}
            onOpenCoding={() => go('benchmarks')}
            onOpenReports={() => go('lab-reports')}
            onRunningChange={setLabLive}
          />
        );
      case 'lab-reports':
        return (
          <div className="p-4 sm:p-6 lg:p-8 pb-20 max-w-[1500px] mx-auto">
            <LabReports onOpen={(id) => openLabRun(id)} onNewTest={newLabTest} />
          </div>
        );
      case 'legacy-overview':
        return <OverviewPanel onNavigate={handleNavigate} onRunQuickDemo={handleRunQuickDemo} />;
      case 'benchmarks':
      case 'coding-benchmarks':
        return <BenchmarkDashboard onNavigateToCompare={() => setActive('compare')} />;
      case 'compare':
      case 'provider-comparison':
        return <ProviderComparisonView onNavigateToDashboard={() => setActive('benchmarks')} />;
      case 'agents':
        return <AgentBuilder />;
      case 'worlds':
      case 'environments':
        return <EnvironmentBuilder />;
      case 'experiments':
        return <ExperimentCreator onExperimentStarted={handleExperimentStarted} />;
      case 'simulations':
        return (
          <SimulationCenter
            experimentId={activeExperimentId}
            onViewResults={handleViewResults}
            onRunQuickDemo={handleRunQuickDemo}
          />
        );
      case 'results':
      case 'evaluations':
        return (
          <ResultsView
            experimentId={activeExperimentId}
            onRunAgain={(expId) => {
              api.runExperiment(expId).then(() => {
                setActiveExperimentId(expId);
                setIsSimulating(true);
                setActive('simulations');
              });
            }}
          />
        );
      case 'knowledge':
        return <KnowledgeView />;
      case 'infrastructure':
        return <InfrastructureView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <HomeDashboard onRunDemo={runLiveDemo} onNewTest={newLabTest} onOpenRun={(id) => openLabRun(id)} onNavigate={go} />;
    }
  };

  return (
    <div className="bg-ivory min-h-screen text-burgundy overflow-x-hidden">
      <AppSidebar
        active={active}
        setActive={(t) => (t === 'lab' ? newLabTest() : go(t))}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        isSimulating={labLive || isSimulating}
        onRunDemo={runLiveDemo}
      />
      <AppTopBar
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onRunQuickDemo={runLiveDemo}
        onNewExperiment={newLabTest}
        activeExperimentId={activeExperimentId}
        isSimulating={labLive}
        activeTab={active}
      />

      {/* Main Content View */}
      <main className="md:ml-64 pt-16 min-h-screen transition-all">
        {/* Explicit Database Offline / Unconfigured Notice */}
        {health && !health.database.connected && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs font-mono text-amber-900 flex items-center justify-between gap-3 sticky top-16 z-30 shadow-sm">
            <div className="flex items-center gap-2">
              <AlertTriangle size={15} className="text-amber-600 flex-shrink-0" />
              <span>
                <strong>MongoDB Database Offline / Unconfigured:</strong>{' '}
                {health.database.error || 'MONGODB_URI not configured in .env'}. Persistent records require a running MongoDB instance. Silent mock fallback is disabled.
              </span>
            </div>
            <button
              onClick={() => setActive('settings')}
              className="text-[11px] underline font-bold hover:text-amber-950 flex-shrink-0 cursor-pointer flex items-center gap-1"
            >
              <Database size={12} />
              <span>Configure Database</span>
            </button>
          </div>
        )}

        {renderContent()}
      </main>
    </div>
  );
}
