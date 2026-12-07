import type * as THREE from 'three';
import { SCENE_CONFIG } from '../config/sceneConfig';

/**
 * Compute deterministic showcase camera position and look-at target for a viewport size.
 * Shared between Rig (live rendering) and timeline release projection math.
 */
export function computeShowcaseCameraPose(
  width: number,
  height: number,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
): void {
  outPos.set(
    SCENE_CONFIG.camera.mugShowcase.position[0],
    SCENE_CONFIG.camera.mugShowcase.position[1],
    SCENE_CONFIG.camera.mugShowcase.position[2]
  );
  outTarget.set(
    SCENE_CONFIG.camera.mugShowcase.target[0],
    SCENE_CONFIG.camera.mugShowcase.target[1],
    SCENE_CONFIG.camera.mugShowcase.target[2]
  );

  const aspect = height > 0 ? width / height : 1;
  // Narrow/mobile viewports: keep the scaled mug comfortably framed near the top center
  if (width <= 900 || aspect < 1) {
    outTarget.x = 0;
    outTarget.y -= 0.58;
  }
}
