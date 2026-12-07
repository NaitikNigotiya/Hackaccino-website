import * as THREE from 'three';

type Canvas2DWithLetterSpacing = CanvasRenderingContext2D & {
  letterSpacing?: string;
};

let cachedTexture: THREE.CanvasTexture | null = null;
let cachedPromise: Promise<THREE.CanvasTexture> | null = null;
let refCount = 0;

/**
 * Generates the high-resolution "Hail CSI" decal texture after ensuring
 * "Manrope Variable" 800 weight is fully loaded in the browser font registry.
 */
export async function makeMugLabel(gl: THREE.WebGLRenderer): Promise<THREE.CanvasTexture> {
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.load('800 330px "Manrope Variable"');
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d') as Canvas2DWithLetterSpacing | null;
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.transform(1, 0, -0.2, 1, 0, 0);
    ctx.font = '800 330px "Manrope Variable", sans-serif';
    if ('letterSpacing' in ctx) {
      ctx.letterSpacing = '-8px';
    }
    ctx.fillStyle = '#ECE8E1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Hail CSI', 0, 0);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = gl.capabilities.getMaxAnisotropy();
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  return texture;
}

export function acquireMugLabel(gl: THREE.WebGLRenderer): Promise<THREE.CanvasTexture> {
  refCount += 1;

  if (cachedTexture) {
    return Promise.resolve(cachedTexture);
  }

  if (!cachedPromise) {
    cachedPromise = makeMugLabel(gl).then((texture) => {
      if (refCount <= 0) {
        texture.dispose();
        cachedTexture = null;
        cachedPromise = null;
        return texture;
      }
      cachedTexture = texture;
      return texture;
    });
  }

  return cachedPromise;
}

export function releaseMugLabel(): void {
  refCount = Math.max(0, refCount - 1);
  if (refCount === 0) {
    if (cachedTexture) {
      cachedTexture.dispose();
      cachedTexture = null;
    }
    cachedPromise = null;
  }
}
