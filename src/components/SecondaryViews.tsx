import { Download, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { ALL_EXPERIMENTS, LAB_INFO } from '../data/experiments';
import { ExperimentId, LabState, WorkflowStepId } from '../types/lab';
import { formatTimestamp } from '../utils/storage';
import { exportObservationsToCsv } from '../utils/csvExport';

interface SecondaryProps {
  labState: LabState;
  onOpenExperiment: (id: ExperimentId, step?: WorkflowStepId) => void;
}

export function HistoryView({ labState, onOpenExperiment }: SecondaryProps) {
  return (
    <div className="space-y-6">
      <header className="bg-white border border-slate-200 rounded-lg p-6">
        <h1 className="text-xl font-bold text-[#0F2942]">Experiment History</h1>
        <p className="text-xs text-slate-500 mt-1">
          Local browser record of opened modules, recorded trials, latest visit dates, and completion status.
        </p>
      </header>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-semibold">#</th>
                <th className="py-3 px-4 font-semibold">Experiment</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Readings</th>
                <th className="py-3 px-4 font-semibold text-right">Visits</th>
                <th className="py-3 px-4 font-semibold">Last Visited</th>
                <th className="py-3 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ALL_EXPERIMENTS.map((exp) => {
                const rec = labState.experiments[exp.id];
                return (
                  <tr key={exp.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-slate-500 tabular-nums">{exp.number}</td>
                    <td className="py-3 px-4 font-medium text-[#0F2942]">{exp.title}</td>
                    <td className="py-3 px-4">
                      {rec?.completed ? (
                        <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : rec?.openCount ? (
                        <span className="text-amber-700 font-medium">In Progress</span>
                      ) : (
                        <span className="text-slate-400">Not Started</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {rec?.observations?.length ?? 0}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                      {rec?.openCount ?? 0}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500 tabular-nums">
                      {formatTimestamp(rec?.lastVisitedAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenExperiment(exp.id, 'simulation')}
                        className="inline-flex items-center gap-1 text-[#0F766E] font-medium hover:text-[#0F2942] cursor-pointer"
                      >
                        Open
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function ObservationsOverview({ labState, onOpenExperiment }: SecondaryProps) {
  return (
    <div className="space-y-6">
      <header className="bg-white border border-slate-200 rounded-lg p-6">
        <h1 className="text-xl font-bold text-[#0F2942]">Observation Records</h1>
        <p className="text-xs text-slate-500 mt-1">
          Export CSV datasets or jump directly to any experiment’s editable observation table.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ALL_EXPERIMENTS.map((exp) => {
          const rows = labState.experiments[exp.id]?.observations ?? [];
          return (
            <div key={exp.id} className="bg-white border border-slate-200 rounded-lg p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500">Experiment {exp.number} · {exp.category}</div>
                <div className="text-sm font-semibold text-[#0F2942] truncate mt-0.5">{exp.title}</div>
                <div className="text-xs font-mono text-slate-500 tabular-nums mt-1">
                  {rows.length} {rows.length === 1 ? 'trial' : 'trials'} stored
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={rows.length === 0}
                  onClick={() => exportObservationsToCsv(exp, rows)}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() => onOpenExperiment(exp.id, 'observation')}
                  className="inline-flex items-center gap-1 rounded bg-[#0F2942] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#173A5C] cursor-pointer"
                >
                  Table
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReportsOverview({ labState, onOpenExperiment }: SecondaryProps) {
  return (
    <div className="space-y-6">
      <header className="bg-white border border-slate-200 rounded-lg p-6">
        <h1 className="text-xl font-bold text-[#0F2942]">Student Lab Reports</h1>
        <p className="text-xs text-slate-500 mt-1">
          Select an experiment to open its auto-populated academic report and print or save as PDF using your browser Print dialog.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ALL_EXPERIMENTS.map((exp) => {
          const rec = labState.experiments[exp.id];
          return (
            <div key={exp.id} className="bg-white border border-slate-200 rounded-lg p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500">Experiment {exp.number}</div>
                <div className="text-sm font-semibold text-[#0F2942] truncate mt-0.5">{exp.title}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {rec?.observations?.length ?? 0} readings · {rec?.completed ? 'Ready & Complete' : 'Draft'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenExperiment(exp.id, 'results')}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#173A5C] cursor-pointer whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                Open Report
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ResourcesView() {
  return (
    <div className="space-y-6">
      <header className="bg-white border border-slate-200 rounded-lg p-6">
        <h1 className="text-xl font-bold text-[#0F2942]">Learning Resources & Reference Sheet</h1>
        <p className="text-xs text-slate-500 mt-1">
          Consolidated governing equations, safety protocols, common laboratory errors, and key semiconductor terminology for 26EC201.
        </p>
      </header>

      <div className="space-y-4">
        {ALL_EXPERIMENTS.map((exp) => (
          <section key={exp.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div>
              <div className="text-[11px] text-slate-500">Experiment {exp.number} · {exp.category}</div>
              <h2 className="text-base font-semibold text-[#0F2942]">{exp.title}</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {exp.equations.map((eq) => (
                <div key={eq.title} className="border border-slate-200 rounded p-3 bg-slate-50/60">
                  <div className="text-xs font-semibold text-[#0F2942]">{eq.title}</div>
                  <div className="font-mono text-xs text-[#0F766E] mt-1">{eq.formula}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
              <div>
                <h3 className="font-semibold text-[#0F2942] mb-1">Safety Notes</h3>
                <ul className="list-disc pl-4 space-y-1">
                  {exp.resources.safetyNotes.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F2942] mb-1">Common Errors</h3>
                <ul className="list-disc pl-4 space-y-1">
                  {exp.resources.commonErrors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#0F2942] mb-1">Practical Applications</h3>
                <ul className="list-disc pl-4 space-y-1">
                  {exp.resources.applications.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function AboutView() {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-6 max-w-4xl">
      <div>
        <div className="text-xs font-medium text-[#0F766E]">{LAB_INFO.code} · {LAB_INFO.department}</div>
        <h1 className="text-2xl font-bold text-[#0F2942] mt-1">About This Virtual Laboratory</h1>
      </div>

      <p className="text-sm text-slate-700 leading-relaxed">{LAB_INFO.academicPurpose}</p>

      <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70 space-y-2">
        <h2 className="text-sm font-semibold text-[#0F2942]">Scientific Modeling & Limitations Notice</h2>
        <p className="text-sm text-slate-700 leading-relaxed">{LAB_INFO.simulationDisclaimer}</p>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-[#0F2942]">Included Course Experiments</h2>
        <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-1">
          {ALL_EXPERIMENTS.map((exp) => (
            <li key={exp.id}>{exp.title}</li>
          ))}
        </ol>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600">
        <p>
          All observation records, student details, custom conclusions, and session activity persist strictly inside your browser’s local storage on this device. No external server account or backend database is required.
        </p>
        <p>
          PDF lab reports are generated client-side using your browser’s native print engine (Print / Save as PDF).
        </p>
      </div>
    </div>
  );
}
