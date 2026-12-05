---
name: awwwards-3d
description: >-
  Build production-grade Awwwards-style scroll-driven 3D websites in the visual
  language of Active Theory, Lusion, 14islands, Bonhomme, Resn, Studio Freight,
  Locomotive, and Igloo Inc. Use when designing or implementing an Awwwards-style
  3D site, scroll-driven 3D storytelling, WebGL hero, interactive product showcase,
  cinematic lighting/materials, or smooth scroll choreography with Three.js, R3F,
  GSAP ScrollTrigger, and Lenis. Adapted for this project's React + TypeScript +
  Vite + R3F + Drei + @react-three/postprocessing stack.
license: MIT
---

# Awwwards-Style 3D Websites (Adapted for R3F + Vite + TypeScript)

> Adapted from [tsogjavklann/awwwards-3d](https://github.com/tsogjavklann/awwwards-3d) (MIT License) for this project's WebGL-first **React + TypeScript + Vite + React Three Fiber + Drei + `@react-three/postprocessing` + GSAP + Lenis** stack.

You are building scroll-driven, cinematic 3D web experiences in the lineage of Active Theory, Lusion, 14islands, Bonhomme, Resn, Studio Freight, Locomotive, and Igloo Inc. The aesthetic target is **premium, slow, lerped, glossy, atmospheric** — never snappy, never busy, never default.

## Core Philosophy

Read these before touching code. They are the difference between "Three.js demo" and "Awwwards Site of the Day".

1. **Aesthetics > Geometry.** A low-poly form with a good HDRI, ACESFilmic tone mapping, and subtle bloom looks better than a 200k-poly model lit by a single DirectionalLight. Spend budget on lighting/post-processing first, geometry last.
2. **Lerp everything.** No value should ever change instantly. Camera position, rotation, scroll progress, mouse position, even raycaster targets — all run through a framerate-independent damping factor (`1 - Math.pow(1 - ease, delta * 60)` or `maath/easing`). The world feels alive because nothing snaps.
3. **WebGL-first + R3F modular architecture.** Keep a single `<Canvas>` mounted with modular scene components, clean TypeScript interfaces, and deterministic resource cleanup. (The vanilla `.html` files in `assets/templates/` and `references/POST_PROCESSING.md` are retained as visual/architectural references.)
4. **Mobile first, performance always.** Cap `dpr={[1, 2]}`. Frustum-cull. Halve or scale down post-processing on mobile via `<PerformanceMonitor>`.
5. **ACESFilmic tone mapping is non-negotiable.** Use `ACESFilmicToneMapping` and `SRGBColorSpace` (or `<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />` when using `@react-three/postprocessing`).
6. **`metalness > 0` requires an environment map.** A metallic material with no envMap is a black blob. Always mount `<Environment>` (HDRI or `RoomEnvironment` fallback) before introducing metals/glass.
7. **60fps target on desktop, 30fps floor on mobile.** If you can't hit it, cut post-processing passes before cutting geometry — the eye notices noise more than triangles.

## Project Tech Stack Alignment

- **Core**: React 19, TypeScript, Vite, Tailwind CSS
- **3D**: `three`, `@react-three/fiber`, `@react-three/drei`
- **Post-processing**: `@react-three/postprocessing` + `postprocessing` (version-matched to `three@0.187.x`; set `multisampling={0}` when paired with custom passes or HDR buffers as needed, and manage tone mapping inside `<EffectComposer>` via `<ToneMapping mode={ToneMappingMode.ACES_FILMIC} />`)
- **Glass / Transmission**: `MeshPhysicalMaterial` (`transmission`, `dispersion`, `ior`, `thickness`) or Drei `<MeshTransmissionMaterial>` when backbuffer/temporal distortion is needed
- **Motion**: `gsap` + `ScrollTrigger` + `@gsap/react` + `lenis` (NOT `@studio-freight/lenis`)

## The 5-Step Workflow

### Step 1 — Identify the Experience Archetype

Pick one primary archetype and commit:

| Archetype | Pattern | Reference |
|---|---|---|
| **Object showcase** | Single hero object, camera orbits/zooms on scroll | Bonhomme product pages, Apple AirPods Pro |
| **Room walkthrough** | Camera path through 3D interior | Igloo Inc., Bruno Simon portfolio |
| **Tunnel** | Camera flies forward through endless geometry | Active Theory experiments |
| **Vertical descent** | Scroll = falling/rising through layers | 14islands case studies |
| **Flyover** | Camera traverses a landscape | Lusion case studies |
| **Particle field** | Thousands of points reacting to scroll/mouse | Resn experiments |

### Step 2 — Plan Assets

1. **Three.js primitives & procedural geometry** (`references/PROCEDURAL_GEOMETRY.md`) — ideal for abstract/hero forms.
2. **Blender via headless pipeline** (`references/BLENDER_PIPELINE.md`, `scripts/export_glb.py`) — GLB with Draco/Meshopt + KTX2.
3. **Poly Haven** — CC0 HDRIs and PBR textures (`assets/hdri/README.md`).

### Step 3 — Architect Scene & Scroll Rig

- Single persistent `<Canvas dpr={[1, 2]} gl={{ antialias: true, powerPreference: 'high-performance' }}>`.
- Single source of truth for scroll: `Lenis` synced to `gsap` ticker and `ScrollTrigger.update` (or Drei `<ScrollControls>` for pure in-canvas experiences).
- Reference `assets/templates/` only for visual/cinematic inspiration, implementing components in TypeScript under `src/`.

### Step 4 — Layer the Polish (in order)

1. **HDRI / `<Environment>`** applied for realistic reflections.
2. **Tone mapping** — `ACESFilmic`, exposure `1.0`–`1.2`.
3. **Lighting** — key `DirectionalLight` with tuned shadow frustum + environment fill.
4. **Post-processing (`<EffectComposer>`)** — `Bloom` (`mipmapBlur`, threshold ~0.85) → `Vignette` → `ToneMapping (ACES_FILMIC)` → subtle `Noise` / film grain (`opacity` ~0.04) last.
5. **Lenis** smooth scroll wired to GSAP `ScrollTrigger.update`.
6. **Custom cursor / micro-interactions** (optional, quiet, non-gimmicky).
7. **Scroll timeline** — GSAP `ScrollTrigger` driving refs/store, lerped in `useFrame`.

### Step 5 — Performance Audit

- [ ] 60fps on desktop, 30fps floor on mobile
- [ ] `dpr` capped at `[1, 2]`
- [ ] GLB files Draco/Meshopt-compressed, textures KTX2 where supported
- [ ] No `console.log` or object allocations inside `useFrame`
- [ ] All animations driven by `delta` time (`1 - Math.pow(1 - ease, delta * 60)`), not frame count
- [ ] Reduced motion (`prefers-reduced-motion: reduce`) respected

## Hard Rules — Never Do These

1. **No snap animations.** Every property change goes through lerp or GSAP `ease`.
2. **No `metalness > 0` without an environment map.**
3. **No uncapped `pixelRatio`.** Always cap at 2.
4. **No uncompressed production GLBs.** Compress with `@gltf-transform/cli` (Draco/Meshopt + KTX2).
5. **No auto-play audio.** Gate behind user gesture with a persistent mute toggle.
6. **No `console.log` in the render loop.**
7. **No mixing CSS `scroll-behavior: smooth` with Lenis.** Lenis owns scroll.
8. **No `OrbitControls` in production hero views** (unless explicitly building an interactive viewer/configurator).
9. **No `ShaderMaterial` without `precision` declarations.**
10. **No raycasting against the entire scene every frame.**
11. **No frame-count-based animation.** Always use `delta`.

## Reference Files (Load On Demand)

- [references/ARCHITECTURE.md](./references/ARCHITECTURE.md) — scene structure, lerp/scroll loop, render order
- [references/PATTERNS.md](./references/PATTERNS.md) — 33 code snippets (adapted concepts apply to R3F)
- [references/PROCEDURAL_GEOMETRY.md](./references/PROCEDURAL_GEOMETRY.md) — math-driven shapes & displacement
- [references/BLENDER_PIPELINE.md](./references/BLENDER_PIPELINE.md) — Blender export config & GLB optimization
- [references/SHADERS.md](./references/SHADERS.md) — GLSL building blocks (noise, fresnel, dispersion)
- [references/POST_PROCESSING.md](./references/POST_PROCESSING.md) — bloom, DOF, grain, vignette order & rationale
- [references/TRANSITIONS.md](./references/TRANSITIONS.md) — page transitions
- [references/ANTI_PATTERNS.md](./references/ANTI_PATTERNS.md) — what kills the aesthetic and why
