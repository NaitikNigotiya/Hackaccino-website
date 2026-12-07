import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import vertexShader from '../../shaders/steam.vert.glsl?raw';
import fragmentShader from '../../shaders/steam.frag.glsl?raw';
import { cinematicState } from '../../scene/timeline';

interface SteamProps {
  position?: [number, number, number];
  scale?: number;
  opacityOverride?: number;
  softnessOverride?: number;
}

function syncSteamUniforms(
  mat: THREE.ShaderMaterial | null,
  dt: number,
  opacity: number,
  softness: number
) {
  if (!mat) return;
  mat.uniforms.uTime.value += dt;
  mat.uniforms.uOpacity.value = opacity;
  mat.uniforms.uSoftness.value = softness;
  mat.uniforms.uTurbulence.value = cinematicState.steamTurbulence;
  mat.uniforms.uDissipation.value = cinematicState.steamDissipation;
  mat.uniforms.uSpeed.value = cinematicState.steamSpeed;
  mat.uniforms.uEdgeFade.value = cinematicState.steamEdgeFade;
}

export function Steam({
  position = [0, 0.155, 0],
  scale = 1,
  opacityOverride,
  softnessOverride,
}: SteamProps) {
  const matARef = useRef<THREE.ShaderMaterial>(null);
  const matBRef = useRef<THREE.ShaderMaterial>(null);
  const matCRef = useRef<THREE.ShaderMaterial>(null);

  const { geo, matA, matB, matC } = useMemo(() => {
    const planeGeo = new THREE.PlaneGeometry(0.088, 0.215, 8, 18);

    const makeMaterial = (phase: number) =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: phase },
          uOpacity: { value: cinematicState.steamOpacity },
          uSoftness: { value: cinematicState.steamSoftness },
          uTurbulence: { value: cinematicState.steamTurbulence },
          uDissipation: { value: cinematicState.steamDissipation },
          uSpeed: { value: cinematicState.steamSpeed },
          uEdgeFade: { value: cinematicState.steamEdgeFade },
          uColor: { value: new THREE.Color('#BFC6D2') },
          uRimColor: { value: new THREE.Color('#F2F6FC') },
        },
      });

    return {
      geo: planeGeo,
      matA: makeMaterial(0),
      matB: makeMaterial(7.9),
      matC: makeMaterial(16.2),
    };
  }, []);

  useEffect(() => {
    return () => {
      geo.dispose();
      matA.dispose();
      matB.dispose();
      matC.dispose();
    };
  }, [geo, matA, matB, matC]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const opacity = opacityOverride ?? cinematicState.steamOpacity;
    const softness = softnessOverride ?? cinematicState.steamSoftness;

    syncSteamUniforms(matARef.current, dt, opacity, softness);
    syncSteamUniforms(matBRef.current, dt, opacity * 0.82, softness);
    syncSteamUniforms(matCRef.current, dt, opacity * 0.68, softness + 0.08);
  });

  return (
    <group name="SteamGroup" position={position} scale={scale}>
      <mesh geometry={geo} position={[0, 0, 0]} rotation={[0, 0.25, 0]}>
        <primitive object={matA} ref={matARef} attach="material" />
      </mesh>
      <mesh geometry={geo} position={[0.004, 0.008, -0.004]} rotation={[0, -0.7, 0]}>
        <primitive object={matB} ref={matBRef} attach="material" />
      </mesh>
      <mesh geometry={geo} position={[-0.004, 0.014, 0.003]} rotation={[0, 1.15, 0]}>
        <primitive object={matC} ref={matCRef} attach="material" />
      </mesh>
    </group>
  );
}
