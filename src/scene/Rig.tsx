import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { computeScreenWorldMetrics, type ScreenWorldMetrics } from '../utils/screenMath';
import { computeShowcaseCameraPose } from './showcasePose';
import { cinematicRefs, cinematicState } from './timeline';

const desiredPos = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();
const currentTarget = new THREE.Vector3();
const offsetVec = new THREE.Vector3();
const screenPos = new THREE.Vector3();
const screenMetrics: ScreenWorldMetrics = {
  center: new THREE.Vector3(),
  normal: new THREE.Vector3(),
  up: new THREE.Vector3(),
  width: 1,
  height: 1,
  distanceByHeight: 1,
  distanceByWidth: 1,
  finalDistance: 1,
  quaternion: new THREE.Quaternion(),
};

export function Rig({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const initialized = useRef(false);
  const prevModeRef = useRef<'stage' | 'showcase'>('stage');

  useFrame((state, delta) => {
    const aspect = state.size.width / Math.max(state.size.height, 1);
    const inShowcase = !cinematicState.tableRigVisible || cinematicState.showcaseMix >= 0.5;
    const mode: 'stage' | 'showcase' = inShowcase ? 'showcase' : 'stage';
    const modeChanged = prevModeRef.current !== mode;
    prevModeRef.current = mode;

    if (mode === 'showcase') {
      computeShowcaseCameraPose(state.size.width, state.size.height, desiredPos, desiredTarget);
    } else {
      desiredTarget.set(cinematicState.targetX, cinematicState.targetY, cinematicState.targetZ);
      desiredPos.set(cinematicState.cameraX, cinematicState.cameraY, cinematicState.cameraZ);

      // Pull back proportionally along the view ray on narrow portrait screens so the circular table stays framed
      if (aspect < 1) {
        const portraitPullback = Math.min(1 / Math.max(aspect, 0.44), 2.1);
        offsetVec.subVectors(desiredPos, desiredTarget).multiplyScalar(portraitPullback);
        desiredPos.copy(desiredTarget).add(offsetVec);
      }

      if (
        cinematicState.enterMix > 0.0001 &&
        cinematicRefs.screenMesh &&
        state.camera instanceof THREE.PerspectiveCamera
      ) {
        const metrics = computeScreenWorldMetrics(
          cinematicRefs.screenMesh,
          state.camera,
          screenMetrics
        );
        const fillDistance = Math.max(
          Math.min(metrics.distanceByHeight, metrics.distanceByWidth) * 0.65,
          state.camera.near + 0.08
        );
        screenPos.copy(metrics.center).addScaledVector(metrics.normal, fillDistance);
        desiredPos.lerp(screenPos, cinematicState.enterMix);
        desiredTarget.lerp(metrics.center, cinematicState.enterMix);
      }
    }

    if (!initialized.current || reducedMotion || modeChanged) {
      state.camera.position.copy(desiredPos);
      currentTarget.copy(desiredTarget);
      state.camera.lookAt(currentTarget);
      initialized.current = true;
      return;
    }

    const factor = 1 - Math.pow(1 - 0.22, Math.min(delta, 0.05) * 60);
    state.camera.position.lerp(desiredPos, factor);
    currentTarget.lerp(desiredTarget, factor);
    state.camera.lookAt(currentTarget);
  });

  return null;
}
