export type ExperimentId =
  | 'pn-diode'
  | 'zener-regulator'
  | 'bjt-ce'
  | 'bjt-cb'
  | 'bjt-cc'
  | 'jfet'
  | 'mosfet'
  | 'scr'
  | 'clipper-clamper'
  | 'rectifier';

export type ViewRoute =
  | 'dashboard'
  | 'experiment'
  | 'history'
  | 'observations'
  | 'reports'
  | 'resources'
  | 'about';

export type WorkflowStepId =
  | 'introduction'
  | 'objectives'
  | 'theory'
  | 'apparatus'
  | 'procedure'
  | 'simulation'
  | 'observation'
  | 'calculations'
  | 'graphs'
  | 'results'
  | 'conclusion'
  | 'viva';

export interface EquationDef {
  title: string;
  formula: string;
  description: string;
  variables: { symbol: string; meaning: string; unit: string }[];
}

export interface ApparatusItem {
  id: string;
  name: string;
  specification: string;
  purpose: string;
  quantity: string;
}

export interface ControlOption {
  label: string;
  value: string;
}

export interface ControlDef {
  key: string;
  label: string;
  unit?: string;
  type: 'slider' | 'select' | 'toggle';
  min?: number;
  max?: number;
  step?: number;
  defaultValue: number | string | boolean;
  options?: ControlOption[];
  description?: string;
}

export interface TableColumn {
  key: string;
  label: string;
  unit: string;
  kind: 'measured' | 'calculated' | 'mode';
  precision?: number;
}

export interface ObservationRow {
  id: string;
  timestamp: string;
  values: Record<string, number | string>;
}

export interface VivaQuestion {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface LearningResourceInfo {
  safetyNotes: string[];
  commonErrors: string[];
  troubleshooting: string[];
  applications: string[];
  keyTerms: { term: string; definition: string }[];
}

export interface ExperimentDefinition {
  id: ExperimentId;
  number: number;
  shortTitle: string;
  title: string;
  category: string;
  duration: string;
  summary: string;
  aim: string;
  introduction: string[];
  practicalRelevance: string;
  objectives: string[];
  theoryParagraphs: string[];
  equations: EquationDef[];
  assumptions: string[];
  limitations: string[];
  apparatus: ApparatusItem[];
  procedure: string[];
  controls: ControlDef[];
  columns: TableColumn[];
  primaryGraphTitle: string;
  primaryGraphXKey: string;
  primaryGraphYKey: string;
  primaryGraphXLabel: string;
  primaryGraphYLabel: string;
  secondaryGraphTitle?: string;
  secondaryGraphXKey?: string;
  secondaryGraphYKey?: string;
  secondaryGraphXLabel?: string;
  secondaryGraphYLabel?: string;
  defaultConclusion: string;
  vivaQuestions: VivaQuestion[];
  resources: LearningResourceInfo;
}

export interface MeterReadout {
  label: string;
  value: string;
  unit: string;
  tone?: 'default' | 'teal' | 'navy' | 'amber' | 'red';
  sublabel?: string;
}

export interface CalculationDetail {
  label: string;
  equation: string;
  substitution: string;
  result: string;
  unit: string;
  note?: string;
}

export interface CurveSeriesDef {
  key: string;
  label: string;
  color: string;
  dashed?: boolean;
}

export interface SimulationOutput {
  meters: MeterReadout[];
  operatingState: {
    label: string;
    detail: string;
    tone: 'nominal' | 'active' | 'warning' | 'cutoff';
  };
  currentReading: Record<string, number | string>;
  calculations: CalculationDetail[];
  liveChart: {
    title: string;
    subtitle: string;
    xKey: string;
    xLabel: string;
    yLabel: string;
    data: Record<string, number | string>[];
    series: CurveSeriesDef[];
    referencePoint?: { x: number; y: number; label: string };
    yDomain?: [number | 'auto', number | 'auto'];
    xDomain?: [number | 'auto', number | 'auto'];
  };
  secondaryLiveChart?: {
    title: string;
    subtitle: string;
    xKey: string;
    xLabel: string;
    yLabel: string;
    data: Record<string, number | string>[];
    series: CurveSeriesDef[];
    referencePoint?: { x: number; y: number; label: string };
  };
}

export interface StudentProfile {
  name: string;
  rollNumber: string;
  department: string;
  institution: string;
  course: string;
  semester: string;
  date: string;
}

export interface ExperimentProgressRecord {
  openedAt?: string;
  lastVisitedAt?: string;
  completed: boolean;
  completedAt?: string;
  conclusion: string;
  observations: ObservationRow[];
  openCount: number;
}

export interface LabState {
  student: StudentProfile;
  experiments: Partial<Record<ExperimentId, ExperimentProgressRecord>>;
  activityLog: {
    id: string;
    experimentId: ExperimentId;
    experimentTitle: string;
    action: string;
    timestamp: string;
  }[];
}
