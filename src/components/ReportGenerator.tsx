import { Printer } from 'lucide-react';
import {
  ExperimentDefinition,
  ObservationRow,
  SimulationOutput,
  StudentProfile,
} from '../types/lab';
import { ObservationTable } from './ObservationTable';
import { GraphPanel } from './GraphPanel';

interface ReportGeneratorProps {
  experiment: ExperimentDefinition;
  student: StudentProfile;
  onChangeStudent: (patch: Partial<StudentProfile>) => void;
  rows: ObservationRow[];
  conclusion: string;
  onChangeConclusion: (val: string) => void;
  liveOutput: SimulationOutput;
}

export function ReportGenerator({
  experiment,
  student,
  onChangeStudent,
  rows,
  conclusion,
  onChangeConclusion,
  liveOutput,
}: ReportGeneratorProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Screen-only student metadata & Print trigger */}
      <div className="no-print bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-[#0F2942]">Student Lab Report Details</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Fields below auto-populate the print-ready PDF record. Use your browser Print dialog to Save as PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-md bg-[#0F2942] px-4 py-2 text-xs font-medium text-white hover:bg-[#173A5C] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Student Name</label>
            <input
              type="text"
              value={student.name}
              placeholder="Enter full name"
              onChange={(e) => onChangeStudent({ name: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Roll / Register Number</label>
            <input
              type="text"
              value={student.rollNumber}
              placeholder="e.g., 26EC042"
              onChange={(e) => onChangeStudent({ rollNumber: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm font-mono focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Experiment Date</label>
            <input
              type="date"
              value={student.date}
              onChange={(e) => onChangeStudent({ date: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm font-mono focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Institution</label>
            <input
              type="text"
              value={student.institution}
              onChange={(e) => onChangeStudent({ institution: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Department</label>
            <input
              type="text"
              value={student.department}
              onChange={(e) => onChangeStudent({ department: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700">Course / Subject</label>
            <input
              type="text"
              value={student.course}
              onChange={(e) => onChangeStudent({ course: e.target.value })}
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Printable Academic Record Sheet */}
      <article className="print-container bg-white border border-slate-200 rounded-lg p-6 md:p-8 space-y-6">
        <header className="border-b-2 border-[#0F2942] pb-4 flex flex-wrap justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-[#0F766E]">{student.institution}</div>
            <h1 className="text-xl font-bold text-[#0F2942] mt-1">
              Experiment {experiment.number}: {experiment.title}
            </h1>
            <div className="text-xs text-slate-600 mt-1">
              {student.department} · {student.course}
            </div>
          </div>
          <div className="text-xs text-slate-700 space-y-0.5 md:text-right font-mono tabular-nums">
            <div>Name: <span className="font-semibold text-slate-900">{student.name || '____________________'}</span></div>
            <div>Roll No: <span className="font-semibold text-slate-900">{student.rollNumber || '______________'}</span></div>
            <div>Date: <span className="font-semibold text-slate-900">{student.date}</span></div>
          </div>
        </header>

        <section className="print-avoid-break">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider mb-1.5">Aim</h2>
          <p className="text-sm text-slate-700 leading-relaxed">{experiment.aim}</p>
        </section>

        <section className="print-avoid-break">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider mb-1.5">Objectives</h2>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            {experiment.objectives.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </section>

        <section className="print-avoid-break">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider mb-1.5">Apparatus Required</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="py-2 px-3 font-semibold text-slate-700">Equipment</th>
                  <th className="py-2 px-3 font-semibold text-slate-700">Specification</th>
                  <th className="py-2 px-3 font-semibold text-slate-700">Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {experiment.apparatus.map((item) => (
                  <tr key={item.id}>
                    <td className="py-1.5 px-3 font-medium text-slate-800">{item.name}</td>
                    <td className="py-1.5 px-3 text-slate-600">{item.specification}</td>
                    <td className="py-1.5 px-3 font-mono tabular-nums text-slate-700">{item.quantity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="print-avoid-break space-y-2">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider">Theory & Governing Equations</h2>
          {experiment.theoryParagraphs.map((para, i) => (
            <p key={i} className="text-sm text-slate-700 leading-relaxed">{para}</p>
          ))}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {experiment.equations.map((eq) => (
              <div key={eq.title} className="border border-slate-200 rounded p-3 bg-slate-50/70">
                <div className="text-xs font-semibold text-[#0F2942]">{eq.title}</div>
                <div className="font-mono text-xs text-[#0F766E] mt-1">{eq.formula}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="print-avoid-break">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider mb-1.5">Procedure</h2>
          <ol className="list-decimal pl-5 text-sm text-slate-700 space-y-1">
            {experiment.procedure.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </section>

        <section className="print-break-before space-y-3">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider">Observations & Calculated Values</h2>
          <ObservationTable
            experiment={experiment}
            rows={rows}
            onAddManualRow={() => {}}
            onUpdateRow={() => {}}
            onDeleteRow={() => {}}
            onResetRows={() => {}}
            onLoadSampleRows={() => {}}
            compact
          />
        </section>

        <section className="print-avoid-break space-y-2">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider">Sample Calculations (Current Operating Point)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {liveOutput.calculations.map((calc) => (
              <div key={calc.label} className="border border-slate-200 rounded p-3 text-xs space-y-1">
                <div className="font-semibold text-[#0F2942]">{calc.label}</div>
                <div className="font-mono text-slate-600">{calc.equation}</div>
                <div className="font-mono text-slate-500">{calc.substitution}</div>
                <div className="font-mono font-semibold text-[#0F766E]">
                  = {calc.result} {calc.unit}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="print-avoid-break space-y-2">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider">Graphs</h2>
          <GraphPanel experiment={experiment} rows={rows} liveOutput={liveOutput} compact />
        </section>

        <section className="print-avoid-break space-y-2">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider">Conclusion</h2>
          <textarea
            value={conclusion}
            onChange={(e) => onChangeConclusion(e.target.value)}
            rows={4}
            className="no-print w-full rounded border border-slate-300 p-3 text-sm text-slate-800 focus:border-[#0D9488] focus:outline-none"
          />
          <p className="hidden print-only text-sm text-slate-800 leading-relaxed">{conclusion}</p>
        </section>

        <section className="print-avoid-break pt-2 border-t border-slate-200">
          <h2 className="text-sm font-semibold text-[#0F2942] uppercase tracking-wider mb-2">Selected Viva Questions</h2>
          <ol className="list-decimal pl-5 text-xs text-slate-700 space-y-1.5">
            {experiment.vivaQuestions.slice(0, 6).map((q) => (
              <li key={q.id}>
                <span className="font-medium text-slate-900">{q.question}</span>
              </li>
            ))}
          </ol>
        </section>
      </article>
    </div>
  );
}
