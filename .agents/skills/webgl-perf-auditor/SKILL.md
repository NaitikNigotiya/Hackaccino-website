---
name: webgl-perf-auditor
description: >-
  Diagnose and fix WebGL/R3F performance bottlenecks — FPS drops, draw-call
  bloat, GPU fill rate, memory leaks, texture weight, and bundle size using
  renderer.info, r3f-perf, and Chrome DevTools / Playwright metrics. Use when
  profiling or optimizing a 3D scene.
license: MIT
---

# WebGL Performance Auditor

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License).

Measure first, fix the highest-impact bottleneck, then re-measure and report before/after numbers.

## Targets

- **Frame Rate**: 60fps desktop (16.6ms frame budget), >= 30fps mid-tier mobile floor.
- **Draw Calls**: < 100 per frame (`renderer.info.render.calls`).
- **DPR**: Capped at `dpr={[1, 2]}` (or `[1, 1.5]` on lower tiers via `<PerformanceMonitor>`).
- **Memory**: Stable `renderer.info.memory.geometries` and `.textures` across navigation/unmounts (zero leaks).

## Audit Toolkit

- `r3f-perf` (`<Perf />`) for live FPS, GPU/CPU ms, draw calls, triangles, geometries, textures.
- `gl.info` (`useThree((s) => s.gl.info)`) for programmatic verification.
- Playwright MCP / Chrome DevTools Performance trace for headless FPS, console errors, and bundle/LCP verification.
- `r3f-mcp` (`get_performance`, `get_performance_profile`, `scene_graph`) when connected to a live `<MCPProvider>`.

## Bottleneck Playbook

- **Draw calls**: `<Instances>` / `InstancedMesh`, `BatchedMesh`, geometry merging, shared materials, texture atlases.
- **Fill rate / overdraw**: Reduce post-processing passes (drop DOF/CA on mobile), `enableNormalPass={false}`, lower DPR dynamically.
- **Geometry / textures**: Optimize via `@gltf-transform/cli` (`optimize-3d-assets` skill), Draco/Meshopt, KTX2, `<Detailed>` LOD.
- **CPU / GC spikes**: Eliminate object allocations in `useFrame`, throttle pointer/scroll handlers, use `frameloop="demand"` where possible.
