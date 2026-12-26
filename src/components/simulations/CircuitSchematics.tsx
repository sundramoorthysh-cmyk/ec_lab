import { useState } from 'react';
import { ExperimentId, SimulationOutput } from '../../types/lab';
import { ParamMap } from '../../simulation/models';

interface CircuitSchematicProps {
  experimentId: ExperimentId;
  params: ParamMap;
  output: SimulationOutput;
}

interface ComponentTip {
  id: string;
  label: string;
  desc: string;
}

const NAVY = '#0F2942';
const TEAL = '#0D9488';
const SLATE = '#64748B';
const AMBER = '#D97706';
const RED = '#DC2626';

function FlowPath({ d, active, speed = '1.4s', color = TEAL }: { d: string; active: boolean; speed?: string; color?: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={NAVY} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {active && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeDasharray="6 18"
          strokeLinecap="round"
          className="animate-flow"
          style={{ ['--flow-speed' as string]: speed }}
        />
      )}
    </>
  );
}

export function CircuitSchematic({ experimentId, params, output }: CircuitSchematicProps) {
  const [selectedTip, setSelectedTip] = useState<ComponentTip | null>(null);

  const bindTip = (id: string, label: string, desc: string) => ({
    onClick: () => setSelectedTip({ id, label, desc }),
    className: 'cursor-pointer transition-opacity hover:opacity-80',
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
  });

  const renderSvg = () => {
    switch (experimentId) {
      case 'pn-diode': {
        const isFwd = params.mode !== 'reverse';
        const idVal = Math.abs(Number(output.currentReading.id_mA ?? 0));
        const active = idVal > 0.05;
        const depletionW = isFwd ? Math.max(8, 30 - Number(output.currentReading.vd ?? 0) * 28) : Math.min(58, 30 + Math.abs(Number(output.currentReading.vd ?? 0)) * 0.45);
        return (
          <svg viewBox="0 0 640 240" className="w-full h-full">
            {/* Circuit Loop */}
            <FlowPath d="M 85 180 L 85 60 L 210 60" active={active} speed={idVal > 5 ? '0.6s' : '1.3s'} />
            <FlowPath d="M 270 60 L 400 60" active={active} speed={idVal > 5 ? '0.6s' : '1.3s'} />
            <FlowPath d="M 465 60 L 555 60 L 555 180 L 85 180" active={active} speed={idVal > 5 ? '0.6s' : '1.3s'} />
            {/* DC Supply */}
            <g {...bindTip('vs', 'Variable DC Supply', `Supplies ${Number(params.supplyVoltage).toFixed(1)} V in ${isFwd ? 'Forward' : 'Reverse'} bias.`)}>
              <circle cx="85" cy="120" r="24" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
              <text x="85" y="116" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>{isFwd ? '+' : '−'}</text>
              <text x="85" y="131" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>{isFwd ? '−' : '+'}</text>
              <text x="85" y="160" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill={SLATE}>{Number(params.supplyVoltage).toFixed(1)} V</text>
            </g>
            {/* Series Resistor */}
            <g {...bindTip('rs', 'Series Current-Limiting Resistor', `RS = ${params.seriesResistor} Ω limits diode current safely.`)}>
              <rect x="210" y="48" width="60" height="24" rx="3" fill="#F1F5F9" stroke={NAVY} strokeWidth="2" />
              <text x="240" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>RS = {params.seriesResistor} Ω</text>
            </g>
            {/* Ammeter */}
            <g {...bindTip('amm', 'Digital Milliammeter / µA Meter', `Live current = ${output.meters[1].value} ${output.meters[1].unit}`)}>
              <circle cx="330" cy="60" r="19" fill="#FFFFFF" stroke={TEAL} strokeWidth="2" />
              <text x="330" y="64" textAnchor="middle" fontSize="11" fontWeight="700" fill={TEAL}>{isFwd ? 'mA' : 'µA'}</text>
            </g>
            {/* Diode Symbol */}
            <g {...bindTip('diode', `${params.material} PN Junction Diode`, `VD = ${output.meters[0].value} V. Click to inspect junction barrier below.`)}>
              <rect x="398" y="38" width="68" height="44" fill="transparent" />
              {isFwd ? (
                <>
                  <polygon points="410,44 410,76 446,60" fill={active ? '#CCFBF1' : '#F8FAFC'} stroke={NAVY} strokeWidth="2.2" />
                  <line x1="446" y1="43" x2="446" y2="77" stroke={NAVY} strokeWidth="3" />
                </>
              ) : (
                <>
                  <line x1="414" y1="43" x2="414" y2="77" stroke={NAVY} strokeWidth="3" />
                  <polygon points="450,44 450,76 414,60" fill="#FEF2F2" stroke={NAVY} strokeWidth="2.2" />
                </>
              )}
              <text x="430" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>{params.material} Diode</text>
            </g>
            {/* Voltmeter across Diode */}
            <path d="M 386 60 L 386 128 L 480 128 L 480 60" fill="none" stroke={SLATE} strokeWidth="1.5" strokeDasharray="4 4" />
            <g {...bindTip('vm', 'Digital Voltmeter', `Measures junction voltage VD = ${output.meters[0].value} V.`)}>
              <circle cx="433" cy="128" r="18" fill="#FFFFFF" stroke={NAVY} strokeWidth="1.8" />
              <text x="433" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>V</text>
            </g>
            {/* Semiconductor Cross-Section Bar */}
            <g transform="translate(190, 194)" {...bindTip('cross', 'Junction Cross-Section', `Depletion region ${isFwd ? 'narrows under forward bias' : 'widens under reverse bias'}.`)}>
              <rect x="0" y="0" width="260" height="32" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
              <rect x="1" y="1" width={130 - depletionW / 2} height="30" rx="3" fill="#DBEAFE" />
              <rect x={130 + depletionW / 2} y="1" width={130 - depletionW / 2 - 1} height="30" rx="3" fill="#CCFBF1" />
              <rect x={130 - depletionW / 2} y="1" width={depletionW} height="30" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 2" />
              <text x="34" y="20" fontSize="11" fontWeight="700" fill={NAVY} textAnchor="middle">P-Type (+)</text>
              <text x="130" y="20" fontSize="9.5" fontFamily="IBM Plex Mono" fill="#475569" textAnchor="middle">Wdep</text>
              <text x="226" y="20" fontSize="11" fontWeight="700" fill={TEAL} textAnchor="middle">N-Type (−)</text>
            </g>
          </svg>
        );
      }

      case 'zener-regulator': {
        const iz = Number(output.currentReading.iz_mA ?? 0);
        const regulating = iz > 0.1;
        return (
          <svg viewBox="0 0 640 230" className="w-full h-full">
            <FlowPath d="M 85 180 L 85 60 L 180 60" active={true} speed="1.2s" />
            <FlowPath d="M 250 60 L 365 60 L 520 60" active={true} speed="1.2s" />
            <FlowPath d="M 365 60 L 365 180" active={regulating} speed="0.9s" color={AMBER} />
            <FlowPath d="M 520 60 L 520 180 L 85 180" active={true} speed="1.4s" />
            {/* Vin Source */}
            <g {...bindTip('vin', 'Unregulated DC Input', `Vin = ${params.inputVoltage} V supplying the shunt regulator.`)}>
              <circle cx="85" cy="120" r="24" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
              <text x="85" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>Vin</text>
              <text x="85" y="160" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill={SLATE}>{Number(params.inputVoltage).toFixed(1)} V</text>
            </g>
            {/* RS */}
            <g {...bindTip('rs', 'Series Dropping Resistor', `RS = ${params.seriesResistor} Ω drops (Vin − Vout).`)}>
              <rect x="180" y="48" width="70" height="24" rx="3" fill="#F1F5F9" stroke={NAVY} strokeWidth="2" />
              <text x="215" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>RS = {params.seriesResistor} Ω</text>
              <text x="215" y="88" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={TEAL}>IS = {output.currentReading.is_mA} mA</text>
            </g>
            {/* Zener Diode */}
            <g {...bindTip('zener', 'Zener Diode (Reverse Biased)', `VZ nominal = ${params.vzNominal} V. Current IZ = ${iz.toFixed(2)} mA.`)}>
              <polygon points="348,136 382,136 365,104" fill={regulating ? '#FEF3C7' : '#F8FAFC'} stroke={NAVY} strokeWidth="2.2" />
              <path d="M 346 108 L 352 102 L 378 102 L 384 96" fill="none" stroke={NAVY} strokeWidth="2.6" />
              <text x="315" y="124" textAnchor="end" fontSize="11" fontWeight="600" fill={NAVY}>Zener</text>
              <text x="315" y="138" textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono" fill={AMBER}>IZ = {iz.toFixed(1)} mA</text>
            </g>
            {/* Load RL */}
            <g {...bindTip('rl', 'Load Resistor (RL)', `RL = ${params.loadResistor} Ω draws IL = ${output.currentReading.il_mA} mA.`)}>
              <rect x="506" y="92" width="28" height="62" rx="3" fill="#F1F5F9" stroke={NAVY} strokeWidth="2" />
              <text x="546" y="120" fontSize="11" fontWeight="600" fill={NAVY}>RL</text>
              <text x="546" y="135" fontSize="10" fontFamily="IBM Plex Mono" fill={SLATE}>{params.loadResistor} Ω</text>
            </g>
            <text x="444" y="46" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="600" fill={TEAL}>Vout = {Number(output.currentReading.vout).toFixed(3)} V</text>
            <text x="444" y="198" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={SLATE}>
              PZ = {output.currentReading.pz_mW} mW / 500 mW max ({regulating ? 'Zener ON' : 'Zener OFF'})
            </text>
          </svg>
        );
      }

      case 'bjt-ce':
      case 'bjt-cb':
      case 'bjt-cc': {
        const isCE = experimentId === 'bjt-ce';
        const isCB = experimentId === 'bjt-cb';
        const title = isCE ? 'Common Emitter (CE)' : isCB ? 'Common Base (CB)' : 'Common Collector (CC)';
        const ic = Number(output.currentReading.ic_mA ?? output.currentReading.ie_mA ?? 0);
        return (
          <svg viewBox="0 0 640 230" className="w-full h-full">
            <FlowPath d="M 110 120 L 290 120" active={ic > 0.1} speed="1.6s" />
            <FlowPath d="M 332 95 L 332 45 L 520 45 L 520 185 L 110 185 L 110 120" active={ic > 0.1} speed="0.9s" />
            <FlowPath d="M 332 145 L 332 185" active={ic > 0.1} speed="0.8s" color={AMBER} />
            {/* Transistor circle */}
            <g {...bindTip('bjt', `${title} NPN Transistor`, `Operating state: ${output.operatingState.label}`)}>
              <circle cx="315" cy="120" r="36" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
              <line x1="298" y1="98" x2="298" y2="142" stroke={NAVY} strokeWidth="3.5" />
              <line x1="298" y1="108" x2="332" y2="90" stroke={NAVY} strokeWidth="2.2" />
              <line x1="298" y1="132" x2="332" y2="150" stroke={NAVY} strokeWidth="2.2" />
              <polygon points="321,148 332,150 326,140" fill={NAVY} />
              <text x="315" y="170" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>{title}</text>
            </g>
            {/* Input port box */}
            <g {...bindTip('in', 'Input Bias Supply', `Drives the input junction (${isCB ? 'Emitter-Base' : 'Base-Emitter'}).`)}>
              <rect x="75" y="96" width="70" height="48" rx="4" fill="#F1F5F9" stroke={TEAL} strokeWidth="1.8" />
              <text x="110" y="116" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={TEAL}>INPUT</text>
              <text x="110" y="132" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={NAVY}>
                {isCB ? `IE=${output.currentReading.ie_mA}mA` : `IB=${output.currentReading.ib_uA}µA`}
              </text>
            </g>
            {/* Output port box */}
            <g {...bindTip('out', 'Output Bias & Measurement', `State: ${output.operatingState.label}`)}>
              <rect x="470" y="96" width="100" height="48" rx="4" fill="#F1F5F9" stroke={NAVY} strokeWidth="1.8" />
              <text x="520" y="116" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={NAVY}>OUTPUT</text>
              <text x="520" y="132" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={TEAL}>
                {isCE ? `IC=${output.currentReading.ic_mA}mA` : isCB ? `IC=${output.currentReading.ic_mA}mA` : `IE=${output.currentReading.ie_mA}mA`}
              </text>
            </g>
            <text x="230" y="110" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={SLATE}>{isCB ? 'Emitter (E)' : 'Base (B)'}</text>
            <text x="415" y="38" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={SLATE}>{isCB ? 'Collector (C)' : experimentId === 'bjt-cc' ? 'Collector → AC GND' : 'Collector (C)'}</text>
            <text x="392" y="176" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={SLATE}>{isCB ? 'Common Base (B)' : experimentId === 'bjt-cc' ? 'Output Emitter (E)' : 'Common Emitter (E)'}</text>
            <text x="315" y="210" textAnchor="middle" fontSize="11" fontWeight="600" fill={TEAL}>
              {isCE ? `βDC = ${output.currentReading.betaDC}` : isCB ? `αDC = ${output.currentReading.alphaDC}` : `γ = ${output.currentReading.gamma} · Av = ${output.currentReading.av}`}
            </text>
          </svg>
        );
      }

      case 'jfet':
      case 'mosfet': {
        const isMos = experimentId === 'mosfet';
        const idVal = Number(output.currentReading.id_mA ?? 0);
        const conducting = idVal > 0.05;
        const channelThickness = Math.min(22, Math.max(2, idVal * 1.6));
        return (
          <svg viewBox="0 0 640 235" className="w-full h-full">
            <FlowPath d="M 105 125 L 255 125" active={false} />
            <FlowPath d="M 355 80 L 355 42 L 515 42 L 515 178 L 355 178 L 355 148" active={conducting} speed={idVal > 5 ? '0.6s' : '1.3s'} />
            {/* Device Body */}
            <g {...bindTip('fet', isMos ? 'N-Channel MOSFET Cross-Section' : 'N-Channel JFET Cross-Section', `Channel thickness responds live to VGS (${params.vgs} V).`)}>
              <rect x="260" y="74" width="120" height="82" rx="6" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
              {/* Substrate / gate */}
              <rect x="262" y="76" width="116" height="8" fill="#CBD5E1" />
              {/* Channel indicator */}
              {conducting ? (
                <path
                  d={`M 266 112 Q 320 ${112 + channelThickness * 0.4} 374 ${112 + (channelThickness < 6 ? 12 : 4)} L 374 ${112 + channelThickness} L 266 ${112 + channelThickness} Z`}
                  fill="#CCFBF1"
                  stroke={TEAL}
                  strokeWidth="1.2"
                />
              ) : (
                <line x1="270" y1="120" x2="370" y2="120" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
              )}
              <text x="320" y="102" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={NAVY}>
                {isMos ? 'SiO₂ Insulated Gate' : 'Reverse-Biased Gate'}
              </text>
              <text x="320" y="148" textAnchor="middle" fontSize="10.5" fontWeight="600" fill={conducting ? TEAL : RED}>
                {conducting ? `Channel ON (${idVal.toFixed(2)} mA)` : 'Pinched Off / Cut-off'}
              </text>
            </g>
            {/* Labels */}
            <rect x="65" y="102" width="76" height="46" rx="4" fill="#F1F5F9" stroke={TEAL} strokeWidth="1.8" />
            <text x="103" y="121" textAnchor="middle" fontSize="10" fontWeight="600" fill={TEAL}>GATE (G)</text>
            <text x="103" y="137" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={NAVY}>{Number(params.vgs).toFixed(1)} V</text>

            <rect x="468" y="90" width="94" height="48" rx="4" fill="#F1F5F9" stroke={NAVY} strokeWidth="1.8" />
            <text x="515" y="110" textAnchor="middle" fontSize="10" fontWeight="600" fill={NAVY}>VDD / VDS</text>
            <text x="515" y="126" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={TEAL}>{Number(params.vds).toFixed(1)} V</text>

            <text x="320" y="205" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill={SLATE}>
              gm = {output.currentReading.gm_mS} mS · {isMos ? `ro = ${output.currentReading.rds_kOhm} kΩ` : `rd = ${output.currentReading.rd_kOhm} kΩ · μ = ${output.currentReading.mu}`}
            </text>
          </svg>
        );
      }

      case 'scr': {
        const latched = output.operatingState.tone === 'active';
        const ia = Number(output.currentReading.ia_mA ?? 0);
        return (
          <svg viewBox="0 0 640 230" className="w-full h-full">
            <FlowPath d="M 85 180 L 85 60 L 210 60" active={latched} speed="0.7s" />
            <FlowPath d="M 285 60 L 405 60 L 520 60 L 520 180 L 85 180" active={latched} speed="0.7s" />
            {/* Anode supply */}
            <g {...bindTip('vaa', 'Anode DC Supply', `VAA = ${params.anodeVoltage} V`)}>
              <circle cx="85" cy="120" r="24" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
              <text x="85" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>VAA</text>
              <text x="85" y="160" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={SLATE}>{Number(params.anodeVoltage).toFixed(1)} V</text>
            </g>
            {/* Load RL */}
            <rect x="210" y="48" width="75" height="24" rx="3" fill="#F1F5F9" stroke={NAVY} strokeWidth="2" />
            <text x="247" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>RL = {params.loadResistor} Ω</text>
            {/* PNPN Thyristor Stack */}
            <g {...bindTip('scr', 'PNPN Thyristor (SCR)', `State: ${output.operatingState.label}. Holding IH = ${output.currentReading.ih_mA} mA.`)}>
              <rect x="360" y="88" width="110" height="64" rx="5" fill="#FFFFFF" stroke={latched ? TEAL : NAVY} strokeWidth="2.4" />
              <rect x="362" y="90" width="26" height="60" fill="#DBEAFE" />
              <rect x="388" y="90" width="27" height="60" fill="#CCFBF1" />
              <rect x="415" y="90" width="27" height="60" fill="#DBEAFE" />
              <rect x="442" y="90" width="26" height="60" fill="#CCFBF1" />
              <text x="375" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>P</text>
              <text x="401" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill={TEAL}>N</text>
              <text x="428" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill={NAVY}>P</text>
              <text x="455" y="124" textAnchor="middle" fontSize="11" fontWeight="700" fill={TEAL}>N</text>
              <text x="415" y="79" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={latched ? TEAL : SLATE}>
                {latched ? `ON (VAK = ${output.currentReading.vak} V)` : `BLOCKING (VBO = ${output.currentReading.vbo} V)`}
              </text>
            </g>
            {/* Gate lead */}
            <path d="M 428 152 L 428 196 L 340 196" fill="none" stroke={Number(params.gateCurrent) > 0 ? AMBER : SLATE} strokeWidth="2" />
            <text x="275" y="200" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={Number(params.gateCurrent) > 0 ? AMBER : SLATE}>
              Gate IG = {Number(params.gateCurrent).toFixed(1)} mA
            </text>
            <text x="520" y="198" textAnchor="middle" fontSize="10.5" fontFamily="IBM Plex Mono" fill={TEAL}>IA = {ia.toFixed(1)} mA</text>
          </svg>
        );
      }

      case 'clipper-clamper': {
        const isClamper = String(params.topology).includes('clamper');
        return (
          <svg viewBox="0 0 640 220" className="w-full h-full">
            <FlowPath d="M 85 165 L 85 65 L 220 65" active={true} speed="1.1s" />
            <FlowPath d="M 285 65 L 385 65 L 520 65" active={true} speed="1.1s" />
            <FlowPath d="M 385 65 L 385 165" active={true} speed="1.2s" color={AMBER} />
            <FlowPath d="M 520 165 L 85 165" active={true} speed="1.4s" />
            {/* AC Function Gen */}
            <circle cx="85" cy="115" r="24" fill="#FFFFFF" stroke={NAVY} strokeWidth="2.2" />
            <path d="M 73 115 Q 79 102 85 115 Q 91 128 97 115" fill="none" stroke={TEAL} strokeWidth="2" />
            <text x="85" y="154" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={SLATE}>{params.inputPeak} Vpk</text>
            {/* Series Element (Resistor or Capacitor) */}
            {isClamper ? (
              <g {...bindTip('cap', 'Clamping Capacitor (C)', 'Stores DC offset voltage so RC ≫ T preserves full peak-to-peak swing.')}>
                <line x1="246" y1="45" x2="246" y2="85" stroke={NAVY} strokeWidth="3" />
                <line x1="258" y1="45" x2="258" y2="85" stroke={NAVY} strokeWidth="3" />
                <text x="252" y="34" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>C (10 µF)</text>
              </g>
            ) : (
              <g {...bindTip('ser', 'Series Limiting Element', 'Resistor or diode shaping positive/negative excursions.')}>
                <rect x="220" y="53" width="65" height="24" rx="3" fill="#F1F5F9" stroke={NAVY} strokeWidth="2" />
                <text x="252" y="42" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>R / D</text>
              </g>
            )}
            {/* Shunt Diode Branch */}
            <g {...bindTip('shunt', `${params.diodeType} Shunt Diode + Bias`, `Bias Vref = ${params.refVoltage} V.`)}>
              <polygon points="368,125 402,125 385,95" fill="#CCFBF1" stroke={NAVY} strokeWidth="2" />
              <line x1="368" y1="95" x2="402" y2="95" stroke={NAVY} strokeWidth="2.8" />
              <text x="355" y="114" textAnchor="end" fontSize="10.5" fontFamily="IBM Plex Mono" fill={NAVY}>{params.diodeType}</text>
              <text x="355" y="128" textAnchor="end" fontSize="9.5" fontFamily="IBM Plex Mono" fill={AMBER}>Vref={params.refVoltage}V</text>
            </g>
            {/* Scope Output */}
            <rect x="492" y="88" width="90" height="58" rx="5" fill="#0F2942" />
            <text x="537" y="109" textAnchor="middle" fontSize="10" fontWeight="600" fill="#99F6E4">CRO CH2</text>
            <text x="537" y="126" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fill="#FFFFFF">{output.currentReading.vppOut} Vpp</text>
            <text x="537" y="139" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono" fill="#CBD5E1">DC: {output.currentReading.vDcShift} V</text>
            <text x="320" y="198" textAnchor="middle" fontSize="11" fontWeight="600" fill={NAVY}>
              Topology: {String(params.topology).replace(/-/g, ' ').toUpperCase()}
            </text>
          </svg>
        );
      }

      case 'rectifier': {
        const topo = String(params.topology);
        const filtered = Boolean(params.filterEnabled);
        return (
          <svg viewBox="0 0 640 225" className="w-full h-full">
            <FlowPath d="M 135 72 L 220 72" active={true} speed="1.1s" />
            <FlowPath d="M 135 148 L 220 148" active={true} speed="1.1s" />
            <FlowPath d="M 350 72 L 495 72 L 495 148 L 350 148" active={true} speed="0.9s" />
            {/* Transformer */}
            <g {...bindTip('xfmr', 'Step-Down Transformer', `${params.secondaryVrms} Vrms secondary at ${params.frequency} Hz.`)}>
              <rect x="55" y="65" width="80" height="90" rx="5" fill="#F8FAFC" stroke={NAVY} strokeWidth="2" />
              <line x1="92" y1="74" x2="92" y2="146" stroke={NAVY} strokeWidth="1.5" />
              <line x1="98" y1="74" x2="98" y2="146" stroke={NAVY} strokeWidth="1.5" />
              <text x="73" y="114" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={SLATE}>AC</text>
              <text x="118" y="114" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={NAVY}>{params.secondaryVrms}V</text>
            </g>
            {/* Rectifier Block */}
            <g {...bindTip('rect', `${topo} Diode Array`, `Produces ${output.currentReading.vDc} V DC with ripple factor ${output.currentReading.rippleFactor}.`)}>
              <rect x="220" y="54" width="130" height="112" rx="6" fill="#FFFFFF" stroke={TEAL} strokeWidth="2.2" />
              {topo === 'bridge' ? (
                <polygon points="285,72 325,110 285,148 245,110" fill="#CCFBF1" stroke={NAVY} strokeWidth="1.8" />
              ) : (
                <>
                  <polygon points="262,74 262,96 286,85" fill="#CCFBF1" stroke={NAVY} strokeWidth="1.8" />
                  {topo === 'center-tapped' && <polygon points="262,122 262,144 286,133" fill="#CCFBF1" stroke={NAVY} strokeWidth="1.8" />}
                </>
              )}
              <text x="285" y="115" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>
                {topo === 'half-wave' ? '1 Diode' : topo === 'center-tapped' ? '2 Diodes' : '4 Diodes'}
              </text>
            </g>
            {/* Optional Filter Capacitor */}
            {filtered && (
              <g {...bindTip('cap', 'Shunt Filter Capacitor', `C = ${params.filterCap} µF smooths AC ripple into flat DC.`)}>
                <line x1="415" y1="72" x2="415" y2="104" stroke={NAVY} strokeWidth="2" />
                <line x1="398" y1="104" x2="432" y2="104" stroke={AMBER} strokeWidth="3.2" />
                <line x1="398" y1="116" x2="432" y2="116" stroke={AMBER} strokeWidth="3.2" />
                <line x1="415" y1="116" x2="415" y2="148" stroke={NAVY} strokeWidth="2" />
                <text x="415" y="168" textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono" fill={AMBER}>{params.filterCap} µF</text>
              </g>
            )}
            {/* Load RL */}
            <g {...bindTip('rl', 'DC Load Resistor', `RL = ${params.loadResistor} Ω · IDC = ${output.currentReading.iDc_mA} mA`)}>
              <rect x="481" y="88" width="28" height="44" rx="3" fill="#F1F5F9" stroke={NAVY} strokeWidth="2" />
              <text x="524" y="108" fontSize="11" fontWeight="600" fill={NAVY}>RL</text>
              <text x="524" y="123" fontSize="10" fontFamily="IBM Plex Mono" fill={SLATE}>{params.loadResistor} Ω</text>
            </g>
            <text x="320" y="200" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono" fontWeight="600" fill={TEAL}>
              VDC = {output.currentReading.vDc} V · Ripple γ = {output.currentReading.rippleFactor} · Eff η = {output.currentReading.efficiency}%
            </text>
          </svg>
        );
      }
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-slate-50/70">
        <span className="text-xs font-medium text-slate-700">Interactive Circuit & Device Schematic</span>
        <span className="text-[11px] text-slate-500">Click any component to inspect</span>
      </div>
      <div className="p-3 h-[230px] flex items-center justify-center bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]">
        {renderSvg()}
      </div>
      {selectedTip && (
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-start justify-between gap-4">
          <div className="text-xs text-slate-700">
            <span className="font-semibold text-[#0F2942]">{selectedTip.label}: </span>
            <span>{selectedTip.desc}</span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedTip(null)}
            className="text-xs text-slate-500 hover:text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
