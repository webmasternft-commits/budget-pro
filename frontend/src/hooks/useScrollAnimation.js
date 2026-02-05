import { useEffect, useRef, useState } from 'react';

/**
 * Hook personnalisé pour les animations au scroll
 * Utilise Intersection Observer pour déclencher des animations
 * quand les éléments entrent dans le viewport
 */
export const useScrollAnimation = (options = {}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  const defaultOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
    triggerOnce: true,
    ...options
  };

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (defaultOptions.triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!defaultOptions.triggerOnce) {
          setIsVisible(false);
        }
      },
      {
        threshold: defaultOptions.threshold,
        rootMargin: defaultOptions.rootMargin
      }
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, [defaultOptions.threshold, defaultOptions.rootMargin, defaultOptions.triggerOnce]);

  return [ref, isVisible];
};

/**
 * Hook pour animer plusieurs éléments avec un délai échelonné
 */
export const useStaggeredAnimation = (itemCount, baseDelay = 100) => {
  const [ref, isVisible] = useScrollAnimation();
  
  const getDelay = (index) => {
    return isVisible ? `${index * baseDelay}ms` : '0ms';
  };

  return [ref, isVisible, getDelay];
};

/**
 * Composant wrapper pour les animations au scroll
 */
export const AnimateOnScroll = ({ 
  children, 
  animation = 'fadeUp',
  delay = 0,
  duration = 600,
  className = '',
  ...options 
}) => {
  const [ref, isVisible] = useScrollAnimation(options);

  const animations = {
    fadeUp: {
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateY(0)' : 'translateY(30px)'
    },
    fadeDown: {
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateY(0)' : 'translateY(-30px)'
    },
    fadeLeft: {
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateX(0)' : 'translateX(-30px)'
    },
    fadeRight: {
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'translateX(0)' : 'translateX(30px)'
    },
    fadeIn: {
      opacity: isVisible ? 1 : 0
    },
    scaleUp: {
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'scale(1)' : 'scale(0.9)'
    },
    zoomIn: {
      opacity: isVisible ? 1 : 0,
      transform: isVisible ? 'scale(1)' : 'scale(0.5)'
    }
  };

  const style = {
    ...animations[animation],
    transition: `all ${duration}ms cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms`
  };

  return (
    <div ref={ref} style={style} className={className}>
      {children}
    </div>
  );
};

export default useScrollAnimation;
