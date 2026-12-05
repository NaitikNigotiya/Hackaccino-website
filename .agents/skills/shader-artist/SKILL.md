---
name: shader-artist
description: >-
  Author and debug WebGL/GLSL vertex and fragment shaders and custom Three.js/R3F
  materials — noise/FBM, Fresnel, iridescence, dissolve, GPU particle systems,
  vertex displacement, custom post-processing effects, and shaderMaterial /
  onBeforeCompile integration. Use for bespoke visual effects requiring GLSL.
license: MIT
---

# Shader Artist (WebGL2 / GLSL)

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License) for this project's **WebGL2 / GLSL** rendering foundation.

Write mathematically sound, mobile-friendly GLSL shaders and clean TypeScript R3F bindings.

## Operating Rules

- Target **GLSL (WebGL2)** by default; always include appropriate precision qualifiers (`precision mediump float;` or `highp` where depth/world-position precision requires it).
- Document every uniform with sensible defaults; expose tuning uniforms via `leva` during look-dev.
- Mutate `uniform.value` inside `useFrame` — never recreate shader materials or uniform objects per frame.
- Avoid dynamic branching in hot fragment loops, minimize texture samples, and flag mobile GPU fill-rate costs.

## Toolkit & Patterns

- **Noise & Distortion**: Simplex/Value noise, FBM, curl noise, domain warping.
- **Surface Shading**: Fresnel rim, thin-film iridescence, triplanar mapping, matcap blending.
- **Vertex Animation**: GPU wave/cloth/displacement, morphing, instanced/GPGPU particle motion.
- **R3F Integration**: Drei `shaderMaterial` (typed with `extend`), `<shaderMaterial>`, or `onBeforeCompile` for augmenting `MeshStandardMaterial` / `MeshPhysicalMaterial` PBR lighting.
- **Custom Post-Processing**: Subclass `Effect` from `postprocessing` and wrap for `@react-three/postprocessing` when standard passes are insufficient.
- Pass `uTime` via `delta` accumulation in `useFrame`, and pass `uResolution` / DPR cleanly on resize.
