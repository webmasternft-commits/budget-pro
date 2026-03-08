import { memo } from 'react';
import './AuroraMeshBackground.css';

/**
 * AuroraMeshBackground - Animated mesh gradient background
 * Uses CSS animations for smooth flowing aurora effect
 * Respects prefers-reduced-motion for accessibility
 */
const AuroraMeshBackground = memo(function AuroraMeshBackground({
  variant = 'default',
  intensity = 'medium',
  fixed = true
}) {
  const classes = [
    'aurora-mesh-background',
    `aurora-mesh-background--${variant}`,
    `aurora-mesh-background--${intensity}`,
    fixed ? 'aurora-mesh-background--fixed' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} aria-hidden="true">
      <div className="aurora-mesh-background__layer aurora-mesh-background__layer--1" />
      <div className="aurora-mesh-background__layer aurora-mesh-background__layer--2" />
      <div className="aurora-mesh-background__layer aurora-mesh-background__layer--3" />
      <div className="aurora-mesh-background__noise" />
    </div>
  );
});

export default AuroraMeshBackground;
