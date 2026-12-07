import { forwardRef, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Decal, useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_ASSETS } from '../../config/sceneConfig';
import { acquireMugLabel, releaseMugLabel } from '../../scene/mugLabel';
import { createValueNoiseTexture } from '../../utils/assetLoader';

interface SharedMugMaterials {
  ceramicMat: THREE.MeshPhysicalMaterial;
  ceramicBumpMap: THREE.CanvasTexture;
  coffeeMat: THREE.MeshPhysicalMaterial;
  coffeeGeo: THREE.CircleGeometry;
  refCount: number;
}

let cachedMaterials: SharedMugMaterials | null = null;

function acquireSharedMugMaterials(): SharedMugMaterials {
  if (cachedMaterials) {
    cachedMaterials.refCount += 1;
    return cachedMaterials;
  }

  const ceramicBumpMap = createValueNoiseTexture(256, 120, 136, 4);

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    color: '#121315',
    roughness: 0.26,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    bumpMap: ceramicBumpMap,
    bumpScale: 0.00035,
    envMapIntensity: 1.35,
  });

  const coffeeMat = new THREE.MeshPhysicalMaterial({
    color: '#1a0f08',
    roughness: 0.1,
    metalness: 0.02,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.45,
  });

  const coffeeGeo = new THREE.CircleGeometry(0.0392, 48);

  cachedMaterials = {
    ceramicMat,
    ceramicBumpMap,
    coffeeMat,
    coffeeGeo,
    refCount: 1,
  };

  return cachedMaterials;
}

function releaseSharedMugMaterials() {
  if (!cachedMaterials) return;
  cachedMaterials.refCount -= 1;
  if (cachedMaterials.refCount <= 0) {
    cachedMaterials.ceramicMat.dispose();
    cachedMaterials.ceramicBumpMap.dispose();
    cachedMaterials.coffeeMat.dispose();
    cachedMaterials.coffeeGeo.dispose();
    cachedMaterials = null;
  }
}

export interface CoffeeMugProps {
  name?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  visible?: boolean;
  children?: ReactNode;
}

export const CoffeeMug = forwardRef<THREE.Group, CoffeeMugProps>(function CoffeeMug(
  {
    name = 'CoffeeMug',
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = 1,
    visible = true,
    children,
  },
  ref
) {
  const { nodes } = useGLTF(SCENE_ASSETS.mugModel, true, true);
  const mugNode = nodes.coffee_mug_target as THREE.Mesh;
  const gl = useThree((state) => state.gl);

  const [labelTexture, setLabelTexture] = useState<THREE.CanvasTexture | null>(null);
  const shared = useMemo(() => acquireSharedMugMaterials(), []);

  useEffect(() => {
    let active = true;
    void acquireMugLabel(gl).then((texture) => {
      if (active) {
        setLabelTexture(texture);
      }
    });

    return () => {
      active = false;
      releaseMugLabel();
    };
  }, [gl]);

  useEffect(() => {
    return () => {
      releaseSharedMugMaterials();
    };
  }, []);

  return (
    <group
      ref={ref}
      name={name}
      position={position}
      rotation={rotation}
      scale={scale}
      visible={visible}
    >
      <mesh
        name={`${name}Mesh`}
        geometry={mugNode.geometry}
        material={shared.ceramicMat}
        position={mugNode.position}
        rotation={mugNode.rotation}
        scale={mugNode.scale}
        castShadow
        receiveShadow
      >
        {/* Projected onto front +Z outer wall in coffee_mug_target local space (scaled by ~0.0683) */}
        {labelTexture && (
          <Decal
            position={[-0.2934, 0.689, -0.09]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1.44, 0.72, 0.72]}
          >
            <meshPhysicalMaterial
              map={labelTexture}
              transparent
              roughness={0.5}
              metalness={0}
              emissive="#ffffff"
              emissiveMap={labelTexture}
              emissiveIntensity={0.12}
              clearcoat={0.6}
              clearcoatRoughness={0.15}
              polygonOffset
              polygonOffsetFactor={-4}
              depthWrite={false}
            />
          </Decal>
        )}
      </mesh>

      {/* Espresso liquid inside mug cavity */}
      <mesh
        name={`${name}Coffee`}
        geometry={shared.coffeeGeo}
        material={shared.coffeeMat}
        position={[0, 0.088, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />

      {children}
    </group>
  );
});
