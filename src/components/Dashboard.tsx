import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { ALL_EXPERIMENTS, LAB_INFO } from '../data/experiments';
import { ExperimentId, LabState } from '../types/lab';
import { ExperimentThumbnail } from './simulations/ExperimentThumbnails';
import { formatTimestamp } from '../utils/storage';

interface DashboardProps {
  labState: LabState;
  onOpenExperiment: (id: ExperimentId) => void;
}

const CATEGORIES = [
  'All',
  'Diodes & Junction Devices',
  'Bipolar Junction Transistors',
  'Field-Effect Transistors',
  'Power Semiconductor Devices',
  'Wave Shaping Circuits',
  'Power Conversion Circuits',
];

export function Dashboard({ labState, onOpenExperiment }: DashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const completedCount = ALL_EXPERIMENTS.filter(
    (e) => labState.experiments[e.id]?.completed
  ).length;
  const totalReadings = ALL_EXPERIMENTS.reduce(
    (sum, e) => sum + (labState.experiments[e.id]?.observations?.length ?? 0),
    0
  );
  const startedCount = ALL_EXPERIMENTS.filter(
    (e) => (labState.experiments[e.id]?.openCount ?? 0) > 0
  ).length;

  const filtered =
    selectedCategory === 'All'
      ? ALL_EXPERIMENTS
      : ALL_EXPERIMENTS.filter((e) => e.category === selectedCategory);

  const progressPct = Math.round((completedCount / ALL_EXPERIMENTS.length) * 100);

  return (
    <div className="space-y-8">
      {/* Hero Split Banner */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#0F766E]">
              {LAB_INFO.code} · {LAB_INFO.department}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#0F2942] tracking-tight leading-tight max-w-xl">
              {LAB_INFO.title}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
              {LAB_INFO.academicPurpose}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenExperiment('pn-diode')}
              className="inline-flex items-center gap-2 rounded-md bg-[#0F2942] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#173A5C] transition-colors cursor-pointer"
            >
              Start Experiment 1
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('experiment-catalog');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Browse All 10 Experiments
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100">
          <img
            src="/src/assets/images/ece_lab_hero_bench_1798265066565.jpg"
            alt="Modern electronics engineering laboratory bench with digital oscilloscope and breadboard circuit"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Progress Strip (Full-Width Row Below Hero) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs text-slate-500">Experiments Available</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F2942]">
            {ALL_EXPERIMENTS.length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs text-slate-500">Experiments Completed</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F766E]">
            {completedCount} <span className="text-xs font-normal text-slate-400">({progressPct}%)</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs text-slate-500">Modules Opened</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F2942]">
            {startedCount}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs text-slate-500">Recorded Observations</div>
          <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0F2942]">
            {totalReadings}
          </div>
        </div>
      </section>

      {/* Experiment Catalog */}
      <section id="experiment-catalog" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-[#0F2942]">Laboratory Experiment Modules</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each module includes theory, interactive schematic, live instrumentation, observation table, graphs, viva, and printable PDF report
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F2942] text-white'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-[#0F2942]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Responsive Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((exp) => {
            const rec = labState.experiments[exp.id];
            const isDone = Boolean(rec?.completed);
            const readingCount = rec?.observations?.length ?? 0;

            return (
              <article
                key={exp.id}
                className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between gap-4 hover:border-[#0D9488]/60 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>
                      Experiment {String(exp.number).padStart(2, '0')} · {exp.category}
                    </span>
                    {isDone && (
                      <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Done
                      </span>
                    )}
                  </div>

                  <div className="rounded-md bg-slate-50 border border-slate-100 p-2">
                    <ExperimentThumbnail id={exp.id} />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-[#0F2942] leading-snug">
                      {exp.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {exp.summary}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                    {readingCount} readings · {exp.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenExperiment(exp.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#0F2942] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {readingCount > 0 ? 'Continue Lab' : 'Start Experiment'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Bottom Two-Column Guidance: Recent Activity & Lab Safety */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#0F2942]">Recent Experiment Activity</h2>
          {labState.activityLog.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No activity recorded yet. Open any experiment module above to begin logging your session history.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {labState.activityLog.slice(0, 6).map((item) => (
                <li key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="truncate">
                    <button
                      type="button"
                      onClick={() => onOpenExperiment(item.experimentId)}
                      className="font-medium text-[#0F2942] hover:text-[#0D9488] cursor-pointer"
                    >
                      {item.experimentTitle}
                    </button>
                    <span className="text-slate-500 ml-1.5">· {item.action}</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 shrink-0 tabular-nums">
                    {formatTimestamp(item.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-semibold">Laboratory Safety & Student Guidelines</h2>
          </div>
          <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc pl-5">
            {LAB_INFO.globalSafetyGuidelines.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
