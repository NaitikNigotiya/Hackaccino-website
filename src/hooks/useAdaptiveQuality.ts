import { useEffect, useState } from 'react';

export interface AdaptiveQualityState {
  dpr: [number, number];
  isMobile: boolean;
  enablePostProcessing: boolean;
  enableDepthOfField: boolean;
  shadowMapSize: number;
  reducedMotion: boolean;
  webglSupported: boolean;
}

function detectWebGL2(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function useAdaptiveQuality(): AdaptiveQualityState {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [webglSupported] = useState<boolean>(() => detectWebGL2());

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotionChange);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      mq.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return {
    dpr: isMobile ? [1, 1.25] : [1, 1.5],
    isMobile,
    enablePostProcessing: true,
    enableDepthOfField: !isMobile,
    shadowMapSize: 1024,
    reducedMotion,
    webglSupported,
  };
}
