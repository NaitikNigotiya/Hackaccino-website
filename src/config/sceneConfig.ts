import { tokens } from '../utils/tokens';

export const SCENE_ASSETS = {
  macbookModel: '/models/macbook.glb',
  mugModel: '/models/mug.glb',
} as const;

export const SCENE_CONFIG = {
  camera: {
    fov: 32,
    near: 0.04,
    far: 50,
    start: {
      position: [3.0, 2.6, 5.2] as const,
      target: [0.0, 0.72, 0.0] as const,
    },
    aligned: {
      position: [0.0, 1.7, 4.4] as const,
      target: [0.0, 1.0, 0.0] as const,
    },
    mugShowcase: {
      position: [0.0, 0.32, 2.48] as const,
      target: [0.04, 0.24, 0.0] as const,
    },
  },
  table: {
    radius: 1.65,
    thickness: 0.088,
    initialRotationY: -0.9,
    color: '#1a1a1c',
  },
  laptop: {
    position: [-0.35, 0, 0.02] as const,
    scale: 0.043,
    baseYOffset: 0.0458,
    screenIdleColor: '#080808',
    screenFinalColor: tokens.bg,
    screenSpillColor: '#ffb877',
    screenSpillIntensity: 0.35,
  },
  tableMug: {
    position: [0.87, 0, 0.22] as const,
    rotationY: 0,
    scale: 3.25,
  },
  heroMug: {
    baseScale: 3.25,
    startY: -1.4,
    endY: -0.04,
    startScale: 0.6,
    endScale: 1.25,
    startRotY: -Math.PI,
    endRotY: 0,
  },
  lighting: {
    exposure: 1.2,
    envIntensityInitial: 1.22,
    envIntensityAligned: 0.16,
    keyPosition: [-1.45, 2.35, -1.25] as const,
    keyIntensity: 68,
    fillPosition: [3.8, 1.4, 3.2] as const,
    fillIntensity: 0.12,
    rimPosition: [2.8, 2.5, -3.6] as const,
    rimIntensity: 2.8,
    rimColor: '#E4ECF8',
  },
  postProcessing: {
    bloomThreshold: 0.96,
    bloomSmoothing: 0.22,
    bloomIntensity: 0.28,
    vignetteOffset: 0.28,
    vignetteDarknessInitial: 0.36,
    vignetteDarknessAligned: 0.65,
    noiseOpacity: 0.03,
  },
  steam: {
    initialOpacity: 0.36,
    initialSoftness: 0.45,
    initialTurbulence: 1.15,
    initialDissipation: 0.58,
    initialSpeed: 0.26,
    initialEdgeFade: 0.36,
  },
} as const;
