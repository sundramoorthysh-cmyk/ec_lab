import { useState } from 'react';
import { Trash2, Plus, Download, RotateCcw, Database, Check, Pencil, X } from 'lucide-react';
import { ExperimentDefinition, ObservationRow } from '../types/lab';
import { exportObservationsToCsv } from '../utils/csvExport';

interface ObservationTableProps {
  experiment: ExperimentDefinition;
  rows: ObservationRow[];
  onAddManualRow: (values: Record<string, number | string>) => void;
  onUpdateRow: (rowId: string, values: Record<string, number | string>) => void;
  onDeleteRow: (rowId: string) => void;
  onResetRows: () => void;
  onLoadSampleRows: () => void;
  compact?: boolean;
}

export function ObservationTable({
  experiment,
  rows,
  onAddManualRow,
  onUpdateRow,
  onDeleteRow,
  onResetRows,
  onLoadSampleRows,
  compact = false,
}: ObservationTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, number | string>>({});

  const startEdit = (row: ObservationRow) => {
    setEditingId(row.id);
    setDraft({ ...row.values });
  };

  const commitEdit = (rowId: string) => {
    onUpdateRow(rowId, draft);
    setEditingId(null);
    setDraft({});
  };

  const handleAddBlankRow = () => {
    const empty: Record<string, number | string> = {};
    experiment.columns.forEach((c) => {
      empty[c.key] = c.kind === 'mode' ? 'Manual' : 0;
    });
    onAddManualRow(empty);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/70">
          <div>
            <h3 className="text-sm font-semibold text-[#0F2942]">Observation Record Table</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Measured values (editable) vs derived calculated columns (auto-updated)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={onLoadSampleRows}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              Load Sample Data
            </button>
            <button
              type="button"
              onClick={handleAddBlankRow}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
            <button
              type="button"
              onClick={() => exportObservationsToCsv(experiment, rows)}
              disabled={rows.length === 0}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onResetRows}
              disabled={rows.length === 0}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="px-6 py-12 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">No experimental readings recorded yet.</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Use the Interactive Simulation tab to adjust controls and click "Record Reading to Table", or load simulated reference readings to inspect calculations and curves right away.
          </p>
          {!compact && (
            <button
              type="button"
              onClick={onLoadSampleRows}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0F2942] px-4 py-2 text-xs font-medium text-white hover:bg-[#173A5C] transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              Load Simulated Reference Data
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="py-2.5 px-3 font-semibold text-slate-600 whitespace-nowrap">#</th>
                {experiment.columns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-2.5 px-3 font-semibold whitespace-nowrap ${
                      col.kind === 'calculated' ? 'text-[#0F766E]' : 'text-[#0F2942]'
                    }`}
                  >
                    <div>{col.label}</div>
                    <div className="text-[10px] font-normal text-slate-400">
                      {col.unit ? `${col.unit} · ` : ''}
                      {col.kind === 'calculated' ? 'Calc.' : col.kind === 'mode' ? 'Mode' : 'Meas.'}
                    </div>
                  </th>
                ))}
                {!compact && <th className="py-2.5 px-3 font-semibold text-slate-600 text-right no-print">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, idx) => {
                const isEditing = editingId === row.id;
                return (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500">{idx + 1}</td>
                    {experiment.columns.map((col) => {
                      const rawVal = row.values[col.key];
                      const displayVal =
                        typeof rawVal === 'number' && col.precision !== undefined
                          ? rawVal.toFixed(col.precision)
                          : String(rawVal ?? '—');

                      if (isEditing && col.kind !== 'calculated') {
                        return (
                          <td key={col.key} className="py-1.5 px-2">
                            <input
                              type={col.kind === 'mode' ? 'text' : 'number'}
                              step="any"
                              value={draft[col.key] ?? ''}
                              onChange={(e) => {
                                const v = col.kind === 'mode' ? e.target.value : parseFloat(e.target.value);
                                setDraft((prev) => ({ ...prev, [col.key]: Number.isNaN(v) ? 0 : v }));
                              }}
                              className="w-24 rounded border border-[#0D9488] px-2 py-1 font-mono text-xs focus:outline-none"
                            />
                          </td>
                        );
                      }

                      return (
                        <td
                          key={col.key}
                          className={`py-2.5 px-3 font-mono tabular-nums whitespace-nowrap ${
                            col.kind === 'calculated' ? 'text-[#0F766E] font-medium bg-teal-50/30' : 'text-slate-800'
                          }`}
                        >
                          {displayVal}
                        </td>
                      );
                    })}
                    {!compact && (
                      <td className="py-2 px-3 text-right whitespace-nowrap no-print">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => commitEdit(row.id)}
                              className="p-1 text-teal-700 hover:bg-teal-50 rounded cursor-pointer"
                              aria-label="Save row"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                              aria-label="Cancel edit"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEdit(row)}
                              className="p-1 text-slate-500 hover:text-[#0F2942] hover:bg-slate-100 rounded cursor-pointer"
                              aria-label="Edit row"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRow(row.id)}
                              className="p-1 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded cursor-pointer"
                              aria-label="Delete row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
