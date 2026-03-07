import { useMemo } from 'react';
import './Charts.css';

const formatMoney = (value) => new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

// Graphique en anneau (Donut Chart)
export const DonutChart = ({ data, size = 200, strokeWidth = 30, ariaLabel = 'Répartition des dépenses' }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  
  let currentOffset = 0;
  
  const segments = data.map((item, index) => {
    const percentage = total > 0 ? (item.value / total) * 100 : 0;
    const dashLength = (percentage / 100) * circumference;
    const offset = currentOffset;
    currentOffset += dashLength;
    
    return {
      ...item,
      percentage,
      dashLength,
      offset
    };
  });

  return (
    <div
      className="donut-chart"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${ariaLabel}. Total: ${formatMoney(total)}`}
    >
      <svg viewBox={`0 0 ${size} ${size}`}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f0f0f0"
          strokeWidth={strokeWidth}
        />
        
        {/* Data segments */}
        {segments.map((segment, index) => (
          <circle
            key={index}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${segment.dashLength} ${circumference}`}
            strokeDashoffset={-segment.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className="donut-segment"
            style={{ '--delay': `${index * 0.1}s` }}
          />
        ))}
      </svg>
      
      {/* Center text */}
      <div className="donut-center">
        <span className="donut-total">{total.toFixed(0)} €</span>
        <span className="donut-label">Total</span>
      </div>
      
      {/* Legend */}
      <div className="donut-legend">
        {segments.map((segment, index) => (
          <div key={index} className="legend-item">
            <span className="legend-dot" style={{ background: segment.color }}></span>
            <span className="legend-label">{segment.label}</span>
            <span className="legend-value">{segment.percentage.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Graphique en barres (Bar Chart)
export const BarChart = ({ data, height = 200 }) => {
  const maxValue = Math.max(...data.map(d => Math.max(d.prevu || 0, d.reel || 0)));
  
  return (
    <div className="bar-chart">
      <div className="bar-chart-container" style={{ height }}>
        {data.map((item, index) => {
          const prevuHeight = maxValue > 0 ? ((item.prevu || 0) / maxValue) * 100 : 0;
          const reelHeight = maxValue > 0 ? ((item.reel || 0) / maxValue) * 100 : 0;
          
          return (
            <div key={index} className="bar-group">
              <div className="bars">
                <div 
                  className="bar prevu" 
                  style={{ height: `${prevuHeight}%`, '--delay': `${index * 0.05}s` }}
                  title={`Prévu: ${formatMoney(item.prevu || 0)}`}
                  aria-label={`${item.label} prévu ${formatMoney(item.prevu || 0)}`}
                >
                  <span className="bar-value">{(item.prevu || 0).toFixed(0)}</span>
                </div>
                <div 
                  className="bar reel" 
                  style={{ height: `${reelHeight}%`, '--delay': `${index * 0.05 + 0.025}s` }}
                  title={`Réel: ${formatMoney(item.reel || 0)}`}
                  aria-label={`${item.label} réel ${formatMoney(item.reel || 0)}`}
                >
                  <span className="bar-value">{(item.reel || 0).toFixed(0)}</span>
                </div>
              </div>
              <span className="bar-label">{item.label}</span>
            </div>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="bar-legend">
        <div className="legend-item">
          <span className="legend-dot prevu"></span>
          <span>Prévu</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot reel"></span>
          <span>Réel</span>
        </div>
      </div>
    </div>
  );
};

// Mini graphique de tendance (Sparkline)
export const Sparkline = ({ data, width = 100, height = 30, color = '#667eea' }) => {
  if (!data || data.length < 2) return null;
  
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  
  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg className="sparkline" width={width} height={height}>
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

// Jauge de progression circulaire
export const ProgressRing = ({ percentage, size = 80, strokeWidth = 8, color }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  
  const getColor = () => {
    if (color) return color;
    if (percentage > 90) return '#ef4444';
    if (percentage > 70) return '#f59e0b';
    return '#10b981';
  };

  return (
    <div className="progress-ring" style={{ width: size, height: size }} role="img" aria-label={`Utilisation du budget ${percentage.toFixed(0)}%`}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#f0f0f0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          className="progress-ring-fill"
        />
      </svg>
      <span className="progress-ring-text">{percentage.toFixed(0)}%</span>
    </div>
  );
};

// Carte de statistique améliorée
export const StatCard = ({ 
  title, 
  value, 
  icon, 
  trend, 
  trendValue, 
  color = '#667eea',
  sparklineData 
}) => {
  return (
    <div className="stat-card-enhanced" style={{ '--card-color': color }}>
      <div className="stat-card-header">
        <div className="stat-card-icon">
          <i className={`fas ${icon}`}></i>
        </div>
        {sparklineData && <Sparkline data={sparklineData} color={color} />}
      </div>
      <div className="stat-card-body">
        <h3 className="stat-card-title">{title}</h3>
        <p className="stat-card-value">{value}</p>
        {trend && (
          <div className={`stat-card-trend ${trend}`}>
            <i className={`fas fa-arrow-${trend === 'up' ? 'up' : 'down'}`}></i>
            <span>{trendValue}</span>
          </div>
        )}
      </div>
    </div>
  );
};

// Les composants sont exportés individuellement via export const ci-dessus
// Ne pas utiliser export default avec un objet car ça ne fonctionne pas correctement
