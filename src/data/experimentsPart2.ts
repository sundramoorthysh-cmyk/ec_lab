import { ExperimentDefinition } from '../types/lab';

export const EXPERIMENTS_PART_2: ExperimentDefinition[] = [
  {
    id: 'jfet',
    number: 6,
    shortTitle: 'JFET Characteristics',
    title: 'JFET Drain & Transfer Characteristics',
    category: 'Field-Effect Transistors',
    duration: '50 min',
    summary: 'Investigate voltage-controlled conduction of an N-channel JFET, Shockley transfer equation, pinch-off voltage VP, and transconductance gm.',
    aim: 'To obtain the drain (ID vs VDS) and transfer (ID vs VGS) characteristics of an N-channel Junction Field-Effect Transistor and determine IDSS, pinch-off voltage VP, gm, rd, and μ.',
    introduction: [
      'The Junction Field-Effect Transistor (JFET) is a unipolar, voltage-controlled semiconductor device in which an electric field produced by a reverse-biased gate-channel junction modulates the width—and thus the resistance—of a conductive semiconductor channel.',
      'Unlike BJTs, JFETs draw virtually zero steady-state gate current, offering exceptionally high input impedance (10⁸ – 10¹¹ Ω) and very low noise figures.'
    ],
    practicalRelevance: 'JFETs are widely employed in high-impedance instrument front ends (oscilloscope probes, pH meters), low-noise microphone preamplifiers, analog switches, and voltage-controlled resistors.',
    objectives: [
      'Plot drain characteristics (ID vs VDS) for multiple reverse gate-source voltages VGS.',
      'Identify the ohmic (linear), pinch-off (saturation), and cut-off regions.',
      'Plot the parabolic Shockley transfer characteristic (ID vs VGS) and find IDSS and VP.',
      'Calculate transconductance gm, dynamic drain resistance rd, and amplification factor μ = gm·rd.'
    ],
    theoryParagraphs: [
      'At VGS = 0 V, drain current reaches its maximum saturation value IDSS once VDS exceeds |VP|. Making VGS increasingly negative widens the depletion walls from both sides until the channel pinches off completely at VGS = VP.',
      'In the pinch-off saturation region, drain current follows Shockley’s square-law equation, yielding a non-linear transconductance gm that peaks at VGS = 0 V.'
    ],
    equations: [
      {
        title: 'Shockley Equation (Saturation)',
        formula: 'ID = IDSS · (1 − VGS / VP)²',
        description: 'Defines parabolic relationship between gate voltage and drain current.',
        variables: [
          { symbol: 'IDSS', meaning: 'Drain-source current with VGS = 0', unit: 'mA' },
          { symbol: 'VP', meaning: 'Pinch-off / cut-off voltage', unit: 'V' },
          { symbol: 'VGS', meaning: 'Reverse gate-source bias', unit: 'V' }
        ]
      },
      {
        title: 'JFET Small-Signal Parameters',
        formula: 'gm = (2·IDSS / |VP|) · (1 − VGS / VP)    |    μ = gm · rd',
        description: 'Relates transconductance, dynamic drain resistance, and open-circuit gain factor.',
        variables: [
          { symbol: 'gm', meaning: 'Mutual transconductance', unit: 'mS' },
          { symbol: 'rd', meaning: 'Dynamic drain resistance', unit: 'kΩ' },
          { symbol: 'μ', meaning: 'Amplification factor', unit: '—' }
        ]
      }
    ],
    assumptions: ['N-channel JFET (BFW10 / 2N5457 class) operated strictly with VGS ≤ 0 V.', 'Channel-length modulation parameter λ = 0.015 V⁻¹.'],
    limitations: ['Gate-source forward conduction beyond +0.5 V and drain-gate breakdown are excluded.'],
    apparatus: [
      { id: 'jfet', name: 'N-Channel JFET', specification: 'BFW10 / 2N5457', purpose: 'Voltage-controlled device under test.', quantity: '1' },
      { id: 'ps', name: 'Dual DC Power Supplies', specification: 'VGG (0 to −5 V) & VDD (0 to 15 V)', purpose: 'Sets reverse gate bias and drain-source voltage.', quantity: '2' },
      { id: 'meters', name: 'Digital Meters', specification: 'Voltmeters & mA meter', purpose: 'Records VGS, VDS, and ID.', quantity: '3' }
    ],
    procedure: [
      'Select Drain Characteristics mode. Set VGS = 0 V and sweep VDS from 0 V to 14 V.',
      'Observe the linear ohmic rise followed by saturation near IDSS = 10 mA.',
      'Repeat observations for VGS = −1 V, −2 V, and −3 V.',
      'Switch to Transfer Characteristics mode (VDS = 6 V). Sweep VGS from 0 V down to −4.5 V.',
      'Record readings and confirm parabolic drop to zero at VGS = VP (−4 V).',
      'Inspect calculated gm, rd, and μ values.'
    ],
    controls: [
      { key: 'mode', label: 'Characteristic Mode', type: 'select', defaultValue: 'drain', options: [{ label: 'Drain Characteristics (ID vs VDS)', value: 'drain' }, { label: 'Transfer Characteristics (ID vs VGS)', value: 'transfer' }] },
      { key: 'vgs', label: 'Gate-Source Voltage (VGS)', unit: 'V', type: 'slider', min: -5, max: 0, step: 0.1, defaultValue: -1 },
      { key: 'vds', label: 'Drain-Source Voltage (VDS)', unit: 'V', type: 'slider', min: 0, max: 14, step: 0.2, defaultValue: 6 },
      { key: 'idss', label: 'IDSS (Zero-Bias Current)', unit: 'mA', type: 'slider', min: 4, max: 18, step: 0.5, defaultValue: 10 },
      { key: 'vp', label: 'Pinch-off Voltage (VP)', unit: 'V', type: 'slider', min: -6, max: -2, step: 0.2, defaultValue: -4 }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'vgs', label: 'VGS', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'vds', label: 'VDS', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'id_mA', label: 'ID', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'gm_mS', label: 'gm', unit: 'mS', kind: 'calculated', precision: 2 },
      { key: 'rd_kOhm', label: 'rd', unit: 'kΩ', kind: 'calculated', precision: 1 },
      { key: 'mu', label: 'μ', unit: '', kind: 'calculated', precision: 1 }
    ],
    primaryGraphTitle: 'Recorded JFET Transfer Characteristic',
    primaryGraphXKey: 'vgs',
    primaryGraphYKey: 'id_mA',
    primaryGraphXLabel: 'Gate-Source Voltage VGS (V)',
    primaryGraphYLabel: 'Drain Current ID (mA)',
    defaultConclusion: 'The N-channel JFET drain and transfer characteristics were plotted and matched Shockley’s square-law model closely. Increasing reverse gate bias narrowed the conducting channel, lowering ID until complete pinch-off at VGS = VP.',
    vivaQuestions: [
      { id: 'jf-1', category: 'Theory', question: 'Why is a JFET termed a unipolar device?', answer: 'Current conduction relies exclusively on one type of majority carrier (electrons in N-channel, holes in P-channel), unlike bipolar BJTs.' },
      { id: 'jf-2', category: 'Theory', question: 'Why must the gate-source junction of a JFET remain reverse biased?', answer: 'Reverse biasing prevents gate current flow, maintaining ultra-high input impedance and allowing the depletion layer to control channel width.' },
      { id: 'jf-3', category: 'Theory', question: 'Define pinch-off voltage VP and IDSS.', answer: 'IDSS is maximum drain current when VGS = 0 V in saturation. VP is the reverse VGS magnitude that reduces drain current to zero.' },
      { id: 'jf-4', category: 'Theory', question: 'Why does drain current NOT drop to zero at pinch-off when VGS = 0?', answer: 'A microscopic high-field conducting filament remains at the drain end, sweeping carriers at a saturated constant rate.' },
      { id: 'jf-5', category: 'Equations', question: 'What is the value of ID when VGS = VP / 2?', answer: 'ID = IDSS · (1 − 0.5)² = 0.25 · IDSS (one quarter of IDSS).' },
      { id: 'jf-6', category: 'Theory', question: 'Which JFET region acts as a voltage-controlled resistor?', answer: 'The Ohmic (triode/linear) region where VDS < |VP + VGS|.' },
      { id: 'jf-7', category: 'Applications', question: 'Give three advantages of JFETs over BJTs.', answer: 'Extremely high input impedance, superior thermal stability (no thermal runaway), and lower low-frequency noise.' },
      { id: 'jf-8', category: 'Theory', question: 'What is the relationship between pinch-off voltage and channel doping?', answer: 'Higher channel doping requires a larger reverse voltage VP to fully deplete the channel.' },
      { id: 'jf-9', category: 'Calculations', question: 'Write the units of transconductance gm.', answer: 'Siemens (S) or millisiemens (mS), equivalent to mA/V (formerly mho).' },
      { id: 'jf-10', category: 'Applications', question: 'Where is a JFET commonly used as an analog circuit element?', answer: 'Constant-current diodes, oscilloscope front-end buffers, RF mixers, and low-noise audio preamplifiers.' }
    ],
    resources: {
      safetyNotes: ['Never forward-bias the gate terminal beyond +0.5 V without a series resistor.'],
      commonErrors: ['Applying positive VGS values when testing an N-channel JFET in depletion mode.'],
      troubleshooting: ['If ID remains zero even at VGS = 0 V, verify Drain and Source polarity and ensure VDS > 0 V.'],
      applications: ['High-impedance probe buffers', 'Low-noise audio front ends', 'Automatic gain control (AGC)'],
      keyTerms: [
        { term: 'IDSS', definition: 'Saturation drain current with gate shorted to source (VGS = 0 V).' },
        { term: 'Transconductance (gm)', definition: 'Sensitivity of drain current to gate-source voltage changes (∂ID/∂VGS).' }
      ]
    }
  },
  {
    id: 'mosfet',
    number: 7,
    shortTitle: 'MOSFET Characteristics',
    title: 'MOSFET Drain & Transfer Characteristics',
    category: 'Field-Effect Transistors',
    duration: '50 min',
    summary: 'Explore Enhancement and Depletion NMOS operation, threshold voltage Vth, overdrive voltage, triode/saturation boundary, and channel-length modulation.',
    aim: 'To plot the drain (ID vs VDS) and transfer (ID vs VGS) characteristics of Enhancement and Depletion mode N-channel MOSFETs and determine threshold voltage Vth and transconductance gm.',
    introduction: [
      'The Metal-Oxide-Semiconductor Field-Effect Transistor (MOSFET) insulates its gate electrode from the semiconductor channel using an ultra-thin silicon dioxide (SiO2) dielectric layer. This yields input impedance exceeding 10¹² Ω and enables ultra-dense digital CMOS integration.',
      'In Enhancement-mode NMOS devices, no channel exists at zero gate bias; a positive VGS exceeding threshold voltage Vth creates an inversion channel. In Depletion-mode devices, a channel is physically diffused at manufacture and conducts at VGS = 0 V.'
    ],
    practicalRelevance: 'MOSFETs are the backbone of modern microprocessors, switching power supplies (buck/boost converters), motor H-bridges, EV inverters, and precision analog CMOS chips.',
    objectives: [
      'Differentiate Enhancement-mode vs Depletion-mode NMOS operation.',
      'Plot drain characteristics across cut-off, triode (linear), and saturation regions.',
      'Plot the transfer characteristic and verify conduction threshold Vth.',
      'Calculate overdrive voltage VOV, transconductance gm, and output resistance ro.'
    ],
    theoryParagraphs: [
      'Once VGS > Vth, the overdrive voltage VOV = VGS − Vth determines whether the device conducts in triode (VDS < VOV) or saturation (VDS ≥ VOV).',
      'Channel-length modulation λ accounts for the effective shortening of the inversion channel as VDS increases beyond pinch-off, giving saturation curves a gentle positive slope and finite output resistance ro ≈ 1/(λ·ID).'
    ],
    equations: [
      {
        title: 'MOSFET Square-Law Equations',
        formula: 'Triode: ID = kn[VOV·VDS − VDS²/2](1+λVDS)   |   Sat: ID = ½kn·VOV²·(1+λVDS)',
        description: 'Governs current across linear and saturation operating regimes.',
        variables: [
          { symbol: 'kn', meaning: 'Process transconductance parameter µnCox(W/L)', unit: 'mA/V²' },
          { symbol: 'VOV', meaning: 'Overdrive voltage (VGS − Vth)', unit: 'V' },
          { symbol: 'λ', meaning: 'Channel-length modulation factor', unit: 'V⁻¹' }
        ]
      }
    ],
    assumptions: ['Long-channel Shichman-Hodges square-law model with λ = 0.02 V⁻¹.'],
    limitations: ['Subthreshold leakage, velocity saturation, and body effect are omitted.'],
    apparatus: [
      { id: 'mos', name: 'N-Channel MOSFET', specification: '2N7000 / IRF540 (E-NMOS)', purpose: 'Insulated-gate device under test.', quantity: '1' },
      { id: 'ps', name: 'Dual Variable DC Supply', specification: '0–15 V dual rail', purpose: 'Biases gate-source and drain-source terminals.', quantity: '1' },
      { id: 'meters', name: 'Digital Voltmeters & Ammeter', specification: 'High-Z input DMMs', purpose: 'Measures VGS, VDS, and ID.', quantity: '3' }
    ],
    procedure: [
      'Select Enhancement NMOS mode. Set VGS = 1.5 V (below Vth = 2 V) and verify ID = 0 mA (Cut-off).',
      'Raise VGS to 4 V and sweep VDS from 0 V to 12 V, noting the boundary at VDS = VOV = 2 V.',
      'Record readings across both Triode and Saturation regions.',
      'Switch to Transfer Characteristic mode and sweep VGS from 0 V to 7 V to visualize the quadratic turn-on above Vth.',
      'Toggle to Depletion mode to confirm conduction exists even at VGS = 0 V.'
    ],
    controls: [
      { key: 'mode', label: 'Characteristic Mode', type: 'select', defaultValue: 'drain', options: [{ label: 'Drain Characteristics (ID vs VDS)', value: 'drain' }, { label: 'Transfer Characteristics (ID vs VGS)', value: 'transfer' }] },
      { key: 'mosType', label: 'MOSFET Type', type: 'select', defaultValue: 'enhancement', options: [{ label: 'Enhancement NMOS', value: 'enhancement' }, { label: 'Depletion NMOS', value: 'depletion' }] },
      { key: 'vgs', label: 'Gate-Source Voltage (VGS)', unit: 'V', type: 'slider', min: -4, max: 7, step: 0.1, defaultValue: 4 },
      { key: 'vds', label: 'Drain-Source Voltage (VDS)', unit: 'V', type: 'slider', min: 0, max: 12, step: 0.2, defaultValue: 6 },
      { key: 'vth', label: 'Threshold Voltage (Vth, E-MOS)', unit: 'V', type: 'slider', min: 1, max: 3.5, step: 0.1, defaultValue: 2 },
      { key: 'kn', label: 'Device Constant (kn)', unit: 'mA/V²', type: 'slider', min: 0.5, max: 3, step: 0.1, defaultValue: 1.5 }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'mosType', label: 'Type', unit: '', kind: 'mode' },
      { key: 'vgs', label: 'VGS', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'vds', label: 'VDS', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'id_mA', label: 'ID', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'gm_mS', label: 'gm', unit: 'mS', kind: 'calculated', precision: 2 },
      { key: 'rds_kOhm', label: 'ro', unit: 'kΩ', kind: 'calculated', precision: 1 }
    ],
    primaryGraphTitle: 'Recorded MOSFET Transfer Characteristic',
    primaryGraphXKey: 'vgs',
    primaryGraphYKey: 'id_mA',
    primaryGraphXLabel: 'Gate-Source Voltage VGS (V)',
    primaryGraphYLabel: 'Drain Current ID (mA)',
    defaultConclusion: 'The Enhancement and Depletion NMOS drain and transfer characteristics were verified. In Enhancement mode, conduction began strictly above Vth and followed the expected triode-to-saturation transition determined by VOV = VGS − Vth.',
    vivaQuestions: [
      { id: 'ms-1', category: 'Theory', question: 'Why is the input impedance of a MOSFET vastly higher than a JFET?', answer: 'The MOSFET gate is physically insulated from the channel by a thin SiO2 dielectric oxide layer, blocking DC gate leakage completely.' },
      { id: 'ms-2', category: 'Theory', question: 'Distinguish between Enhancement-mode and Depletion-mode MOSFETs.', answer: 'Enhancement MOSFETs are normally OFF at VGS = 0 V and require |VGS| > |Vth| to form a channel. Depletion MOSFETs have a pre-built channel and conduct at VGS = 0 V.' },
      { id: 'ms-3', category: 'Safety', question: 'Why are discrete MOSFETs sensitive to Electrostatic Discharge (ESD)?', answer: 'The ultra-thin gate oxide dielectric (nanometers thick) can easily suffer irreversible dielectric breakdown from static voltages of just a few tens of volts.' },
      { id: 'ms-4', category: 'Equations', question: 'What defines the boundary between triode and saturation regions?', answer: 'VDS(sat) = VGS − Vth = VOV.' },
      { id: 'ms-5', category: 'Theory', question: 'What causes channel-length modulation?', answer: 'As VDS rises past VOV, the pinch-off point recedes slightly toward the source, shortening effective channel length L and slowly increasing ID.' },
      { id: 'ms-6', category: 'Applications', question: 'Why do power MOSFETs dominate high-frequency switching supplies over BJTs?', answer: 'Fast majority-carrier switching (no minority-carrier storage delay), low gate drive power, and positive RDS(on) temperature coefficient preventing thermal runaway.' },
      { id: 'ms-7', category: 'Theory', question: 'What is the body terminal in a 4-terminal MOSFET?', answer: 'The silicon substrate wafer; connecting it to a different potential than the source shifts Vth (body effect).' },
      { id: 'ms-8', category: 'Applications', question: 'What is CMOS?', answer: 'Complementary MOS pairs an NMOS and PMOS transistor so static power consumption during steady logic states is nearly zero.' },
      { id: 'ms-9', category: 'Calculations', question: 'What is RDS(on)?', answer: 'The low drain-to-source channel resistance when a power MOSFET is driven strongly into the triode (deep ON) region.' },
      { id: 'ms-10', category: 'Theory', question: 'Why does a power MOSFET have an intrinsic body diode?', answer: 'The PN junction formed between the p-type substrate (tied to source) and n-type drain creates a built-in antiparallel diode.' }
    ],
    resources: {
      safetyNotes: ['Observe ESD grounding precautions when handling discrete MOSFET packages.'],
      commonErrors: ['Leaving the insulated gate floating causes erratic triggering from stray electric fields.'],
      troubleshooting: ['Always include a high-value gate pull-down resistor (e.g., 10 kΩ) to reference the gate safely.'],
      applications: ['CMOS digital logic ICs', 'DC-DC buck/boost converters', 'Motor H-bridge inverters'],
      keyTerms: [
        { term: 'Threshold Voltage (Vth)', definition: 'Minimum gate-source voltage required to establish a conductive inversion layer.' },
        { term: 'Overdrive Voltage (VOV)', definition: 'Excess gate voltage above threshold (VGS − Vth).' }
      ]
    }
  },
  {
    id: 'scr',
    number: 8,
    shortTitle: 'SCR Characteristics',
    title: 'Silicon Controlled Rectifier (SCR) Characteristics',
    category: 'Power Semiconductor Devices',
    duration: '50 min',
    summary: 'Trace forward blocking, gate-controlled breakover VBO, regenerative latching conduction, holding current IH, and reverse blocking of a thyristor.',
    aim: 'To plot the V-I characteristics of a Silicon Controlled Rectifier (SCR) for different gate currents IG and determine its breakover voltage VBO, latching current IL, and holding current IH.',
    introduction: [
      'A Silicon Controlled Rectifier (SCR / Thyristor) is a four-layer, three-junction (P-N-P-N) bistable power switching device with Anode, Cathode, and Gate terminals. Unlike a standard diode, it blocks forward voltage until either forward breakover VBO is exceeded or a small gate trigger pulse is applied.',
      'Once triggered ON, regenerative feedback latches the SCR into low-voltage conduction. Removing the gate signal does NOT turn it off—anode current must be forced below the holding current IH to recover forward blocking.'
    ],
    practicalRelevance: 'SCRs handle kilowatts to megawatts in AC phase-angle motor drives, controlled rectifiers, light dimmers, battery chargers, HVDC converter stations, and crowbar overvoltage protection.',
    objectives: [
      'Identify the three operating modes: forward blocking, forward conduction, and reverse blocking.',
      'Demonstrate how increasing gate current IG lowers the forward breakover voltage VBO.',
      'Measure holding current IH and understand its distinction from latching current IL.',
      'Verify that once latched ON, the gate loses turn-off control.'
    ],
    theoryParagraphs: [
      'The two-transistor analogy models the PNPN structure as tightly coupled PNP and NPN transistors. Anode current follows IA = ICBO / [1 − (α1 + α2)]. When a gate pulse pushes (α1 + α2) toward unity, current rises regeneratively and the SCR snaps back to a low on-state drop (~0.9–1.5 V).',
      'Turn-on requires IA to exceed the latching current IL; once ON, it stays conducting as long as IA remains above the smaller holding current IH.'
    ],
    equations: [
      {
        title: 'Two-Transistor Regenerative Model',
        formula: 'IA = ICBO / [ 1 − (α1 + α2) ]',
        description: 'Shows regenerative turn-on condition when loop gain α1 + α2 → 1.',
        variables: [
          { symbol: 'IA', meaning: 'Anode current', unit: 'A' },
          { symbol: 'α1, α2', meaning: 'Current gains of internal PNP and NPN halves', unit: '—' }
        ]
      },
      {
        title: 'Gate-Dependent Breakover',
        formula: 'VBO(IG) ≈ VBO0 · e^(−0.22 · IG)',
        description: 'Empirical approximation showing reduced breakover voltage with higher gate drive.',
        variables: [
          { symbol: 'VBO', meaning: 'Forward breakover voltage', unit: 'V' },
          { symbol: 'IG', meaning: 'Gate trigger current', unit: 'mA' }
        ]
      }
    ],
    assumptions: ['Typical small-signal lab SCR (TYN612 / 2N1595 class) with scaled breakover VBO0 = 28 V for classroom safety.'],
    limitations: ['Thermal dv/dt false triggering and dynamic turn-off recovery time tq are not modeled.'],
    apparatus: [
      { id: 'scr', name: 'Silicon Controlled Rectifier', specification: '2N1595 / TYN612 class', purpose: 'Four-layer PNPN thyristor under test.', quantity: '1' },
      { id: 'ps', name: 'Anode & Gate DC Supplies', specification: 'VAA (0–35 V), VGG (0–10 V)', purpose: 'Supplies anode bias and independent gate trigger current.', quantity: '2' },
      { id: 'rl', name: 'Load Resistor', specification: '120 Ω, 5 W wirewound', purpose: 'Limits latched on-state anode current.', quantity: '1' }
    ],
    procedure: [
      'Set IG = 0 mA in Forward Mode. Sweep Anode Supply from 0 V to 25 V; confirm SCR remains in Forward Blocking.',
      'Increase Anode Voltage past 28 V (VBO) or increase Gate Current IG to 4 mA and click Trigger Gate Pulse.',
      'Observe the abrupt snapback to VAK ≈ 1.1 V and high latched IA.',
      'Toggle off the Gate trigger and verify SCR stays latched as long as IA ≥ IH.',
      'Lower Anode Supply until IA drops below IH (~10 mA) to witness natural commutation turn-off.',
      'Switch to Reverse Mode to observe Reverse Blocking up to breakdown.'
    ],
    controls: [
      { key: 'mode', label: 'Operating Mode', type: 'select', defaultValue: 'forward', options: [{ label: 'Forward Mode (Blocking / ON)', value: 'forward' }, { label: 'Reverse Blocking Mode', value: 'reverse' }] },
      { key: 'anodeVoltage', label: 'Anode Supply Voltage', unit: 'V', type: 'slider', min: 0, max: 36, step: 0.5, defaultValue: 12 },
      { key: 'gateCurrent', label: 'Gate Trigger Current (IG)', unit: 'mA', type: 'slider', min: 0, max: 12, step: 0.5, defaultValue: 0 },
      { key: 'loadResistor', label: 'Anode Load Resistor (RL)', unit: 'Ω', type: 'slider', min: 50, max: 1500, step: 20, defaultValue: 120 },
      { key: 'latched', label: 'Gate Trigger Pulse Applied', type: 'toggle', defaultValue: false, description: 'Latch SCR ON manually when IG > 0 or VAK ≥ VBO.' }
    ],
    columns: [
      { key: 'mode', label: 'Mode', unit: '', kind: 'mode' },
      { key: 'ig_mA', label: 'IG', unit: 'mA', kind: 'measured', precision: 1 },
      { key: 'vak', label: 'VAK', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'ia_mA', label: 'IA', unit: 'mA', kind: 'measured', precision: 2 },
      { key: 'vbo', label: 'VBO', unit: 'V', kind: 'calculated', precision: 1 },
      { key: 'ih_mA', label: 'IH', unit: 'mA', kind: 'calculated', precision: 1 },
      { key: 'il_mA', label: 'IL', unit: 'mA', kind: 'calculated', precision: 1 }
    ],
    primaryGraphTitle: 'Recorded SCR Voltage-Current Points',
    primaryGraphXKey: 'vak',
    primaryGraphYKey: 'ia_mA',
    primaryGraphXLabel: 'Anode-Cathode Voltage VAK (V)',
    primaryGraphYLabel: 'Anode Current IA (mA)',
    defaultConclusion: 'The V-I characteristics of the SCR clearly confirmed forward blocking, reverse blocking, and low-resistance forward conduction. Increasing gate current reduced the required forward breakover voltage VBO, and the SCR remained latched until IA fell below holding current IH.',
    vivaQuestions: [
      { id: 'sc-1', category: 'Theory', question: 'Define Latching Current (IL) and Holding Current (IH).', answer: 'IL is the minimum anode current needed to keep the SCR ON right after turn-on when the gate pulse is removed. IH is the lower minimum current below which an already-ON SCR turns off.' },
      { id: 'sc-2', category: 'Theory', question: 'Which is larger: Latching Current or Holding Current?', answer: 'Latching current IL is always greater than Holding current IH (typically IL ≈ 1.5 to 2.5 × IH).' },
      { id: 'sc-3', category: 'Theory', question: 'Can you turn off an ordinary SCR by removing or reversing the gate current?', answer: 'No. Once latched, regenerative feedback keeps all three junctions forward biased regardless of the gate terminal.' },
      { id: 'sc-4', category: 'Theory', question: 'How many layers and PN junctions does an SCR have?', answer: 'Four semiconductor layers (P-N-P-N) and three PN junctions (J1, J2, J3).' },
      { id: 'sc-5', category: 'Theory', question: 'Which junction is reverse biased during Forward Blocking?', answer: 'The middle junction J2.' },
      { id: 'sc-6', category: 'Theory', question: 'Which junctions are reverse biased during Reverse Blocking?', answer: 'The outer junctions J1 and J3.' },
      { id: 'sc-7', category: 'Theory', question: 'Name three methods used to trigger an SCR ON.', answer: 'Gate triggering (preferred), forward voltage breakover, dv/dt triggering, thermal triggering, and light triggering (LASCR).' },
      { id: 'sc-8', category: 'Safety', question: 'Why is a snubber (RC) circuit connected across an SCR?', answer: 'To limit the rate of voltage rise (dv/dt) and prevent false accidental turn-on.' },
      { id: 'sc-9', category: 'Applications', question: 'What is a TRIAC compared to an SCR?', answer: 'A TRIAC is essentially two antiparallel SCRs in one package, allowing bidirectional AC phase control.' },
      { id: 'sc-10', category: 'Applications', question: 'List common industrial uses of SCRs.', answer: 'Controlled rectifiers, AC motor speed drives, battery chargers, HVDC converters, and crowbar overvoltage protection.' }
    ],
    resources: {
      safetyNotes: ['Always include a series load resistor RL before latching the SCR to prevent short-circuit current.'],
      commonErrors: ['Confusing latching current IL (turn-on) with holding current IH (turn-off).'],
      troubleshooting: ['If SCR refuses to turn off after setting IG = 0, reduce the anode supply until IA drops below IH.'],
      applications: ['Phase-controlled AC dimmers', 'DC motor speed controllers', 'Crowbar protection circuits'],
      keyTerms: [
        { term: 'Holding Current (IH)', definition: 'Minimum anode current required to maintain conduction once triggered.' },
        { term: 'Breakover Voltage (VBO)', definition: 'Forward anode-cathode voltage above which an SCR triggers into conduction.' }
      ]
    }
  },
  {
    id: 'clipper-clamper',
    number: 9,
    shortTitle: 'Clipper & Clamper',
    title: 'Diode Clipper and Clamper Circuits',
    category: 'Wave Shaping Circuits',
    duration: '50 min',
    summary: 'Shape sinusoidal waveforms with live dual-trace oscilloscope views across 8 clipper and clamper topologies plus transfer curves.',
    aim: 'To design, simulate, and observe the input/output waveforms and transfer characteristics of series, shunt, biased, and dual diode clippers and positive/negative clampers.',
    introduction: [
      'Wave-shaping circuits alter the amplitude profile or DC baseline of periodic electrical signals using nonlinear components (diodes) and energy storage elements (capacitors).',
      'Clippers (limiters) slice off portions of an input waveform exceeding a set threshold voltage without shifting the baseline. Clampers (DC restorers) use a capacitor and diode to shift the entire waveform vertically so its positive or negative peak locks to a target DC reference.'
    ],
    practicalRelevance: 'Clippers protect op-amp/ADC inputs from voltage spikes and synthesize square/trapezoidal waves. Clampers restore DC baselines in analog video receivers, radar pulses, and voltage doubler circuits.',
    objectives: [
      'Observe and compare dual-trace CH1 (Vin) vs CH2 (Vout) waveforms on a virtual oscilloscope.',
      'Differentiate series, shunt, biased, and dual clipper output characteristics.',
      'Demonstrate positive, negative, and biased clamper DC level shifting.',
      'Plot transfer characteristics (Vout vs Vin) and quantify peak-to-peak swing and DC offset.'
    ],
    theoryParagraphs: [
      'In a shunt biased clipper, a silicon diode (VD ≈ 0.7 V) placed in series with reference battery Vref conducts whenever Vin exceeds Vref + VD, clamping Vout flat while letting lower voltages pass cleanly with unity slope.',
      'In a clamper, the RC time constant must satisfy RC ≫ T (typically ≥ 10·T) so the capacitor charges rapidly during the diode forward pulse and discharges negligibly between peaks, shifting Vout by roughly ±(Vm − VD).'
    ],
    equations: [
      {
        title: 'Biased Shunt Clipper Limit',
        formula: 'Vclip = ±(Vref + VD)',
        description: 'Maximum voltage passed before the shunt diode conducts and clamps.',
        variables: [
          { symbol: 'Vref', meaning: 'Bias reference voltage', unit: 'V' },
          { symbol: 'VD', meaning: 'Diode forward knee drop (0.7 V Si / 0.3 V Ge)', unit: 'V' }
        ]
      },
      {
        title: 'Ideal Clamper Time Constant Rule',
        formula: 'τ = R · C ≫ T    (typically ≥ 5·T to 10·T)',
        description: 'Ensures capacitor retains charge across each full signal period.',
        variables: [
          { symbol: 'T', meaning: 'Input wave period (1/f)', unit: 's' },
          { symbol: 'Vout', meaning: 'Vin ± (Vm − VD)', unit: 'V' }
        ]
      }
    ],
    assumptions: ['Steady-state clamper condition assumed (capacitor fully charged with RC ≫ T).'],
    limitations: ['Capacitor tilt/droop due to finite load resistor R is neglected in the steady-state envelope view.'],
    apparatus: [
      { id: 'fg', name: 'Function Generator', specification: 'Sine wave, 0–15 Vpk, 1 kHz', purpose: 'Supplies periodic AC test waveform.', quantity: '1' },
      { id: 'cro', name: 'Dual-Trace Oscilloscope', specification: 'CH1 (Vin) & CH2 (Vout)', purpose: 'Displays real-time input vs shaped output waveforms.', quantity: '1' },
      { id: 'kit', name: 'Diode, Capacitor & Bias Kit', specification: '1N4007, 10 µF, 10 kΩ, DC ref', purpose: 'Constructs series/shunt clippers and clampers.', quantity: '1' }
    ],
    procedure: [
      'Select Shunt Positive Clipper with Vm = 10 Vpk and Vref = 3 V.',
      'Observe the flattened upper crest at +3.7 V (+Vref + 0.7 V Si drop) on the CH2 oscilloscope trace.',
      'Change Diode Model to Ideal (0 V) and Germanium (0.3 V) to observe knee-drop shifts.',
      'Switch to Dual Clipper to see symmetrical square-ish limiting.',
      'Select Positive Clamper and Negative Clamper; verify peak-to-peak swing stays 20 Vp-p while DC shift moves to ±9.3 V.',
      'Record multiple configurations to compare Vp-p and DC average in the Observation Table.'
    ],
    controls: [
      {
        key: 'topology',
        label: 'Circuit Topology',
        type: 'select',
        defaultValue: 'shunt-pos-clipper',
        options: [
          { label: 'Series Positive Clipper', value: 'series-pos-clipper' },
          { label: 'Series Negative Clipper', value: 'series-neg-clipper' },
          { label: 'Shunt Positive Biased Clipper', value: 'shunt-pos-clipper' },
          { label: 'Shunt Negative Biased Clipper', value: 'shunt-neg-clipper' },
          { label: 'Dual Symmetric Clipper', value: 'dual-clipper' },
          { label: 'Positive Clamper', value: 'pos-clamper' },
          { label: 'Negative Clamper', value: 'neg-clamper' },
          { label: 'Biased Positive Clamper', value: 'biased-pos-clamper' }
        ]
      },
      { key: 'diodeType', label: 'Diode Model', type: 'select', defaultValue: 'Si', options: [{ label: 'Silicon (0.7 V)', value: 'Si' }, { label: 'Germanium (0.3 V)', value: 'Ge' }, { label: 'Ideal (0.0 V)', value: 'Ideal' }] },
      { key: 'inputPeak', label: 'Input Peak Voltage (Vm)', unit: 'V', type: 'slider', min: 2, max: 15, step: 0.5, defaultValue: 10 },
      { key: 'refVoltage', label: 'Reference Bias (Vref)', unit: 'V', type: 'slider', min: 0, max: 8, step: 0.5, defaultValue: 3 },
      { key: 'frequency', label: 'Signal Frequency', unit: 'Hz', type: 'slider', min: 200, max: 5000, step: 100, defaultValue: 1000 }
    ],
    columns: [
      { key: 'topology', label: 'Topology', unit: '', kind: 'mode' },
      { key: 'vm', label: 'Vm', unit: 'V', kind: 'measured', precision: 1 },
      { key: 'vRef', label: 'Vref', unit: 'V', kind: 'measured', precision: 1 },
      { key: 'vMaxOut', label: 'Vmax Out', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'vMinOut', label: 'Vmin Out', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'vppOut', label: 'Vout p-p', unit: 'V', kind: 'calculated', precision: 2 },
      { key: 'vDcShift', label: 'DC Avg', unit: 'V', kind: 'calculated', precision: 2 }
    ],
    primaryGraphTitle: 'Clipper & Clamper Output Comparison',
    primaryGraphXKey: 'vRef',
    primaryGraphYKey: 'vMaxOut',
    primaryGraphXLabel: 'Reference Voltage Vref (V)',
    primaryGraphYLabel: 'Output Peak Vmax (V)',
    defaultConclusion: 'All clipper and clamper circuits operated as predicted. Clippers limited signal excursions beyond ±(Vref + VD) while clampers preserved the full input peak-to-peak swing and added a predictable DC level shift.',
    vivaQuestions: [
      { id: 'cc-q1', category: 'Theory', question: 'What is the fundamental difference between a clipper and a clamper?', answer: 'A clipper removes (slices) part of the input waveform amplitude; a clamper shifts the entire waveform vertically without changing its peak-to-peak shape.' },
      { id: 'cc-q2', category: 'Theory', question: 'Which passive energy-storage component is mandatory in a clamper?', answer: 'A capacitor (paired with a diode and load resistor).' },
      { id: 'cc-q3', category: 'Equations', question: 'What condition must the RC time constant satisfy for proper clamping?', answer: 'RC must be much greater than the period T of the input waveform (RC ≥ 5T–10T) to prevent capacitor droop.' },
      { id: 'cc-q4', category: 'Theory', question: 'Why is a clamper also called a DC restorer?', answer: 'When an AC-coupled amplifier strips out the DC baseline of a pulse train, a clamper restores the peak to a fixed DC reference voltage.' },
      { id: 'cc-q5', category: 'Theory', question: 'Why is the output of a practical silicon positive clipper at +0.7 V instead of 0 V?', answer: 'Because a conducting silicon PN diode requires approximately 0.7 V across its terminals.' },
      { id: 'cc-q6', category: 'Theory', question: 'What happens if the diode orientation is reversed in a positive clamper?', answer: 'It transforms into a negative clamper, shifting the waveform downward so its positive peak clamps near +VD.' },
      { id: 'cc-q7', category: 'Applications', question: 'How can a dual clipper convert a sine wave into an approximate square wave?', answer: 'By applying a large-amplitude sine wave into a symmetric low-threshold dual clipper so both peaks slice flat near zero crossing.' },
      { id: 'cc-q8', category: 'Applications', question: 'Name two applications of clippers in instrumentation.', answer: 'ADC input overvoltage protection and transient noise-spike suppression.' },
      { id: 'cc-q9', category: 'Equations', question: 'For a positive clamper fed with ±10 V sine wave and Si diode, what are Vmax and Vmin?', answer: 'Vmin ≈ −0.7 V and Vmax ≈ +19.3 V, preserving 20 Vp-p.' },
      { id: 'cc-q10', category: 'Apparatus', question: 'Why must the oscilloscope channel be set to DC coupling when viewing clampers?', answer: 'AC coupling inserts a series capacitor that removes the exact DC shift generated by the clamper.' }
    ],
    resources: {
      safetyNotes: ['Verify diode orientation and electrolytic capacitor polarity on biased clampers.'],
      commonErrors: ['Leaving oscilloscope on AC coupling makes clamper outputs appear unshifted!'],
      troubleshooting: ['If clamped output tilts steeply downward, increase capacitor C or load resistance R.'],
      applications: ['Input ESD/surge protection', 'Analog TV DC restoration', 'Voltage multiplier stages'],
      keyTerms: [
        { term: 'Clipper', definition: 'Wave-shaping circuit that limits signal amplitude above/below a threshold.' },
        { term: 'Clamper', definition: 'DC restorer circuit shifting waveform baseline without distorting peak-to-peak amplitude.' }
      ]
    }
  },
  {
    id: 'rectifier',
    number: 10,
    shortTitle: 'Rectifier Circuits',
    title: 'Rectifier — Half-Wave & Full-Wave Rectifier',
    category: 'Power Conversion Circuits',
    duration: '60 min',
    summary: 'Compare Half-Wave, Center-Tapped Full-Wave, and Bridge rectifiers with and without capacitive filters; compute ripple factor, efficiency, and PIV.',
    aim: 'To construct and analyze Half-Wave, Center-Tapped Full-Wave, and Bridge rectifiers with and without a shunt capacitor filter, and measure VDC, VRMS, ripple factor γ, and rectification efficiency η.',
    introduction: [
      'Almost all electronic equipment operates on regulated DC power, while utility grids supply sinusoidal AC. Rectifiers use PN junction diodes to convert bidirectional AC into unidirectional pulsating DC.',
      'A Half-Wave rectifier passes only one half-cycle (high ripple γ = 1.21, low efficiency 40.6%). Full-Wave Center-Tapped and Bridge rectifiers utilize both half-cycles (γ = 0.482, efficiency 81.2%). Adding a shunt capacitor filter smooths pulsations into nearly flat DC.'
    ],
    practicalRelevance: 'Rectifiers serve as the primary front-end AC-DC conversion stage inside smartphone chargers, laptop adapters, desktop ATX power supplies, solar inverters, and industrial DC drives.',
    objectives: [
      'Compare waveforms of Half-Wave, Center-Tapped Full-Wave, and Bridge rectifiers.',
      'Measure VDC, VRMS, IDC, Form Factor, Peak Factor, and Peak Inverse Voltage (PIV).',
      'Verify theoretical ripple factors (1.21 for HWR vs 0.482 for FWR) and efficiencies (40.6% vs 81.2%).',
      'Observe the dramatic reduction in ripple factor when adding a shunt capacitive filter C.'
    ],
    theoryParagraphs: [
      'In a Bridge rectifier, two diodes conduct in series during each half-cycle, incurring a 2·VD (~1.4 V) voltage drop but eliminating the bulky center-tapped transformer and halving the diode PIV requirement compared to a center-tapped topology.',
      'Adding a parallel filter capacitor C charges during peaks and discharges exponentially through RL between peaks, lowering ripple factor to γ ≈ 1 / (2√3 · f_r · RL · C), where ripple frequency f_r = 2f for full-wave rectification.'
    ],
    equations: [
      {
        title: 'Unfiltered Rectifier Outputs',
        formula: 'HWR: VDC = Vm/π, VRMS = Vm/2    |    FWR: VDC = 2Vm/π, VRMS = Vm/√2',
        description: 'Analytical average and RMS load voltages neglecting tiny forward resistance.',
        variables: [
          { symbol: 'Vm', meaning: 'Peak output voltage after diode drop', unit: 'V' },
          { symbol: 'γ', meaning: 'Ripple factor √((VRMS/VDC)² − 1)', unit: '—' }
        ]
      },
      {
        title: 'Capacitor-Filter Ripple Factor',
        formula: 'γ ≈ 1 / (2√3 · fr · RL · C)',
        description: 'Approximation for lightly loaded capacitor-input filters (fr = f HWR, 2f FWR).',
        variables: [
          { symbol: 'fr', meaning: 'Fundamental ripple frequency', unit: 'Hz' },
          { symbol: 'RL', meaning: 'Load resistance', unit: 'Ω' },
          { symbol: 'C', meaning: 'Filter capacitance', unit: 'F' }
        ]
      }
    ],
    assumptions: ['Silicon diode drop VD = 0.7 V per conducting diode; ideal sinusoidal transformer secondary.'],
    limitations: ['Transformer winding resistance, core losses, and diode surge charging currents are omitted.'],
    apparatus: [
      { id: 'xfmr', name: 'Step-Down Transformer', specification: '230 V / 12-0-12 V AC, 1 A', purpose: 'Steps down mains AC safely and provides center-tap.', quantity: '1' },
      { id: 'diodes', name: 'Power Diodes', specification: '4 × 1N4007 (1000 V, 1 A)', purpose: 'Constructs HWR, Center-Tapped, or Bridge rectifier.', quantity: '4' },
      { id: 'cap', name: 'Filter Capacitor', specification: '100 µF – 2200 µF electrolytic', purpose: 'Smooths pulsating DC by storing energy between peaks.', quantity: '1' },
      { id: 'rl', name: 'Load Resistor', specification: '100 Ω – 5 kΩ power resistor', purpose: 'Draws DC load current from rectifier output.', quantity: '1' }
    ],
    procedure: [
      'Select Half-Wave Rectifier with Filter OFF and record VDC, VRMS, γ (~1.21), and efficiency (~39–41%).',
      'Switch to Center-Tapped Full-Wave Rectifier. Note ripple drops to 0.482 and PIV doubles to 2·Vm.',
      'Switch to Bridge Rectifier. Compare PIV (= Vm) and 1.4 V diode drop penalty.',
      'Enable the Shunt Capacitor Filter (470 µF) and observe the nearly flat green/teal output trace on the oscilloscope.',
      'Vary capacitor value from 100 µF to 2200 µF and observe ripple factor decreasing inversely with C.'
    ],
    controls: [
      { key: 'topology', label: 'Rectifier Topology', type: 'select', defaultValue: 'bridge', options: [{ label: 'Half-Wave Rectifier', value: 'half-wave' }, { label: 'Center-Tapped Full-Wave', value: 'center-tapped' }, { label: 'Bridge Full-Wave Rectifier', value: 'bridge' }] },
      { key: 'secondaryVrms', label: 'Secondary AC Voltage (Vrms)', unit: 'V', type: 'slider', min: 6, max: 24, step: 1, defaultValue: 12 },
      { key: 'frequency', label: 'AC Line Frequency', unit: 'Hz', type: 'select', defaultValue: '50', options: [{ label: '50 Hz (India / Europe)', value: '50' }, { label: '60 Hz (North America)', value: '60' }] },
      { key: 'loadResistor', label: 'Load Resistor (RL)', unit: 'Ω', type: 'slider', min: 100, max: 5000, step: 100, defaultValue: 1000 },
      { key: 'filterEnabled', label: 'Shunt Capacitor Filter', type: 'toggle', defaultValue: true },
      { key: 'filterCap', label: 'Filter Capacitance (C)', unit: 'µF', type: 'slider', min: 47, max: 2200, step: 47, defaultValue: 470 }
    ],
    columns: [
      { key: 'topology', label: 'Topology', unit: '', kind: 'mode' },
      { key: 'filter', label: 'Filter', unit: '', kind: 'mode' },
      { key: 'vmOut', label: 'Vm(out)', unit: 'V', kind: 'calculated', precision: 2 },
      { key: 'vDc', label: 'VDC', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'vRms', label: 'VRMS', unit: 'V', kind: 'measured', precision: 2 },
      { key: 'iDc_mA', label: 'IDC', unit: 'mA', kind: 'calculated', precision: 2 },
      { key: 'rippleFactor', label: 'Ripple γ', unit: '', kind: 'calculated', precision: 3 },
      { key: 'efficiency', label: 'Eff. η', unit: '%', kind: 'calculated', precision: 1 },
      { key: 'piv', label: 'PIV', unit: 'V', kind: 'calculated', precision: 2 }
    ],
    primaryGraphTitle: 'Rectifier Comparison — DC Output Voltage',
    primaryGraphXKey: 'topology',
    primaryGraphYKey: 'vDc',
    primaryGraphXLabel: 'Rectifier Topology',
    primaryGraphYLabel: 'DC Output Voltage VDC (V)',
    defaultConclusion: 'The Half-Wave, Center-Tapped Full-Wave, and Bridge rectifiers were evaluated. Full-wave circuits doubled DC output and cut ripple factor from 1.21 to 0.482 compared to half-wave. Adding a shunt capacitor filter further reduced ripple drastically and raised DC level close to Vm.',
    vivaQuestions: [
      { id: 'rf-1', category: 'Equations', question: 'State the theoretical ripple factor and maximum efficiency of HWR and FWR.', answer: 'Half-Wave: γ = 1.21, ηmax = 40.6%. Full-Wave (unfiltered): γ = 0.482, ηmax = 81.2%.' },
      { id: 'rf-2', category: 'Theory', question: 'Compare Peak Inverse Voltage (PIV) of Center-Tapped vs Bridge rectifiers.', answer: 'Center-Tapped requires PIV = 2·Vm per diode, whereas Bridge requires only PIV = Vm per diode (half the voltage rating).' },
      { id: 'rf-3', category: 'Theory', question: 'Why is the ripple frequency doubled in a Full-Wave rectifier?', answer: 'Both positive and negative AC half-cycles produce unidirectional output pulses, creating two pulses per input AC cycle (fr = 2f).' },
      { id: 'rf-4', category: 'Theory', question: 'What is the main advantage of a Bridge rectifier over a Center-Tapped rectifier?', answer: 'No center-tapped transformer is required, PIV is halved, and Transformer Utilization Factor (TUF = 0.812 vs 0.693) is higher.' },
      { id: 'rf-5', category: 'Theory', question: 'What is the main disadvantage of a Bridge rectifier?', answer: 'Four diodes are used, and two conduct in series per half-cycle, doubling the forward diode drop to ~1.4 V (slightly lowering efficiency at low voltages).' },
      { id: 'rf-6', category: 'Theory', question: 'Define Form Factor and Peak Factor.', answer: 'Form Factor = VRMS / VDC. Peak Factor (Crest Factor) = Vm / VRMS.' },
      { id: 'rf-7', category: 'Safety', question: 'Why must electrolytic filter capacitors be connected with exact polarity?', answer: 'Reverse biasing an electrolytic capacitor destroys its thin oxide dielectric, risking overheating, leakage, or rupture.' },
      { id: 'rf-8', category: 'Theory', question: 'What happens to ripple factor if filter capacitance C or load resistance RL is doubled?', answer: 'Because γ ≈ 1/(2√3·fr·RL·C), doubling either C or RL cuts the ripple factor approximately in half.' },
      { id: 'rf-9', category: 'Equations', question: 'What is the Transformer Utilization Factor (TUF) of a Half-Wave rectifier?', answer: 'TUF = 0.287 (very poor utilization due to DC saturation of the secondary winding).' },
      { id: 'rf-10', category: 'Apparatus', question: 'Why is a bleeder resistor often placed in parallel with the filter capacitor?', answer: 'To safely discharge stored lethal charge when power is removed and improve light-load voltage regulation.' }
    ],
    resources: {
      safetyNotes: ['Always verify electrolytic capacitor polarity and voltage rating (> 1.5× Vm) before powering on.'],
      commonErrors: ['Confusing transformer RMS rating with peak amplitude Vm = √2 × Vrms.', 'Placing one bridge diode backwards, short-circuiting the secondary transformer winding.'],
      troubleshooting: ['If Bridge output looks like Half-Wave, one of the four diodes is open-circuited or incorrectly oriented.'],
      applications: ['AC-DC power adapters', 'Battery chargers', 'Linear bench power supplies'],
      keyTerms: [
        { term: 'Ripple Factor (γ)', definition: 'Ratio of RMS AC ripple component to average DC component in rectified output.' },
        { term: 'PIV', definition: 'Maximum reverse voltage experienced by a non-conducting rectifier diode.' }
      ]
    }
  }
];
