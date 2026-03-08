import { useEffect, useMemo, useState } from 'react';
import FEATURE_FLAGS from '../config/featureFlags';
import { resolveTigerEmotion } from '../lib/mascot/emotionResolver';
import { getMascotAsset, TIGER_DEFAULT } from '../lib/mascot/registry';
import './TigerMascot.css';
import './TigerMascot-aurora.css';

const SIZE_TO_DIM = {
  sm: 48,
  md: 96,
  lg: 160,
};

export const getEmotionFromProps = ({ emotion, emotionContext }) => {
  if (emotion) return emotion;
  if (emotionContext) return resolveTigerEmotion(emotionContext);
  return 'proud';
};

export const getFallbackSrc = (level) => getMascotAsset(level, 'proud').src;

const TigerMascot = ({
  level,
  emotion,
  emotionContext,
  size = 'md',
  className = '',
  animate = true,
}) => {
  if (!FEATURE_FLAGS.SCORE_MODULE_ENABLED) {
    return null;
  }

  const resolvedEmotion = getEmotionFromProps({ emotion, emotionContext });
  const initialAsset = useMemo(() => getMascotAsset(level, resolvedEmotion), [level, resolvedEmotion]);
  const [src, setSrc] = useState(initialAsset.src);
  const [alt, setAlt] = useState(initialAsset.alt);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [fallbackStep, setFallbackStep] = useState(0);
  const [showEmojiFallback, setShowEmojiFallback] = useState(false);

  useEffect(() => {
    setSrc(initialAsset.src);
    setAlt(initialAsset.alt);
    setFallbackStep(0);
    setShowEmojiFallback(false);
    setIsLoading(true);
    setIsReady(false);
  }, [initialAsset.src, initialAsset.alt]);

  useEffect(() => {
    if (!animate) return;
    const timeout = setTimeout(() => setIsReady(true), 10);
    return () => clearTimeout(timeout);
  }, [animate, src]);

  const dim = SIZE_TO_DIM[size] || SIZE_TO_DIM.md;
  const classNames = [
    'tiger-mascot',
    `tiger-mascot--${SIZE_TO_DIM[size] ? size : 'md'}`,
    animate ? 'tiger-mascot--animate' : '',
    animate && isReady ? 'tiger-mascot--animate-ready' : '',
    className,
  ].filter(Boolean).join(' ');

  const onImageError = () => {
    if (fallbackStep === 0) {
      setFallbackStep(1);
      const levelDefault = getFallbackSrc(level);
      if (src !== levelDefault) {
        setSrc(levelDefault);
        setAlt(getMascotAsset(level, 'proud').alt);
        return;
      }
    }
    if (fallbackStep <= 1) {
      setFallbackStep(2);
      if (src !== TIGER_DEFAULT.src) {
        setSrc(TIGER_DEFAULT.src);
        setAlt(TIGER_DEFAULT.alt);
        return;
      }
    }
    setShowEmojiFallback(true);
  };

  return (
    <span
      className={classNames}
      style={{ width: `${dim}px`, height: `${dim}px` }}
      aria-label={alt}
    >
      {!showEmojiFallback ? (
        <img
          src={src}
          alt={alt}
          width={dim}
          height={dim}
          loading="lazy"
          decoding="async"
          className="tiger-mascot__img"
          style={{ opacity: isLoading ? 0 : 1 }}
          onLoad={() => {
            setIsLoading(false);
            setIsReady(true);
          }}
          onError={onImageError}
        />
      ) : (
        <span className="tiger-mascot__emoji" role="img" aria-label="Tigre">
          🐯
        </span>
      )}
      {!showEmojiFallback && isLoading && <span className="tiger-mascot__skeleton" aria-hidden="true" />}
    </span>
  );
};

export default TigerMascot;
