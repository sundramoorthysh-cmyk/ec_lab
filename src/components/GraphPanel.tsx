import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ExperimentDefinition, ObservationRow, SimulationOutput } from '../types/lab';

interface GraphPanelProps {
  experiment: ExperimentDefinition;
  rows: ObservationRow[];
  liveOutput: SimulationOutput;
  compact?: boolean;
}

export function GraphPanel({ experiment, rows, liveOutput, compact = false }: GraphPanelProps) {
  const isCategorical = experiment.id === 'clipper-clamper' || experiment.id === 'rectifier';

  const recordedData = rows.map((row, idx) => ({
    trial: idx + 1,
    ...row.values,
  }));

  const sortedRecorded = isCategorical
    ? recordedData
    : [...recordedData].sort(
        (a, b) =>
          Number((a as Record<string, unknown>)[experiment.primaryGraphXKey] ?? 0) -
          Number((b as Record<string, unknown>)[experiment.primaryGraphXKey] ?? 0)
      );

  const chartHeight = compact ? 220 : 320;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-lg p-5 print-avoid-break">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-[#0F2942]">{experiment.primaryGraphTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Plotted strictly from your {rows.length} recorded observation {rows.length === 1 ? 'point' : 'points'}
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            {experiment.primaryGraphYLabel} vs {experiment.primaryGraphXLabel}
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="h-[220px] flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-md px-4">
            <p className="text-sm font-medium text-slate-600">No recorded readings to plot yet.</p>
            <p className="text-xs text-slate-500 mt-1">
              Record readings in the Simulation panel or load simulated reference data in the Observation Table.
            </p>
          </div>
        ) : (
          <div style={{ height: chartHeight }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              {isCategorical ? (
                <BarChart data={sortedRecorded} margin={{ top: 10, right: 20, bottom: 26, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey={experiment.primaryGraphXKey}
                    tick={{ fontSize: 10.5, fill: '#475569' }}
                    label={{ value: experiment.primaryGraphXLabel, position: 'insideBottom', offset: -16, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                    label={{ value: experiment.primaryGraphYLabel, angle: -90, position: 'insideLeft', offset: 12, fontSize: 11, fill: '#334155', style: { textAnchor: 'middle' } }}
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
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    dataKey={experiment.primaryGraphYKey}
                    name={experiment.primaryGraphYLabel}
                    fill="#0D9488"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  />
                </BarChart>
              ) : (
                <LineChart data={sortedRecorded} margin={{ top: 10, right: 20, bottom: 26, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis
                    dataKey={experiment.primaryGraphXKey}
                    type="number"
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                    label={{ value: experiment.primaryGraphXLabel, position: 'insideBottom', offset: -16, fontSize: 11, fill: '#334155' }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                    label={{ value: experiment.primaryGraphYLabel, angle: -90, position: 'insideLeft', offset: 12, fontSize: 11, fill: '#334155', style: { textAnchor: 'middle' } }}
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
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Line
                    type="monotone"
                    dataKey={experiment.primaryGraphYKey}
                    name={`Measured ${experiment.primaryGraphYLabel}`}
                    stroke="#0D9488"
                    strokeWidth={2.4}
                    dot={{ r: 4, fill: '#0F2942', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Theoretical Reference Curve from Analytical Model */}
      {!compact && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 print-avoid-break">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-[#0F2942]">
              Theoretical Model Reference — {liveOutput.liveChart.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulated analytical curve shown separately for comparison with recorded student readings
            </p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={liveOutput.liveChart.data} margin={{ top: 10, right: 20, bottom: 26, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey={liveOutput.liveChart.xKey}
                  type="number"
                  domain={['auto', 'auto']}
                  tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                  label={{ value: liveOutput.liveChart.xLabel, position: 'insideBottom', offset: -16, fontSize: 11, fill: '#334155' }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#475569', fontFamily: 'IBM Plex Mono' }}
                  label={{ value: liveOutput.liveChart.yLabel, angle: -90, position: 'insideLeft', offset: 12, fontSize: 11, fill: '#334155', style: { textAnchor: 'middle' } }}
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
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                {liveOutput.liveChart.series.map((s) => (
                  <Line
                    key={s.key}
                    type="monotone"
                    dataKey={s.key}
                    name={s.label}
                    stroke={s.color}
                    strokeWidth={2}
                    strokeDasharray={s.dashed ? '5 4' : undefined}
                    dot={false}
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
