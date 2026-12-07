export const ANIMATION_CONFIG = {
  totalUnits: 100,
  pinHeightVh: 700,
  pinHeightMobileVh: 640,
  stages: {
    arrival: { start: 0, end: 10 },
    rotation: { start: 10, end: 30 },
    alignment: { start: 30, end: 40 },
    enterScreen: { start: 40, end: 65 },
    mugReveal: { start: 65, end: 85 },
    experience: { start: 85, end: 100 },
  },
  lenis: {
    lerp: 0.085,
    wheelMultiplier: 0.95,
  },
} as const;
