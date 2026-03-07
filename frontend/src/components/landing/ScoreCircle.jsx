const LEVEL_COLORS = {
  survivor: '#EF4444',
  spender: '#F97316',
  saver: '#0D9488',
  strategist: '#10B981',
  sage: '#3B82F6',
  master: '#A855F7',
};

const ScoreCircle = ({ score, level }) => {
  const normalized = Math.max(0, Math.min(100, score));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (normalized / 100) * circumference;
  const color = LEVEL_COLORS[level] || '#0D9488';

  return (
    <div className="lp-score-circle" style={{ '--score-color': color }}>
      <svg viewBox="0 0 120 120" width="120" height="120" role="img" aria-label={`Score ${normalized} sur 100`}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#E5E7EB" strokeWidth="8" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="lp-score-circle__content">
        <strong>{normalized}</strong>
        <span>/100</span>
      </div>
    </div>
  );
};

export default ScoreCircle;
