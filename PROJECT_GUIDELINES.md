# Project Guidelines

Technical architecture, development standards, integrated skills, and tooling rules for this 3D scroll-animation WebGL project.

---

## 1. Technology Stack

| Layer                   | Technologies                                                             | Notes                                                                          |
| ----------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| **Core Framework**      | React 19, TypeScript 5.9, Vite 8, Tailwind CSS 4                         | Strict TypeScript (`tsc -b`), `@tailwindcss/vite` plugin                       |
| **3D Rendering**        | Three.js, `@react-three/fiber`, `@react-three/drei`                      | WebGL primary renderer, single persistent `<Canvas>`                           |
| **Animation & Scroll**  | GSAP, `ScrollTrigger`, `@gsap/react`, `lenis`                            | Single scroll source of truth; GSAP ticker drives Lenis                        |
| **Cinematic Rendering** | `@react-three/postprocessing`, `postprocessing`, PBR materials, HDRI IBL | `ACESFilmicToneMapping`, `<Environment>`, `Bloom`, `Vignette`, `Noise`, `SMAA` |
| **Asset Optimization**  | `@gltf-transform/cli`, `draco3dgltf`, `meshoptimizer`, KTX2/Basis        | CLI optimization via `npm run gltf:inspect` / `npm run gltf:optimize`          |
| **Dev & Quality**       | `leva`, `r3f-perf`, `r3f-mcp`, ESLint 10, Prettier 3                     | Dev-only HUD/profiling; clean flat ESLint + Prettier config                    |

---

## 2. Directory Structure

```text
.
├── .agents/
│   └── skills/                     # Antigravity project-level skills (progressive disclosure)
│       ├── add-postprocessing/     # 3d-web-pack (MIT)
│       ├── asset-pipeline-engineer/# 3d-web-pack (MIT)
│       ├── awwwards-3d/            # tsogjavklann/awwwards-3d (MIT, adapted for R3F)
│       ├── motion-choreographer/   # 3d-web-pack (MIT)
│       ├── optimize-3d-assets/     # 3d-web-pack (MIT)
│       ├── r3f-engineer/           # 3d-web-pack (MIT)
│       ├── scaffold-3d-site/       # 3d-web-pack (MIT)
│       ├── scroll-3d-scene/        # 3d-web-pack (MIT)
│       ├── shader-artist/          # 3d-web-pack (MIT)
│       ├── threejs-architect/      # 3d-web-pack (MIT)
│       ├── unslop/                 # heydamir/unslop (CC BY 4.0)
│       └── webgl-perf-auditor/     # 3d-web-pack (MIT)
├── public/
│   ├── hdri/                       # Runtime HDRI / EXR environment maps
│   └── models/                     # Optimized runtime GLB models
├── src/
│   ├── assets/                     # Bundled source assets (models, hdri, textures)
│   ├── components/                 # React UI / DOM overlays & HUD components
│   ├── hooks/                      # Scroll, reduced-motion, and performance hooks
│   ├── scene/                      # R3F <Canvas>, lighting, Environment, postprocessing, 3D modules
│   ├── shaders/                    # GLSL vertex/fragment shaders and custom materials
│   ├── utils/                      # Damping math, asset helpers, disposal utilities
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── AGENTS.md                       # Always-on Antigravity project rules
├── PROJECT_GUIDELINES.md           # This document
├── eslint.config.js
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 3. Integrated Skills & Agent Usage Rules

Skills are stored in `.agents/skills/<name>/SKILL.md` for Antigravity automatic progressive disclosure and mapped in `AGENTS.md`:

| Skill                     | Source & License                          | When to Activate                                                   |
| ------------------------- | ----------------------------------------- | ------------------------------------------------------------------ |
| `threejs-architect`       | `skinnye/3d-web-pack` (MIT, adapted)      | Before writing scene code: budgets, render mode, scene graph       |
| `awwwards-3d`             | `tsogjavklann/awwwards-3d` (MIT, adapted) | Creative direction, archetypes, lighting order, anti-patterns      |
| `r3f-engineer`            | `skinnye/3d-web-pack` (MIT, adapted)      | Building R3F `<Canvas>`, meshes, Drei helpers, disposal            |
| `scaffold-3d-site`        | `skinnye/3d-web-pack` (MIT, adapted)      | Root `<Canvas>` & project skeleton verification                    |
| `shader-artist`           | `skinnye/3d-web-pack` (MIT, adapted)      | Custom WebGL2 GLSL shaders, `shaderMaterial`, `onBeforeCompile`    |
| `scroll-3d-scene`         | `skinnye/3d-web-pack` (MIT, adapted)      | Wiring `lenis` + `gsap` `ScrollTrigger` or Drei `<ScrollControls>` |
| `motion-choreographer`    | `skinnye/3d-web-pack` (MIT, adapted)      | Camera splines, scroll timelines, pointer parallax, reduced motion |
| `add-postprocessing`      | `skinnye/3d-web-pack` (MIT, adapted)      | `<EffectComposer>` pass ordering, bloom, tone mapping, grain       |
| `optimize-3d-assets`      | `skinnye/3d-web-pack` (MIT, adapted)      | `@gltf-transform/cli` Draco, Meshopt, KTX2, `gltfjsx`              |
| `asset-pipeline-engineer` | `skinnye/3d-web-pack` (MIT, adapted)      | Model/HDRI preparation, runtime decoders, instancing               |
| `webgl-perf-auditor`      | `skinnye/3d-web-pack` (MIT, adapted)      | Profiling draw calls, FPS, GPU memory via `r3f-perf` & `gl.info`   |
| `unslop`                  | `heydamir/unslop` (CC BY 4.0)             | Auditing UI overlays, typography, spacing, and visual restraint    |

### Attribution & Licensing Notes

- **Unslop** by Damir Sokolovsky (`@heydamir`, `https://github.com/heydamir/unslop`) is licensed under **CC BY 4.0**; attribution and `LICENSE` / `CITATION.cff` are preserved in `.agents/skills/unslop/`.
- **3D Web Pack** (`https://github.com/skinnye/3d-web-pack`) and **Awwwards 3D** (`https://github.com/tsogjavklann/awwwards-3d`) are licensed under **MIT**; both were adapted to remove Claude Code-specific frontmatter, align with `lenis` (instead of retired `@studio-freight/lenis`), enforce WebGL as primary renderer, and align with React 19 + R3F 9 + `@react-three/postprocessing`.

---

## 4. Architectural Standards & Reference Patterns

### Reference Repositories Evaluated

1. **`14islands/r3f-scroll-rig` (MIT)**: Adopted pattern — keep a single persistent `<Canvas>` at the app root to avoid WebGL context exhaustion, and synchronize DOM layout geometry with 3D space via `ResizeObserver`/`IntersectionObserver` + Lenis rather than mounting multiple canvases.
2. **`Alex-DG/r3f-gsap-scrolltrigger-vite`**: Adopted pattern — clean separation between `scene`/`canvas` modules and `dom` UI modules; modernized from legacy React 17/R3F 7 to React 19 + R3F 9 + `@gsap/react` (`useGSAP()`).
3. **`donmccurdy/glTF-Transform` (MIT)**: Adopted pattern — keep raw models outside `public/`, inspect with `gltf-transform inspect`, and compress geometry (Draco/Meshopt) and textures (KTX2/WebP) reproducibly.
4. **`theatre-js/theatre` (Apache-2.0)**: Retained as an optional reference for visual keyframe timeline tooling if future scenes require studio-style sequence editing.

### Non-Negotiable Engineering Standards

1. **WebGL Foundation**: Target WebGL2 with `dpr={[1, 2]}`, `ACESFilmicToneMapping`, and `SRGBColorSpace`.
2. **PBR + HDRI**: Never render `metalness > 0` materials without an active `<Environment>` (HDRI or `RoomEnvironment` fallback).
3. **Framerate-Independent Motion**: All per-frame lerps and animations inside `useFrame` must use `delta`:
   `factor = 1 - Math.pow(1 - ease, delta * 60)`.
4. **Zero Render-Loop Allocations or `setState`**: Never call React `setState` or allocate `Vector3`/`Matrix4`/`Color` inside `useFrame` or `ScrollTrigger.onUpdate`.
5. **Single Scroll Source of Truth**: Lenis owns smooth scrolling (`html { scroll-behavior: auto; }`) and feeds `ScrollTrigger.update` via `gsap.ticker`. Respect `prefers-reduced-motion: reduce`.
6. **Performance Budget**: Target 60fps desktop / 30fps mobile floor, `< 100` draw calls, `< 3 MB` hero GLBs, and dynamic quality scaling via Drei `<PerformanceMonitor>` / `<AdaptiveDpr>`.
7. **Memory Discipline**: Dispose procedural geometries, materials, textures, and render targets on unmount.
8. **Clean Dependencies**: Never use `--force` or `--legacy-peer-deps`.

---

## 5. Design Tokens & Typography

- **Palette & Fonts (`src/index.css`)**: Tailwind v4 `@theme` tokens (`--color-black-100` `#0A0E15` through `--color-white-60` `#BFC6D4`, semantic `--color-bg` / `--color-surface` / `--color-border` / `--color-header` / `--color-body` / `--color-muted`, and accents `--color-accent` `#F5A524`, `--color-accent-glow` `#FFC866`, `--color-accent-deep` `#B8741A`, `--color-cool` `#5EEAD4`).
- **Fonts**: `@fontsource-variable/space-grotesk` (`--font-display`), `@fontsource-variable/manrope` (`--font-sans`), and `@fontsource-variable/jetbrains-mono` (`--font-mono`).
- **Three.js Token Mirror (`src/utils/tokens.ts`)**: Exports `tokens` (`bg`, `surface`, `border`, `mutedUi`, `mutedUiSubtle`, `header`, `body`, `secondary`, `accent`, `accentGlow`, `accentDeep`, `cool`) so `<color attach="background" args={[tokens.bg]} />` and hero emissive materials stay synchronized with CSS. Use `accent` / `accentGlow` sparingly so only the hero accent blooms above the Bloom `luminanceThreshold`.

---

## 6. MCP Server Integrations

Global Antigravity MCP configuration (`~/.gemini/config/mcp_config.json`):

- **`context7`** (`@upstash/context7-mcp`): Live, version-accurate docs for Three.js, R3F, Drei, GSAP, Lenis, and Tailwind.
- **`playwright`** (`@playwright/mcp@latest`): Headless/browser verification, console error checks, and visual snapshots.
- **`r3f-mcp`** (`r3f-mcp-server --port 3333`): Live R3F scene graph inspection, transform/material checks, spatial queries, and `r3f_reference` knowledge base (requires mounting `<MCPProvider port={3333}>` inside `<Canvas gl={{ preserveDrawingBuffer: true }}>` in development).

---

## 7. Verification Commands

```powershell
npm run typecheck      # TypeScript check (tsc --noEmit)
npm run lint           # ESLint flat config check
npm run format:check   # Prettier formatting check
npm run build          # Production TypeScript + Vite bundle check
npm run dev            # Start Vite development server
```
