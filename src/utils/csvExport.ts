import { ExperimentDefinition, ObservationRow } from '../types/lab';

function escapeCsvCell(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportObservationsToCsv(
  experiment: ExperimentDefinition,
  rows: ObservationRow[]
): void {
  const headers = [
    'Trial',
    ...experiment.columns.map((c) => (c.unit ? `${c.label} (${c.unit})` : c.label)),
    'Recorded At',
  ];

  const csvRows = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row, idx) => {
      const cells = [
        idx + 1,
        ...experiment.columns.map((c) => row.values[c.key] ?? ''),
        row.timestamp,
      ];
      return cells.map(escapeCsvCell).join(',');
    }),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `26EC201_Exp${experiment.number}_${experiment.id}_observations.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
