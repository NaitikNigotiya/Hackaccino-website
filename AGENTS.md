---
description: Project-level technical standards, skill activation map, and MCP rules for the 3D scroll-animation WebGL application.
---

# Project Agent Instructions

## 1. Architecture & Rendering Foundation

- **Core Stack**: React 19, TypeScript (strict), Vite, Tailwind CSS v4.
- **3D Rendering**: Three.js (`three`), `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`.
- **Primary Renderer**: **WebGL** (single persistent `<Canvas>`, `dpr={[1, 2]}`, `ACESFilmicToneMapping`, HDRI/IBL via `<Environment>` for PBR materials).
- **Motion & Scroll**: `gsap` + `ScrollTrigger` + `@gsap/react` + `lenis` (single scroll source of truth; never set CSS `scroll-behavior: smooth`).
- **Asset Pipeline**: `@gltf-transform/cli` with Draco, Meshopt, and KTX2/Basis compression.
- **Dev Tooling**: `leva`, `r3f-perf`, `r3f-mcp`, ESLint, Prettier.

## 2. Automatic Skill Activation Map

Load the relevant skill from `.agents/skills/<name>/SKILL.md` before planning or writing code in that domain:

- **Architecture & Budgets**: `threejs-architect` — scene graph, render strategy, FPS/draw-call/asset budgets.
- **Awwwards Craft & Look-Dev**: `awwwards-3d` — experience archetypes, lighting order, anti-patterns, delta-based lerping.
- **R3F Scene Implementation**: `r3f-engineer` and `scaffold-3d-site` — Canvas setup, Drei helpers, memory disposal, TypeScript patterns.
- **Shaders & Custom Materials**: `shader-artist` — WebGL2 GLSL, `shaderMaterial`, `onBeforeCompile`, FBM/noise/Fresnel.
- **Scroll & Camera Choreography**: `scroll-3d-scene` and `motion-choreographer` — Lenis + GSAP ScrollTrigger sync, `CatmullRomCurve3` camera rigs, `prefers-reduced-motion`.
- **Post-Processing**: `add-postprocessing` — `<EffectComposer>`, `Bloom`, `DepthOfField`, `Vignette`, `ToneMapping`, `Noise`, `SMAA`.
- **3D Asset Optimization**: `optimize-3d-assets` and `asset-pipeline-engineer` — `@gltf-transform/cli`, Draco, Meshopt, KTX2, `gltfjsx`.
- **Performance Auditing**: `webgl-perf-auditor` — draw-call ceilings (< 100), `r3f-perf`, `gl.info`, instancing, LOD.
- **UI & Typography Craft**: `unslop` — eliminating generic AI UI tells, spacing/color/type discipline, clean overlays over 3D scenes.

## 3. MCP Server Usage

- **Context7**: Query up-to-date documentation for React Three Fiber v9, Drei v10, Three.js, GSAP, Lenis, and `@react-three/postprocessing` before guessing APIs.
- **Playwright MCP**: Verify live rendered output, console errors, scroll interactions, and responsive layouts in headless/headed Chromium.
- **R3F MCP**: Inspect live scene graphs, bounds, transforms, materials, performance, and screenshots when `<MCPProvider>` is mounted in dev mode.

## 4. Boundaries

- Never install packages with `--force` or `--legacy-peer-deps`.
- Never mutate React state inside `useFrame` or `ScrollTrigger.onUpdate`; use refs/stores and delta-time interpolation.
- Never load `metalness > 0` PBR materials without an active environment map (`<Environment>`).
- Do not fabricate UI, 3D scenes, or landing pages unless explicitly requested by the user.
