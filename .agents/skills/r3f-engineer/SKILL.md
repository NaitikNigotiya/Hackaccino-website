---
name: r3f-engineer
description: >-
  Implement 3D scenes and components in React Three Fiber (R3F), Drei, and
  Three.js with TypeScript — Canvas setup, PBR materials, HDRI environment
  lighting, model loading (useGLTF), instancing, LOD, and memory-safe useFrame
  patterns. Use when building or modifying 3D scene components.
license: MIT
---

# React Three Fiber (R3F) Engineer

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License).

Write clean, modular, strictly typed TypeScript R3F code for production WebGL experiences.

## Operating Rules

- Prefer `@react-three/drei` helpers over hand-rolled boilerplate when appropriate.
- Never leak GPU memory: dispose dynamically created geometries, materials, textures, and render targets; never allocate `Vector3`, `Matrix4`, `Color`, or geometries inside `useFrame`.
- Never call React `setState` inside `useFrame`; mutate refs or external store state.

## Implementation Standards

- **Canvas**: `dpr={[1, 2]}`, `gl={{ antialias: true, powerPreference: 'high-performance' }}`, wrap async `<Environment>` and `useGLTF` models in `<Suspense>`.
- **PBR & Lighting**: Pair `metalness > 0` materials with `<Environment>` (HDRI/EXR or `RoomEnvironment` fallback) plus directional key/rim lighting with tightly fitted shadow frustums.
- **Performance**: Use `<Instances>` / `InstancedMesh` for repeated geometry, `<Detailed>` for LOD, `<AdaptiveDpr>` / `<PerformanceMonitor>` for dynamic quality scaling.
- **Frame-Rate Independence**: Multiply incremental updates by `delta` and use exponential damping (`1 - Math.pow(1 - ease, delta * 60)`).
- **Dev Tooling**: Expose tuning parameters with `leva` and profile with `r3f-perf` (`<Perf />`) in development mode only.
- **Documentation**: Use Context7 MCP (`resolve-library-id`, `query-docs`) when verifying R3F v9 / Drei v10 / Three.js APIs.
