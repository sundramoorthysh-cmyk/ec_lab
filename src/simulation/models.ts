import { ExperimentId, SimulationOutput } from '../types/lab';

export type ParamMap = Record<string, number | string | boolean>;

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));
const round = (val: number, dp = 3) => {
  if (!Number.isFinite(val)) return 0;
  const f = Math.pow(10, dp);
  return Math.round(val * f) / f;
};

/**
 * Helper: Solve PN diode current given applied voltage Vd across junction (with small series resistance RS)
 * using damped Newton-Raphson for numerical stability.
 */
function solveDiodeCurrent(
  vApplied: number,
  Is: number,
  n: number,
  Vt: number,
  Rs: number
): { vd: number; id: number } {
  if (vApplied <= 0) {
    // Reverse bias leakage (negligible Rs drop)
    const expArg = Math.max(-50, vApplied / (n * Vt));
    const id = Is * (Math.exp(expArg) - 1);
    return { vd: vApplied, id };
  }
  // Solve f(id) = id - Is * (exp((vApplied - id * Rs) / (n * Vt)) - 1) = 0
  let id = Math.max(0, vApplied / (Rs + 1000));
  for (let i = 0; i < 35; i++) {
    const vd = vApplied - id * Rs;
    const expArg = Math.min(38, vd / (n * Vt));
    const e = Math.exp(expArg);
    const f = id - Is * (e - 1);
    const df = 1 + (Is * Rs / (n * Vt)) * e;
    const step = f / df;
    id -= step;
    if (id < 0) id = 0;
    if (Math.abs(step) < 1e-12) break;
  }
  const vd = vApplied - id * Rs;
  return { vd, id };
}

function getDiodeMaterialParams(material: string, tempC: number) {
  const T = tempC + 273.15;
  const k = 1.380649e-23;
  const q = 1.60217663e-19;
  const Vt = (k * T) / q;
  // Base parameters at 300 K
  const T0 = 300;
  let Is0 = 1e-9;
  let n = 1.65;
  let Eg = 1.12;
  let cutIn = 0.65;
  let vbr = 75;
  if (material === 'Ge') {
    Is0 = 2e-6;
    n = 1.3;
    Eg = 0.67;
    cutIn = 0.25;
    vbr = 45;
  } else if (material === 'GaAs') {
    Is0 = 1e-14;
    n = 1.9;
    Eg = 1.42;
    cutIn = 1.15;
    vbr = 90;
  }
  // Temperature scaling for reverse saturation current
  const Is = Is0 * Math.pow(T / T0, 3) * Math.exp((-Eg * q / (k * n)) * (1 / T - 1 / T0));
  return { Vt, Is, n, cutIn, vbr, T };
}

// ============================================================
// 1. PN JUNCTION DIODE
// ============================================================
function simPnDiode(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'forward');
  const material = String(p.material ?? 'Si');
  const tempC = Number(p.temperature ?? 27);
  const rs = Math.max(10, Number(p.seriesResistor ?? 100));
  const vSupply = Number(p.supplyVoltage ?? (mode === 'forward' ? 1.2 : 10));

  const { Vt, Is, n, cutIn, vbr } = getDiodeMaterialParams(material, tempC);

  let vd = 0;
  let id_mA = 0;
  let stateLabel = 'Thermal Equilibrium';
  let stateDetail = 'Zero applied bias; depletion barrier at built-in potential.';
  let stateTone: SimulationOutput['operatingState']['tone'] = 'nominal';

  if (mode === 'forward') {
    const solved = solveDiodeCurrent(vSupply, Is, n, Vt, rs);
    vd = solved.vd;
    id_mA = solved.id * 1000;
    if (vSupply < 0.05) {
      stateLabel = 'Equilibrium';
      stateDetail = 'No external forward bias applied.';
      stateTone = 'nominal';
    } else if (vd < cutIn * 0.85) {
      stateLabel = 'Sub-threshold (Depleted)';
      stateDetail = `Applied voltage below knee voltage (${cutIn.toFixed(2)} V); majority carriers face barrier.`;
      stateTone = 'cutoff';
    } else {
      stateLabel = 'Forward Conducting';
      stateDetail = `Barrier lowered; exponential carrier injection above ${cutIn.toFixed(2)} V knee.`;
      stateTone = 'active';
    }
  } else {
    // Reverse bias: vSupply is positive magnitude of reverse voltage
    vd = -vSupply;
    const leakage_uA = Is * 1e6 * (1 + vSupply * 0.03);
    if (vSupply >= vbr) {
      const excess_mA = ((vSupply - vbr) / rs) * 1000;
      id_mA = -(leakage_uA / 1000 + excess_mA);
      vd = -(vbr + Math.min(2, excess_mA * 0.02));
      stateLabel = 'Reverse Breakdown';
      stateDetail = `Exceeds breakdown voltage (${vbr} V); high avalanche current limited only by series resistor.`;
      stateTone = 'warning';
    } else {
      id_mA = -leakage_uA / 1000;
      stateLabel = 'Reverse Blocking';
      stateDetail = 'Widened depletion layer blocks majority carriers; only minority leakage flows.';
      stateTone = 'cutoff';
    }
  }

  const rStatic = Math.abs(id_mA) > 1e-4 ? Math.abs(vd / (id_mA / 1000)) : 0;
  const rDynamic = mode === 'forward' && id_mA > 0.01 ? (n * Vt) / (id_mA / 1000) : 1e6;
  const power_mW = Math.abs(vd * id_mA);

  // Build curve
  const data: Record<string, number | string>[] = [];
  if (mode === 'forward') {
    for (let vs = 0; vs <= 10.001; vs += 0.25) {
      const s = solveDiodeCurrent(vs, Is, n, Vt, rs);
      data.push({
        vd: round(s.vd, 3),
        id_mA: round(s.id * 1000, 3),
      });
    }
    // Refine knee region with fine supply steps
    const refined: Record<string, number>[] = [];
    for (let vdPt = 0; vdPt <= Math.min(1.4, cutIn + 0.35); vdPt += 0.025) {
      const e = Math.exp(Math.min(35, vdPt / (n * Vt)));
      const idVal = Is * (e - 1) * 1000;
      if (idVal <= 120) {
        refined.push({ vd: round(vdPt, 3), id_mA: round(idVal, 4) });
      }
    }
    data.length = 0;
    refined.forEach((pt) => data.push(pt));
  } else {
    const maxV = Math.max(25, Math.ceil(vbr * 1.15));
    for (let vr = 0; vr <= maxV; vr += maxV / 40) {
      let cur_uA = Is * 1e6 * (1 + vr * 0.03);
      if (vr >= vbr) {
        cur_uA += ((vr - vbr) / rs) * 1e6 * 0.02;
      }
      data.push({
        vd: round(vr, 2),
        id_uA: round(cur_uA, 2),
      });
    }
  }

  return {
    meters: [
      { label: 'Diode Voltage (VD)', value: vd.toFixed(3), unit: 'V', tone: 'navy' },
      {
        label: mode === 'forward' ? 'Forward Current (IF)' : 'Reverse Current (IR)',
        value: mode === 'forward' ? id_mA.toFixed(3) : Math.abs(id_mA * 1000).toFixed(2),
        unit: mode === 'forward' ? 'mA' : 'µA',
        tone: 'teal',
      },
      {
        label: 'Static Resistance (RDC)',
        value: rStatic > 99999 ? (rStatic / 1e6).toFixed(2) : rStatic.toFixed(1),
        unit: rStatic > 99999 ? 'MΩ' : 'Ω',
        tone: 'default',
      },
      {
        label: 'Dynamic Resistance (rd)',
        value: rDynamic > 99999 ? '>100k' : rDynamic.toFixed(2),
        unit: 'Ω',
        tone: 'amber',
      },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'forward' ? 'Forward' : 'Reverse',
      material,
      vd: round(vd, 3),
      id_mA: round(id_mA, 4),
      rStatic: round(Math.min(rStatic, 9999999), 1),
      rDynamic: round(Math.min(rDynamic, 9999999), 2),
      power_mW: round(power_mW, 3),
    },
    calculations: [
      {
        label: 'Thermal Voltage',
        equation: 'VT = k·T / q',
        substitution: `(1.381×10⁻²³ × ${(tempC + 273.15).toFixed(2)}) / 1.602×10⁻¹⁹`,
        result: (Vt * 1000).toFixed(2),
        unit: 'mV',
      },
      {
        label: 'Static (DC) Resistance',
        equation: 'RDC = |VD / ID|',
        substitution: `|${vd.toFixed(3)} V / ${Math.abs(id_mA).toFixed(4)} mA|`,
        result: rStatic > 99999 ? (rStatic / 1000).toFixed(1) : rStatic.toFixed(2),
        unit: rStatic > 99999 ? 'kΩ' : 'Ω',
      },
      {
        label: 'Dynamic (AC) Resistance',
        equation: 'rd = η·VT / ID',
        substitution: `(${n} × ${(Vt * 1000).toFixed(2)} mV) / ${Math.abs(id_mA).toFixed(4)} mA`,
        result: mode === 'forward' && id_mA > 0.01 ? rDynamic.toFixed(2) : 'Very High',
        unit: mode === 'forward' && id_mA > 0.01 ? 'Ω' : '',
        note: 'Valid under forward conduction where exp(VD / ηVT) ≫ 1.',
      },
      {
        label: 'Power Dissipation',
        equation: 'PD = |VD × ID|',
        substitution: `${Math.abs(vd).toFixed(3)} V × ${Math.abs(id_mA).toFixed(4)} mA`,
        result: power_mW.toFixed(3),
        unit: 'mW',
      },
    ],
    liveChart: {
      title: mode === 'forward' ? `Forward V-I Curve (${material}, ${tempC}°C)` : `Reverse Leakage & Breakdown (${material})`,
      subtitle: mode === 'forward' ? 'Shockley exponential model with series resistor limiting' : 'Reverse bias magnitude vs leakage current',
      xKey: 'vd',
      xLabel: mode === 'forward' ? 'Forward Voltage VD (V)' : 'Reverse Voltage VR (V)',
      yLabel: mode === 'forward' ? 'Forward Current IF (mA)' : 'Reverse Current IR (µA)',
      data,
      series: [
        {
          key: mode === 'forward' ? 'id_mA' : 'id_uA',
          label: mode === 'forward' ? 'IF (mA)' : 'IR (µA)',
          color: mode === 'forward' ? '#0D9488' : '#0F2942',
        },
      ],
      referencePoint:
        mode === 'forward'
          ? { x: round(vd, 3), y: round(id_mA, 4), label: 'Operating Pt' }
          : { x: round(vSupply, 2), y: round(Math.abs(id_mA * 1000), 2), label: 'Operating Pt' },
    },
  };
}

// ============================================================
// 2. ZENER DIODE & VOLTAGE REGULATOR
// ============================================================
function simZener(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'regulator-line');
  const vzNom = Number(p.vzNominal ?? 6.2);
  const rz = Number(p.zenerImpedance ?? 12);
  const vin = Number(p.inputVoltage ?? 12);
  const rs = Math.max(10, Number(p.seriesResistor ?? 220));
  const rl = Math.max(50, Number(p.loadResistor ?? 1000));
  const pzMax = 500; // mW typical 0.5W Zener

  let vout = 0;
  let iz_mA = 0;
  let il_mA = 0;
  let is_mA = 0;
  let stateLabel = 'Regulating';
  let stateDetail = '';
  let stateTone: SimulationOutput['operatingState']['tone'] = 'active';

  const calcRegulator = (vInVal: number, rLVal: number) => {
    const vTh = vInVal * (rLVal / (rs + rLVal));
    if (vTh < vzNom) {
      // Zener OFF (cut-off)
      const iLoad = (vInVal / (rs + rLVal)) * 1000;
      return { vOut: vTh, iZ: 0, iL: iLoad, iS: iLoad, regulating: false };
    }
    // Zener ON: node equation (vIn - vOut)/rs = (vOut - vzNom)/rz + vOut/rL
    const gSum = 1 / rs + 1 / rz + 1 / rLVal;
    const vOut = (vInVal / rs + vzNom / rz) / gSum;
    const iS = ((vInVal - vOut) / rs) * 1000;
    const iL = (vOut / rLVal) * 1000;
    const iZ = Math.max(0, iS - iL);
    return { vOut, iZ, iL, iS, regulating: true };
  };

  if (mode === 'vi-char') {
    const vApplied = vin; // reuse slider 0..15 V magnitude in reverse bias
    const knee = vzNom;
    if (vApplied < knee - 0.15) {
      vout = vApplied;
      iz_mA = 0.005 * (vApplied / knee);
      stateLabel = 'Reverse Blocking';
      stateDetail = 'Below Zener breakdown voltage; minimal leakage current flows.';
      stateTone = 'cutoff';
    } else {
      // With series resistor RS limiting
      const iCalc = Math.max(0, (vApplied - knee) / (rs + rz));
      iz_mA = iCalc * 1000;
      vout = knee + iCalc * rz;
      stateLabel = 'Zener Breakdown Region';
      stateDetail = `Voltage tightly clamped near ${vzNom.toFixed(1)} V as reverse current rises sharply.`;
      stateTone = 'active';
    }
    is_mA = iz_mA;
    il_mA = 0;
  } else {
    const res = calcRegulator(vin, rl);
    vout = res.vOut;
    iz_mA = res.iZ;
    il_mA = res.iL;
    is_mA = res.iS;
    const pz = vout * iz_mA;
    if (!res.regulating) {
      stateLabel = 'Unregulated (Zener OFF)';
      stateDetail = `Thevenin voltage (${res.vOut.toFixed(2)} V) is below VZ (${vzNom.toFixed(1)} V); increase Vin or RL.`;
      stateTone = 'cutoff';
    } else if (pz > pzMax) {
      stateLabel = 'Power Rating Exceeded';
      stateDetail = `Zener dissipation ${pz.toFixed(1)} mW exceeds ${pzMax} mW rating! Increase RS.`;
      stateTone = 'warning';
    } else {
      stateLabel = 'Voltage Regulated (Zener ON)';
      stateDetail = `Output held near ${vzNom.toFixed(1)} V with Iz = ${iz_mA.toFixed(2)} mA.`;
      stateTone = 'active';
    }
  }

  const pz_mW = vout * iz_mA;
  const lineRegPercent =
    mode === 'regulator-line'
      ? Math.abs(((calcRegulator(vin + 1, rl).vOut - calcRegulator(Math.max(1, vin - 1), rl).vOut) / 2) * 100)
      : 0;
  const vNoLoad = calcRegulator(vin, 1e7).vOut;
  const loadRegPercent =
    mode === 'regulator-load' && vout > 0.01 ? ((vNoLoad - vout) / vout) * 100 : 0;

  const data: Record<string, number | string>[] = [];
  if (mode === 'vi-char') {
    const maxV = Math.max(10, vzNom + 6);
    for (let v = 0; v <= maxV; v += maxV / 40) {
      let iz = 0.005 * (v / vzNom);
      if (v >= vzNom) iz = ((v - vzNom) / (rs + rz)) * 1000;
      const vZ = v >= vzNom ? vzNom + (iz / 1000) * rz : v;
      data.push({ xVal: round(vZ, 2), yVal: round(iz, 2) });
    }
  } else if (mode === 'regulator-line') {
    for (let vi = 0; vi <= 20; vi += 0.5) {
      const r = calcRegulator(vi, rl);
      data.push({ xVal: round(vi, 2), vOut: round(r.vOut, 3), iZ: round(r.iZ, 2) });
    }
  } else {
    for (let rLoad = 100; rLoad <= 3000; rLoad += 100) {
      const r = calcRegulator(vin, rLoad);
      data.push({ xVal: rLoad, vOut: round(r.vOut, 3), iL: round(r.iL, 2) });
    }
  }

  return {
    meters: [
      { label: mode === 'vi-char' ? 'Zener Voltage (VZ)' : 'Output Voltage (Vout)', value: vout.toFixed(3), unit: 'V', tone: 'navy' },
      { label: 'Zener Current (IZ)', value: iz_mA.toFixed(2), unit: 'mA', tone: 'teal' },
      { label: mode === 'vi-char' ? 'Series Current (IS)' : 'Load Current (IL)', value: (mode === 'vi-char' ? is_mA : il_mA).toFixed(2), unit: 'mA', tone: 'default' },
      { label: 'Zener Power (PZ)', value: pz_mW.toFixed(1), unit: 'mW', tone: pz_mW > pzMax ? 'red' : 'amber' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'vi-char' ? 'V-I Char' : mode === 'regulator-line' ? 'Line Reg' : 'Load Reg',
      vin: round(vin, 2),
      rl: round(rl, 0),
      vout: round(vout, 3),
      iz_mA: round(iz_mA, 2),
      il_mA: round(il_mA, 2),
      is_mA: round(is_mA, 2),
      pz_mW: round(pz_mW, 1),
    },
    calculations: [
      {
        label: 'Source Current',
        equation: 'IS = (Vin − Vout) / RS',
        substitution: mode === 'vi-char' ? `(${vin.toFixed(2)} − ${vout.toFixed(2)}) / ${rs}` : `(${vin.toFixed(2)} − ${vout.toFixed(2)}) / ${rs}`,
        result: is_mA.toFixed(2),
        unit: 'mA',
      },
      {
        label: 'Zener Current',
        equation: 'IZ = IS − IL',
        substitution: `${is_mA.toFixed(2)} mA − ${il_mA.toFixed(2)} mA`,
        result: iz_mA.toFixed(2),
        unit: 'mA',
      },
      {
        label: 'Zener Power Dissipation',
        equation: 'PZ = Vout × IZ',
        substitution: `${vout.toFixed(3)} V × ${iz_mA.toFixed(2)} mA`,
        result: pz_mW.toFixed(1),
        unit: 'mW',
        note: pz_mW > pzMax ? 'Exceeds 500 mW safe limit!' : 'Within 500 mW rated limit.',
      },
      mode === 'regulator-load'
        ? {
            label: 'Load Regulation',
            equation: '% Load Reg = [(VNL − VFL) / VFL] × 100',
            substitution: `[(${vNoLoad.toFixed(3)} − ${vout.toFixed(3)}) / ${vout.toFixed(3)}] × 100`,
            result: loadRegPercent.toFixed(2),
            unit: '%',
          }
        : {
            label: 'Line Regulation Sensitivity',
            equation: 'LR = ΔVout / ΔVin',
            substitution: `Evaluated around Vin = ${vin.toFixed(1)} V`,
            result: (lineRegPercent / 100).toFixed(4),
            unit: 'V/V',
          },
    ],
    liveChart: {
      title:
        mode === 'vi-char'
          ? `Zener Reverse V-I Curve (VZ = ${vzNom.toFixed(1)} V)`
          : mode === 'regulator-line'
          ? `Line Regulation Curve (RL = ${rl} Ω)`
          : `Load Regulation Curve (Vin = ${vin.toFixed(1)} V)`,
      subtitle: mode === 'vi-char' ? 'Sharp breakdown knee holds voltage nearly constant' : 'Constant output plateau indicates active Zener regulation',
      xKey: 'xVal',
      xLabel: mode === 'vi-char' ? 'Reverse Voltage VZ (V)' : mode === 'regulator-line' ? 'Input Voltage Vin (V)' : 'Load Resistance RL (Ω)',
      yLabel: mode === 'vi-char' ? 'Zener Current IZ (mA)' : 'Output Voltage Vout (V)',
      data,
      series: [
        {
          key: mode === 'vi-char' ? 'yVal' : 'vOut',
          label: mode === 'vi-char' ? 'IZ (mA)' : 'Vout (V)',
          color: '#0D9488',
        },
      ],
      referencePoint:
        mode === 'vi-char'
          ? { x: round(vout, 2), y: round(iz_mA, 2), label: 'Op Pt' }
          : mode === 'regulator-line'
          ? { x: round(vin, 2), y: round(vout, 3), label: 'Op Pt' }
          : { x: rl, y: round(vout, 3), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 3. COMMON EMITTER (CE) BJT
// ============================================================
function simBjtCE(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'output');
  const betaNom = Number(p.beta ?? 120);
  const vbe = Number(p.vbe ?? 0.7);
  const vce = Number(p.vce ?? 5);
  const ibPreset_uA = Number(p.ibPreset ?? 40);
  const vA = 80; // Early voltage

  // Input characteristic: IB as function of VBE and VCE
  const calcIb_uA = (vbeVal: number, vceVal: number) => {
    const Is_b = 3.5e-14;
    const Vt = 0.02585;
    const earlyShift = 1 - 0.004 * Math.min(20, vceVal);
    const val = (Is_b * (Math.exp(Math.min(32, vbeVal / (1.05 * Vt))) - 1)) * 1e6 * earlyShift;
    return clamp(val, 0, 500);
  };

  // Output characteristic: IC(VCE, IB)
  const calcIc_mA = (vceVal: number, ib_uA: number) => {
    if (ib_uA <= 0.1) return 0.002 * (1 + vceVal / vA);
    const satFactor = Math.tanh(vceVal / 0.28);
    const earlyFactor = 1 + vceVal / vA;
    return (ib_uA / 1000) * betaNom * satFactor * earlyFactor;
  };

  const ib_uA = mode === 'input' ? calcIb_uA(vbe, vce) : ibPreset_uA;
  const ic_mA = calcIc_mA(vce, ib_uA);
  const betaDC = ib_uA > 0.2 ? (ic_mA * 1000) / ib_uA : 0;
  const hfe = betaNom * (1 + vce / vA);
  const hie = ib_uA > 0.5 ? (0.026 * betaNom) / (ic_mA / 1000 + 1e-6) : 50000;
  const hoe_uS = ((ic_mA / 1000) / (vA + vce)) * 1e6;

  let stateLabel = 'Active Region';
  let stateDetail = 'Base-Emitter forward biased, Collector-Base reverse biased; linear current amplification.';
  let stateTone: SimulationOutput['operatingState']['tone'] = 'active';
  if (ib_uA < 1) {
    stateLabel = 'Cut-off Region';
    stateDetail = 'Base current near zero; transistor acts like an open switch.';
    stateTone = 'cutoff';
  } else if (vce < 0.35) {
    stateLabel = 'Saturation Region';
    stateDetail = 'Both junctions forward biased; IC rises steeply with VCE before flattening.';
    stateTone = 'warning';
  }

  const data: Record<string, number | string>[] = [];
  let series = [];
  if (mode === 'input') {
    for (let v = 0; v <= 0.9; v += 0.025) {
      data.push({
        xVal: round(v, 3),
        ib_2v: round(calcIb_uA(v, 2), 2),
        ib_10v: round(calcIb_uA(v, 10), 2),
      });
    }
    series = [
      { key: 'ib_2v', label: 'VCE = 2 V', color: '#0D9488' },
      { key: 'ib_10v', label: 'VCE = 10 V', color: '#0F2942', dashed: true },
    ];
  } else {
    const ibLevels = [20, 40, 60, 80];
    for (let vc = 0; vc <= 12; vc += 0.4) {
      data.push({
        xVal: round(vc, 2),
        ib20: round(calcIc_mA(vc, 20), 2),
        ib40: round(calcIc_mA(vc, 40), 2),
        ib60: round(calcIc_mA(vc, 60), 2),
        ib80: round(calcIc_mA(vc, 80), 2),
      });
    }
    series = [
      { key: 'ib20', label: 'IB = 20 µA', color: '#64748B' },
      { key: 'ib40', label: 'IB = 40 µA', color: '#0D9488' },
      { key: 'ib60', label: 'IB = 60 µA', color: '#0F2942' },
      { key: 'ib80', label: 'IB = 80 µA', color: '#D97706' },
    ];
    void ibLevels;
  }

  return {
    meters: [
      { label: 'Base Current (IB)', value: ib_uA.toFixed(1), unit: 'µA', tone: 'teal' },
      { label: 'Collector Current (IC)', value: ic_mA.toFixed(2), unit: 'mA', tone: 'navy' },
      { label: 'Current Gain (βDC)', value: betaDC.toFixed(1), unit: '', tone: 'default' },
      { label: 'Output Cond. (hoe)', value: hoe_uS.toFixed(1), unit: 'µS', tone: 'amber' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'input' ? 'Input' : 'Output',
      vbe: round(vbe, 3),
      ib_uA: round(ib_uA, 2),
      vce: round(vce, 2),
      ic_mA: round(ic_mA, 2),
      betaDC: round(betaDC, 1),
      hie: round(Math.min(hie, 99999), 0),
    },
    calculations: [
      {
        label: 'DC Current Gain',
        equation: 'βDC = IC / IB',
        substitution: `${ic_mA.toFixed(2)} mA / ${ib_uA.toFixed(1)} µA`,
        result: betaDC.toFixed(1),
        unit: '',
      },
      {
        label: 'Input Impedance (hie)',
        equation: 'hie ≈ β · VT / IC',
        substitution: `(${betaNom} × 26 mV) / ${ic_mA.toFixed(2)} mA`,
        result: Math.min(hie, 99999).toFixed(0),
        unit: 'Ω',
      },
      {
        label: 'Small-Signal Gain (hfe)',
        equation: 'hfe = β0 · (1 + VCE / VA)',
        substitution: `${betaNom} × (1 + ${vce.toFixed(1)} / ${vA})`,
        result: hfe.toFixed(1),
        unit: '',
      },
      {
        label: 'Output Admittance (hoe)',
        equation: 'hoe ≈ IC / (VA + VCE)',
        substitution: `${ic_mA.toFixed(2)} mA / (${vA} + ${vce.toFixed(1)}) V`,
        result: hoe_uS.toFixed(2),
        unit: 'µS',
      },
    ],
    liveChart: {
      title: mode === 'input' ? 'CE Input Characteristics (IB vs VBE)' : 'CE Output Characteristics (IC vs VCE)',
      subtitle: mode === 'input' ? 'Base-emitter junction behaves as a silicon diode shifted slightly by VCE' : 'Family of collector curves showing saturation knee and Early slope',
      xKey: 'xVal',
      xLabel: mode === 'input' ? 'Base-Emitter Voltage VBE (V)' : 'Collector-Emitter Voltage VCE (V)',
      yLabel: mode === 'input' ? 'Base Current IB (µA)' : 'Collector Current IC (mA)',
      data,
      series,
      referencePoint:
        mode === 'input'
          ? { x: round(vbe, 3), y: round(ib_uA, 2), label: 'Op Pt' }
          : { x: round(vce, 2), y: round(ic_mA, 2), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 4. COMMON BASE (CB) BJT
// ============================================================
function simBjtCB(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'output');
  const beta = Number(p.beta ?? 100);
  const alphaNom = beta / (beta + 1);
  const veb = Number(p.veb ?? 0.68);
  const vcb = Number(p.vcb ?? 5);
  const iePreset = Number(p.iePreset ?? 4);
  const vA = 90;

  const calcIe_mA = (vebVal: number, vcbVal: number) => {
    const Is_e = 1.2e-12;
    const Vt = 0.02585;
    const earlyShift = 1 + 0.01 * Math.min(15, vcbVal);
    return clamp(Is_e * (Math.exp(Math.min(30, vebVal / (1.05 * Vt))) - 1) * 1000 * earlyShift, 0, 20);
  };

  const calcIc_mA = (vcbVal: number, ieVal: number) => {
    if (vcbVal < -0.7) return 0;
    const knee = vcbVal < 0 ? Math.max(0, (vcbVal + 0.7) / 0.7) : 1;
    return alphaNom * ieVal * knee * (1 + Math.max(0, vcbVal) / (vA * 3));
  };

  const ie_mA = mode === 'input' ? calcIe_mA(veb, vcb) : iePreset;
  const ic_mA = calcIc_mA(vcb, ie_mA);
  const ib_mA = Math.max(0, ie_mA - ic_mA);
  const alphaDC = ie_mA > 0.05 ? ic_mA / ie_mA : 0;
  const ri = ie_mA > 0.05 ? 26 / ie_mA : 10000;
  const ro_kOhm = ie_mA > 0.05 ? (vA * 3 + Math.max(0, vcb)) / ic_mA : 1000;

  let stateLabel = 'Active Region';
  let stateDetail = 'Emitter-Base forward biased, Collector-Base reverse biased; IC ≈ α·IE.';
  let stateTone: SimulationOutput['operatingState']['tone'] = 'active';
  if (ie_mA < 0.05) {
    stateLabel = 'Cut-off Region';
    stateDetail = 'Emitter current negligible; transistor blocked.';
    stateTone = 'cutoff';
  } else if (vcb < 0) {
    stateLabel = 'Saturation Region';
    stateDetail = 'Collector-Base junction becomes forward biased; IC falls sharply.';
    stateTone = 'warning';
  }

  const data: Record<string, number | string>[] = [];
  let series = [];
  if (mode === 'input') {
    for (let v = 0; v <= 0.85; v += 0.025) {
      data.push({
        xVal: round(v, 3),
        ie_1v: round(calcIe_mA(v, 1), 2),
        ie_8v: round(calcIe_mA(v, 8), 2),
      });
    }
    series = [
      { key: 'ie_1v', label: 'VCB = 1 V', color: '#0D9488' },
      { key: 'ie_8v', label: 'VCB = 8 V', color: '#0F2942', dashed: true },
    ];
  } else {
    for (let vc = -1; vc <= 12; vc += 0.4) {
      data.push({
        xVal: round(vc, 2),
        ie2: round(calcIc_mA(vc, 2), 2),
        ie4: round(calcIc_mA(vc, 4), 2),
        ie6: round(calcIc_mA(vc, 6), 2),
        ie8: round(calcIc_mA(vc, 8), 2),
      });
    }
    series = [
      { key: 'ie2', label: 'IE = 2 mA', color: '#64748B' },
      { key: 'ie4', label: 'IE = 4 mA', color: '#0D9488' },
      { key: 'ie6', label: 'IE = 6 mA', color: '#0F2942' },
      { key: 'ie8', label: 'IE = 8 mA', color: '#D97706' },
    ];
  }

  return {
    meters: [
      { label: 'Emitter Current (IE)', value: ie_mA.toFixed(2), unit: 'mA', tone: 'teal' },
      { label: 'Collector Current (IC)', value: ic_mA.toFixed(2), unit: 'mA', tone: 'navy' },
      { label: 'Alpha Gain (αDC)', value: alphaDC.toFixed(4), unit: '', tone: 'default' },
      { label: 'Input Imp. (hib)', value: ri.toFixed(1), unit: 'Ω', tone: 'amber' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'input' ? 'Input' : 'Output',
      veb: round(veb, 3),
      ie_mA: round(ie_mA, 2),
      vcb: round(vcb, 2),
      ic_mA: round(ic_mA, 2),
      alphaDC: round(alphaDC, 4),
      ri: round(Math.min(ri, 99999), 1),
    },
    calculations: [
      {
        label: 'CB Current Gain (αDC)',
        equation: 'αDC = IC / IE',
        substitution: `${ic_mA.toFixed(2)} mA / ${ie_mA.toFixed(2)} mA`,
        result: alphaDC.toFixed(4),
        unit: '',
      },
      {
        label: 'Relation to β',
        equation: 'α = β / (β + 1)',
        substitution: `${beta} / (${beta} + 1)`,
        result: alphaNom.toFixed(4),
        unit: '',
      },
      {
        label: 'Dynamic Input Resistance',
        equation: 'hib ≈ VT / IE',
        substitution: `26 mV / ${ie_mA.toFixed(2)} mA`,
        result: ri.toFixed(2),
        unit: 'Ω',
        note: 'Characteristically low input impedance for CB configuration.',
      },
      {
        label: 'Base Current',
        equation: 'IB = IE − IC',
        substitution: `${ie_mA.toFixed(2)} mA − ${ic_mA.toFixed(2)} mA`,
        result: ib_mA.toFixed(3),
        unit: 'mA',
      },
      {
        label: 'Output Resistance',
        equation: 'ro ≈ 1 / hob',
        substitution: `High reverse-biased CB resistance`,
        result: ro_kOhm.toFixed(1),
        unit: 'kΩ',
      },
    ],
    liveChart: {
      title: mode === 'input' ? 'CB Input Characteristics (IE vs VEB)' : 'CB Output Characteristics (IC vs VCB)',
      subtitle: mode === 'input' ? 'Very low dynamic input resistance; slight Early effect with VCB' : 'Extremely flat output curves indicating very high output impedance',
      xKey: 'xVal',
      xLabel: mode === 'input' ? 'Emitter-Base Voltage VEB (V)' : 'Collector-Base Voltage VCB (V)',
      yLabel: mode === 'input' ? 'Emitter Current IE (mA)' : 'Collector Current IC (mA)',
      data,
      series,
      referencePoint:
        mode === 'input'
          ? { x: round(veb, 3), y: round(ie_mA, 2), label: 'Op Pt' }
          : { x: round(vcb, 2), y: round(ic_mA, 2), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 5. COMMON COLLECTOR (CC / EMITTER FOLLOWER)
// ============================================================
function simBjtCC(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'output');
  const beta = Number(p.beta ?? 100);
  const re = Number(p.reLoad ?? 1000);
  const vbc = Number(p.vbc ?? 4.3);
  const vec = Number(p.vec ?? 5);
  const ib_uA = Number(p.ibPreset ?? 40);

  const vbe = Math.max(0.4, vec - vbc);
  const calcIbFromVbc = (vbcVal: number, vecVal: number) => {
    const vbeEff = vecVal - vbcVal;
    if (vbeEff <= 0.3) return 0;
    const Is_b = 3.5e-14;
    return clamp(Is_b * (Math.exp(Math.min(31, vbeEff / 0.027)) - 1) * 1e6, 0, 250);
  };

  const activeIb_uA = mode === 'input' ? calcIbFromVbc(vbc, vec) : ib_uA;
  const gamma = beta + 1;
  const ie_mA = (activeIb_uA / 1000) * gamma * Math.tanh(vec / 0.3) * (1 + vec / 100);
  const r_e = ie_mA > 0.05 ? 26 / ie_mA : 500;
  const av = re / (re + r_e);
  const zIn_kOhm = (gamma * (re + r_e)) / 1000;
  const zOut = (r_e * re) / (r_e + re);

  let stateLabel = 'Active (Emitter Follower)';
  let stateDetail = 'High input impedance, low output impedance, voltage gain close to unity.';
  let stateTone: SimulationOutput['operatingState']['tone'] = 'active';
  if (activeIb_uA < 1) {
    stateLabel = 'Cut-off';
    stateDetail = 'Insufficient base drive current.';
    stateTone = 'cutoff';
  } else if (vec < 0.4) {
    stateLabel = 'Saturation';
    stateDetail = 'Low collector-emitter voltage compresses output current.';
    stateTone = 'warning';
  }

  const data: Record<string, number | string>[] = [];
  let series = [];
  if (mode === 'input') {
    for (let v = 3.5; v <= 5.2; v += 0.05) {
      data.push({
        xVal: round(v, 2),
        ib_5v: round(calcIbFromVbc(v, 5), 2),
        ib_6v: round(calcIbFromVbc(v, 6), 2),
      });
    }
    series = [
      { key: 'ib_5v', label: 'VEC = 5 V', color: '#0D9488' },
      { key: 'ib_6v', label: 'VEC = 6 V', color: '#0F2942', dashed: true },
    ];
  } else {
    for (let ve = 0; ve <= 12; ve += 0.4) {
      const f = (ib: number) => round((ib / 1000) * gamma * Math.tanh(ve / 0.3) * (1 + ve / 100), 2);
      data.push({
        xVal: round(ve, 2),
        ib20: f(20),
        ib40: f(40),
        ib60: f(60),
        ib80: f(80),
      });
    }
    series = [
      { key: 'ib20', label: 'IB = 20 µA', color: '#64748B' },
      { key: 'ib40', label: 'IB = 40 µA', color: '#0D9488' },
      { key: 'ib60', label: 'IB = 60 µA', color: '#0F2942' },
      { key: 'ib80', label: 'IB = 80 µA', color: '#D97706' },
    ];
  }

  return {
    meters: [
      { label: 'Emitter Current (IE)', value: ie_mA.toFixed(2), unit: 'mA', tone: 'navy' },
      { label: 'Current Gain (γ)', value: gamma.toFixed(0), unit: '', tone: 'teal' },
      { label: 'Voltage Gain (Av)', value: av.toFixed(4), unit: 'V/V', tone: 'default' },
      { label: 'Input Imp. (Zin)', value: zIn_kOhm.toFixed(1), unit: 'kΩ', tone: 'amber' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'input' ? 'Input' : 'Output',
      vbc: round(vbc, 2),
      ib_uA: round(activeIb_uA, 2),
      vec: round(vec, 2),
      ie_mA: round(ie_mA, 2),
      gamma: round(gamma, 0),
      av: round(av, 4),
    },
    calculations: [
      {
        label: 'CC Current Gain (γ)',
        equation: 'γ = β + 1',
        substitution: `${beta} + 1`,
        result: gamma.toFixed(0),
        unit: '',
      },
      {
        label: 'Voltage Gain (Av)',
        equation: 'Av = RE / (RE + re)',
        substitution: `${re} / (${re} + ${r_e.toFixed(2)})`,
        result: av.toFixed(4),
        unit: 'V/V',
        note: 'Always slightly less than unity with zero phase shift.',
      },
      {
        label: 'Input Impedance',
        equation: 'Zin ≈ (β + 1)·(re + RE)',
        substitution: `${gamma} × (${r_e.toFixed(1)} + ${re}) Ω`,
        result: zIn_kOhm.toFixed(2),
        unit: 'kΩ',
      },
      {
        label: 'Output Impedance',
        equation: 'Zout ≈ re ∥ RE',
        substitution: `${r_e.toFixed(2)} Ω ∥ ${re} Ω`,
        result: zOut.toFixed(2),
        unit: 'Ω',
        note: `Derived assuming low source resistance; VBE ≈ ${vbe.toFixed(2)} V.`,
      },
    ],
    liveChart: {
      title: mode === 'input' ? 'CC Input Characteristics (IB vs VBC)' : 'CC Output Characteristics (IE vs VEC)',
      subtitle: mode === 'input' ? 'Increasing VBC decreases VBE and lowers base current' : 'Emitter current scales by γ = (β + 1) with base current',
      xKey: 'xVal',
      xLabel: mode === 'input' ? 'Base-Collector Voltage VBC (V)' : 'Emitter-Collector Voltage VEC (V)',
      yLabel: mode === 'input' ? 'Base Current IB (µA)' : 'Emitter Current IE (mA)',
      data,
      series,
      referencePoint:
        mode === 'input'
          ? { x: round(vbc, 2), y: round(activeIb_uA, 2), label: 'Op Pt' }
          : { x: round(vec, 2), y: round(ie_mA, 2), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 6. JFET CHARACTERISTICS
// ============================================================
function simJfet(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'drain');
  const idss = Number(p.idss ?? 10);
  const vpMag = Math.abs(Number(p.vp ?? -4)); // |VP|
  const vgs = -Math.abs(Number(p.vgs ?? -1)); // N-channel VGS <= 0
  const vds = Math.max(0, Number(p.vds ?? 6));
  const lambda = 0.015;

  const calcId = (vdsVal: number, vgsVal: number) => {
    if (vgsVal <= -vpMag) return 0;
    const vov = vpMag + vgsVal; // VP + VGS > 0
    if (vdsVal < vov) {
      // Ohmic / Triode region
      return idss * (2 * (vov / vpMag) * (vdsVal / vpMag) - Math.pow(vdsVal / vpMag, 2));
    }
    // Saturation / Pinch-off region
    return idss * Math.pow(1 - vgsVal / -vpMag, 2) * (1 + lambda * (vdsVal - vov));
  };

  const id_mA = calcId(vds, vgs);
  const gm0_mS = (2 * idss) / vpMag;
  const gm_mS = vgs <= -vpMag ? 0 : gm0_mS * (1 - vgs / -vpMag);
  const rd_kOhm = id_mA > 0.05 && vds >= vpMag + vgs ? 1 / (lambda * id_mA) : vds / Math.max(0.05, id_mA);
  const mu = gm_mS * rd_kOhm;

  let stateLabel = 'Saturation (Pinch-off)';
  let stateDetail = `VDS ≥ VDS(sat) (${Math.max(0, vpMag + vgs).toFixed(2)} V); current controlled by VGS.`;
  let stateTone: SimulationOutput['operatingState']['tone'] = 'active';
  if (vgs <= -vpMag) {
    stateLabel = 'Cut-off Region';
    stateDetail = `VGS (${vgs.toFixed(1)} V) ≤ VP (−${vpMag.toFixed(1)} V); channel completely pinched off.`;
    stateTone = 'cutoff';
  } else if (vds < vpMag + vgs) {
    stateLabel = 'Ohmic (Triode) Region';
    stateDetail = 'Channel behaves as a voltage-controlled linear resistor.';
    stateTone = 'warning';
  }

  const data: Record<string, number | string>[] = [];
  let series = [];
  if (mode === 'drain') {
    for (let vd = 0; vd <= 14; vd += 0.5) {
      data.push({
        xVal: round(vd, 2),
        g0: round(calcId(vd, 0), 2),
        g1: round(calcId(vd, -1), 2),
        g2: round(calcId(vd, -2), 2),
        g3: round(calcId(vd, -3), 2),
      });
    }
    series = [
      { key: 'g0', label: 'VGS = 0 V', color: '#0F2942' },
      { key: 'g1', label: 'VGS = −1 V', color: '#0D9488' },
      { key: 'g2', label: 'VGS = −2 V', color: '#D97706' },
      { key: 'g3', label: 'VGS = −3 V', color: '#64748B' },
    ];
  } else {
    for (let vg = -vpMag - 1; vg <= 0.01; vg += 0.2) {
      data.push({
        xVal: round(vg, 2),
        id: round(calcId(Math.max(vds, vpMag + 1), vg), 2),
      });
    }
    series = [{ key: 'id', label: 'ID (Shockley)', color: '#0D9488' }];
  }

  return {
    meters: [
      { label: 'Drain Current (ID)', value: id_mA.toFixed(2), unit: 'mA', tone: 'navy' },
      { label: 'Transconductance (gm)', value: gm_mS.toFixed(2), unit: 'mS', tone: 'teal' },
      { label: 'Drain Resistance (rd)', value: rd_kOhm.toFixed(1), unit: 'kΩ', tone: 'default' },
      { label: 'Amp. Factor (μ)', value: mu.toFixed(1), unit: '', tone: 'amber' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'drain' ? 'Drain' : 'Transfer',
      vgs: round(vgs, 2),
      vds: round(vds, 2),
      id_mA: round(id_mA, 2),
      gm_mS: round(gm_mS, 2),
      rd_kOhm: round(rd_kOhm, 1),
      mu: round(mu, 1),
    },
    calculations: [
      {
        label: 'Shockley Saturation Current',
        equation: 'ID = IDSS · (1 − VGS / VP)²',
        substitution: `${idss} mA × (1 − (${vgs.toFixed(2)}) / (−${vpMag.toFixed(2)}))²`,
        result: (vgs <= -vpMag ? 0 : idss * Math.pow(1 - vgs / -vpMag, 2)).toFixed(2),
        unit: 'mA',
      },
      {
        label: 'Transconductance (gm)',
        equation: 'gm = (2·IDSS / |VP|) · (1 − VGS / VP)',
        substitution: `${gm0_mS.toFixed(2)} mS × (1 − ${vgs.toFixed(2)} / (−${vpMag.toFixed(2)}))`,
        result: gm_mS.toFixed(2),
        unit: 'mS',
      },
      {
        label: 'Dynamic Drain Resistance',
        equation: 'rd = 1 / (λ · ID)',
        substitution: `1 / (${lambda} × ${Math.max(0.01, id_mA).toFixed(2)} mA)`,
        result: rd_kOhm.toFixed(1),
        unit: 'kΩ',
      },
      {
        label: 'Amplification Factor',
        equation: 'μ = gm × rd',
        substitution: `${gm_mS.toFixed(2)} mS × ${rd_kOhm.toFixed(1)} kΩ`,
        result: mu.toFixed(1),
        unit: '',
      },
    ],
    liveChart: {
      title: mode === 'drain' ? 'JFET Drain Characteristics (ID vs VDS)' : 'JFET Transfer Curve (ID vs VGS)',
      subtitle: mode === 'drain' ? 'Family of N-channel drain curves showing Ohmic and Pinch-off regions' : 'Parabolic square-law Shockley transfer characteristic',
      xKey: 'xVal',
      xLabel: mode === 'drain' ? 'Drain-Source Voltage VDS (V)' : 'Gate-Source Voltage VGS (V)',
      yLabel: 'Drain Current ID (mA)',
      data,
      series,
      referencePoint:
        mode === 'drain'
          ? { x: round(vds, 2), y: round(id_mA, 2), label: 'Op Pt' }
          : { x: round(vgs, 2), y: round(id_mA, 2), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 7. MOSFET CHARACTERISTICS
// ============================================================
function simMosfet(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'drain');
  const mosType = String(p.mosType ?? 'enhancement');
  const kn = Number(p.kn ?? 1.5); // mA/V^2
  const vth = mosType === 'enhancement' ? Math.max(0.5, Number(p.vth ?? 2)) : -3;
  const vgs = Number(p.vgs ?? (mosType === 'enhancement' ? 4 : 0));
  const vds = Math.max(0, Number(p.vds ?? 6));
  const lambda = 0.02;

  const calcId = (vdsVal: number, vgsVal: number) => {
    const vov = vgsVal - vth;
    if (vov <= 0) return 0;
    if (vdsVal < vov) {
      return kn * (vov * vdsVal - 0.5 * vdsVal * vdsVal) * (1 + lambda * vdsVal);
    }
    return 0.5 * kn * vov * vov * (1 + lambda * vdsVal);
  };

  const vov = vgs - vth;
  const id_mA = calcId(vds, vgs);
  const gm_mS = vov > 0 ? kn * Math.min(vov, vds) : 0;
  const rds_kOhm = id_mA > 0.02 && vds >= vov ? 1 / (lambda * id_mA) : vds / Math.max(0.05, id_mA);

  let stateLabel = 'Saturation';
  let stateDetail = `Channel pinched off at drain end; VDS ≥ VGS − Vth (${Math.max(0, vov).toFixed(2)} V).`;
  let stateTone: SimulationOutput['operatingState']['tone'] = 'active';
  if (vov <= 0) {
    stateLabel = 'Cut-off';
    stateDetail = `VGS (${vgs.toFixed(1)} V) ≤ Vth (${vth.toFixed(1)} V); no inversion channel formed.`;
    stateTone = 'cutoff';
  } else if (vds < vov) {
    stateLabel = 'Triode (Linear)';
    stateDetail = 'Continuous inversion channel acts as voltage-controlled resistor.';
    stateTone = 'warning';
  }

  const data: Record<string, number | string>[] = [];
  let series = [];
  if (mode === 'drain') {
    const levels = mosType === 'enhancement' ? [3, 4, 5, 6] : [-2, -1, 0, 1];
    for (let vd = 0; vd <= 12; vd += 0.4) {
      data.push({
        xVal: round(vd, 2),
        l1: round(calcId(vd, levels[0]), 2),
        l2: round(calcId(vd, levels[1]), 2),
        l3: round(calcId(vd, levels[2]), 2),
        l4: round(calcId(vd, levels[3]), 2),
      });
    }
    series = [
      { key: 'l1', label: `VGS = ${levels[0]} V`, color: '#64748B' },
      { key: 'l2', label: `VGS = ${levels[1]} V`, color: '#0D9488' },
      { key: 'l3', label: `VGS = ${levels[2]} V`, color: '#0F2942' },
      { key: 'l4', label: `VGS = ${levels[3]} V`, color: '#D97706' },
    ];
  } else {
    const startVg = mosType === 'enhancement' ? 0 : -4;
    const endVg = mosType === 'enhancement' ? 7 : 3;
    for (let vg = startVg; vg <= endVg; vg += 0.25) {
      data.push({
        xVal: round(vg, 2),
        id: round(calcId(Math.max(8, vds), vg), 2),
      });
    }
    series = [{ key: 'id', label: 'ID (Saturation)', color: '#0D9488' }];
  }

  return {
    meters: [
      { label: 'Drain Current (ID)', value: id_mA.toFixed(2), unit: 'mA', tone: 'navy' },
      { label: 'Overdrive (VOV)', value: Math.max(0, vov).toFixed(2), unit: 'V', tone: 'default' },
      { label: 'Transconductance (gm)', value: gm_mS.toFixed(2), unit: 'mS', tone: 'teal' },
      { label: 'Output Res. (ro)', value: rds_kOhm.toFixed(1), unit: 'kΩ', tone: 'amber' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'drain' ? 'Drain' : 'Transfer',
      mosType: mosType === 'enhancement' ? 'Enhancement' : 'Depletion',
      vgs: round(vgs, 2),
      vds: round(vds, 2),
      id_mA: round(id_mA, 2),
      gm_mS: round(gm_mS, 2),
      rds_kOhm: round(rds_kOhm, 1),
    },
    calculations: [
      {
        label: 'Overdrive Voltage',
        equation: 'VOV = VGS − Vth',
        substitution: `${vgs.toFixed(2)} V − (${vth.toFixed(2)} V)`,
        result: vov.toFixed(2),
        unit: 'V',
      },
      {
        label: 'Drain Current (Active)',
        equation: vds < vov ? 'ID = kn[VOV·VDS − VDS²/2](1+λVDS)' : 'ID = ½·kn·VOV²·(1+λVDS)',
        substitution: `kn = ${kn} mA/V², λ = ${lambda} V⁻¹`,
        result: id_mA.toFixed(2),
        unit: 'mA',
      },
      {
        label: 'Transconductance (gm)',
        equation: 'gm = kn · min(VOV, VDS)',
        substitution: `${kn} × ${Math.max(0, Math.min(vov, vds)).toFixed(2)}`,
        result: gm_mS.toFixed(2),
        unit: 'mS',
      },
      {
        label: 'Channel Output Resistance',
        equation: 'ro ≈ 1 / (λ · ID)',
        substitution: `1 / (${lambda} × ${Math.max(0.01, id_mA).toFixed(2)} mA)`,
        result: rds_kOhm.toFixed(1),
        unit: 'kΩ',
      },
    ],
    liveChart: {
      title: mode === 'drain' ? `MOSFET Drain Characteristics (${mosType === 'enhancement' ? 'E-NMOS' : 'D-NMOS'})` : 'MOSFET Transfer Curve (ID vs VGS)',
      subtitle: mode === 'drain' ? 'Channel-length modulation λ gives finite slope in saturation' : `Conduction initiates above threshold voltage Vth = ${vth.toFixed(1)} V`,
      xKey: 'xVal',
      xLabel: mode === 'drain' ? 'Drain-Source Voltage VDS (V)' : 'Gate-Source Voltage VGS (V)',
      yLabel: 'Drain Current ID (mA)',
      data,
      series,
      referencePoint:
        mode === 'drain'
          ? { x: round(vds, 2), y: round(id_mA, 2), label: 'Op Pt' }
          : { x: round(vgs, 2), y: round(id_mA, 2), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 8. SCR (THYRISTOR) CHARACTERISTICS
// ============================================================
function simScr(p: ParamMap): SimulationOutput {
  const mode = String(p.mode ?? 'forward');
  const ig_mA = Number(p.gateCurrent ?? 0);
  const vakApplied = Number(p.anodeVoltage ?? 12);
  const rLoad = Math.max(20, Number(p.loadResistor ?? 120));
  const latched = Boolean(p.latched);

  // Breakover voltage reduces sharply with gate current
  const vbo0 = 28;
  const vbo = Math.max(2.0, vbo0 * Math.exp(-0.22 * ig_mA));
  const ih_mA = Math.max(2.5, 10 - 0.35 * ig_mA); // Holding current ~10 mA dropping slightly
  const il_mA = ih_mA * 1.9;
  const vOnBase = 0.9;
  const rOn = 2.5;

  let vak = 0;
  let ia_mA = 0;
  let stateLabel = 'Forward Blocking';
  let stateDetail = `Applied VAK below breakover VBO (${vbo.toFixed(1)} V); only small leakage flows.`;
  let stateTone: SimulationOutput['operatingState']['tone'] = 'cutoff';

  if (mode === 'reverse') {
    const vRev = vakApplied;
    const vbr = 32;
    if (vRev >= vbr) {
      vak = -vbr;
      ia_mA = -(((vRev - vbr) / rLoad) * 1000 + 5);
      stateLabel = 'Reverse Breakdown';
      stateDetail = `Exceeds reverse breakdown voltage (${vbr} V); destructive avalanche risk.`;
      stateTone = 'warning';
    } else {
      vak = -vRev;
      ia_mA = -(0.02 + vRev * 0.008);
      stateLabel = 'Reverse Blocking';
      stateDetail = 'Junctions J1 and J3 are reverse biased; only leakage flows.';
      stateTone = 'cutoff';
    }
  } else {
    const isTriggered = latched || vakApplied >= vbo;
    if (isTriggered) {
      const iCandidate = Math.max(0, ((vakApplied - vOnBase) / (rLoad + rOn)) * 1000);
      if (iCandidate >= ih_mA) {
        ia_mA = iCandidate;
        vak = vOnBase + (ia_mA / 1000) * rOn;
        stateLabel = 'Forward Conduction (ON / Latched)';
        stateDetail = `Regenerative feedback latched; IA (${ia_mA.toFixed(1)} mA) ≥ IH (${ih_mA.toFixed(1)} mA).`;
        stateTone = 'active';
      } else {
        ia_mA = 0.05 + vakApplied * 0.01;
        vak = vakApplied;
        stateLabel = 'Below Holding Current (Turn-off)';
        stateDetail = `Anode current dropped below IH (${ih_mA.toFixed(1)} mA); SCR reverts to blocking.`;
        stateTone = 'cutoff';
      }
    } else {
      vak = vakApplied;
      ia_mA = 0.05 + vakApplied * 0.015;
      stateLabel = 'Forward Blocking (OFF)';
      stateDetail = `Junction J2 reverse biased. Increase VAK past ${vbo.toFixed(1)} V or raise Gate Current IG.`;
      stateTone = 'cutoff';
    }
  }

  const power_mW = Math.abs(vak * ia_mA);

  // Build SCR characteristic curve (shows blocking, snapback, conduction, and reverse)
  const data: Record<string, number | string>[] = [];
  const pts: { v: number; i: number }[] = [];
  // Reverse branch
  for (let vr = -30; vr <= 0; vr += 5) {
    pts.push({ v: vr, i: round(-(0.02 + Math.abs(vr) * 0.01), 2) });
  }
  // Forward blocking branch up to VBO
  for (let vf = 0; vf <= vbo; vf += vbo / 8) {
    pts.push({ v: round(vf, 2), i: round(0.05 + vf * 0.03, 2) });
  }
  // Latching snapback & forward conduction branch
  pts.push({ v: round(vOnBase + 0.05, 2), i: round(ih_mA, 2) });
  for (let ic = ih_mA + 20; ic <= 220; ic += 25) {
    pts.push({ v: round(vOnBase + (ic / 1000) * rOn, 2), i: round(ic, 2) });
  }
  pts.forEach((pt) => data.push({ vak: pt.v, ia_mA: pt.i }));

  return {
    meters: [
      { label: 'Anode-Cathode (VAK)', value: vak.toFixed(2), unit: 'V', tone: 'navy' },
      { label: 'Anode Current (IA)', value: ia_mA.toFixed(2), unit: 'mA', tone: 'teal' },
      { label: 'Breakover (VBO)', value: vbo.toFixed(1), unit: 'V', tone: 'amber' },
      { label: 'Holding Current (IH)', value: ih_mA.toFixed(1), unit: 'mA', tone: 'default' },
    ],
    operatingState: { label: stateLabel, detail: stateDetail, tone: stateTone },
    currentReading: {
      mode: mode === 'forward' ? 'Forward' : 'Reverse',
      ig_mA: round(ig_mA, 1),
      vak: round(vak, 2),
      ia_mA: round(ia_mA, 2),
      vbo: round(vbo, 1),
      ih_mA: round(ih_mA, 1),
      il_mA: round(il_mA, 1),
    },
    calculations: [
      {
        label: 'Gate-Dependent Breakover',
        equation: 'VBO(IG) ≈ VBO0 · e^(−0.22·IG)',
        substitution: `${vbo0} V × e^(−0.22 × ${ig_mA.toFixed(1)} mA)`,
        result: vbo.toFixed(2),
        unit: 'V',
      },
      {
        label: 'Holding & Latching Currents',
        equation: 'IL ≈ 1.9 × IH',
        substitution: `1.9 × ${ih_mA.toFixed(1)} mA`,
        result: il_mA.toFixed(1),
        unit: 'mA',
        note: 'Gate pulse must sustain IA above IL before removing trigger.',
      },
      {
        label: 'On-State Power Loss',
        equation: 'Pon = |VAK × IA|',
        substitution: `${Math.abs(vak).toFixed(2)} V × ${Math.abs(ia_mA).toFixed(2)} mA`,
        result: power_mW.toFixed(2),
        unit: 'mW',
      },
      {
        label: 'Two-Transistor Latch Condition',
        equation: 'IA = ICBO / [1 − (α1 + α2)]',
        substitution: `Triggers when (α1 + α2) → 1`,
        result: stateTone === 'active' ? 'Latched' : 'Blocking',
        unit: '',
      },
    ],
    liveChart: {
      title: `SCR V-I Characteristic (IG = ${ig_mA.toFixed(1)} mA)`,
      subtitle: 'Snapback from forward breakover VBO into low-voltage latched conduction',
      xKey: 'vak',
      xLabel: 'Anode-Cathode Voltage VAK (V)',
      yLabel: 'Anode Current IA (mA)',
      data,
      series: [{ key: 'ia_mA', label: 'IA (mA)', color: '#0D9488' }],
      referencePoint: { x: round(vak, 2), y: round(ia_mA, 2), label: 'Op Pt' },
    },
  };
}

// ============================================================
// 9. CLIPPER AND CLAMPER CIRCUITS
// ============================================================
function simClipperClamper(p: ParamMap): SimulationOutput {
  const topology = String(p.topology ?? 'shunt-pos-clipper');
  const vm = Number(p.inputPeak ?? 10);
  const vRef = Number(p.refVoltage ?? 3);
  const diodeType = String(p.diodeType ?? 'Si');
  const freq = Number(p.frequency ?? 1000);
  const vd = diodeType === 'Si' ? 0.7 : diodeType === 'Ge' ? 0.3 : 0;

  const isClamper = topology.includes('clamper');

  const computeVout = (vin: number): number => {
    switch (topology) {
      case 'series-pos-clipper':
        return vin > vd ? 0 : vin + vd > 0 ? 0 : vin + vd;
      case 'series-neg-clipper':
        return vin > vd ? vin - vd : 0;
      case 'shunt-pos-clipper':
        return Math.min(vin, vRef + vd);
      case 'shunt-neg-clipper':
        return Math.max(vin, -(vRef + vd));
      case 'dual-clipper':
        return clamp(vin, -(vRef + vd), vRef + vd);
      case 'pos-clamper':
        return vin + Math.max(0, vm - vd);
      case 'neg-clamper':
        return vin - Math.max(0, vm - vd);
      case 'biased-pos-clamper':
        return vin + (vm + vRef - vd);
      default:
        return vin;
    }
  };

  // Generate 2 cycles of oscilloscope waveform
  const data: Record<string, number | string>[] = [];
  let vMaxOut = -Infinity;
  let vMinOut = Infinity;
  let sumOut = 0;
  const N = 80;
  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * 4 * Math.PI;
    const tMs = (theta / (2 * Math.PI * freq)) * 1000;
    const vin = vm * Math.sin(theta);
    const vout = computeVout(vin);
    vMaxOut = Math.max(vMaxOut, vout);
    vMinOut = Math.min(vMinOut, vout);
    sumOut += vout;
    data.push({
      tMs: round(tMs, 3),
      vin: round(vin, 2),
      vout: round(vout, 2),
    });
  }
  const vDcShift = sumOut / (N + 1);
  const vppOut = vMaxOut - vMinOut;

  // Transfer curve data (Vout vs Vin)
  const transferData: Record<string, number | string>[] = [];
  for (let vi = -vm; vi <= vm; vi += (2 * vm) / 40) {
    transferData.push({
      vin: round(vi, 2),
      vout: round(computeVout(vi), 2),
    });
  }

  return {
    meters: [
      { label: 'Max Output (+Vpk)', value: vMaxOut.toFixed(2), unit: 'V', tone: 'teal' },
      { label: 'Min Output (−Vpk)', value: vMinOut.toFixed(2), unit: 'V', tone: 'navy' },
      { label: 'Output Vp-p', value: vppOut.toFixed(2), unit: 'V', tone: 'default' },
      { label: 'DC Shift / Avg', value: vDcShift.toFixed(2), unit: 'V', tone: 'amber' },
    ],
    operatingState: {
      label: isClamper ? 'DC Level Shifting (Clamper)' : 'Waveform Limiting (Clipper)',
      detail: isClamper
        ? `Assumes RC ≫ T (steady-state capacitor charge); diode drop = ${vd.toFixed(1)} V.`
        : `Clips excursions beyond threshold using ${diodeType} diode (VD = ${vd.toFixed(1)} V).`,
      tone: 'active',
    },
    currentReading: {
      topology,
      vm: round(vm, 1),
      vRef: round(vRef, 1),
      vMaxOut: round(vMaxOut, 2),
      vMinOut: round(vMinOut, 2),
      vppOut: round(vppOut, 2),
      vDcShift: round(vDcShift, 2),
    },
    calculations: [
      {
        label: 'Peak-to-Peak Input',
        equation: 'Vin(p-p) = 2 × Vm',
        substitution: `2 × ${vm.toFixed(1)} V`,
        result: (2 * vm).toFixed(2),
        unit: 'V',
      },
      {
        label: 'Output Peak-to-Peak',
        equation: 'Vout(p-p) = Vmax − Vmin',
        substitution: `${vMaxOut.toFixed(2)} − (${vMinOut.toFixed(2)})`,
        result: vppOut.toFixed(2),
        unit: 'V',
        note: isClamper ? 'Preserves input peak-to-peak swing.' : 'Swing reduced by clipping threshold.',
      },
      {
        label: 'Effective Diode Knee Drop',
        equation: `VD (${diodeType})`,
        substitution: diodeType === 'Ideal' ? '0.0 V' : `${vd.toFixed(1)} V forward drop`,
        result: vd.toFixed(1),
        unit: 'V',
      },
      {
        label: 'Output Average (DC Offset)',
        equation: 'VDC = (1/T) ∫ vout(t) dt',
        substitution: `Numerical average over 2 complete cycles`,
        result: vDcShift.toFixed(2),
        unit: 'V',
      },
    ],
    liveChart: {
      title: 'Dual-Trace Oscilloscope View (Vin vs Vout)',
      subtitle: `Frequency = ${freq} Hz · Diode = ${diodeType} (${vd.toFixed(1)} V)`,
      xKey: 'tMs',
      xLabel: 'Time (ms)',
      yLabel: 'Voltage (V)',
      data,
      series: [
        { key: 'vin', label: 'CH1: Vin (V)', color: '#64748B', dashed: true },
        { key: 'vout', label: 'CH2: Vout (V)', color: '#0D9488' },
      ],
    },
    secondaryLiveChart: {
      title: 'Voltage Transfer Characteristic (Vout vs Vin)',
      subtitle: 'Slope = 1 where diode is OFF; flat plateau where diode clips',
      xKey: 'vin',
      xLabel: 'Input Voltage Vin (V)',
      yLabel: 'Output Voltage Vout (V)',
      data: transferData,
      series: [{ key: 'vout', label: 'Vout (V)', color: '#0F2942' }],
    },
  };
}

// ============================================================
// 10. RECTIFIER (HALF-WAVE, CENTER-TAPPED, BRIDGE)
// ============================================================
function simRectifier(p: ParamMap): SimulationOutput {
  const topology = String(p.topology ?? 'bridge');
  const vrmsSec = Number(p.secondaryVrms ?? 12);
  const rl = Math.max(50, Number(p.loadResistor ?? 1000));
  const freq = Number(p.frequency ?? 50);
  const filterEnabled = Boolean(p.filterEnabled);
  const cap_uF = Math.max(10, Number(p.filterCap ?? 470));
  const cap_F = cap_uF * 1e-6;
  const vd = 0.7;

  const vmSec = vrmsSec * Math.SQRT2;
  const vDrop = topology === 'bridge' ? 2 * vd : vd;
  const vmOut = Math.max(0.5, vmSec - vDrop);
  const isFullWave = topology !== 'half-wave';

  let vDc = 0;
  let vRms = 0;
  let rippleFactor = 0;
  let efficiency = 0;
  let piv = 0;
  let formFactor = 0;
  let peakFactor = 0;
  let vRipplePP = 0;

  if (!filterEnabled) {
    if (!isFullWave) {
      vDc = vmOut / Math.PI;
      vRms = vmOut / 2;
      rippleFactor = 1.21;
      efficiency = 40.6 * (vmOut / vmSec);
      piv = vmSec;
    } else {
      vDc = (2 * vmOut) / Math.PI;
      vRms = vmOut / Math.SQRT2;
      rippleFactor = 0.482;
      efficiency = 81.2 * (vmOut / vmSec);
      piv = topology === 'center-tapped' ? 2 * vmSec : vmSec;
    }
    formFactor = vRms / vDc;
    peakFactor = vmOut / vRms;
  } else {
    const fFactor = isFullWave ? 2 : 1;
    // Standard approximate capacitor-input filter model
    const vRippleIdeal = vmOut / (fFactor * freq * rl * cap_F);
    vRipplePP = Math.min(vmOut * 0.9, vRippleIdeal);
    vDc = Math.max(0, vmOut - vRipplePP / 2);
    const vRippleRms = vRipplePP / (2 * Math.sqrt(3));
    rippleFactor = vDc > 0.01 ? vRippleRms / vDc : 0;
    vRms = Math.sqrt(vDc * vDc + vRippleRms * vRippleRms);
    efficiency = (vDc * vDc) / (vRms * vRms) * 100 * (vmOut / vmSec);
    piv = topology === 'center-tapped' ? 2 * vmSec : vmSec;
    formFactor = vDc > 0.01 ? vRms / vDc : 0;
    peakFactor = vRms > 0.01 ? vmOut / vRms : 0;
  }

  const iDc_mA = (vDc / rl) * 1000;
  const iRms_mA = (vRms / rl) * 1000;

  // Waveform synthesis over 2 AC cycles
  const data: Record<string, number | string>[] = [];
  const N = 120;
  let vCap = vmOut;
  const dt = (2 / freq) / N;
  const tau = rl * cap_F;

  for (let i = 0; i <= N; i++) {
    const theta = (i / N) * 4 * Math.PI;
    const tMs = (i * dt) * 1000;
    const vAc = vmSec * Math.sin(theta);
    const vRectRaw = isFullWave ? Math.max(0, Math.abs(vAc) - vDrop) : Math.max(0, vAc - vDrop);
    let vOutPt = vRectRaw;
    if (filterEnabled) {
      if (vRectRaw >= vCap) {
        vCap = vRectRaw;
      } else {
        vCap = vCap * Math.exp(-dt / tau);
      }
      vOutPt = vCap;
    }
    data.push({
      tMs: round(tMs, 2),
      vAc: round(vAc, 2),
      vOut: round(vOutPt, 2),
    });
  }

  return {
    meters: [
      { label: 'DC Output (VDC)', value: vDc.toFixed(2), unit: 'V', tone: 'teal' },
      { label: 'RMS Output (VRMS)', value: vRms.toFixed(2), unit: 'V', tone: 'navy' },
      { label: 'Ripple Factor (γ)', value: rippleFactor.toFixed(3), unit: '', tone: 'amber' },
      { label: 'Efficiency (η)', value: Math.min(99, efficiency).toFixed(1), unit: '%', tone: 'default' },
    ],
    operatingState: {
      label: filterEnabled ? 'Filtered DC Output' : 'Pulsating Unfiltered Output',
      detail: `${topology === 'half-wave' ? 'Half-Wave' : topology === 'center-tapped' ? 'Center-Tapped Full-Wave' : 'Bridge Full-Wave'} · PIV = ${piv.toFixed(1)} V · Load = ${rl} Ω`,
      tone: filterEnabled && rippleFactor < 0.1 ? 'active' : 'nominal',
    },
    currentReading: {
      topology: topology === 'half-wave' ? 'Half-Wave' : topology === 'center-tapped' ? 'Center-Tap' : 'Bridge',
      filter: filterEnabled ? `${cap_uF} µF` : 'None',
      vmOut: round(vmOut, 2),
      vDc: round(vDc, 2),
      vRms: round(vRms, 2),
      iDc_mA: round(iDc_mA, 2),
      rippleFactor: round(rippleFactor, 3),
      efficiency: round(Math.min(99, efficiency), 1),
      piv: round(piv, 2),
    },
    calculations: [
      {
        label: 'Peak Output Voltage',
        equation: topology === 'bridge' ? 'Vm(out) = √2·Vrms − 2·VD' : 'Vm(out) = √2·Vrms − VD',
        substitution: `${vmSec.toFixed(2)} V − ${vDrop.toFixed(1)} V`,
        result: vmOut.toFixed(2),
        unit: 'V',
      },
      {
        label: 'DC Load Current',
        equation: 'IDC = VDC / RL',
        substitution: `${vDc.toFixed(2)} V / ${rl} Ω`,
        result: iDc_mA.toFixed(2),
        unit: 'mA',
      },
      {
        label: 'Ripple Factor (γ)',
        equation: filterEnabled ? 'γ ≈ 1 / (2√3·f_r·RL·C)' : 'γ = √((VRMS/VDC)² − 1)',
        substitution: filterEnabled ? `f_r = ${isFullWave ? 2 * freq : freq} Hz, C = ${cap_uF} µF` : `Theoretical ${isFullWave ? '0.482' : '1.21'}`,
        result: rippleFactor.toFixed(3),
        unit: '',
        note: `IRMS = ${iRms_mA.toFixed(2)} mA`,
      },
      {
        label: 'Form Factor & Peak Factor',
        equation: 'FF = VRMS / VDC · PF = Vm / VRMS',
        substitution: `${vRms.toFixed(2)}/${vDc.toFixed(2)} · ${vmOut.toFixed(2)}/${vRms.toFixed(2)}`,
        result: `${formFactor.toFixed(2)} / ${peakFactor.toFixed(2)}`,
        unit: '',
      },
      {
        label: 'Peak Inverse Voltage (PIV)',
        equation: topology === 'center-tapped' ? 'PIV = 2 × Vm(sec)' : 'PIV = Vm(sec)',
        substitution: topology === 'center-tapped' ? `2 × ${vmSec.toFixed(2)} V` : `${vmSec.toFixed(2)} V`,
        result: piv.toFixed(2),
        unit: 'V',
      },
    ],
    liveChart: {
      title: 'Oscilloscope: AC Input vs Rectified Load Voltage',
      subtitle: `${filterEnabled ? `With ${cap_uF} µF capacitive filter (ΔVpp ≈ ${vRipplePP.toFixed(2)} V)` : 'Unfiltered pulsating output'}`,
      xKey: 'tMs',
      xLabel: 'Time (ms)',
      yLabel: 'Voltage (V)',
      data,
      series: [
        { key: 'vAc', label: 'Secondary AC (V)', color: '#94A3B8', dashed: true },
        { key: 'vOut', label: 'Load Vout (V)', color: '#0D9488' },
      ],
    },
  };
}

export function runSimulation(experimentId: ExperimentId, params: ParamMap): SimulationOutput {
  switch (experimentId) {
    case 'pn-diode':
      return simPnDiode(params);
    case 'zener-regulator':
      return simZener(params);
    case 'bjt-ce':
      return simBjtCE(params);
    case 'bjt-cb':
      return simBjtCB(params);
    case 'bjt-cc':
      return simBjtCC(params);
    case 'jfet':
      return simJfet(params);
    case 'mosfet':
      return simMosfet(params);
    case 'scr':
      return simScr(params);
    case 'clipper-clamper':
      return simClipperClamper(params);
    case 'rectifier':
      return simRectifier(params);
  }
}

/**
 * Recompute derived (calculated) columns when a student edits a measured observation row manually.
 */
export function recomputeObservationRow(
  experimentId: ExperimentId,
  values: Record<string, number | string>
): Record<string, number | string> {
  const num = (k: string, fallback = 0) => {
    const v = Number(values[k]);
    return Number.isFinite(v) ? v : fallback;
  };
  const next = { ...values };
  switch (experimentId) {
    case 'pn-diode': {
      const vd = num('vd');
      const id = num('id_mA');
      next.rStatic = Math.abs(id) > 1e-4 ? round(Math.abs(vd / (id / 1000)), 1) : 0;
      next.power_mW = round(Math.abs(vd * id), 3);
      if (String(next.mode) === 'Forward' && id > 0.01) {
        next.rDynamic = round((1.65 * 0.0258) / (id / 1000), 2);
      }
      break;
    }
    case 'zener-regulator': {
      const vout = num('vout');
      const rl = Math.max(1, num('rl', 1000));
      const iz = num('iz_mA');
      next.il_mA = round((vout / rl) * 1000, 2);
      next.is_mA = round(iz + Number(next.il_mA), 2);
      next.pz_mW = round(vout * iz, 1);
      break;
    }
    case 'bjt-ce': {
      const ib = num('ib_uA');
      const ic = num('ic_mA');
      next.betaDC = ib > 0.1 ? round((ic * 1000) / ib, 1) : 0;
      break;
    }
    case 'bjt-cb': {
      const ie = num('ie_mA');
      const ic = num('ic_mA');
      next.alphaDC = ie > 0.05 ? round(ic / ie, 4) : 0;
      next.ri = ie > 0.05 ? round(26 / ie, 1) : 0;
      break;
    }
    case 'bjt-cc': {
      const ib = num('ib_uA');
      const ie = num('ie_mA');
      next.gamma = ib > 0.1 ? round((ie * 1000) / ib, 0) : 0;
      break;
    }
    case 'jfet': {
      const id = num('id_mA');
      const gm = num('gm_mS');
      const rd = num('rd_kOhm');
      if (gm > 0 && rd > 0) next.mu = round(gm * rd, 1);
      else if (id === 0) next.mu = 0;
      break;
    }
    case 'clipper-clamper': {
      next.vppOut = round(num('vMaxOut') - num('vMinOut'), 2);
      break;
    }
    default:
      break;
  }
  return next;
}

/**
 * Curated realistic sample readings (clearly labeled as Simulated Reference Data)
 * so students can verify curves or demonstrate the full report workflow immediately.
 */
export function getSampleObservations(experimentId: ExperimentId): Record<string, number | string>[] {
  switch (experimentId) {
    case 'pn-diode':
      return [
        { mode: 'Forward', material: 'Si', vd: 0.20, id_mA: 0.001, rStatic: 200000, rDynamic: 42570, power_mW: 0.000 },
        { mode: 'Forward', material: 'Si', vd: 0.40, id_mA: 0.015, rStatic: 26666.7, rDynamic: 2838, power_mW: 0.006 },
        { mode: 'Forward', material: 'Si', vd: 0.55, id_mA: 0.42, rStatic: 1309.5, rDynamic: 101.4, power_mW: 0.231 },
        { mode: 'Forward', material: 'Si', vd: 0.62, id_mA: 2.15, rStatic: 288.4, rDynamic: 19.8, power_mW: 1.333 },
        { mode: 'Forward', material: 'Si', vd: 0.66, id_mA: 6.40, rStatic: 103.1, rDynamic: 6.65, power_mW: 4.224 },
        { mode: 'Forward', material: 'Si', vd: 0.70, id_mA: 15.80, rStatic: 44.3, rDynamic: 2.69, power_mW: 11.06 },
        { mode: 'Forward', material: 'Si', vd: 0.73, id_mA: 31.20, rStatic: 23.4, rDynamic: 1.36, power_mW: 22.776 },
      ];
    case 'zener-regulator':
      return [
        { mode: 'Line Reg', vin: 4.0, rl: 1000, vout: 3.279, iz_mA: 0.00, il_mA: 3.28, is_mA: 3.28, pz_mW: 0.0 },
        { mode: 'Line Reg', vin: 6.0, rl: 1000, vout: 4.918, iz_mA: 0.00, il_mA: 4.92, is_mA: 4.92, pz_mW: 0.0 },
        { mode: 'Line Reg', vin: 8.0, rl: 1000, vout: 6.221, iz_mA: 1.86, il_mA: 6.22, is_mA: 8.08, pz_mW: 11.6 },
        { mode: 'Line Reg', vin: 10.0, rl: 1000, vout: 6.322, iz_mA: 10.40, il_mA: 6.32, is_mA: 16.72, pz_mW: 65.7 },
        { mode: 'Line Reg', vin: 12.0, rl: 1000, vout: 6.422, iz_mA: 18.93, il_mA: 6.42, is_mA: 25.35, pz_mW: 121.6 },
        { mode: 'Line Reg', vin: 15.0, rl: 1000, vout: 6.572, iz_mA: 31.74, il_mA: 6.57, is_mA: 38.31, pz_mW: 208.6 },
      ];
    case 'bjt-ce':
      return [
        { mode: 'Output', vbe: 0.70, ib_uA: 40, vce: 0.10, ic_mA: 1.66, betaDC: 41.5, hie: 1879 },
        { mode: 'Output', vbe: 0.70, ib_uA: 40, vce: 0.30, ic_mA: 3.81, betaDC: 95.3, hie: 819 },
        { mode: 'Output', vbe: 0.70, ib_uA: 40, vce: 1.00, ic_mA: 4.85, betaDC: 121.3, hie: 643 },
        { mode: 'Output', vbe: 0.70, ib_uA: 40, vce: 3.00, ic_mA: 4.98, betaDC: 124.5, hie: 626 },
        { mode: 'Output', vbe: 0.70, ib_uA: 40, vce: 6.00, ic_mA: 5.16, betaDC: 129.0, hie: 605 },
        { mode: 'Output', vbe: 0.70, ib_uA: 40, vce: 9.00, ic_mA: 5.34, betaDC: 133.5, hie: 584 },
      ];
    case 'bjt-cb':
      return [
        { mode: 'Output', veb: 0.68, ie_mA: 4.0, vcb: -0.5, ic_mA: 1.13, alphaDC: 0.2825, ri: 6.5 },
        { mode: 'Output', veb: 0.68, ie_mA: 4.0, vcb: 0.0, ic_mA: 3.96, alphaDC: 0.9901, ri: 6.5 },
        { mode: 'Output', veb: 0.68, ie_mA: 4.0, vcb: 2.0, ic_mA: 3.99, alphaDC: 0.9975, ri: 6.5 },
        { mode: 'Output', veb: 0.68, ie_mA: 4.0, vcb: 5.0, ic_mA: 4.03, alphaDC: 1.0075, ri: 6.5 },
        { mode: 'Output', veb: 0.68, ie_mA: 4.0, vcb: 8.0, ic_mA: 4.08, alphaDC: 1.0200, ri: 6.5 },
        { mode: 'Output', veb: 0.68, ie_mA: 4.0, vcb: 11.0, ic_mA: 4.12, alphaDC: 1.0300, ri: 6.5 },
      ];
    case 'bjt-cc':
      return [
        { mode: 'Output', vbc: 4.3, ib_uA: 40, vec: 0.2, ie_mA: 2.35, gamma: 59, av: 0.989 },
        { mode: 'Output', vbc: 4.3, ib_uA: 40, vec: 1.0, ie_mA: 4.06, gamma: 102, av: 0.994 },
        { mode: 'Output', vbc: 4.3, ib_uA: 40, vec: 3.0, ie_mA: 4.16, gamma: 104, av: 0.994 },
        { mode: 'Output', vbc: 4.3, ib_uA: 40, vec: 5.0, ie_mA: 4.24, gamma: 106, av: 0.994 },
        { mode: 'Output', vbc: 4.3, ib_uA: 40, vec: 8.0, ie_mA: 4.36, gamma: 109, av: 0.994 },
        { mode: 'Output', vbc: 4.3, ib_uA: 40, vec: 10.0, ie_mA: 4.44, gamma: 111, av: 0.994 },
      ];
    case 'jfet':
      return [
        { mode: 'Transfer', vgs: 0.0, vds: 6.0, id_mA: 10.30, gm_mS: 5.00, rd_kOhm: 6.5, mu: 32.4 },
        { mode: 'Transfer', vgs: -0.5, vds: 6.0, id_mA: 7.91, gm_mS: 4.38, rd_kOhm: 8.4, mu: 36.9 },
        { mode: 'Transfer', vgs: -1.0, vds: 6.0, id_mA: 5.88, gm_mS: 3.75, rd_kOhm: 11.3, mu: 42.5 },
        { mode: 'Transfer', vgs: -2.0, vds: 6.0, id_mA: 2.65, gm_mS: 2.50, rd_kOhm: 25.2, mu: 62.9 },
        { mode: 'Transfer', vgs: -3.0, vds: 6.0, id_mA: 0.67, gm_mS: 1.25, rd_kOhm: 99.5, mu: 124.4 },
        { mode: 'Transfer', vgs: -4.0, vds: 6.0, id_mA: 0.00, gm_mS: 0.00, rd_kOhm: 0.0, mu: 0.0 },
      ];
    case 'mosfet':
      return [
        { mode: 'Transfer', mosType: 'Enhancement', vgs: 1.5, vds: 6.0, id_mA: 0.00, gm_mS: 0.00, rds_kOhm: 0.0 },
        { mode: 'Transfer', mosType: 'Enhancement', vgs: 2.5, vds: 6.0, id_mA: 0.21, gm_mS: 0.75, rds_kOhm: 238.1 },
        { mode: 'Transfer', mosType: 'Enhancement', vgs: 3.5, vds: 6.0, id_mA: 1.89, gm_mS: 2.25, rds_kOhm: 26.5 },
        { mode: 'Transfer', mosType: 'Enhancement', vgs: 4.5, vds: 6.0, id_mA: 5.25, gm_mS: 3.75, rds_kOhm: 9.5 },
        { mode: 'Transfer', mosType: 'Enhancement', vgs: 5.5, vds: 6.0, id_mA: 10.29, gm_mS: 5.25, rds_kOhm: 4.9 },
        { mode: 'Transfer', mosType: 'Enhancement', vgs: 6.0, vds: 6.0, id_mA: 13.44, gm_mS: 6.00, rds_kOhm: 3.7 },
      ];
    case 'scr':
      return [
        { mode: 'Forward', ig_mA: 0.0, vak: 5.0, ia_mA: 0.13, vbo: 28.0, ih_mA: 10.0, il_mA: 19.0 },
        { mode: 'Forward', ig_mA: 0.0, vak: 15.0, ia_mA: 0.28, vbo: 28.0, ih_mA: 10.0, il_mA: 19.0 },
        { mode: 'Forward', ig_mA: 2.0, vak: 1.24, ia_mA: 135.5, vbo: 18.0, ih_mA: 9.3, il_mA: 17.7 },
        { mode: 'Forward', ig_mA: 4.0, vak: 1.13, ia_mA: 92.6, vbo: 11.6, ih_mA: 8.6, il_mA: 16.3 },
        { mode: 'Forward', ig_mA: 6.0, vak: 1.07, ia_mA: 67.3, vbo: 7.5, ih_mA: 7.9, il_mA: 15.0 },
        { mode: 'Forward', ig_mA: 8.0, vak: 1.01, ia_mA: 44.1, vbo: 4.8, ih_mA: 7.2, il_mA: 13.7 },
      ];
    case 'clipper-clamper':
      return [
        { topology: 'shunt-pos-clipper', vm: 10, vRef: 2, vMaxOut: 2.70, vMinOut: -10.00, vppOut: 12.70, vDcShift: -2.41 },
        { topology: 'shunt-pos-clipper', vm: 10, vRef: 4, vMaxOut: 4.70, vMinOut: -10.00, vppOut: 14.70, vDcShift: -1.48 },
        { topology: 'shunt-pos-clipper', vm: 10, vRef: 6, vMaxOut: 6.70, vMinOut: -10.00, vppOut: 16.70, vDcShift: -0.71 },
        { topology: 'dual-clipper', vm: 10, vRef: 4, vMaxOut: 4.70, vMinOut: -4.70, vppOut: 9.40, vDcShift: 0.00 },
        { topology: 'pos-clamper', vm: 10, vRef: 0, vMaxOut: 19.30, vMinOut: -0.70, vppOut: 20.00, vDcShift: 9.30 },
        { topology: 'neg-clamper', vm: 10, vRef: 0, vMaxOut: 0.70, vMinOut: -19.30, vppOut: 20.00, vDcShift: -9.30 },
      ];
    case 'rectifier':
      return [
        { topology: 'Half-Wave', filter: 'None', vmOut: 16.27, vDc: 5.18, vRms: 8.14, iDc_mA: 5.18, rippleFactor: 1.210, efficiency: 38.9, piv: 16.97 },
        { topology: 'Center-Tap', filter: 'None', vmOut: 16.27, vDc: 10.36, vRms: 11.50, iDc_mA: 10.36, rippleFactor: 0.482, efficiency: 77.8, piv: 33.94 },
        { topology: 'Bridge', filter: 'None', vmOut: 15.57, vDc: 9.91, vRms: 11.01, iDc_mA: 9.91, rippleFactor: 0.482, efficiency: 74.5, piv: 16.97 },
        { topology: 'Bridge', filter: '220 µF', vmOut: 15.57, vDc: 15.22, vRms: 15.22, iDc_mA: 15.22, rippleFactor: 0.013, efficiency: 91.7, piv: 16.97 },
        { topology: 'Bridge', filter: '470 µF', vmOut: 15.57, vDc: 15.40, vRms: 15.40, iDc_mA: 15.40, rippleFactor: 0.006, efficiency: 91.7, piv: 16.97 },
        { topology: 'Bridge', filter: '1000 µF', vmOut: 15.57, vDc: 15.49, vRms: 15.49, iDc_mA: 15.49, rippleFactor: 0.003, efficiency: 91.7, piv: 16.97 },
      ];
  }
}
