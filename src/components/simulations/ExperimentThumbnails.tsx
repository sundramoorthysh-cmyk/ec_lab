import { ExperimentId } from '../../types/lab';

export function ExperimentThumbnail({ id }: { id: ExperimentId }) {
  const navy = '#0F2942';
  const teal = '#0D9488';

  switch (id) {
    case 'pn-diode':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="8" y1="28" x2="44" y2="28" stroke={navy} strokeWidth="2" />
          <polygon points="44,14 44,42 74,28" fill="#CCFBF1" stroke={navy} strokeWidth="2" />
          <line x1="74" y1="14" x2="74" y2="42" stroke={navy} strokeWidth="2.5" />
          <line x1="74" y1="28" x2="112" y2="28" stroke={navy} strokeWidth="2" />
          <path d="M 14 48 Q 52 47 78 44 Q 96 38 106 8" fill="none" stroke={teal} strokeWidth="1.5" strokeDasharray="3 2" />
        </svg>
      );
    case 'zener-regulator':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="10" y1="14" x2="36" y2="14" stroke={navy} strokeWidth="2" />
          <rect x="36" y="8" width="24" height="12" rx="2" fill="#F1F5F9" stroke={navy} strokeWidth="1.8" />
          <line x1="60" y1="14" x2="108" y2="14" stroke={navy} strokeWidth="2" />
          <line x1="82" y1="14" x2="82" y2="48" stroke={navy} strokeWidth="2" />
          <polygon points="73,38 91,38 82,24" fill="#FEF3C7" stroke={navy} strokeWidth="1.8" />
          <path d="M 71 27 L 75 24 L 89 24 L 93 21" fill="none" stroke={teal} strokeWidth="2" />
          <line x1="10" y1="48" x2="108" y2="48" stroke={navy} strokeWidth="1.8" />
        </svg>
      );
    case 'bjt-ce':
    case 'bjt-cb':
    case 'bjt-cc':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <circle cx="60" cy="28" r="20" fill="#F8FAFC" stroke={navy} strokeWidth="2" />
          <line x1="51" y1="16" x2="51" y2="40" stroke={navy} strokeWidth="2.8" />
          <line x1="20" y1="28" x2="51" y2="28" stroke={teal} strokeWidth="2" />
          <line x1="51" y1="22" x2="72" y2="11" stroke={navy} strokeWidth="2" />
          <line x1="51" y1="34" x2="72" y2="45" stroke={navy} strokeWidth="2" />
          <polygon points="65,44 72,45 68,38" fill={navy} />
          <path d="M 88 46 Q 92 22 110 20" fill="none" stroke={teal} strokeWidth="1.6" />
          <path d="M 88 46 Q 92 31 110 30" fill="none" stroke={teal} strokeWidth="1.4" opacity="0.6" />
        </svg>
      );
    case 'jfet':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="48" y1="10" x2="48" y2="46" stroke={navy} strokeWidth="2.6" />
          <line x1="20" y1="32" x2="48" y2="32" stroke={teal} strokeWidth="2" />
          <polygon points="40,28 48,32 40,36" fill={teal} />
          <polyline points="48,18 68,18 68,8" fill="none" stroke={navy} strokeWidth="2" />
          <polyline points="48,38 68,38 68,48" fill="none" stroke={navy} strokeWidth="2" />
          <path d="M 86 44 Q 98 38 112 12" fill="none" stroke={teal} strokeWidth="1.8" />
        </svg>
      );
    case 'mosfet':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="42" y1="14" x2="42" y2="42" stroke={teal} strokeWidth="2.2" />
          <line x1="18" y1="38" x2="42" y2="38" stroke={teal} strokeWidth="2" />
          <line x1="50" y1="12" x2="50" y2="20" stroke={navy} strokeWidth="2.6" />
          <line x1="50" y1="24" x2="50" y2="32" stroke={navy} strokeWidth="2.6" />
          <line x1="50" y1="36" x2="50" y2="44" stroke={navy} strokeWidth="2.6" />
          <polyline points="50,16 74,16 74,8" fill="none" stroke={navy} strokeWidth="2" />
          <polyline points="50,40 74,40 74,48" fill="none" stroke={navy} strokeWidth="2" />
          <rect x="86" y="14" width="24" height="28" rx="3" fill="#F1F5F9" stroke={navy} strokeWidth="1.2" />
          <path d="M 90 38 Q 100 36 106 18" fill="none" stroke={teal} strokeWidth="1.8" />
        </svg>
      );
    case 'scr':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="16" y1="28" x2="46" y2="28" stroke={navy} strokeWidth="2" />
          <polygon points="46,14 46,42 74,28" fill="#DBEAFE" stroke={navy} strokeWidth="2" />
          <line x1="74" y1="14" x2="74" y2="42" stroke={navy} strokeWidth="2.5" />
          <line x1="74" y1="28" x2="104" y2="28" stroke={navy} strokeWidth="2" />
          <polyline points="74,34 86,46 104,46" fill="none" stroke={teal} strokeWidth="2" />
        </svg>
      );
    case 'clipper-clamper':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="8" y1="28" x2="112" y2="28" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M 10 28 Q 22 4 34 28 Q 46 52 58 28 Q 70 4 82 28 Q 94 52 106 28" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M 10 28 L 16 17 L 28 17 L 34 28 Q 46 52 58 28 L 64 17 L 76 17 L 82 28 Q 94 52 106 28" fill="none" stroke={teal} strokeWidth="2.2" />
        </svg>
      );
    case 'rectifier':
      return (
        <svg viewBox="0 0 120 56" className="w-full h-14">
          <line x1="8" y1="42" x2="112" y2="42" stroke="#CBD5E1" strokeWidth="1" />
          <path d="M 10 42 Q 22 8 34 42 Q 46 8 58 42 Q 70 8 82 42 Q 94 8 106 42" fill="none" stroke={navy} strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M 10 18 L 22 14 L 34 20 L 46 14 L 58 20 L 70 14 L 82 20 L 94 14 L 106 20" fill="none" stroke={teal} strokeWidth="2.2" />
        </svg>
      );
  }
}
