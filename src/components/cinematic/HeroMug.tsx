import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { cinematicRefs, cinematicState } from '../../scene/timeline';
import { CoffeeMug } from './CoffeeMug';
import { Steam } from './Steam';

export function HeroMug({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const releaseRef = useRef<THREE.Group>(null);
  const outerRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  const floatTimeRef = useRef(0);

  useEffect(() => {
    const release = releaseRef.current;
    const outer = outerRef.current;
    if (outer) {
      outer.visible = cinematicState.heroMugVisible;
      outer.position.y = cinematicState.heroMugY;
      outer.scale.setScalar(cinematicState.heroMugScale);
      outer.rotation.y = cinematicState.heroMugRotY;
    }

    if (!release) return;
    const mesh = release.getObjectByName('HeroMugMesh');
    cinematicRefs.mugBodyMesh = mesh instanceof THREE.Mesh ? mesh : null;

    return () => {
      if (cinematicRefs.mugBodyMesh === mesh) {
        cinematicRefs.mugBodyMesh = null;
      }
    };
  }, []);

  useFrame((state, delta) => {
    const release = releaseRef.current;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!release || !outer || !inner) return;

    const visible = cinematicState.showcaseMix >= 0.5 && !cinematicState.mugReleasedOffscreen;
    release.visible = visible;
    outer.visible = visible;
    if (!visible) return;

    // Release wrapper: direct 1:1 scroll-driven world translation along camera up (no lerp, no fade, no scale)
    release.position.set(
      cinematicState.mugReleaseX,
      cinematicState.mugReleaseY,
      cinematicState.mugReleaseZ
    );

    const tracksMix = cinematicState.tracksActiveMix;
    const targetY = THREE.MathUtils.lerp(
      cinematicState.heroMugY,
      cinematicState.tracksY,
      tracksMix
    );
    const targetRotY = THREE.MathUtils.lerp(
      cinematicState.heroMugRotY,
      cinematicState.tracksRotY,
      tracksMix
    );

    // Keep desktop scale unchanged; on mobile (<= 900px) fix mug near top at ~0.6 scale
    const isNarrowViewport = state.size.width <= 900;
    const responsiveScale = isNarrowViewport
      ? THREE.MathUtils.lerp(
          cinematicState.heroMugScale,
          0.6,
          Math.max(cinematicState.showcaseMix, tracksMix)
        )
      : cinematicState.heroMugScale;

    // Outer group: strictly scroll-driven rise, scale, and rotation
    outer.position.y = targetY;
    outer.scale.setScalar(responsiveScale);
    outer.rotation.y = targetRotY;

    // Inner group: gentle sin-based idle bob (~0.06) and slight z/x sway (never reads scroll)
    if (reducedMotion) {
      inner.position.y = 0;
      inner.rotation.set(0, 0, 0);
      return;
    }

    floatTimeRef.current += Math.min(delta, 0.05);
    const t = floatTimeRef.current;
    const mix = cinematicState.heroMugBobMix;

    inner.position.y = Math.sin(t * 1.45) * 0.06 * mix;
    inner.rotation.z = Math.sin(t * 0.95) * 0.032 * mix;
    inner.rotation.x = Math.cos(t * 1.15) * 0.022 * mix;
  });

  return (
    <group ref={releaseRef} name="mugRelease">
      <group ref={outerRef} name="mugOuter" position={[0, SCENE_CONFIG.heroMug.startY, 0]}>
        <group ref={innerRef} name="mugFloat">
          <CoffeeMug
            name="HeroMug"
            position={[0, 0, 0]}
            rotation={[0, 0, 0]}
            scale={SCENE_CONFIG.heroMug.baseScale}
          >
            <Steam position={[0, 0.16, 0]} scale={1.12} />
          </CoffeeMug>
        </group>
      </group>
    </group>
  );
}
