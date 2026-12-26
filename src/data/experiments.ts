import { ExperimentDefinition, ExperimentId } from '../types/lab';
import { EXPERIMENTS_PART_1 } from './experimentsPart1';
import { EXPERIMENTS_PART_2 } from './experimentsPart2';

export const LAB_INFO = {
  code: '26EC201',
  title: 'Electronic Devices Virtual Laboratory',
  department: 'Department of Electronics and Communication Engineering',
  subtitle: 'Undergraduate Simulation Workbench for Semiconductor Junctions, Transistors, Thyristors, and Power Conversion',
  academicPurpose: 'Designed for undergraduate and diploma engineering students to visualize carrier behavior, operate calibrated virtual instruments, analyze V-I characteristics, compute small-signal parameters, and export structured academic laboratory records.',
  globalSafetyGuidelines: [
    'Always verify circuit connections and diode/transistor pinouts before enabling power supplies.',
    'Confirm series current-limiting resistors are present in forward-biased junctions and latched SCR circuits.',
    'Use appropriate meter ranges (µA for reverse leakage and base currents; mA for collector and load currents).',
    'Set electrolytic filter capacitors with correct polarity and voltage rating exceeding √2 × Vrms.',
    'Switch off supplies when rewiring breadboard circuits or reconfiguring measurement leads.'
  ],
  simulationDisclaimer: 'This virtual laboratory implements scientifically validated analytical semiconductor models (Shockley equations, Ebers-Moll/Early-effect BJT approximations, square-law JFET/MOSFET models, two-transistor SCR latching, and piecewise wave-shaping/rectifier models). It is intended for conceptual learning and experimental verification prior to physical bench work; it is not a full TCAD drift-diffusion or SPICE transient solver.'
};

export const ALL_EXPERIMENTS: ExperimentDefinition[] = [
  ...EXPERIMENTS_PART_1,
  ...EXPERIMENTS_PART_2,
];

export function getExperimentById(id: ExperimentId): ExperimentDefinition {
  return ALL_EXPERIMENTS.find((e) => e.id === id) ?? ALL_EXPERIMENTS[0];
}
