const MiniDashboard = () => {
  const bars = [24, 42, 30, 54, 46, 62, 72];

  return (
    <div className="lp-mini-dashboard" aria-label="Aperçu du tableau de bord">
      <div className="lp-mini-dashboard__title">Score 72/100</div>
      <div className="lp-mini-dashboard__bars">
        {bars.map((height, index) => (
          <span key={index} style={{ height: `${height}%` }} />
        ))}
      </div>
    </div>
  );
};

export default MiniDashboard;
