const ScoreBar = ({ label, value, max, color }) => {
  const safeMax = max > 0 ? max : 1;
  const percentage = Math.max(0, Math.min(100, (value / safeMax) * 100));

  return (
    <div className="lp-score-bar">
      <div className="lp-score-bar__head">
        <span>{label}</span>
        <strong>{value}/{max}</strong>
      </div>
      <div className="lp-score-bar__track">
        <span className="lp-score-bar__fill" style={{ width: `${percentage}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};

export default ScoreBar;
