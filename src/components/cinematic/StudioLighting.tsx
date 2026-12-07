import { useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { cinematicState } from '../../scene/timeline';

interface StudioLightingProps {
  shadowMapSize: number;
}

export function StudioLighting({ shadowMapSize }: StudioLightingProps) {
  const keySpotRef = useRef<THREE.SpotLight>(null);

  const keyTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.04, 0.02, 0.32);
    return obj;
  }, []);

  useFrame((state) => {
    state.scene.environmentIntensity = cinematicState.envIntensity;
    if (keySpotRef.current) {
      keySpotRef.current.intensity =
        SCENE_CONFIG.lighting.keyIntensity *
        (0.25 + 0.75 * Math.min(cinematicState.envIntensity, 1));
    }
  });

  return (
    <>
      <primitive object={keyTarget} />

      {/* Fixed Studio Lightformer Softboxes — environment never draws as background */}
      <Environment resolution={256} frames={1} background={false}>
        {/* Deep dark studio dome so clearcoat table & coffee stay dark outside light pools */}
        <mesh scale={20}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color="#121418" side={THREE.BackSide} />
        </mesh>

        {/* Left grazing softbox strip for aluminum chassis left bevel & mug left curve */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#F5EFE6"
          position={[-4.6, 1.9, 1.4]}
          rotation={[0, Math.PI / 2.2, 0]}
          scale={[5.2, 1.6, 1]}
        />

        {/* Subtle focused warm softbox behind-left to feed specular pool along palm rest & deck */}
        <Lightformer
          form="circle"
          intensity={2.2}
          color="#FFD6AD"
          position={[-2.2, 2.1, -3.4]}
          scale={[2.2, 1.8, 1]}
        />

        {/* Behind-right cool silver rim strip for lid outer edge, mug rim & table chamfer */}
        <Lightformer
          form="rect"
          intensity={5.6}
          color="#F0F5FF"
          position={[3.6, 2.2, -3.4]}
          rotation={[0, -Math.PI * 0.72, 0]}
          scale={[3.8, 2.0, 1]}
        />

        {/* Very low right-front fill */}
        <Lightformer
          form="rect"
          intensity={0.42}
          color="#8690A0"
          position={[4.2, 1.1, 3.2]}
          rotation={[0, -Math.PI / 2.6, 0]}
          scale={[4.2, 1.8, 1]}
        />
      </Environment>

      {/* Very low base ambient fill */}
      <ambientLight intensity={0.03} color="#C8D0DC" />

      {/* Warm upper-left SpotLight (#ffb877), narrow cone, penumbra 1, bright table pool + castShadow */}
      <spotLight
        ref={keySpotRef}
        target={keyTarget}
        position={SCENE_CONFIG.lighting.keyPosition}
        intensity={SCENE_CONFIG.lighting.keyIntensity}
        color="#ffb877"
        angle={0.4}
        penumbra={1}
        decay={1.45}
        distance={10}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.015}
        shadow-radius={3.0}
      />

      {/* Cool silver rim light from behind-right */}
      <directionalLight
        position={SCENE_CONFIG.lighting.rimPosition}
        intensity={SCENE_CONFIG.lighting.rimIntensity}
        color={SCENE_CONFIG.lighting.rimColor}
      />

      {/* Very low directional fill */}
      <directionalLight
        position={SCENE_CONFIG.lighting.fillPosition}
        intensity={SCENE_CONFIG.lighting.fillIntensity}
        color="#9EA6B4"
      />
    </>
  );
}
