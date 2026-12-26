import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  Printer,
  ArrowLeft,
} from 'lucide-react';
import {
  ExperimentDefinition,
  ExperimentProgressRecord,
  StudentProfile,
  WorkflowStepId,
} from '../types/lab';
import { ParamMap, runSimulation } from '../simulation/models';
import { ExperimentSimulator } from './simulations/ExperimentSimulator';
import { ObservationTable } from './ObservationTable';
import { GraphPanel } from './GraphPanel';
import { VivaSection } from './VivaSection';
import { ReportGenerator } from './ReportGenerator';

interface ExperimentWorkspaceProps {
  experiment: ExperimentDefinition;
  record: ExperimentProgressRecord;
  student: StudentProfile;
  onChangeStudent: (patch: Partial<StudentProfile>) => void;
  onBackToDashboard: () => void;
  onRecordObservation: (values: Record<string, number | string>) => void;
  onUpdateObservation: (rowId: string, values: Record<string, number | string>) => void;
  onDeleteObservation: (rowId: string) => void;
  onResetObservations: () => void;
  onLoadSampleObservations: () => void;
  onUpdateConclusion: (text: string) => void;
  onToggleComplete: () => void;
  initialStep?: WorkflowStepId;
}

const WORKFLOW_STEPS: { id: WorkflowStepId; label: string }[] = [
  { id: 'introduction', label: '1. Introduction' },
  { id: 'objectives', label: '2. Objectives' },
  { id: 'theory', label: '3. Theory' },
  { id: 'apparatus', label: '4. Apparatus' },
  { id: 'procedure', label: '5. Procedure' },
  { id: 'simulation', label: '6. Simulation' },
  { id: 'observation', label: '7. Observation' },
  { id: 'calculations', label: '8. Calculations' },
  { id: 'graphs', label: '9. Graphs' },
  { id: 'results', label: '10. Results' },
  { id: 'conclusion', label: '11. Conclusion' },
  { id: 'viva', label: '12. Viva Voce' },
];

export function ExperimentWorkspace({
  experiment,
  record,
  student,
  onChangeStudent,
  onBackToDashboard,
  onRecordObservation,
  onUpdateObservation,
  onDeleteObservation,
  onResetObservations,
  onLoadSampleObservations,
  onUpdateConclusion,
  onToggleComplete,
  initialStep = 'simulation',
}: ExperimentWorkspaceProps) {
  const [step, setStep] = useState<WorkflowStepId>(initialStep);
  const [showReport, setShowReport] = useState(false);
  const [justRecorded, setJustRecorded] = useState(false);

  const defaultParams = useMemo<ParamMap>(() => {
    const map: ParamMap = {};
    experiment.controls.forEach((c) => {
      map[c.key] = c.defaultValue;
    });
    return map;
  }, [experiment]);

  const [params, setParams] = useState<ParamMap>(defaultParams);

  const liveOutput = useMemo(
    () => runSimulation(experiment.id, params),
    [experiment.id, params]
  );

  const handleParamChange = (key: string, value: number | string | boolean) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleRecordReading = () => {
    onRecordObservation(liveOutput.currentReading);
    setJustRecorded(true);
    window.setTimeout(() => setJustRecorded(false), 1200);
  };

  const stepIndex = WORKFLOW_STEPS.findIndex((s) => s.id === step);

  if (showReport) {
    return (
      <div className="space-y-4">
        <div className="no-print flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setShowReport(false)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F2942] hover:text-[#0D9488] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Experiment Workspace
          </button>
        </div>
        <ReportGenerator
          experiment={experiment}
          student={student}
          onChangeStudent={onChangeStudent}
          rows={record.observations}
          conclusion={record.conclusion}
          onChangeConclusion={onUpdateConclusion}
          liveOutput={liveOutput}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Experiment Header */}
      <header className="bg-white border border-slate-200 rounded-lg p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <button
                type="button"
                onClick={onBackToDashboard}
                className="text-[#0F766E] hover:underline font-medium cursor-pointer"
              >
                Dashboard
              </button>
              <span aria-hidden="true">/</span>
              <span>Experiment {experiment.number}</span>
              <span aria-hidden="true">·</span>
              <span>{experiment.category}</span>
              <span aria-hidden="true">·</span>
              <span>{experiment.duration}</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-[#0F2942] tracking-tight">
              {experiment.title}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">{experiment.aim}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleComplete}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                record.completed
                  ? 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {record.completed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
              {record.completed ? 'Completed' : 'Mark Complete'}
            </button>
            <button
              type="button"
              onClick={() => setShowReport(true)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#173A5C] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Lab Report / PDF
            </button>
          </div>
        </div>
      </header>

      {/* 12-Step Horizontal Scrollable Workflow Strip */}
      <nav aria-label="Experiment Workflow" className="bg-white border border-slate-200 rounded-lg p-1.5 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {WORKFLOW_STEPS.map((ws) => {
            const active = ws.id === step;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setStep(ws.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F2942] text-white'
                    : 'text-slate-600 hover:text-[#0F2942] hover:bg-slate-100'
                }`}
              >
                {ws.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Step Content */}
      <main>
        {step === 'introduction' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-6">
            <div className="max-w-3xl space-y-4">
              <h2 className="text-lg font-semibold text-[#0F2942]">Introduction & Background</h2>
              {experiment.introduction.map((p, i) => (
                <p key={i} className="text-sm text-slate-700 leading-relaxed">{p}</p>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-200 max-w-3xl">
              <h3 className="text-sm font-semibold text-[#0F2942] mb-1.5">Practical Relevance</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{experiment.practicalRelevance}</p>
            </div>
            <div className="pt-4 border-t border-slate-200 max-w-3xl">
              <h3 className="text-sm font-semibold text-[#0F2942] mb-1.5">Simulation Scope & Limitations</h3>
              <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                {experiment.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {step === 'objectives' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-4">
            <h2 className="text-lg font-semibold text-[#0F2942]">Learning Objectives</h2>
            <p className="text-sm text-slate-600">Upon completion of this virtual experiment, students will be able to:</p>
            <ol className="space-y-3 max-w-3xl">
              {experiment.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-3 p-3.5 rounded-md border border-slate-200 bg-slate-50/50">
                  <span className="font-mono text-xs font-semibold text-[#0F766E] mt-0.5 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <span className="text-sm text-slate-800 leading-relaxed">{obj}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {step === 'theory' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-6">
            <div className="max-w-3xl space-y-3">
              <h2 className="text-lg font-semibold text-[#0F2942]">Theory & Governing Equations</h2>
              {experiment.theoryParagraphs.map((para, i) => (
                <p key={i} className="text-sm text-slate-700 leading-relaxed">{para}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {experiment.equations.map((eq) => (
                <div key={eq.title} className="border border-slate-200 rounded-lg p-5 bg-slate-50/50 space-y-3">
                  <h3 className="text-sm font-semibold text-[#0F2942]">{eq.title}</h3>
                  <div className="font-mono text-sm text-[#0F766E] bg-white border border-slate-200 rounded px-3.5 py-2.5 overflow-x-auto">
                    {eq.formula}
                  </div>
                  <p className="text-xs text-slate-600">{eq.description}</p>
                  <table className="w-full text-xs border-t border-slate-200 pt-2">
                    <tbody className="divide-y divide-slate-100">
                      {eq.variables.map((v) => (
                        <tr key={v.symbol}>
                          <td className="py-1.5 font-mono font-semibold text-[#0F2942] w-20">{v.symbol}</td>
                          <td className="py-1.5 text-slate-700">{v.meaning}</td>
                          <td className="py-1.5 text-right font-mono text-slate-500 w-16">{v.unit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 max-w-3xl">
              <h3 className="text-sm font-semibold text-[#0F2942] mb-2">Model Assumptions</h3>
              <ul className="list-disc pl-5 text-sm text-slate-600 space-y-1">
                {experiment.assumptions.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {step === 'apparatus' && (
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-[#0F2942]">Apparatus & Instrumentation</h2>
              <p className="text-xs text-slate-500 mt-0.5">Bench equipment simulated in this virtual laboratory module</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                    <th className="py-3 px-6 font-semibold">Component</th>
                    <th className="py-3 px-6 font-semibold">Specification</th>
                    <th className="py-3 px-6 font-semibold">Function in Experiment</th>
                    <th className="py-3 px-6 font-semibold text-right">Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {experiment.apparatus.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-6 font-medium text-[#0F2942]">{item.name}</td>
                      <td className="py-3.5 px-6 font-mono text-xs text-slate-700">{item.specification}</td>
                      <td className="py-3.5 px-6 text-slate-600">{item.purpose}</td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums text-slate-700">{item.quantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {step === 'procedure' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[#0F2942]">Experimental Procedure</h2>
              <p className="text-xs text-slate-500 mt-0.5">Follow these numbered steps on the Interactive Simulation bench</p>
            </div>
            <ol className="space-y-3 max-w-3xl">
              {experiment.procedure.map((p, idx) => (
                <li key={idx} className="flex items-start gap-3.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-300 font-mono text-xs font-semibold text-[#0F2942]">
                    {idx + 1}
                  </span>
                  <span className="text-sm text-slate-700 leading-relaxed pt-0.5">{p}</span>
                </li>
              ))}
            </ol>
            <div className="pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setStep('simulation')}
                className="inline-flex items-center gap-2 rounded-md bg-[#0D9488] px-4 py-2 text-sm font-medium text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
              >
                Open Interactive Simulation
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 'simulation' && (
          <ExperimentSimulator
            experiment={experiment}
            params={params}
            onChangeParam={handleParamChange}
            onResetParams={() => setParams(defaultParams)}
            output={liveOutput}
            onRecordReading={handleRecordReading}
            justRecorded={justRecorded}
            recordedCount={record.observations.length}
          />
        )}

        {step === 'observation' && (
          <ObservationTable
            experiment={experiment}
            rows={record.observations}
            onAddManualRow={onRecordObservation}
            onUpdateRow={onUpdateObservation}
            onDeleteRow={onDeleteObservation}
            onResetRows={onResetObservations}
            onLoadSampleRows={onLoadSampleObservations}
          />
        )}

        {step === 'calculations' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-lg font-semibold text-[#0F2942]">Step-by-Step Scientific Calculations</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live equation substitutions computed directly from your active simulation control values
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {liveOutput.calculations.map((calc) => (
                <div key={calc.label} className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-2">
                  <div className="text-sm font-semibold text-[#0F2942]">{calc.label}</div>
                  <div className="font-mono text-xs text-slate-700 bg-white border border-slate-200 rounded px-3 py-2">
                    {calc.equation}
                  </div>
                  <div className="font-mono text-xs text-slate-500">
                    Substitution: {calc.substitution}
                  </div>
                  <div className="pt-1 flex items-baseline gap-1.5">
                    <span className="text-xs text-slate-500">Result =</span>
                    <span className="font-mono text-lg font-semibold tabular-nums text-[#0F766E]">
                      {calc.result}
                    </span>
                    {calc.unit && <span className="font-mono text-xs text-slate-500">{calc.unit}</span>}
                  </div>
                  {calc.note && <p className="text-xs text-slate-500">{calc.note}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'graphs' && (
          <GraphPanel experiment={experiment} rows={record.observations} liveOutput={liveOutput} />
        )}

        {step === 'results' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-[#0F2942]">Experiment Summary & Results</h2>
              <p className="text-xs text-slate-500 mt-0.5">Current operating metrics and recorded trial status</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {liveOutput.meters.map((m) => (
                <div key={m.label} className="border border-slate-200 rounded-lg p-4">
                  <div className="text-xs text-slate-500">{m.label}</div>
                  <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-[#0F2942]">
                    {m.value} <span className="text-xs font-normal text-slate-400">{m.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 pt-4 text-sm text-slate-700 space-y-1.5">
              <div>
                <span className="font-semibold text-[#0F2942]">Operating Region: </span>
                {liveOutput.operatingState.label}
              </div>
              <div>
                <span className="font-semibold text-[#0F2942]">Recorded Observations: </span>
                <span className="font-mono tabular-nums">{record.observations.length}</span> trials stored locally
              </div>
              <div>
                <span className="font-semibold text-[#0F2942]">Completion Status: </span>
                {record.completed ? 'Marked Complete' : 'In Progress'}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowReport(true)}
                className="inline-flex items-center gap-2 rounded-md bg-[#0F2942] px-4 py-2 text-xs font-medium text-white hover:bg-[#173A5C] transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Generate Full Lab Report
              </button>
              <button
                type="button"
                onClick={onToggleComplete}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                {record.completed ? 'Reopen as In Progress' : 'Mark Experiment Completed'}
              </button>
            </div>
          </div>
        )}

        {step === 'conclusion' && (
          <div className="bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0F2942]">Student Conclusion</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Edit your final inference below. Changes save automatically and appear inside the printable Lab Report.
              </p>
            </div>
            <textarea
              value={record.conclusion}
              onChange={(e) => onUpdateConclusion(e.target.value)}
              rows={7}
              className="w-full rounded-md border border-slate-300 p-4 text-sm text-slate-800 leading-relaxed focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            <div className="text-xs text-slate-500">
              Auto-saved in browser storage · Included in Print / Save as PDF report
            </div>
          </div>
        )}

        {step === 'viva' && <VivaSection questions={experiment.vivaQuestions} />}
      </main>

      {/* Bottom Step Navigation */}
      <footer className="flex items-center justify-between gap-4 pt-2 border-t border-slate-200">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStep(WORKFLOW_STEPS[Math.max(0, stepIndex - 1)].id)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous Step
        </button>
        <span className="text-xs text-slate-500 font-mono tabular-nums">
          Step {stepIndex + 1} of {WORKFLOW_STEPS.length}
        </span>
        <button
          type="button"
          disabled={stepIndex === WORKFLOW_STEPS.length - 1}
          onClick={() => setStep(WORKFLOW_STEPS[Math.min(WORKFLOW_STEPS.length - 1, stepIndex + 1)].id)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] px-4 py-2 text-xs font-medium text-white hover:bg-[#173A5C] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Next Step
          <ChevronRight className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
