const EMOTION_CONFIG = {
  proud: { eye: 'dot', mouth: 'smile', accessory: 'none' },
  focused: { eye: 'focused', mouth: 'flat', accessory: 'laptop' },
  happy: { eye: 'dot', mouth: 'openSmile', accessory: 'sparkle' },
  celebrate: { eye: 'arc', mouth: 'openSmile', accessory: 'confetti' },
  boss: { eye: 'boss', mouth: 'smirk', accessory: 'crown' },
  alert: { eye: 'wide', mouth: 'o', accessory: 'none' },
  coach: { eye: 'coach', mouth: 'softSmile', accessory: 'glasses' },
};

const Eye = ({ type, x, y }) => {
  if (type === 'arc') return <path d={`M ${x - 5} ${y} Q ${x} ${y - 4} ${x + 5} ${y}`} stroke="#1A1A2E" strokeWidth="2.5" fill="none" strokeLinecap="round" />;
  if (type === 'focused') return <ellipse cx={x} cy={y} rx="3.5" ry="2.4" fill="#1A1A2E" />;
  if (type === 'wide') return <circle cx={x} cy={y} r="4.5" fill="#FFFFFF" stroke="#1A1A2E" strokeWidth="1.6" />;
  if (type === 'coach') return <circle cx={x} cy={y} r="3.2" fill="#1A1A2E" />;
  if (type === 'boss') return <ellipse cx={x} cy={y} rx="3.8" ry="2.8" fill="#1A1A2E" />;
  return <circle cx={x} cy={y} r="3.2" fill="#1A1A2E" />;
};

const Mouth = ({ type }) => {
  if (type === 'flat') return <path d="M 96 116 L 116 116" stroke="#8B4513" strokeWidth="3" strokeLinecap="round" />;
  if (type === 'openSmile') return <path d="M 93 114 Q 106 126 119 114 Q 106 134 93 114 Z" fill="#D97706" />;
  if (type === 'smirk') return <path d="M 94 116 Q 106 126 121 112" stroke="#8B4513" strokeWidth="3" fill="none" strokeLinecap="round" />;
  if (type === 'o') return <circle cx="106" cy="118" r="6" fill="#8B4513" />;
  return <path d="M 94 116 Q 106 124 118 116" stroke="#8B4513" strokeWidth="3" fill="none" strokeLinecap="round" />;
};

const Accessory = ({ type }) => {
  if (type === 'crown') {
    return (
      <g>
        <path d="M 78 54 L 88 36 L 102 52 L 116 36 L 126 54 L 126 62 L 78 62 Z" fill="#FACC15" stroke="#D97706" strokeWidth="2" />
        <circle cx="88" cy="40" r="3" fill="#FFFFFF" />
        <circle cx="102" cy="46" r="3" fill="#FFFFFF" />
        <circle cx="116" cy="40" r="3" fill="#FFFFFF" />
      </g>
    );
  }

  if (type === 'glasses') {
    return (
      <g>
        <circle cx="93" cy="94" r="9" stroke="#1A1A2E" strokeWidth="2.2" fill="none" />
        <circle cx="119" cy="94" r="9" stroke="#1A1A2E" strokeWidth="2.2" fill="none" />
        <line x1="102" y1="94" x2="110" y2="94" stroke="#1A1A2E" strokeWidth="2.2" />
      </g>
    );
  }

  if (type === 'laptop') {
    return (
      <g>
        <rect x="128" y="136" width="42" height="24" rx="4" fill="#0D9488" />
        <rect x="130" y="138" width="38" height="16" rx="3" fill="#CCFBF1" />
      </g>
    );
  }

  if (type === 'sparkle') {
    return (
      <g fill="#10B981">
        <path d="M 48 86 L 52 78 L 56 86 L 64 90 L 56 94 L 52 102 L 48 94 L 40 90 Z" />
        <path d="M 156 88 L 159 82 L 162 88 L 168 91 L 162 94 L 159 100 L 156 94 L 150 91 Z" />
      </g>
    );
  }

  if (type === 'confetti') {
    return (
      <g>
        <circle cx="48" cy="60" r="3" fill="#10B981" />
        <circle cx="64" cy="48" r="3" fill="#F59E0B" />
        <circle cx="150" cy="52" r="3" fill="#0D9488" />
        <circle cx="166" cy="66" r="3" fill="#F43F5E" />
      </g>
    );
  }

  return null;
};

const TigerMascot = ({ emotion = 'proud', size = 120, className = '', animate = true }) => {
  const safeEmotion = EMOTION_CONFIG[emotion] ? emotion : 'proud';
  const config = EMOTION_CONFIG[safeEmotion];
  const animationClass = animate ? 'tiger-float' : '';

  return (
    <svg
      viewBox="0 0 212 212"
      width={size}
      height={size}
      role="img"
      aria-label={`Mascotte tigre BudgetPro - ${safeEmotion}`}
      className={`${className} ${animationClass}`.trim()}
    >
      <defs>
        <linearGradient id="tigerBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <ellipse cx="106" cy="194" rx="64" ry="11" fill="rgba(13,148,136,0.12)" />
      <AccessoyWrapper type={config.accessory} />

      <path d="M 56 140 C 56 107 79 83 106 83 C 133 83 156 107 156 140 L 156 170 C 156 181 147 190 136 190 L 76 190 C 65 190 56 181 56 170 Z" fill="url(#tigerBody)" />
      <ellipse cx="106" cy="154" rx="31" ry="29" fill="#FFF8DC" />

      <path d="M 63 71 L 80 46 L 92 75 Z" fill="url(#tigerBody)" />
      <path d="M 149 71 L 132 46 L 120 75 Z" fill="url(#tigerBody)" />
      <path d="M 70 69 L 80 54 L 87 70 Z" fill="#F8B4B4" />
      <path d="M 142 69 L 132 54 L 125 70 Z" fill="#F8B4B4" />

      <circle cx="106" cy="96" r="44" fill="url(#tigerBody)" />
      <ellipse cx="106" cy="106" rx="25" ry="21" fill="#FFF8DC" />
      <path d="M 88 82 L 80 78 L 84 90" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
      <path d="M 124 82 L 132 78 L 128 90" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
      <path d="M 74 100 L 66 95 L 70 106" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
      <path d="M 138 100 L 146 95 L 142 106" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />

      {config.eye === 'boss' && <path d="M 82 84 L 94 80" stroke="#1A1A2E" strokeWidth="3" strokeLinecap="round" />}
      {config.eye === 'focused' && <path d="M 84 88 L 96 84" stroke="#1A1A2E" strokeWidth="2.2" strokeLinecap="round" />}
      <Eye type={config.eye} x={93} y={94} />
      <Eye type={config.eye} x={119} y={94} />
      {config.eye === 'wide' && (
        <>
          <circle cx="93" cy="94" r="2" fill="#1A1A2E" />
          <circle cx="119" cy="94" r="2" fill="#1A1A2E" />
        </>
      )}

      <path d="M 101 106 L 106 111 L 111 106 Z" fill="#FB923C" />
      <Mouth type={config.mouth} />

      <line x1="84" y1="112" x2="70" y2="108" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />
      <line x1="84" y1="118" x2="68" y2="120" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />
      <line x1="128" y1="112" x2="142" y2="108" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />
      <line x1="128" y1="118" x2="144" y2="120" stroke="#8B4513" strokeWidth="2" strokeLinecap="round" />

      <rect x="66" y="178" width="22" height="14" rx="7" fill="#FFD9A3" />
      <rect x="124" y="178" width="22" height="14" rx="7" fill="#FFD9A3" />
      <path d="M 153 158 C 177 158 186 142 177 127 C 168 111 151 122 158 136" fill="none" stroke="#B45309" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
};

const AccessoyWrapper = ({ type }) => <Accessory type={type} />;

export default TigerMascot;
