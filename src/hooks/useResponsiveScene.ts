import { useEffect, useState } from 'react';
import { SCENE_CONFIG } from '../config/sceneConfig';

export type ViewportTier = 'mobile' | 'tablet' | 'laptop' | 'desktop';

export interface ResponsiveSceneState {
  tier: ViewportTier;
  width: number;
  height: number;
  aspect: number;
  isPortrait: boolean;
  cameraPreset: {
    position: readonly [number, number, number];
    target: readonly [number, number, number];
  };
}

function resolveTier(width: number): ViewportTier {
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  if (width < 1536) return 'laptop';
  return 'desktop';
}

function getState(): ResponsiveSceneState {
  if (typeof window === 'undefined') {
    return {
      tier: 'desktop',
      width: 1440,
      height: 900,
      aspect: 1.6,
      isPortrait: false,
      cameraPreset: SCENE_CONFIG.camera.start,
    };
  }

  const width = window.innerWidth;
  const height = Math.max(window.innerHeight, 1);
  const aspect = width / height;
  const isPortrait = aspect < 1;
  const tier = resolveTier(width);

  const cameraPreset = SCENE_CONFIG.camera.start;

  return {
    tier,
    width,
    height,
    aspect,
    isPortrait,
    cameraPreset,
  };
}

export function useResponsiveScene(): ResponsiveSceneState {
  const [state, setState] = useState<ResponsiveSceneState>(() => getState());

  useEffect(() => {
    const onResize = () => {
      setState(getState());
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, []);

  return state;
}
