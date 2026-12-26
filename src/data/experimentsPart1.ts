import { ExperimentDefinition } from '../types/lab';

export const EXPERIMENTS_PART_1: ExperimentDefinition[] = [
  {
    id: 'pn-diode',
    number: 1,
    shortTitle: 'PN Junction Diode',
    title: 'Characteristics of PN Junction Diode',
    category: 'Diodes & Junction Devices',
    duration: '45 min',
    summary: 'Analyze forward and reverse V-I characteristics, knee voltage, temperature effects, and static/dynamic resistance of Si, Ge, and GaAs diodes.',
    aim: 'To plot the forward and reverse V-I characteristics of a PN junction diode and determine its cut-in (knee) voltage, static resistance, and dynamic resistance.',
    introduction: [
      'A PN junction diode is formed by joining p-type and n-type semiconductor regions on a single crystal wafer. At the metallurgical boundary, carrier diffusion creates a depletion region devoid of mobile charge carriers and establishes a built-in potential barrier.',
      'Under forward bias, the applied potential opposes the built-in field and lowers the barrier, allowing exponential majority-carrier conduction once the cut-in voltage is crossed. Under reverse bias, the depletion layer widens and restricts flow to a tiny temperature-sensitive minority-carrier leakage current until breakdown.'
    ],
    practicalRelevance: 'PN diodes form the fundamental building blocks of rectifiers, signal demodulators, flyback protection circuits, voltage multipliers, and CMOS ESD clamps across nearly every electronic system.',
    objectives: [
      'Verify unidirectional current conduction of a PN junction diode in forward and reverse bias.',
      'Determine the cut-in (knee) voltage for Silicon (~0.7 V), Germanium (~0.3 V), and Gallium Arsenide (~1.15 V).',
      'Compute static (DC) resistance RDC and dynamic (AC) resistance rd across multiple operating points.',
      'Observe how ambient temperature and series resistance influence forward conduction and reverse leakage.'
    ],
    theoryParagraphs: [
      'The ideal current-voltage behavior of a PN junction is governed by the Shockley diode equation, which relates junction current exponentially to applied voltage VD and thermal voltage VT = kT/q (≈ 25.85 mV at 300 K).',
      'The ideality factor η accounts for recombination within the depletion region and ranges from 1 (ideal diffusion) to 2 (recombination-dominated). In real diodes, bulk semiconductor resistance and contact resistance add a small linear slope at high current levels.'
    ],
    equations: [
      {
        title: 'Shockley Diode Equation',
        formula: 'ID = IS · [ exp(VD / (η · VT)) − 1 ]',
        description: 'Governs forward exponential conduction and reverse saturation leakage.',
        variables: [
          { symbol: 'ID', meaning: 'Diode junction current', unit: 'A' },
          { symbol: 'IS', meaning: 'Reverse saturation current', unit: 'A' },
          { symbol: 'VD', meaning: 'Voltage across the junction', unit: 'V' },
          { symbol: 'η', meaning: 'Ideality factor (1.0 – 2.0)', unit: '—' },
          { symbol: 'VT', meaning: 'Thermal voltage kT/q', unit: 'V' }
        ]
      },
      {
        title: 'Static & Dynamic Resistance',
        formula: 'RDC = VD / ID    |    rd = (η · VT) / ID',
        description: 'DC resistance at a fixed point vs small-signal AC slope resistance.',
        variables: [
          { symbol: 'RDC', meaning: 'Static forward resistance', unit: 'Ω' },
          { symbol: 'rd', meaning: 'Incremental dynamic resistance', unit: 'Ω' }
        ]
      }
    ],
    assumptions: [
      'Uniform doping profiles on both P and N sides (abrupt step junction).',
      'Series bulk resistance is lumped externally with the current-limiting resistor.',
      'Low-level injection holds throughout the simulated operating range.'
    ],
    limitations: [
      'Does not simulate full 2D drift-diffusion Poisson carrier transport (TCAD).',
      'Self-heating from high power dissipation is neglected; junction temperature equals ambient temperature.'
    ],
    apparatus: [
      { id: 'ps', name: 'Regulated DC Power Supply', specification: '0–30 V, 0–2 A dual variable', purpose: 'Provides adjustable forward or reverse bias potential.', quantity: '1' },
      { id: 'diode', name: 'PN Junction Diode', specification: '1N4007 (Si) / OA79 (Ge) / GaAs', purpose: 'Device under test exhibiting rectifying V-I behavior.', quantity: '1' },
      { id: 'res', name: 'Current-Limiting Resistor', specification: '100 Ω – 1 kΩ, 0.5 W carbon film', purpose: 'Limits maximum forward current to prevent thermal burnout.', quantity: '1' },
      { id: 'volt', name: 'Digital Voltmeter (DMM)', specification: '0–20 V DC, 10 MΩ input imp.', purpose: 'Measures exact voltage drop VD across the diode terminals.', quantity: '1' },
      { id: 'amm', name: 'Digital Milliammeter / Microammeter', specification: '0–200 mA (FWD) / 0–200 µA (REV)', purpose: 'Measures forward or reverse leakage current through the junction.', quantity: '1' }
    ],
    procedure: [
      'Select Forward Bias mode and Silicon (Si) diode material on the control panel.',
      'Start with Supply Voltage at 0 V and observe zero current and zero voltage drop.',
      'Increment Supply Voltage gradually from 0 V to 10 V, noting the sharp current rise once VD approaches 0.6 V–0.7 V.',
      'Click "Record Reading" at 7–8 evenly spaced points (especially near the knee region).',
      'Switch material to Germanium (Ge) or increase temperature to compare the shift in cut-in voltage.',
      'Switch to Reverse Bias mode and sweep voltage to observe microampere leakage current until breakdown.',
      'Review auto-calculated RDC, rd, and power dissipation in the Observation Table and inspect the plotted V-I curve.'
    ],
    controls: [
      { key: 'mode', label: 'Bias Mode', type: 'select', defaultValue: 'forward', options: [{ label: 'Forward Bias', value: 'forward' }, { label: 'Reverse Bias', value: 'reverse' }] },
      { key: 'material', label: 'Semiconductor Material', type: 'select', defaultValue: 'Si', options: [{ label: 'Silicon (Si)', value: 'Si' }, { label: 'Germanium (Ge)', value: 'Ge' }, { label: 'Gallium Arsenide (GaAs)', value: 'GaAs' }] },
      { key: 'supplyVoltage', label: 'Supply Voltage (VS)', unit: 'V', type: 'slider', min: 0, max: 100, step: 0.2, defaultValue: 1.8, description: 'Sweep 0–10 V for forward bias; higher values test reverse breakdown.' },
      { key: 'seriesResistor', label: 'Series Resistor (RS)', unit: 'Ω', type: 'slider', min: 50, max: 1000, step: 10, defaultValue: 100 },
      { key: 'temperature', label: 'Junction Temperature', unit: '°C', type: 'slider', min: 0, max: 85, step: 1, defaultValue: 27 }
    ],
    columns: [
      { key: 'mode', label: 'Bias', unit: '', kind: 'mode' },
      { key: 'material', label: 'Material', unit: '', kind: 'mode' },
      { key: 'vd', label: 'Diode Voltage VD', unit: 'V', kind: 'measured', precision: 3 },
      { key: 'id_mA', label: 'Diode Current ID', unit: 'mA', kind: 'measured', precision: 4 },
      { key: 'rStatic', label: 'Static Res. RDC', unit: 'Ω', kind: 'calculated', precision: 1 },
      { key: 'rDynamic', label: 'Dynamic Res. rd', unit: 'Ω', kind: 'calculated', precision: 2 },
      { key: 'power_mW', label: 'Power PD', unit: 'mW', kind: 'calculated', precision: 3 }
    ],
    primaryGraphTitle: 'Recorded Diode V-I Characteristic',
    primaryGraphXKey: 'vd',
    primaryGraphYKey: 'id_mA',
    primaryGraphXLabel: 'Diode Voltage VD (V)',
    primaryGraphYLabel: 'Diode Current ID (mA)',
    defaultConclusion: 'The forward and reverse V-I characteristics of the PN junction diode were successfully simulated and plotted. The diode exhibits low-resistance exponential conduction above its cut-in voltage (~0.7 V for Si) and blocks current under reverse bias up to breakdown.',
    vivaQuestions: [
      { id: 'pn-1', category: 'Theory', question: 'What causes the formation of the depletion region in an unbiased PN junction?', answer: 'Concentration gradients drive holes to diffuse from P to N and electrons from N to P. They recombine near the junction, leaving behind fixed immobile acceptor and donor ions that generate an internal electric field opposing further diffusion.' },
      { id: 'pn-2', category: 'Theory', question: 'What is the typical cut-in (knee) voltage for Silicon and Germanium diodes?', answer: 'Approximately 0.7 V for Silicon (bandgap 1.12 eV) and 0.3 V for Germanium (bandgap 0.67 eV) at room temperature (300 K).' },
      { id: 'pn-3', category: 'Equations', question: 'What is the value of thermal voltage VT at room temperature (27°C / 300 K)?', answer: 'VT = kT/q ≈ (1.38×10⁻²³ × 300) / (1.6×10⁻¹⁹) ≈ 25.85 mV (often approximated as 26 mV).' },
      { id: 'pn-4', category: 'Equations', question: 'How does reverse saturation current IS vary with temperature?', answer: 'As a rule of thumb, IS approximately doubles for every 10°C rise in temperature in Silicon due to increased thermal generation of minority carriers.' },
      { id: 'pn-5', category: 'Calculations', question: 'Why is dynamic resistance rd much smaller than static resistance RDC in the forward region?', answer: 'RDC is the ratio V/I from the origin, while rd is the reciprocal of the steep local slope (dV/dI) of the exponential curve above the knee voltage.' },
      { id: 'pn-6', category: 'Apparatus', question: 'Why must a current-limiting resistor be connected in series with the diode in forward bias?', answer: 'Once VD exceeds the knee voltage, current rises exponentially with tiny increases in voltage; without RS, excessive current would overheat and destroy the junction.' },
      { id: 'pn-7', category: 'Apparatus', question: 'Why is a microammeter preferred over a milliammeter in reverse bias?', answer: 'Reverse leakage current in a Silicon diode is typically in the nanoampere to microampere range, which would read near zero on a milliammeter.' },
      { id: 'pn-8', category: 'Theory', question: 'What happens to the cut-in voltage of a Silicon diode as temperature increases?', answer: 'The forward voltage drop decreases by roughly 2 mV per °C rise in temperature for a constant forward current.' },
      { id: 'pn-9', category: 'Errors', question: 'What is the significance of the ideality factor η in the Shockley equation?', answer: 'η equals 1 when diffusion current dominates and approaches 2 when carrier recombination inside the depletion region dominates. Typical commercial Si diodes have η between 1.2 and 1.8.' },
      { id: 'pn-10', category: 'Safety', question: 'What is Peak Inverse Voltage (PIV) and why is it critical in design?', answer: 'PIV is the maximum reverse voltage a diode can safely withstand without entering destructive avalanche breakdown. Exceeding PIV causes thermal runaway.' },
      { id: 'pn-11', category: 'Applications', question: 'List three practical applications of a PN junction diode.', answer: 'AC-to-DC rectification, waveform clipping/clamping, reverse-polarity protection, logic OR/AND gating, and freewheeling flyback protection across inductive loads.' },
      { id: 'pn-12', category: 'Theory', question: 'Distinguish between drift current and diffusion current.', answer: 'Drift current is caused by electric fields accelerating charged carriers, whereas diffusion current is caused by carrier concentration gradients moving from high to low density.' }
    ],
    resources: {
      safetyNotes: ['Never exceed the diode rated forward current or maximum reverse PIV.', 'Always verify polarity markings (cathode band) before energizing the breadboard.', 'Limit power supply current compliance before sweeping high voltages.'],
      commonErrors: ['Forgetting to switch ammeter range from mA to µA in reverse bias.', 'Placing the voltmeter before the ammeter, adding ammeter burden voltage to VD.', 'Connecting the diode in reverse polarity while recording forward characteristics.'],
      troubleshooting: ['If current stays zero in forward bias, verify diode orientation and supply voltage > 0.7 V.', 'If current jumps rapidly to the supply limit, increase the series limiting resistor RS.'],
      applications: ['Power supply rectifiers (1N400x series)', 'High-speed switching (1N4148)', 'ESD protection arrays', 'RF envelope demodulation'],
      keyTerms: [
        { term: 'Depletion Region', definition: 'Zone near the PN junction depleted of mobile carriers and containing fixed ionized dopant atoms.' },
        { term: 'Cut-in Voltage (Vγ)', definition: 'Forward voltage at which diode current begins rising rapidly.' },
        { term: 'Ideality Factor (η)', definition: 'Empirical factor (1–2) reflecting deviation from ideal diffusion-only junction behavior.' }
      ]
    }
  },
  {
    id: 'zener-regulator',
    number: 2,
    shortTitle: 'Zener Diode & Regulator',
    title: 'Zener Diode Characteristics & Voltage Regulator',
    category: 'Diodes & Junction Devices',
    duration: '45 min',
    summary: 'Examine reverse Zener breakdown characteristics and evaluate line and load voltage regulation using a shunt Zener diode.',
    aim: 'To plot the reverse breakdown V-I characteristics of a Zener diode and study its line and load regulation performance as a shunt voltage regulator.',
    introduction: [
      'A Zener diode is a heavily doped PN junction specifically engineered to operate continuously and safely in the reverse breakdown region. Its heavily doped depletion layer produces an intense electric field that triggers either Zener tunneling (below ~5.6 V) or avalanche multiplication (above ~5.6 V).',
      'Because its reverse voltage remains nearly constant over a wide range of reverse currents, a Zener diode placed in parallel with a load resistor serves as a simple, reliable shunt voltage regulator.'
    ],
    practicalRelevance: 'Zener regulators are used in precision voltage reference circuits, overvoltage protection clamps, analog sensor bias rails, and low-current power supply stabilization.',
    objectives: [
      'Plot the reverse V-I characteristic of a Zener diode and identify breakdown voltage VZ.',
      'Measure Line Regulation by varying input voltage Vin while holding load resistance RL constant.',
      'Measure Load Regulation by varying load resistance RL while holding input voltage Vin constant.',
      'Evaluate Zener current IZ, load current IL, and power dissipation PZ against rated limits.'
    ],
    theoryParagraphs: [
      'When reverse-biased past its knee voltage VZ, the Zener diode maintains Vout ≈ VZ + IZ·rZ, where rZ is the small dynamic Zener impedance (typically 5 Ω – 25 Ω).',
      'Regulation requires that the Thevenin voltage across the open Zener terminals, Vth = Vin · RL / (RS + RL), exceeds VZ so the diode remains in breakdown with at least minimum knee current IZ(min), while keeping power PZ = VZ·IZ below its rated maximum.'
    ],
    equations: [
      {
        title: 'Shunt Regulator Node Equation',
        formula: 'IS = (Vin − Vout) / RS    |    IZ = IS − IL    |    IL = Vout / RL',
        description: 'Current balance dividing source current between Zener and load branches.',
        variables: [
          { symbol: 'IS', meaning: 'Series resistor current', unit: 'A' },
          { symbol: 'IZ', meaning: 'Zener diode current', unit: 'A' },
          { symbol: 'IL', meaning: 'Load current', unit: 'A' },
          { symbol: 'RS', meaning: 'Current-limiting series resistor', unit: 'Ω' }
        ]
      },
      {
        title: 'Percentage Load Regulation',
        formula: '% Load Reg = [(VNL − VFL) / VFL] × 100%',
        description: 'Lower percentages indicate stiffer output voltage stability under load variation.',
        variables: [
          { symbol: 'VNL', meaning: 'No-load output voltage', unit: 'V' },
          { symbol: 'VFL', meaning: 'Full-load output voltage', unit: 'V' }
        ]
      }
    ],
    assumptions: [
      'Piecewise linear breakdown model with nominal voltage VZ and constant dynamic slope rZ.',
      'Ideal regulated voltage source with zero internal output impedance.',
      'Maximum safe dissipation assumed at 500 mW (0.5 W standard 1N4735A class).'
    ],
    limitations: [
      'Temperature coefficient of VZ drift is omitted in the steady-state model.',
      'Transient step recovery response is not represented in DC regulation curves.'
    ],
    apparatus: [
      { id: 'ps', name: 'Variable DC Power Supply', specification: '0–30 V, 1 A', purpose: 'Provides unregulated input voltage Vin to the regulator.', quantity: '1' },
      { id: 'zener', name: 'Zener Diode', specification: '6.2 V, 0.5 W (1N4735A class)', purpose: 'Shunt regulating element operating in reverse breakdown.', quantity: '1' },
      { id: 'rs', name: 'Series Resistor (RS)', specification: '220 Ω, 1 W', purpose: 'Absorbs excess input voltage and limits Zener current.', quantity: '1' },
      { id: 'drb', name: 'Decade Resistance Box (RL)', specification: '100 Ω – 10 kΩ variable', purpose: 'Provides adjustable load resistance for load regulation testing.', quantity: '1' },
      { id: 'dmm', name: 'Dual Digital Multimeters', specification: 'Voltmeter & Milliammeter', purpose: 'Records Vout, IZ, and IL simultaneously.', quantity: '2' }
    ],
    procedure: [
      'Select "Reverse V-I Characteristic" mode and sweep Input Voltage from 0 V to 15 V.',
      'Identify the sharp knee around VZ = 6.2 V and record readings.',
      'Switch to "Line Regulation" mode (RL fixed at 1 kΩ). Vary Vin from 2 V to 20 V and record Vout and IZ.',
      'Note the input voltage threshold at which Vout locks near 6.2 V.',
      'Switch to "Load Regulation" mode (Vin fixed at 12 V). Sweep RL from 100 Ω to 3000 Ω.',
      'Verify that if RL drops too low, the Zener exits breakdown and regulation is lost.',
      'Check Zener power PZ remains below 500 mW throughout all recorded trials.'
    ],
    controls: [
      { key: 'mode', label: 'Experiment Mode', type: 'select', defaultValue: 'regulator-line', options: [{ label: 'Reverse V-I Characteristic', value: 'vi-char' }, { label: 'Line Regulation (Vary Vin)', value: 'regulator-line' }, { label: 'Load Regulation (Vary RL)', value: 'regulator-load' }] },
      { key: 'vzNominal', label: 'Zener Voltage (VZ)', unit: 'V', type: 'slider', min: 3.3, max: 12, step: 0.1, defaultValue: 6.2 },
      { key: 'inputVoltage', label: 'Input Voltage (Vin)', unit: 'V', type: 'slider', min: 0, max: 20, step: 0.5, defaultValue: 12 },
      { key: 'seriesResistor', label: 'Series Resistor (RS)', unit: 'Ω', type: 'slider', min: 50, max: 680, step: 10, defaultValue: 220 },
      { key: 'loadResistor', label: 'Load Resistor (RL)', unit: 'Ω', type: 'slider', min: 100, max: 3000, step: 50, defaultValue: 1000 },
      { key: 'zenerImpedance', label: 'Zener Impedance (rZ)', unit: 'Ω', type: 'slider', min: 2, max: 40, step: 1, defaultValue: 12 }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'vin', label: 'Vin', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'rl', label: 'RL', unit: 'Ω', kind: 'measured', precision: 0 },
      { key: 'vout', label: 'Vout', unit: 'V', kind: 'measured', precision: 3 },
      { key: 'iz_mA', label: 'IZ', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'il_mA', label: 'IL', unit: 'mA', kind: 'calculated', precision: 2 },
      { key: 'is_mA', label: 'IS', unit: 'mA', kind: 'calculated', precision: 2 },
      { key: 'pz_mW', label: 'PZ', unit: 'mW', kind: 'calculated', precision: 1 }
    ],
    primaryGraphTitle: 'Zener Regulator Output Curve',
    primaryGraphXKey: 'vin',
    primaryGraphYKey: 'vout',
    primaryGraphXLabel: 'Input Voltage Vin (V)',
    primaryGraphYLabel: 'Output Voltage Vout (V)',
    defaultConclusion: 'The Zener diode successfully exhibited sharp reverse breakdown near VZ = 6.2 V. In shunt regulator configuration, it maintained a nearly constant output voltage against both input line fluctuations and load resistance variations while operating inside its safe power limit.',
    vivaQuestions: [
      { id: 'zn-1', category: 'Theory', question: 'How does a Zener diode differ structurally from a standard rectifier diode?', answer: 'A Zener diode is much more heavily doped, creating an extremely thin depletion region capable of clean, reversible breakdown at a precisely controlled voltage.' },
      { id: 'zn-2', category: 'Theory', question: 'Distinguish between Zener breakdown and Avalanche breakdown.', answer: 'Zener breakdown occurs below ~5–6 V via quantum mechanical tunneling in very thin junctions. Avalanche breakdown occurs above ~6 V when accelerated carriers collide with lattice atoms and knock free electron-hole pairs.' },
      { id: 'zn-3', category: 'Theory', question: 'Which breakdown mechanism dominates at approximately 5.6 V and why is it special?', answer: 'Both mechanisms contribute roughly equally near 5.6 V. Because Zener breakdown has a negative temperature coefficient and avalanche has a positive one, their temperature drifts nearly cancel out.' },
      { id: 'zn-4', category: 'Calculations', question: 'What is the minimum condition for a Zener shunt regulator to remain regulating?', answer: 'The open-circuit Thevenin voltage across the load, Vin·RL/(RS+RL), must exceed VZ and allow at least the minimum knee current IZ(min) to flow.' },
      { id: 'zn-5', category: 'Safety', question: 'When does a Zener diode dissipate maximum power?', answer: 'At maximum input voltage Vin(max) and minimum load current (no-load / open load condition), because all series current flows directly through the Zener diode.' },
      { id: 'zn-6', category: 'Equations', question: 'Define Line Regulation and Load Regulation.', answer: 'Line regulation measures ΔVout/ΔVin at fixed load. Load regulation measures [(VNL − VFL)/VFL] × 100% at fixed input voltage.' },
      { id: 'zn-7', category: 'Apparatus', question: 'Why is a series resistor RS essential in a Zener regulator?', answer: 'RS drops the difference voltage (Vin − VZ) and restricts current to prevent destructive power dissipation in the Zener.' },
      { id: 'zn-8', category: 'Theory', question: 'What happens if a Zener diode is connected in forward bias?', answer: 'It behaves like an ordinary Silicon PN junction diode with a forward voltage drop of roughly 0.7 V.' },
      { id: 'zn-9', category: 'Applications', question: 'Name three practical applications of Zener diodes.', answer: 'Shunt voltage regulators, ADC/op-amp voltage references, waveform clipping at symmetric limits, and ESD/overvoltage surge protection.' },
      { id: 'zn-10', category: 'Calculations', question: 'Why is ideal Zener dynamic impedance rZ equal to 0 Ω?', answer: 'Zero dynamic slope means Vout stays strictly constant regardless of changes in IZ, giving 0% line and load regulation.' }
    ],
    resources: {
      safetyNotes: ['Verify PZ = Vout × IZ stays strictly under 500 mW for a standard 0.5 W Zener.', 'Do not remove RL when Vin is set excessively high unless RS limits current safely.'],
      commonErrors: ['Forgetting to connect the Zener cathode to the positive terminal in reverse-bias regulator mode.', 'Confusing minimum load resistance RL(min) with maximum load current IL(max).'],
      troubleshooting: ['If Vout tracks Vin linearly instead of flattening, either Vin is too low or RL is too small for the Zener to reach VZ.'],
      applications: ['Low-current linear voltage references', 'Overvoltage protection clamps', 'Precision clipper limiters'],
      keyTerms: [
        { term: 'Line Regulation', definition: 'Ability of a regulator to maintain constant output despite input supply variations.' },
        { term: 'Load Regulation', definition: 'Ability of a regulator to maintain constant output across changing load currents.' },
        { term: 'Dynamic Impedance (rZ)', definition: 'Slope ΔVZ / ΔIZ inside the breakdown region.' }
      ]
    }
  },
  {
    id: 'bjt-ce',
    number: 3,
    shortTitle: 'CE BJT Characteristics',
    title: 'Common Emitter (CE) Input-Output Characteristics',
    category: 'Bipolar Junction Transistors',
    duration: '60 min',
    summary: 'Plot input (IB vs VBE) and output (IC vs VCE) families of an NPN BJT in Common Emitter configuration and extract h-parameters.',
    aim: 'To obtain the input and output characteristics of an NPN Bipolar Junction Transistor in Common Emitter configuration and calculate its hybrid parameters (hie, hfe, hoe) and DC current gain β.',
    introduction: [
      'The Common Emitter (CE) configuration is the most widely used BJT amplifier topology because it provides both high current gain and high voltage gain simultaneously. The emitter terminal is shared as the common reference between input (base-emitter) and output (collector-emitter) loops.',
      'By sweeping base-emitter voltage while holding VCE constant, students obtain the input characteristic; by sweeping VCE across fixed base currents IB, they map cut-off, saturation, and linear active operating regions.'
    ],
    practicalRelevance: 'CE stages are foundational to audio preamplifiers, sensor signal conditioning, transistor switches, Darlington drivers, and analog integrated circuit gain cells.',
    objectives: [
      'Measure and plot CE input characteristics (IB vs VBE) for two constant VCE levels.',
      'Measure and plot CE output characteristics (IC vs VCE) for multiple constant IB values.',
      'Identify cut-off, saturation, and active operating regions on the output curve family.',
      'Calculate βDC, small-signal hfe, input impedance hie, and output admittance hoe.'
    ],
    theoryParagraphs: [
      'In the active region, the base-emitter junction is forward biased (~0.7 V) and the collector-base junction is reverse biased. Collector current is controlled by base current via IC ≈ β·IB(1 + VCE/VA), where the Early voltage VA accounts for finite base-width modulation slope.',
      'Near VCE < 0.3 V, both junctions become forward biased (saturation region), causing IC to collapse sharply toward zero as VCE decreases.'
    ],
    equations: [
      {
        title: 'DC & AC Current Gain',
        formula: 'βDC = IC / IB    |    hfe = ΔIC / ΔIB | (VCE = const)',
        description: 'Measures ratio of output collector current to input base current.',
        variables: [
          { symbol: 'IC', meaning: 'Collector current', unit: 'mA' },
          { symbol: 'IB', meaning: 'Base current', unit: 'µA' },
          { symbol: 'βDC', meaning: 'Large-signal DC current gain', unit: '—' }
        ]
      },
      {
        title: 'Hybrid Input & Output Parameters',
        formula: 'hie ≈ β · VT / IC    |    hoe ≈ IC / (VA + VCE)',
        description: 'Small-signal impedance metrics extracted in the active region.',
        variables: [
          { symbol: 'hie', meaning: 'Short-circuit input impedance', unit: 'Ω' },
          { symbol: 'hoe', meaning: 'Open-circuit output admittance', unit: 'S' },
          { symbol: 'VA', meaning: 'Early voltage (~80 V)', unit: 'V' }
        ]
      }
    ],
    assumptions: [
      'NPN silicon transistor (BC547 / 2N2222 class) with room-temperature VT ≈ 25.85 mV.',
      'Constant nominal β0 independent of low-level current crowding.'
    ],
    limitations: [
      'Thermal runaway and junction self-heating effects at high VCE × IC are excluded.',
      'Reverse voltage feedback parameter hre is represented analytically by small base-width modulation.'
    ],
    apparatus: [
      { id: 'bjt', name: 'NPN Transistor', specification: 'BC547 / SL100 / 2N2222', purpose: 'Device under test in Common Emitter configuration.', quantity: '1' },
      { id: 'ps2', name: 'Dual Regulated DC Supply', specification: '0–30 V dual tracking', purpose: 'Supplies independent VBB (input) and VCC (output) bias rails.', quantity: '1' },
      { id: 'rb', name: 'Base & Collector Resistors', specification: 'RB = 100 kΩ, RC = 1 kΩ', purpose: 'Controls µA base current and limits collector current.', quantity: '2' },
      { id: 'meters', name: 'Digital Meters', specification: 'µA meter, mA meter, two voltmeters', purpose: 'Measures IB, IC, VBE, and VCE accurately.', quantity: '4' }
    ],
    procedure: [
      'Select "Input Characteristic" mode. Fix VCE = 2 V and sweep VBE from 0 V to 0.85 V, recording IB.',
      'Note the diode-like exponential rise above 0.6 V and slight shift due to Early effect at higher VCE.',
      'Switch to "Output Characteristic" mode. Set IB = 40 µA and sweep VCE from 0 V to 12 V.',
      'Record readings across saturation (VCE < 0.35 V) and active region (VCE ≥ 1 V).',
      'Repeat at different IB presets (20, 60, 80 µA) to compare the curve family.',
      'Verify calculated βDC, hie, and hoe values in the Observation Table.'
    ],
    controls: [
      { key: 'mode', label: 'Characteristic Mode', type: 'select', defaultValue: 'output', options: [{ label: 'Output Characteristics (IC vs VCE)', value: 'output' }, { label: 'Input Characteristics (IB vs VBE)', value: 'input' }] },
      { key: 'vbe', label: 'Base-Emitter Voltage (VBE)', unit: 'V', type: 'slider', min: 0, max: 0.9, step: 0.01, defaultValue: 0.7 },
      { key: 'vce', label: 'Collector-Emitter Voltage (VCE)', unit: 'V', type: 'slider', min: 0, max: 12, step: 0.1, defaultValue: 5 },
      { key: 'ibPreset', label: 'Constant Base Current (IB)', unit: 'µA', type: 'slider', min: 0, max: 100, step: 5, defaultValue: 40 },
      { key: 'beta', label: 'Transistor Gain (β0)', type: 'slider', min: 50, max: 250, step: 5, defaultValue: 120 }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'vbe', label: 'VBE', unit: 'V', kind: 'measured', precision: 3 },
      { key: 'ib_uA', label: 'IB', unit: 'µA', kind: 'measured', precision: 2 },
      { key: 'vce', label: 'VCE', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'ic_mA', label: 'IC', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'betaDC', label: 'βDC', unit: '', kind: 'calculated', precision: 1 },
      { key: 'hie', label: 'hie', unit: 'Ω', kind: 'calculated', precision: 0 }
    ],
    primaryGraphTitle: 'Recorded CE Characteristic Curve',
    primaryGraphXKey: 'vce',
    primaryGraphYKey: 'ic_mA',
    primaryGraphXLabel: 'Collector-Emitter Voltage VCE (V)',
    primaryGraphYLabel: 'Collector Current IC (mA)',
    defaultConclusion: 'The Common Emitter input and output characteristics were successfully traced. The input curve resembles a forward-biased diode, while the output family clearly demonstrates saturation, linear active amplification with Early-effect slope, and high DC current gain β.',
    vivaQuestions: [
      { id: 'ce-1', category: 'Theory', question: 'Why is the CE configuration the most popular amplifier arrangement?', answer: 'It is the only BJT configuration that delivers both significant voltage gain and significant current gain, resulting in the highest overall power gain.' },
      { id: 'ce-2', category: 'Theory', question: 'What is the phase relationship between input and output voltage in a CE amplifier?', answer: 'They are 180° out of phase (inverting amplifier).' },
      { id: 'ce-3', category: 'Theory', question: 'Explain the Early effect (base-width modulation).', answer: 'Increasing the reverse-biased collector-base voltage widens the depletion region into the base, narrowing the effective neutral base width. This reduces recombination and slightly raises collector current.' },
      { id: 'ce-4', category: 'Regions', question: 'State the junction biasing states for Active, Saturation, and Cut-off regions.', answer: 'Active: BE forward, CB reverse. Saturation: both BE and CB forward. Cut-off: both BE and CB reverse.' },
      { id: 'ce-5', category: 'Equations', question: 'Derive the relation between β and α.', answer: 'Since IE = IB + IC, dividing by IC gives 1/α = 1/β + 1, yielding β = α / (1 − α) and α = β / (β + 1).' },
      { id: 'ce-6', category: 'Equations', question: 'What does the finite upward slope of CE output curves indicate?', answer: 'It indicates finite output resistance (ro = 1/hoe ≈ VA/IC) caused by the Early effect.' },
      { id: 'ce-7', category: 'Apparatus', question: 'Why is base current measured in microamperes while collector current is in milliamperes?', answer: 'Because the base is lightly doped and very thin, only ~1% of injected carriers recombine in the base; IC is typically 50 to 250 times larger than IB.' },
      { id: 'ce-8', category: 'Applications', question: 'In which regions is a BJT operated when used as a digital switch?', answer: 'Cut-off (OFF state, open switch) and Saturation (ON state, closed switch).' },
      { id: 'ce-9', category: 'Theory', question: 'Why does the input characteristic shift slightly to the right as VCE increases?', answer: 'Wider collector-base depletion shrinks effective base width, reducing base recombination current IB for the same VBE.' },
      { id: 'ce-10', category: 'Errors', question: 'What is Q-point stability and why does β vary between devices?', answer: 'Manufacturing tolerances and temperature cause β to spread widely. Voltage-divider biasing stabilizes the Q-point against β drift.' }
    ],
    resources: {
      safetyNotes: ['Verify emitter, base, and collector pinout before connecting supply rails.', 'Limit base current with a high-value series resistor (typically 47 kΩ – 100 kΩ).'],
      commonErrors: ['Swapping collector and emitter leads leads to very low reverse-active gain (β < 5).', 'Reading IB without keeping VCE strictly fixed during input measurements.'],
      troubleshooting: ['If IC stays at zero regardless of VCE, check that VBE ≥ 0.6 V and IB > 0 µA.'],
      applications: ['Audio voltage preamplifiers', 'Logic inverters and relay drivers', 'Oscillator gain blocks'],
      keyTerms: [
        { term: 'Early Voltage (VA)', definition: 'Voltage intercept of extrapolated active-region IC-VCE lines on the negative voltage axis.' },
        { term: 'h-Parameters', definition: 'Hybrid two-port small-signal model parameters (hie, hre, hfe, hoe).' }
      ]
    }
  },
  {
    id: 'bjt-cb',
    number: 4,
    shortTitle: 'CB BJT Characteristics',
    title: 'Common Base (CB) Input-Output Characteristics',
    category: 'Bipolar Junction Transistors',
    duration: '50 min',
    summary: 'Examine low input impedance, near-unity current gain α, and extremely flat high-output-impedance curves of a Common Base transistor.',
    aim: 'To plot the input (IE vs VEB) and output (IC vs VCB) characteristics of a BJT in Common Base configuration and determine αDC and dynamic input resistance.',
    introduction: [
      'In the Common Base (CB) configuration, the base terminal serves as the common reference for both input (emitter-base) and output (collector-base) ports. Input current enters the emitter and output current exits the collector.',
      'Although its current gain α is slightly less than unity, the CB topology excels in high-frequency RF amplifiers due to minimal Miller capacitance and wide bandwidth.'
    ],
    practicalRelevance: 'CB amplifiers are widely used in RF front-end impedance matching, cascode high-frequency amplifier stages, and precision current buffers.',
    objectives: [
      'Obtain CB input characteristics (IE vs VEB) for constant VCB values.',
      'Obtain CB output characteristics (IC vs VCB) for constant emitter currents IE.',
      'Compute αDC = IC / IE and verify its relationship with β.',
      'Measure dynamic input resistance hib and observe the flat high-output-resistance curves.'
    ],
    theoryParagraphs: [
      'Almost all majority carriers injected from the emitter diffuse cleanly across the thin base into the reverse-biased collector, making IC ≈ α·IE where α typically lies between 0.98 and 0.996.',
      'Because emitter current flows across a forward-biased diode junction, the dynamic input resistance hib ≈ VT / IE is very low (tens of ohms), while the output resistance (1/hob) reaches hundreds of kilo-ohms to mega-ohms.'
    ],
    equations: [
      {
        title: 'CB Current Gain (α)',
        formula: 'αDC = IC / IE    |    α = β / (β + 1)',
        description: 'Measures fraction of emitter current successfully collected at the collector.',
        variables: [
          { symbol: 'IC', meaning: 'Collector current', unit: 'mA' },
          { symbol: 'IE', meaning: 'Emitter current', unit: 'mA' },
          { symbol: 'αDC', meaning: 'Common-base DC current gain', unit: '—' }
        ]
      },
      {
        title: 'Dynamic Input Resistance',
        formula: 'hib = ΔVEB / ΔIE ≈ VT / IE',
        description: 'Characteristically low impedance seen looking into the emitter.',
        variables: [{ symbol: 'hib', meaning: 'CB input resistance', unit: 'Ω' }]
      }
    ],
    assumptions: ['Reverse leakage current ICBO is negligible compared to IE in mA range.', 'Constant nominal transistor gain β used to compute α = β/(β+1).'],
    limitations: ['High-frequency transit time and parasitic junction capacitances are omitted from this DC curve tracer.'],
    apparatus: [
      { id: 'bjt', name: 'NPN Transistor', specification: 'BC547 / 2N2222', purpose: 'Active device in Common Base configuration.', quantity: '1' },
      { id: 'ps', name: 'Dual DC Supply', specification: 'VEE & VCC variable rails', purpose: 'Biases emitter-base and collector-base ports independently.', quantity: '1' },
      { id: 'meters', name: 'Milliammeters & Voltmeters', specification: '0–20 mA, 0–20 V DC', purpose: 'Measures IE, IC, VEB, and VCB.', quantity: '4' }
    ],
    procedure: [
      'Select Input Characteristic mode. Fix VCB = 1 V and sweep VEB from 0 V to 0.85 V.',
      'Observe the steep emitter current increase above 0.6 V indicating low input resistance.',
      'Switch to Output Characteristic mode. Set constant IE = 4 mA and sweep VCB from −1 V to +12 V.',
      'Notice how IC drops quickly only when VCB becomes negative (forward-biased CB junction), and remains nearly flat for VCB ≥ 0 V.',
      'Record multiple trials and verify αDC ≈ 0.99 in the Observation Table.'
    ],
    controls: [
      { key: 'mode', label: 'Characteristic Mode', type: 'select', defaultValue: 'output', options: [{ label: 'Output Characteristics (IC vs VCB)', value: 'output' }, { label: 'Input Characteristics (IE vs VEB)', value: 'input' }] },
      { key: 'veb', label: 'Emitter-Base Voltage (VEB)', unit: 'V', type: 'slider', min: 0, max: 0.85, step: 0.01, defaultValue: 0.68 },
      { key: 'vcb', label: 'Collector-Base Voltage (VCB)', unit: 'V', type: 'slider', min: -1, max: 12, step: 0.2, defaultValue: 5 },
      { key: 'iePreset', label: 'Constant Emitter Current (IE)', unit: 'mA', type: 'slider', min: 0, max: 10, step: 0.5, defaultValue: 4 },
      { key: 'beta', label: 'Transistor β', type: 'slider', min: 50, max: 200, step: 5, defaultValue: 100 }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'veb', label: 'VEB', unit: 'V', kind: 'measured', precision: 3 },
      { key: 'ie_mA', label: 'IE', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'vcb', label: 'VCB', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'ic_mA', label: 'IC', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'alphaDC', label: 'αDC', unit: '', kind: 'calculated', precision: 4 },
      { key: 'ri', label: 'Input Res. hib', unit: 'Ω', kind: 'calculated', precision: 1 }
    ],
    primaryGraphTitle: 'Recorded CB Output Curve',
    primaryGraphXKey: 'vcb',
    primaryGraphYKey: 'ic_mA',
    primaryGraphXLabel: 'Collector-Base Voltage VCB (V)',
    primaryGraphYLabel: 'Collector Current IC (mA)',
    defaultConclusion: 'The Common Base characteristics demonstrate a very low dynamic input impedance, near-unity current transfer ratio α ≈ 0.99, and nearly horizontal output curves confirming high output resistance in the active region.',
    vivaQuestions: [
      { id: 'cb-1', category: 'Theory', question: 'Why is the current gain α of a CB transistor always less than 1?', answer: 'Because a small fraction of emitter current (1%–2%) recombines in the base region as IB, leaving IC = IE − IB < IE.' },
      { id: 'cb-2', category: 'Theory', question: 'Why does the CB amplifier excel at high frequencies?', answer: 'The grounded base shields the input from the output, eliminating Miller multiplication of the base-collector capacitance.' },
      { id: 'cb-3', category: 'Theory', question: 'Why does IC remain nonzero even when VCB = 0 V?', answer: 'Because the built-in depletion electric field at the collector-base junction still sweeps diffused minority carriers from the base into the collector.' },
      { id: 'cb-4', category: 'Theory', question: 'At what polarity of VCB does IC drop rapidly to zero?', answer: 'When VCB becomes slightly negative (forward-biasing the CB junction in saturation), opposing carrier collection.' },
      { id: 'cb-5', category: 'Applications', question: 'What is a cascode amplifier?', answer: 'A Common Emitter stage driving a Common Base stage, combining high CE gain with wide CB bandwidth.' },
      { id: 'cb-6', category: 'Equations', question: 'How is CB input impedance hib related to CE input impedance hie?', answer: 'hie ≈ (β + 1) · hib.' },
      { id: 'cb-7', category: 'Theory', question: 'Does a CB amplifier invert the input signal phase?', answer: 'No, input and output voltages are in phase (0° phase shift).' },
      { id: 'cb-8', category: 'Calculations', question: 'If β = 99, what is the value of α?', answer: 'α = 99 / (99 + 1) = 0.99.' },
      { id: 'cb-9', category: 'Apparatus', question: 'Which BJT configuration has the lowest input impedance and highest output impedance?', answer: 'The Common Base (CB) configuration.' },
      { id: 'cb-10', category: 'Applications', question: 'Give two practical uses of CB amplifiers.', answer: 'VHF/UHF radio-frequency preamplifiers and matching low-impedance coaxial sources (50 Ω/75 Ω).' }
    ],
    resources: {
      safetyNotes: ['Keep emitter-base forward bias below 0.9 V with an emitter limiting resistor.'],
      commonErrors: ['Forgetting to explore negative VCB values to observe the true saturation drop-off.'],
      troubleshooting: ['If IE rises uncontrollably, insert or increase the emitter resistor RE.'],
      applications: ['RF front-end matching stages', 'Cascode wideband amplifiers', 'Current-mode signal buffers'],
      keyTerms: [
        { term: 'Alpha (α)', definition: 'Ratio of collector current to emitter current in CB configuration (typically 0.98–0.996).' },
        { term: 'Miller Effect', definition: 'Effective multiplication of input-to-output feedback capacitance in inverting amplifiers.' }
      ]
    }
  },
  {
    id: 'bjt-cc',
    number: 5,
    shortTitle: 'CC BJT Characteristics',
    title: 'Common Collector (CC / Emitter Follower) Characteristics',
    category: 'Bipolar Junction Transistors',
    duration: '50 min',
    summary: 'Analyze the emitter follower buffer: high input impedance, low output impedance, high current gain γ = β + 1, and near-unity voltage gain.',
    aim: 'To obtain the input and output characteristics of a BJT in Common Collector (Emitter Follower) configuration and verify its high current gain γ and near-unity voltage gain.',
    introduction: [
      'In the Common Collector (CC) configuration, the collector terminal is tied to the AC ground/supply reference, the signal enters at the base, and the output is taken across the emitter resistor RE. Because the emitter voltage tracks the base voltage shifted down by VBE, it is universally called an Emitter Follower.',
      'The CC stage acts as an ideal impedance buffer, matching high-impedance signal sources to low-impedance loads with almost zero signal attenuation.'
    ],
    practicalRelevance: 'Used extensively in audio output stages, voltage regulator pass transistors, ADC driver buffers, and multi-stage amplifier impedance matching.',
    objectives: [
      'Plot CC input characteristics (IB vs VBC) at constant emitter-collector voltage VEC.',
      'Plot CC output characteristics (IE vs VEC) for multiple fixed base currents IB.',
      'Calculate DC current gain γ = IE / IB = β + 1.',
      'Evaluate voltage gain Av ≈ 1, high input impedance Zin, and low output impedance Zout.'
    ],
    theoryParagraphs: [
      'Because VBC = VEC − VBE, raising VBC while holding VEC fixed reduces VBE and cuts off base current—giving CC input curves a distinctive downward-sloping shape.',
      'In the output loop, emitter current IE = (1 + β)·IB mirrors the collector family of CE, while load resistance RE appears magnified by (β + 1) at the base input port.'
    ],
    equations: [
      {
        title: 'CC Current & Voltage Gain',
        formula: 'γ = IE / IB = β + 1    |    Av = RE / (RE + re) ≈ 1',
        description: 'Provides high current amplification with non-inverting unity voltage gain.',
        variables: [
          { symbol: 'γ', meaning: 'CC current gain', unit: '—' },
          { symbol: 'Av', meaning: 'Small-signal voltage gain', unit: 'V/V' },
          { symbol: 're', meaning: 'Intrinsic emitter resistance VT/IE', unit: 'Ω' }
        ]
      },
      {
        title: 'Impedance Transformation',
        formula: 'Zin ≈ (β + 1)·(re + RE)    |    Zout ≈ re ∥ RE',
        description: 'Reflects load impedance upward at input and lowers source impedance at output.',
        variables: [
          { symbol: 'Zin', meaning: 'Input impedance', unit: 'Ω' },
          { symbol: 'Zout', meaning: 'Output impedance', unit: 'Ω' }
        ]
      }
    ],
    assumptions: ['Zero source impedance assumed when estimating minimum Zout ≈ re ∥ RE.'],
    limitations: ['DC characteristics model omits AC capacitive coupling roll-off.'],
    apparatus: [
      { id: 'bjt', name: 'NPN Transistor', specification: 'BC547 / 2N2222', purpose: 'Device under test configured as Emitter Follower.', quantity: '1' },
      { id: 're', name: 'Emitter Load Resistor', specification: '1 kΩ, 0.5 W', purpose: 'Establishes output voltage and load current path.', quantity: '1' },
      { id: 'meters', name: 'DC Meters', specification: 'µA, mA, and dual voltmeters', purpose: 'Measures IB, IE, VBC, and VEC.', quantity: '4' }
    ],
    procedure: [
      'Select Input Characteristics mode. Sweep VBC from 3.5 V to 5.2 V while keeping VEC constant.',
      'Note how IB drops as VBC increases because VBE = VEC − VBC shrinks.',
      'Switch to Output Characteristics mode. Set IB = 40 µA and sweep VEC from 0 V to 12 V.',
      'Record multiple trials and verify γ ≈ β + 1, Av ≈ 0.99, and high Zin in Calculations.',
      'Adjust RE to examine its effect on voltage gain Av and input impedance Zin.'
    ],
    controls: [
      { key: 'mode', label: 'Characteristic Mode', type: 'select', defaultValue: 'output', options: [{ label: 'Output Characteristics (IE vs VEC)', value: 'output' }, { label: 'Input Characteristics (IB vs VBC)', value: 'input' }] },
      { key: 'vbc', label: 'Base-Collector Voltage (VBC)', unit: 'V', type: 'slider', min: 3.5, max: 5.2, step: 0.05, defaultValue: 4.3 },
      { key: 'vec', label: 'Emitter-Collector Voltage (VEC)', unit: 'V', type: 'slider', min: 0, max: 12, step: 0.2, defaultValue: 5 },
      { key: 'ibPreset', label: 'Constant Base Current (IB)', unit: 'µA', type: 'slider', min: 0, max: 100, step: 5, defaultValue: 40 },
      { key: 'reLoad', label: 'Emitter Load (RE)', unit: 'Ω', type: 'slider', min: 220, max: 4700, step: 100, defaultValue: 1000 },
      { key: 'beta', label: 'Transistor β', type: 'slider', min: 50, max: 200, step: 5, defaultValue: 100 }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'vbc', label: 'VBC', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'ib_uA', label: 'IB', unit: 'µA', kind: 'measured', precision: 2 },
      { key: 'vec', label: 'VEC', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'ie_mA', label: 'IE', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'gamma', label: 'Gain γ', unit: '', kind: 'calculated', precision: 0 },
      { key: 'av', label: 'Av', unit: 'V/V', kind: 'calculated', precision: 4 }
    ],
    primaryGraphTitle: 'Recorded CC Output Curve',
    primaryGraphXKey: 'vec',
    primaryGraphYKey: 'ie_mA',
    primaryGraphXLabel: 'Emitter-Collector Voltage VEC (V)',
    primaryGraphYLabel: 'Emitter Current IE (mA)',
    defaultConclusion: 'The Common Collector configuration demonstrated high current gain (γ = β + 1), near-unity non-inverting voltage gain, high input impedance, and low output impedance, confirming its effectiveness as an impedance-matching buffer.',
    vivaQuestions: [
      { id: 'cc-1', category: 'Theory', question: 'Why is the Common Collector configuration called an Emitter Follower?', answer: 'Because the output voltage at the emitter follows the input voltage at the base closely in magnitude and phase (shifted only by VBE ≈ 0.7 V).' },
      { id: 'cc-2', category: 'Theory', question: 'Is the voltage gain of an emitter follower ever greater than 1?', answer: 'No; Av = RE / (RE + re), which is always strictly less than 1.' },
      { id: 'cc-3', category: 'Theory', question: 'What is the phase shift between input and output in a CC stage?', answer: '0° (non-inverting).' },
      { id: 'cc-4', category: 'Equations', question: 'How does the CC input curve shape differ from CE and CB?', answer: 'It slopes downward with increasing VBC because VBE = VEC − VBC decreases as VBC rises at constant VEC.' },
      { id: 'cc-5', category: 'Applications', question: 'Why place a CC buffer after a high-gain CE stage?', answer: 'To prevent a low-impedance load (like a speaker) from loading down the high output impedance of the CE stage and collapsing its voltage gain.' },
      { id: 'cc-6', category: 'Equations', question: 'Write the relationship connecting α, β, and γ.', answer: 'γ = β + 1 = 1 / (1 − α).' },
      { id: 'cc-7', category: 'Theory', question: 'What is a Darlington pair?', answer: 'Two emitter followers cascaded together to achieve ultra-high current gain (β1 × β2) and very high input impedance.' },
      { id: 'cc-8', category: 'Safety', question: 'Why is RE essential in an emitter follower?', answer: 'It establishes DC bias current and provides the return path allowing the emitter voltage to follow the base down during negative swings.' },
      { id: 'cc-9', category: 'Calculations', question: 'If β = 100 and RE = 1 kΩ, roughly what is Zin looking into the base?', answer: 'Zin ≈ (101) × 1 kΩ ≈ 101 kΩ (neglecting bias resistors).' },
      { id: 'cc-10', category: 'Applications', question: 'Compare input/output impedances of CE, CB, and CC.', answer: 'CE: moderate/moderate. CB: very low/very high. CC: very high/very low.' }
    ],
    resources: {
      safetyNotes: ['Ensure emitter current stays safely inside transistor ratings when RE is reduced.'],
      commonErrors: ['Assuming Vout equals Vin identically while ignoring the 0.7 V DC VBE offset.'],
      troubleshooting: ['If Av drops unexpectedly, increase RE so RE ≫ re.'],
      applications: ['Impedance-matching unity buffers', 'Linear regulator series-pass stages', 'Class-AB audio driver outputs'],
      keyTerms: [
        { term: 'Emitter Follower', definition: 'Common-collector buffer amplifier whose output voltage tracks its input voltage with near-unity gain.' },
        { term: 'Impedance Matching', definition: 'Bridging high-Z sources to low-Z loads without voltage attenuation.' }
      ]
    }
  }
];
