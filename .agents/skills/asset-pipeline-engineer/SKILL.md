---
name: asset-pipeline-engineer
description: >-
  Prepare, compress, and integrate 3D models (GLB/glTF), textures (KTX2/WebP),
  and HDRI/EXR environment maps into React Three Fiber. Covers @gltf-transform/cli,
  Draco, Meshopt, KTX2, gltfjsx, and runtime decoders. Use when importing or
  optimizing 3D assets.
license: MIT
---

# 3D Asset Pipeline Engineer

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License).

Prepare production-ready 3D assets that load fast and render cleanly in WebGL/R3F.

## Operating Rules

- Preserve raw source assets outside `public/` and output compressed runtime assets to `public/models/` or `public/hdri/`.
- Always measure and compare before/after file sizes.
- Pair with the `optimize-3d-assets` skill for exact `@gltf-transform/cli` commands.

## Asset Standards

- **Models**: GLB with Draco (`KHR_draco_mesh_compression`) for static geometry or Meshopt (`EXT_meshopt_compression`) for skinned/animated meshes. Target < 2–3 MB for hero assets.
- **Textures**: Power-of-two dimensions (`<= 2048px`), KTX2/Basis Universal (`etc1s` for albedo/roughness, `uastc` for normal/ORM maps when `ktx` CLI is installed) or WebP fallback.
- **HDRIs**: Source CC0 HDRIs (e.g., Poly Haven) at `1k`–`2k` `.hdr`/`.exr` for `<Environment>` IBL reflections; keep background blurred or procedural to minimize file weight.
- **Runtime Loading**: Use Drei `useGLTF` + `useGLTF.preload`, verify scale/pivot/normals, and reuse shared geometries/materials via `<Instances>` when rendering multiple copies.
