import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import {
  ExperimentId,
  LabState,
  StudentProfile,
  ViewRoute,
  WorkflowStepId,
} from './types/lab';
import { ALL_EXPERIMENTS, getExperimentById, LAB_INFO } from './data/experiments';
import {
  getExperimentRecord,
  loadLabState,
  makeObservationId,
  makeSampleObservationsFromRows,
  saveLabState,
} from './utils/storage';
import { getSampleObservations, recomputeObservationRow } from './simulation/models';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ExperimentWorkspace } from './components/ExperimentWorkspace';
import {
  AboutView,
  HistoryView,
  ObservationsOverview,
  ReportsOverview,
  ResourcesView,
} from './components/SecondaryViews';

export default function App() {
  const [labState, setLabState] = useState<LabState>(() => loadLabState());
  const [route, setRoute] = useState<ViewRoute>('dashboard');
  const [activeExpId, setActiveExpId] = useState<ExperimentId>('pn-diode');
  const [initialStep, setInitialStep] = useState<WorkflowStepId>('simulation');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveLabState(labState);
  }, [labState]);

  const appendActivity = (
    prev: LabState,
    experimentId: ExperimentId,
    action: string
  ): LabState['activityLog'] => {
    const exp = getExperimentById(experimentId);
    const entry = {
      id: makeObservationId(),
      experimentId,
      experimentTitle: `Exp ${exp.number}: ${exp.shortTitle}`,
      action,
      timestamp: new Date().toISOString(),
    };
    return [entry, ...prev.activityLog].slice(0, 40);
  };

  const handleNavigate = (
    nextRoute: ViewRoute,
    expId?: ExperimentId,
    step?: WorkflowStepId
  ) => {
    if (nextRoute === 'experiment' && expId) {
      setActiveExpId(expId);
      setInitialStep(step ?? 'simulation');
      const now = new Date().toISOString();
      const exp = getExperimentById(expId);
      setLabState((prev) => {
        const current = getExperimentRecord(prev, expId, exp.defaultConclusion);
        return {
          ...prev,
          experiments: {
            ...prev.experiments,
            [expId]: {
              ...current,
              openedAt: current.openedAt ?? now,
              lastVisitedAt: now,
              openCount: (current.openCount ?? 0) + 1,
            },
          },
          activityLog: appendActivity(prev, expId, 'Opened module'),
        };
      });
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateActiveExp = (
    updater: (
      current: ReturnType<typeof getExperimentRecord>
    ) => ReturnType<typeof getExperimentRecord>,
    actionNote?: string
  ) => {
    const exp = getExperimentById(activeExpId);
    setLabState((prev) => {
      const current = getExperimentRecord(prev, activeExpId, exp.defaultConclusion);
      const updated = updater(current);
      return {
        ...prev,
        experiments: {
          ...prev.experiments,
          [activeExpId]: {
            ...updated,
            lastVisitedAt: new Date().toISOString(),
          },
        },
        activityLog: actionNote ? appendActivity(prev, activeExpId, actionNote) : prev.activityLog,
      };
    });
  };

  const handleChangeStudent = (patch: Partial<StudentProfile>) => {
    setLabState((prev) => ({
      ...prev,
      student: { ...prev.student, ...patch },
    }));
  };

  const activeExperiment = getExperimentById(activeExpId);
  const activeRecord = getExperimentRecord(
    labState,
    activeExpId,
    activeExperiment.defaultConclusion
  );
  const completedCount = ALL_EXPERIMENTS.filter(
    (e) => labState.experiments[e.id]?.completed
  ).length;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      <Sidebar
        route={route}
        activeExperimentId={activeExpId}
        labState={labState}
        onNavigate={(nextRoute, expId) => handleNavigate(nextRoute, expId, 'simulation')}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean minimal mobile/tablet top bar */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-slate-200 px-4 md:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-slate-600 hover:bg-slate-100 hover:text-[#0F2942] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-display text-sm font-semibold text-[#0F2942] truncate">
              {route === 'dashboard'
                ? `${LAB_INFO.code} — ${LAB_INFO.title}`
                : route === 'experiment'
                ? `Experiment ${activeExperiment.number}: ${activeExperiment.shortTitle}`
                : route === 'history'
                ? 'Experiment History'
                : route === 'observations'
                ? 'Observation Records'
                : route === 'reports'
                ? 'Student Lab Reports'
                : route === 'resources'
                ? 'Learning Resources'
                : 'About Virtual Lab'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-slate-500 font-mono tabular-nums shrink-0">
            <span>Progress: {completedCount}/{ALL_EXPERIMENTS.length}</span>
          </div>
        </header>

        {/* Main workspace canvas */}
        <main className="flex-1 px-4 md:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {route === 'dashboard' && (
            <Dashboard
              labState={labState}
              onOpenExperiment={(id) => handleNavigate('experiment', id, 'simulation')}
            />
          )}

          {route === 'experiment' && (
            <ExperimentWorkspace
              key={`${activeExpId}-${initialStep}`}
              experiment={activeExperiment}
              record={activeRecord}
              student={labState.student}
              onChangeStudent={handleChangeStudent}
              onBackToDashboard={() => handleNavigate('dashboard')}
              initialStep={initialStep}
              onRecordObservation={(values) =>
                updateActiveExp(
                  (cur) => ({
                    ...cur,
                    observations: [
                      ...cur.observations,
                      {
                        id: makeObservationId(),
                        timestamp: new Date().toISOString(),
                        values,
                      },
                    ],
                  }),
                  'Recorded observation'
                )
              }
              onUpdateObservation={(rowId, rawValues) => {
                const recomputed = recomputeObservationRow(activeExpId, rawValues);
                updateActiveExp((cur) => ({
                  ...cur,
                  observations: cur.observations.map((row) =>
                    row.id === rowId ? { ...row, values: recomputed } : row
                  ),
                }));
              }}
              onDeleteObservation={(rowId) =>
                updateActiveExp((cur) => ({
                  ...cur,
                  observations: cur.observations.filter((row) => row.id !== rowId),
                }))
              }
              onResetObservations={() =>
                updateActiveExp(
                  (cur) => ({ ...cur, observations: [] }),
                  'Cleared observations'
                )
              }
              onLoadSampleObservations={() => {
                const sample = makeSampleObservationsFromRows(getSampleObservations(activeExpId));
                updateActiveExp(
                  (cur) => ({ ...cur, observations: sample }),
                  'Loaded reference data'
                );
              }}
              onUpdateConclusion={(text) =>
                updateActiveExp((cur) => ({ ...cur, conclusion: text }))
              }
              onToggleComplete={() =>
                updateActiveExp(
                  (cur) => ({
                    ...cur,
                    completed: !cur.completed,
                    completedAt: !cur.completed ? new Date().toISOString() : undefined,
                  }),
                  activeRecord.completed ? 'Marked in progress' : 'Marked complete'
                )
              }
            />
          )}

          {route === 'history' && (
            <HistoryView
              labState={labState}
              onOpenExperiment={(id, step) => handleNavigate('experiment', id, step)}
            />
          )}

          {route === 'observations' && (
            <ObservationsOverview
              labState={labState}
              onOpenExperiment={(id, step) => handleNavigate('experiment', id, step)}
            />
          )}

          {route === 'reports' && (
            <ReportsOverview
              labState={labState}
              onOpenExperiment={(id, step) => handleNavigate('experiment', id, step)}
            />
          )}

          {route === 'resources' && <ResourcesView />}

          {route === 'about' && <AboutView />}
        </main>
      </div>
    </div>
  );
}
