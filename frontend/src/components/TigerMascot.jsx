import FEATURE_FLAGS from '../config/featureFlags';
import './TigerMascot.css';
import './TigerMascot-aurora.css';

const SIZE_TO_DIM = {
  sm: 48,
  md: 96,
  lg: 160,
};

export const getEmotionFromProps = ({ emotion, emotionContext }) => {
  if (emotion) return emotion;
  if (emotionContext) return 'focused';
  return 'focused';
};

export const getFallbackSrc = () => null;

const TigerMascot = ({
  size = 'md',
  className = '',
  animate = true,
}) => {
  if (!FEATURE_FLAGS.SCORE_MODULE_ENABLED) {
    return null;
  }

  const dim = SIZE_TO_DIM[size] || SIZE_TO_DIM.md;
  const classNames = [
    'tiger-mascot',
    `tiger-mascot--${SIZE_TO_DIM[size] ? size : 'md'}`,
    animate ? 'tiger-mascot--animate' : '',
    animate ? 'tiger-mascot--animate-ready' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <span
      className={classNames}
      style={{ width: `${dim}px`, height: `${dim}px` }}
      aria-label="Mascotte BudgetPro"
    >
      <span className="tiger-mascot__emoji" role="img" aria-label="BudgetPro">
        📊
      </span>
    </span>
  );
};

export default TigerMascot;
