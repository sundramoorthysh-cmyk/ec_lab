import {
  LayoutDashboard,
  History,
  Table2,
  FileText,
  BookOpen,
  Info,
  CheckCircle2,
  X,
} from 'lucide-react';
import { ExperimentId, LabState, ViewRoute } from '../types/lab';
import { ALL_EXPERIMENTS, LAB_INFO } from '../data/experiments';

interface SidebarProps {
  route: ViewRoute;
  activeExperimentId: ExperimentId;
  labState: LabState;
  onNavigate: (route: ViewRoute, expId?: ExperimentId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  route,
  activeExperimentId,
  labState,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: { route: ViewRoute; label: string; icon: typeof LayoutDashboard }[] = [
    { route: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { route: 'history', label: 'Experiment History', icon: History },
    { route: 'observations', label: 'Observation Records', icon: Table2 },
    { route: 'reports', label: 'Student Lab Reports', icon: FileText },
    { route: 'resources', label: 'Learning Resources', icon: BookOpen },
    { route: 'about', label: 'About Virtual Lab', icon: Info },
  ];

  const completedCount = ALL_EXPERIMENTS.filter(
    (e) => labState.experiments[e.id]?.completed
  ).length;

  const content = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand Block */}
      <div className="px-5 py-5 border-b border-slate-200 flex items-start justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-semibold text-[#0F766E] tracking-wide">
            {LAB_INFO.code}
          </div>
          <div className="font-display text-sm font-bold text-[#0F2942] leading-snug mt-0.5">
            Electronic Devices Virtual Lab
          </div>
          <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
            {completedCount} of {ALL_EXPERIMENTS.length} completed
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 text-slate-500 hover:text-slate-900 rounded cursor-pointer"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = route === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  onNavigate(item.route);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F2942]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400">
            Experiments (10)
          </div>
          <div className="space-y-0.5">
            {ALL_EXPERIMENTS.map((exp) => {
              const active = route === 'experiment' && activeExperimentId === exp.id;
              const isDone = Boolean(labState.experiments[exp.id]?.completed);
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => {
                    onNavigate('experiment', exp.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-50 text-[#0F2942] font-semibold border border-teal-200'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F2942]'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono text-slate-400 mr-1.5 tabular-nums">
                      {String(exp.number).padStart(2, '0')}
                    </span>
                    {exp.shortTitle}
                  </span>
                  {isDone && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488] shrink-0" aria-label="Completed" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer note */}
      <div className="px-5 py-3 border-t border-slate-100 text-[11px] text-slate-500">
        Department of ECE
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden lg:block w-[270px] shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[280px] max-w-[85vw] h-full shadow-xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
