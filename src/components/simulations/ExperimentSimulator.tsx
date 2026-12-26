import { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceDot,
} from 'recharts';
import { RotateCcw, PlusCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { ExperimentDefinition, SimulationOutput } from '../../types/lab';
import { ParamMap } from '../../simulation/models';
import { CircuitSchematic } from './CircuitSchematics';

interface ExperimentSimulatorProps {
  experiment: ExperimentDefinition;
  params: ParamMap;
  onChangeParam: (key: string, value: number | string | boolean) => void;
  onResetParams: () => void;
  output: SimulationOutput;
  onRecordReading: () => void;
  justRecorded: boolean;
  recordedCount: number;
}

const METER_TONES = {
  default: 'text-slate-900',
  navy: 'text-[#0F2942]',
  teal: 'text-[#0F766E]',
  amber: 'text-amber-700',
  red: 'text-red-700',
};

const STATE_STYLES = {
  nominal: 'bg-slate-100 text-slate-700 border-slate-200',
  active: 'bg-teal-50 text-teal-800 border-teal-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  cutoff: 'bg-slate-50 text-slate-600 border-slate-200',
};

export function ExperimentSimulator({
  experiment,
  params,
  onChangeParam,
  onResetParams,
  output,
  onRecordReading,
  justRecorded,
  recordedCount,
}: ExperimentSimulatorProps) {
  const stateIcon = useMemo(() => {
    if (output.operatingState.tone === 'warning') return <AlertTriangle className="w-4 h-4 shrink-0" />;
    if (output.operatingState.tone === 'active') return <CheckCircle2 className="w-4 h-4 shrink-0" />;
    return <Info className="w-4 h-4 shrink-0" />;
  }, [output.operatingState.tone]);

  return (
    <div className="space-y-6">
      {/* Asymmetric Two-Zone Interactive Bench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Parameter Control Deck */}
        <section className="xl:col-span-4 bg-white border border-slate-200 rounded-lg p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-[#0F2942]">Control Panel</h3>
              <p className="text-xs text-slate-500 mt-0.5">Adjust parameters to update instruments live</p>
            </div>
            <button
              type="button"
              onClick={onResetParams}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#0F2942] px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="space-y-4">
            {experiment.controls.map((ctrl) => {
              const val = params[ctrl.key] ?? ctrl.defaultValue;

              if (ctrl.type === 'select' && ctrl.options) {
                return (
                  <div key={ctrl.key} className="space-y-1.5">
                    <label htmlFor={`ctrl-${ctrl.key}`} className="block text-xs font-medium text-slate-700">
                      {ctrl.label}
                    </label>
                    <select
                      id={`ctrl-${ctrl.key}`}
                      value={String(val)}
                      onChange={(e) => onChangeParam(ctrl.key, e.target.value)}
                      className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                    >
                      {ctrl.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (ctrl.type === 'toggle') {
                const checked = Boolean(val);
                return (
                  <div key={ctrl.key} className="flex items-start justify-between gap-3 pt-1">
                    <div>
                      <span className="text-xs font-medium text-slate-700 block">{ctrl.label}</span>
                      {ctrl.description && <span className="text-[11px] text-slate-500">{ctrl.description}</span>}
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() => onChangeParam(ctrl.key, !checked)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        checked ? 'bg-[#0D9488]' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                          checked ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              }

              // Slider + synchronized numeric input
              const numVal = Number(val);
              const min = ctrl.min ?? 0;
              const max = ctrl.max ?? 100;
              const step = ctrl.step ?? 1;
              return (
                <div key={ctrl.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`ctrl-${ctrl.key}`} className="text-xs font-medium text-slate-700">
                      {ctrl.label}
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={numVal}
                        min={min}
                        max={max}
                        step={step}
                        aria-label={`${ctrl.label} numeric value`}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          if (Number.isFinite(parsed)) {
                            onChangeParam(ctrl.key, Math.min(max, Math.max(min, parsed)));
                          }
                        }}
                        className="w-20 rounded border border-slate-300 px-2 py-1 text-right font-mono tabular-nums text-xs text-slate-900 focus:border-[#0D9488] focus:outline-none"
                      />
                      {ctrl.unit && (
                        <span className="text-xs font-mono text-slate-500 min-w-[22px]">{ctrl.unit}</span>
                      )}
                    </div>
                  </div>
                  <input
                    id={`ctrl-${ctrl.key}`}
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={numVal}
                    onChange={(e) => onChangeParam(ctrl.key, parseFloat(e.target.value))}
                    className="lab-slider w-full cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                    <span>{min}{ctrl.unit ? ` ${ctrl.unit}` : ''}</span>
                    <span>{max}{ctrl.unit ? ` ${ctrl.unit}` : ''}</span>
                  </div>
                  {ctrl.description && <p className="text-[11px] text-slate-500">{ctrl.description}</p>}
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              onClick={onRecordReading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#0F2942] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#173A5C] transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              {justRecorded ? 'Reading Added to Table' : 'Record Reading to Table'}
            </button>
            <p className="text-center text-xs text-slate-500 tabular-nums">
              {recordedCount} {recordedCount === 1 ? 'reading' : 'readings'} saved in Observation Table
            </p>
          </div>
        </section>

        {/* Right Interactive Stage: Meters + Schematic + Live Curve */}
        <section className="xl:col-span-8 space-y-5">
          {/* Operating State Banner */}
          <div className={`flex items-start gap-3 px-4 py-3 rounded-lg border text-sm ${STATE_STYLES[output.operatingState.tone]}`}>
            <div className="mt-0.5">{stateIcon}</div>
            <div>
              <span className="font-semibold">{output.operatingState.label}</span>
              <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
              <span className="text-xs sm:text-sm opacity-90">{output.operatingState.detail}</span>
            </div>
          </div>

          {/* Digital Instrument Readout Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {output.meters.map((meter) => (
              <div key={meter.label} className="bg-white border border-slate-200 rounded-lg px-4 py-3">
                <div className="text-[11px] font-medium text-slate-500 truncate">{meter.label}</div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className={`text-2xl font-mono font-semibold tabular-nums tracking-tight ${METER_TONES[meter.tone ?? 'default']}`}>
                    {meter.value}
                  </span>
                  {meter.unit && (
                    <span className="text-xs font-mono text-slate-400">{meter.unit}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive SVG Apparatus / Circuit Diagram */}
          <CircuitSchematic experimentId={experiment.id} params={params} output={output} />

          {/* Live Analytical Characteristic / Oscilloscope Graph */}
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-[#0F2942]">{output.liveChart.title}</h4>
              <p className="text-xs text-slate-500 mt-0.5">{output.liveChart.subtitle}</p>
            </div>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={output.liveChart.data} margin={{ top: 10, right: 20, bottom: 22, left: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey={output.liveChart.xKey}
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                    label={{ value: output.liveChart.xLabel, position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                    label={{ value: output.liveChart.yLabel, angle: -90, position: 'insideLeft', offset: 12, fontSize: 11, fill: '#334155', style: { textAnchor: 'middle' } }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #CBD5E1',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontFamily: 'IBM Plex Mono',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  {output.liveChart.series.map((s) => (
                    <Line
                      key={s.key}
                      type="monotone"
                      dataKey={s.key}
                      name={s.label}
                      stroke={s.color}
                      strokeWidth={2.2}
                      strokeDasharray={s.dashed ? '5 4' : undefined}
                      dot={false}
                      isAnimationActive={false}
                    />
                  ))}
                  {output.liveChart.referencePoint && (
                    <ReferenceDot
                      x={output.liveChart.referencePoint.x}
                      y={output.liveChart.referencePoint.y}
                      r={5.5}
                      fill="#0D9488"
                      stroke="#FFFFFF"
                      strokeWidth={2}
                      ifOverflow="extendDomain"
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Secondary Live Chart (e.g., Transfer Characteristic for Clipper/Clamper) */}
          {output.secondaryLiveChart && (
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-[#0F2942]">{output.secondaryLiveChart.title}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{output.secondaryLiveChart.subtitle}</p>
              </div>
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={output.secondaryLiveChart.data} margin={{ top: 10, right: 20, bottom: 22, left: 6 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey={output.secondaryLiveChart.xKey}
                      type="number"
                      tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                      label={{ value: output.secondaryLiveChart.xLabel, position: 'insideBottom', offset: -12, fontSize: 11, fill: '#334155' }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                      label={{ value: output.secondaryLiveChart.yLabel, angle: -90, position: 'insideLeft', offset: 12, fontSize: 11, fill: '#334155', style: { textAnchor: 'middle' } }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        borderRadius: '6px',
                        fontSize: '12px',
                        fontFamily: 'IBM Plex Mono',
                      }}
                    />
                    {output.secondaryLiveChart.series.map((s) => (
                      <Line
                        key={s.key}
                        type="monotone"
                        dataKey={s.key}
                        name={s.label}
                        stroke={s.color}
                        strokeWidth={2.2}
                        dot={false}
                        isAnimationActive={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
