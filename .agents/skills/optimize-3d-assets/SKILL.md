---
name: optimize-3d-assets
description: >-
  Optimize and compress 3D models and textures for the web using @gltf-transform/cli,
  Draco geometry compression, Meshopt compression, and KTX2/Basis texture
  compression, and generate typed R3F components with gltfjsx. Use when preparing
  GLB/glTF models, textures, or HDRIs for production.
license: MIT
---

# Optimize 3D Assets for the Web

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License).

Always keep original source assets outside `public/` (e.g., `src/assets/source/`), write optimized `.glb` outputs to `public/models/`, and record before/after file sizes.

## Step 1 — Inspect the Model

```powershell
npx @gltf-transform/cli inspect input.glb
```

Check triangle count, draw call / primitive count, texture dimensions, and existing extensions (`KHR_draco_mesh_compression`, `EXT_meshopt_compression`, `KHR_texture_basisu`).

## Step 2 — Optimize Pipeline

### Option A: All-in-one optimize (Draco + cleanup)
```powershell
npx @gltf-transform/cli optimize input.glb public/models/output.glb --compress draco
```

### Option B: Meshopt compression (fast decode, great for skinned/animated meshes)
```powershell
npx @gltf-transform/cli optimize input.glb public/models/output.glb --compress meshopt
```

### Option C: KTX2 / Basis Universal texture compression
> Requires `ktx` (KTX-Software CLI) installed on PATH for `etc1s` / `uastc` encoding.

```powershell
npx @gltf-transform/cli etc1s input.glb output.glb
# or higher quality for normal/ORM maps:
npx @gltf-transform/cli uastc input.glb output.glb
```

### Resize oversized textures first:
```powershell
npx @gltf-transform/cli resize input.glb resized.glb --width 2048 --height 2048
```

## Step 3 — Generate Typed R3F Components (Optional)

```powershell
npx gltfjsx public/models/output.glb -t -o src/components/Model.tsx
```

## Step 4 — Runtime Decoders (R3F / Drei)

- Drei `useGLTF` configures `DRACOLoader` and `MeshoptDecoder` automatically; for offline/self-hosted deployments, place Three.js decoders from `node_modules/three/examples/jsm/libs/draco/` and `basis/` in `public/` and pass local decoder paths.
- Preload critical hero assets with `useGLTF.preload('/models/output.glb')`.
- Target < 2–3 MB for hero GLBs and < 100 draw calls across the full scene.
