---
name: scaffold-3d-site
description: >-
  Architecture and setup reference for a Vite + React + TypeScript + React Three
  Fiber + Drei + Postprocessing + GSAP + Lenis 3D website. Use when verifying
  or extending the 3D Canvas skeleton, scene structure, or WebGL entry setup.
license: MIT
---

# Scaffold 3D Site (Project Baseline)

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License) for this workspace's initialized WebGL-first stack.

This workspace is already initialized with **React 19 + TypeScript + Vite + Tailwind CSS + Three.js + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing` + `gsap` + `@gsap/react` + `lenis` + `leva` + `r3f-perf`**.

## Recommended Source Structure

```text
src/
  scene/             # <Canvas> wrapper, lighting, Environment, post-processing, 3D scene modules
  components/        # UI overlays, HUD, DOM sections
  shaders/           # GLSL vertex/fragment shaders and custom materials
  hooks/             # Lenis + ScrollTrigger hooks, reduced-motion, responsive quality
  utils/             # Math/lerp helpers, asset loaders, disposal helpers
  assets/            # Imported local assets (models, hdri, textures)
public/
  models/            # Runtime-fetched compressed GLB models
  hdri/              # HDRI / EXR environment maps
```

## Canonical `<Canvas>` Skeleton (WebGL Baseline)

```tsx
import { Canvas } from '@react-three/fiber';
import { Environment, Loader } from '@react-three/drei';
import { Suspense } from 'react';
import { Experience } from './Experience';

export function SceneCanvas() {
  return (
    <>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.5, 6], fov: 45, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#0a0a0f']} />
        <Suspense fallback={null}>
          <Experience />
          <Environment preset="city" />
        </Suspense>
      </Canvas>
      <Loader />
    </>
  );
}
```

## Rules

- Keep `<Canvas>` mounted at the root layout level (single WebGL context).
- Wrap async assets (`useGLTF`, `<Environment>`) in `<Suspense>`.
- In dev mode, optionally mount `<Perf position="top-left" />` from `r3f-perf` and Leva controls (`<Leva hidden={!isDev} />`).
- Do not install `@studio-freight/lenis` (deprecated); use `lenis`.
