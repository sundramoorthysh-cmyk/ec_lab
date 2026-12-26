import { ExperimentId, ExperimentProgressRecord, LabState, ObservationRow, StudentProfile } from '../types/lab';

const STORAGE_KEY = 'ece_26ec201_virtual_lab_state_v1';

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  name: '',
  rollNumber: '',
  department: 'Electronics and Communication Engineering',
  institution: 'Department of ECE — Virtual Instrumentation Wing',
  course: '26EC201 - Electronic Devices Laboratory',
  semester: 'II Semester',
  date: new Date().toISOString().slice(0, 10),
};

export function createInitialLabState(): LabState {
  return {
    student: DEFAULT_STUDENT_PROFILE,
    experiments: {},
    activityLog: [],
  };
}

export function loadLabState(): LabState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialLabState();
    const parsed = JSON.parse(raw) as Partial<LabState>;
    return {
      student: { ...DEFAULT_STUDENT_PROFILE, ...(parsed.student ?? {}) },
      experiments: parsed.experiments ?? {},
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog.slice(0, 40) : [],
    };
  } catch {
    return createInitialLabState();
  }
}

export function saveLabState(state: LabState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getExperimentRecord(
  state: LabState,
  experimentId: ExperimentId,
  defaultConclusion: string
): ExperimentProgressRecord {
  const existing = state.experiments[experimentId];
  if (existing) return existing;
  return {
    completed: false,
    conclusion: defaultConclusion,
    observations: [],
    openCount: 0,
  };
}

export function makeObservationId(): string {
  return `obs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function formatTimestamp(iso?: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function makeSampleObservationsFromRows(rows: Record<string, number | string>[]): ObservationRow[] {
  const base = Date.now();
  return rows.map((values, idx) => ({
    id: `sample_${base}_${idx}`,
    timestamp: new Date(base + idx * 1000).toISOString(),
    values,
  }));
}
