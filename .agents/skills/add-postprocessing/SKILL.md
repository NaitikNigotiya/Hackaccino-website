---
name: add-postprocessing
description: >-
  Add and tune a cinematic post-processing pipeline in React Three Fiber using
  @react-three/postprocessing and postprocessing — bloom, depth of field,
  vignette, chromatic aberration, film grain/noise, ACES filmic tone mapping,
  and SMAA. Use when adding or tuning post-processing passes in an R3F scene.
license: MIT
---

# Add Post-Processing to an R3F Scene

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License).

Post-processing turns a raw WebGL render into a cinematic frame, but every full-screen pass costs GPU fill rate. Add passes intentionally within the frame budget.

## Canonical `<EffectComposer>` Setup

```tsx
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
  Noise,
  ChromaticAberration,
  ToneMapping,
  SMAA,
} from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode } from 'postprocessing';

export function PostProcessingEffects({ enableHeavyEffects = true }: { enableHeavyEffects?: boolean }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        intensity={0.5}
        luminanceThreshold={0.85}
        luminanceSmoothing={0.2}
        mipmapBlur
      />
      {enableHeavyEffects && (
        <>
          <DepthOfField focusDistance={0.01} focalLength={0.08} bokehScale={2.5} />
          <ChromaticAberration offset={[0.0006, 0.0006]} />
        </>
      )}
      <Vignette eskil={false} offset={0.2} darkness={0.75} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} />
      <SMAA />
    </EffectComposer>
  );
}
```

> **Note:** `ToneMappingMode` and `BlendFunction` are imported from `postprocessing`, not `@react-three/postprocessing`. Place `<ToneMapping />` before final film grain/noise so grain sits on tone-mapped LDR values.

## Tuning & Performance Rules

- **Bloom**: keep `luminanceThreshold >= 0.8` and `mipmapBlur` enabled so only HDR highlights/emissives (`emissiveIntensity > 1`, `toneMapped={false}`) glow.
- **DepthOfField / ChromaticAberration**: disable or scale down on mobile / low-tier devices via Drei `<PerformanceMonitor>`.
- **Normal Pass**: keep `enableNormalPass={false}` unless using SSAO/SSR/effects that explicitly sample scene normals.
- **Tone mapping consistency**: when using `<ToneMapping />` inside `<EffectComposer>`, avoid double tone-mapping on materials unless intentionally exempted (`toneMapped={false}` for bloom emitters).
- **Verify FPS**: profile with `r3f-perf` (`<Perf />`) after enabling or modifying passes.
