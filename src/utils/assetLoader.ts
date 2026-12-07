import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SCENE_ASSETS } from '../config/sceneConfig';

export function createValueNoiseTexture(
  size: number,
  minByte: number,
  maxByte: number,
  repeat: number
): THREE.CanvasTexture {
  const gridSize = 32;
  const grid = new Float32Array(gridSize * gridSize);
  for (let i = 0; i < grid.length; i++) {
    grid[i] = Math.random();
  }

  const sampleGrid = (gx: number, gy: number) => {
    const x = ((gx % gridSize) + gridSize) % gridSize;
    const y = ((gy % gridSize) + gridSize) % gridSize;
    return grid[y * gridSize + x];
  };

  const smoothstep = (t: number) => t * t * (3 - 2 * t);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Two-octave tileable smooth noise
        const fx = (x / size) * gridSize;
        const fy = (y / size) * gridSize;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const tx = smoothstep(fx - ix);
        const ty = smoothstep(fy - iy);

        const n00 = sampleGrid(ix, iy);
        const n10 = sampleGrid(ix + 1, iy);
        const n01 = sampleGrid(ix, iy + 1);
        const n11 = sampleGrid(ix + 1, iy + 1);
        const base =
          n00 * (1 - tx) * (1 - ty) + n10 * tx * (1 - ty) + n01 * (1 - tx) * ty + n11 * tx * ty;

        const fx2 = (x / size) * gridSize * 2;
        const fy2 = (y / size) * gridSize * 2;
        const ix2 = Math.floor(fx2);
        const iy2 = Math.floor(fy2);
        const tx2 = smoothstep(fx2 - ix2);
        const ty2 = smoothstep(fy2 - iy2);
        const d00 = sampleGrid(ix2, iy2);
        const d10 = sampleGrid(ix2 + 1, iy2);
        const d01 = sampleGrid(ix2, iy2 + 1);
        const d11 = sampleGrid(ix2 + 1, iy2 + 1);
        const detail =
          d00 * (1 - tx2) * (1 - ty2) +
          d10 * tx2 * (1 - ty2) +
          d01 * (1 - tx2) * ty2 +
          d11 * tx2 * ty2;

        const combined = base * 0.72 + detail * 0.28;
        const byte = Math.round(minByte + combined * (maxByte - minByte));
        const idx = (y * size + x) * 4;
        img.data[idx] = byte;
        img.data[idx + 1] = byte;
        img.data[idx + 2] = byte;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeat, repeat);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function createMicroScratchedTableTextures(size = 1024) {
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Deterministic PRNG so surface micro-scratches are consistent across reloads
  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (rCtx && bCtx) {
    // Base smooth satin anodized roughness (~0.30) + subtle micro-grain
    const rImg = rCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const grain = (rand() - 0.5) * 10;
      const rByte = Math.round(78 + grain);
      const bByte = Math.round(128 + grain * 0.6);
      const idx = i * 4;
      rImg.data[idx] = rByte;
      rImg.data[idx + 1] = rByte;
      rImg.data[idx + 2] = rByte;
      rImg.data[idx + 3] = 255;

      bImg.data[idx] = bByte;
      bImg.data[idx + 1] = bByte;
      bImg.data[idx + 2] = bByte;
      bImg.data[idx + 3] = 255;
    }
    rCtx.putImageData(rImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);

    // Fine hairline micro-scratches catching light across satin metal/slate
    const scratchCount = 900;
    rCtx.lineCap = 'round';
    bCtx.lineCap = 'round';

    for (let i = 0; i < scratchCount; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const angle = rand() * Math.PI * 2;
      const len = 14 + rand() * 88;
      const dx = Math.cos(angle) * len;
      const dy = Math.sin(angle) * len;
      const alpha = 0.08 + rand() * 0.22;
      const width = 0.4 + rand() * 0.85;
      const tone = Math.round(108 + rand() * 44);

      rCtx.strokeStyle = `rgba(${tone}, ${tone}, ${tone}, ${alpha})`;
      rCtx.lineWidth = width;
      rCtx.beginPath();
      rCtx.moveTo(x, y);
      rCtx.lineTo(x + dx, y + dy);
      rCtx.stroke();

      const bTone = Math.round(92 + rand() * 24);
      bCtx.strokeStyle = `rgba(${bTone}, ${bTone}, ${bTone}, ${alpha * 0.85})`;
      bCtx.lineWidth = width;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + dx, y + dy);
      bCtx.stroke();
    }
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);
  roughnessMap.anisotropy = 8;
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { roughnessMap, bumpMap };
}

export function createLeatherNormalTexture(size = 512): THREE.CanvasTexture {
  // Tileable 2D value/cellular grain heightfield converted to tangent-space normals
  const cellGrid = 48;
  const jitterX = new Float32Array(cellGrid * cellGrid);
  const jitterY = new Float32Array(cellGrid * cellGrid);
  const cellBias = new Float32Array(cellGrid * cellGrid);

  let seed = 71329;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < cellGrid * cellGrid; i++) {
    jitterX[i] = 0.2 + rand() * 0.6;
    jitterY[i] = 0.2 + rand() * 0.6;
    cellBias[i] = rand() * 0.22;
  }

  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const gy = (y / size) * cellGrid;
    const cy0 = Math.floor(gy);
    for (let x = 0; x < size; x++) {
      const gx = (x / size) * cellGrid;
      const cx0 = Math.floor(gx);

      let minD2 = 9.0;
      let bias = 0.0;
      for (let oy = -1; oy <= 1; oy++) {
        const ny = (cy0 + oy + cellGrid) % cellGrid;
        for (let ox = -1; ox <= 1; ox++) {
          const nx = (cx0 + ox + cellGrid) % cellGrid;
          const idx = ny * cellGrid + nx;
          const px = cx0 + ox + jitterX[idx];
          const py = cy0 + oy + jitterY[idx];
          const dx = gx - px;
          const dy = gy - py;
          const d2 = dx * dx + dy * dy;
          if (d2 < minD2) {
            minD2 = d2;
            bias = cellBias[idx];
          }
        }
      }

      // Rounded leather pebble dome + subtle micro-pore noise
      const dome = Math.max(0, 1.0 - Math.sqrt(minD2) * 1.18);
      const smoothDome = dome * dome * (3.0 - 2.0 * dome);
      height[y * size + x] = smoothDome * 0.8 + bias + (rand() - 0.5) * 0.05;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const img = ctx.createImageData(size, size);
    const strength = 2.4;
    for (let y = 0; y < size; y++) {
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;

        const dx = (height[y * size + xp] - height[y * size + xm]) * strength;
        const dy = (height[yp * size + x] - height[ym * size + x]) * strength;
        const nx = -dx;
        const ny = -dy;
        const nz = 1.0;
        const invLen = 1.0 / Math.hypot(nx, ny, nz);

        const idx = (y * size + x) * 4;
        img.data[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
        img.data[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
        img.data[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.5, 3.5);
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createScreenSheenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    // Faint diagonal glossy screen reflection from top-left toward lower-right
    const grad = ctx.createLinearGradient(0, 0, 420, 460);
    grad.addColorStop(0, 'rgba(255, 224, 188, 0.92)');
    grad.addColorStop(0.28, 'rgba(232, 186, 144, 0.45)');
    grad.addColorStop(0.62, 'rgba(180, 140, 108, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function createEspressoCremaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = 128;
    const cy = 128;
    const grad = ctx.createRadialGradient(cx, cy, 42, cx, cy, 128);
    grad.addColorStop(0, '#070403');
    grad.addColorStop(0.68, '#140B06');
    grad.addColorStop(0.86, '#4C2E18');
    grad.addColorStop(0.95, '#7A4F2C');
    grad.addColorStop(1, '#321D0E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle micro-foam specks near the outer crema ring
    let seed = 9173;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 320; i++) {
      const a = rand() * Math.PI * 2;
      const rad = 98 + rand() * 26;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      ctx.fillStyle = `rgba(182, 130, 82, ${0.15 + rand() * 0.25})`;
      ctx.beginPath();
      ctx.arc(px, py, 0.6 + rand() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export function preloadCinematicAssets() {
  useGLTF.preload(SCENE_ASSETS.macbookModel, true, true);
  useGLTF.preload(SCENE_ASSETS.mugModel, true, true);
}
