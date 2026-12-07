import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { SCENE_ASSETS, SCENE_CONFIG } from '../../config/sceneConfig';
import { cinematicRefs, cinematicState } from '../../scene/timeline';
import { createScreenSheenTexture } from '../../utils/assetLoader';

RectAreaLightUniformsLib.init();

const colorIdle = new THREE.Color(SCENE_CONFIG.laptop.screenIdleColor);
const colorFinal = new THREE.Color(SCENE_CONFIG.laptop.screenFinalColor);

const KEYCAP_MATERIAL_NAMES = new Set(['eJObPwhgFzvfaoZ', 'WnHKXHhScfUbJQi']);

const TRACKPAD_MATERIAL_NAMES = new Set(['iyDJFXmHelnMTbD', 'YYwBgwvcyZVOOAA']);

const CHASSIS_ALUMINUM_MATERIAL_NAMES = new Set([
  'zhGRTuGrQoJflBD',
  'lmWQsEjxpsebDlK',
  'nDsMUuDKliqGFdU',
  'CRQixVLpahJzhJc',
  'LpqXZqhaGCeSzdu',
  'gMtYExgrEUqPfln',
  'JvMFZolVCdpPqjj',
  'PaletteMaterial001',
  'PaletteMaterial003',
  'SLGkCohDDelqXBu',
]);

export function Laptop() {
  const { scene: sourceScene } = useGLTF(SCENE_ASSETS.macbookModel, true, true);
  const screenMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const sheenMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const sheenMeshRef = useRef<THREE.Mesh | null>(null);

  const { clonedScene, screenMesh, screenMat, sheenMat, sheenTex } = useMemo(() => {
    const clone = sourceScene.clone(true);
    const foundScreen = clone.getObjectByName('Screen') as THREE.Mesh | undefined;
    const lidPivot = clone.getObjectByName('LidPivot');

    // Keep lid open around ~108 degrees (base geometry ~110 deg + subtle 0.03 rad forward tilt)
    if (lidPivot) {
      lidPivot.rotation.x = 0.03;
    }

    const mat = new THREE.MeshBasicMaterial({
      color: SCENE_CONFIG.laptop.screenIdleColor,
      toneMapped: false,
    });

    const tex = createScreenSheenTexture();
    const sMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
      toneMapped: false,
    });

    if (foundScreen && foundScreen.isMesh) {
      foundScreen.material = mat;

      // Faint ~8% diagonal glossy reflection overlay plane; fades to 0 by scroll 38%
      const sheenMesh = new THREE.Mesh(foundScreen.geometry, sMat);
      sheenMesh.name = 'ScreenSheen';
      sheenMesh.position.copy(foundScreen.position);
      sheenMesh.rotation.copy(foundScreen.rotation);
      sheenMesh.scale.copy(foundScreen.scale);
      sheenMesh.position.z += 0.012;
      sheenMesh.position.y += 0.004;
      sheenMesh.renderOrder = 2;
      foundScreen.parent?.add(sheenMesh);
    }

    const calibratedMats = new Set<THREE.Material>();
    clone.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || mesh.name === 'ScreenSheen') return;

      mesh.castShadow = mesh !== foundScreen;
      mesh.receiveShadow = mesh !== foundScreen;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (!m || calibratedMats.has(m)) return;
        calibratedMats.add(m);
        if (m instanceof THREE.MeshStandardMaterial) {
          if (KEYCAP_MATERIAL_NAMES.has(m.name)) {
            m.color.set('#0C0D10');
            m.roughness = 0.6;
            m.metalness = 0.04;
            m.metalnessMap = null;
            m.roughnessMap = null;
            m.envMapIntensity = 0.45;
          } else if (TRACKPAD_MATERIAL_NAMES.has(m.name)) {
            m.color.set('#1C1E22');
            m.metalness = 0.68;
            m.roughness = 0.28;
            m.metalnessMap = null;
            m.roughnessMap = null;
            m.envMapIntensity = 1.05;
          } else if (m.name === 'PaletteMaterial001' || m.name === 'PaletteMaterial003') {
            m.color.set('#CFD4DD');
            m.metalness = 1.0;
            m.roughness = 0.3;
            m.metalnessMap = null;
            m.roughnessMap = null;
            m.envMapIntensity = 1.35;
          } else if (CHASSIS_ALUMINUM_MATERIAL_NAMES.has(m.name)) {
            // Space Black / dark Titanium aluminum (metalness 1, roughness 0.3)
            m.color.set(m.map ? '#B0B5BF' : '#4E525B');
            m.metalness = 1.0;
            m.roughness = 0.3;
            m.metalnessMap = null;
            m.roughnessMap = null;
            m.envMapIntensity = 1.4;
          } else {
            m.envMapIntensity = 0.95;
          }
          m.needsUpdate = true;
        }
      });
    });

    return {
      clonedScene: clone,
      screenMesh: foundScreen ?? null,
      screenMat: mat,
      sheenMat: sMat,
      sheenTex: tex,
    };
  }, [sourceScene]);

  useEffect(() => {
    screenMatRef.current = screenMat;
    sheenMatRef.current = sheenMat;
    sheenMeshRef.current =
      (clonedScene.getObjectByName('ScreenSheen') as THREE.Mesh | undefined) ?? null;
    cinematicRefs.screenMesh = screenMesh;

    return () => {
      if (cinematicRefs.screenMesh === screenMesh) {
        cinematicRefs.screenMesh = null;
      }
      screenMatRef.current = null;
      sheenMatRef.current = null;
      sheenMeshRef.current = null;
      screenMat.dispose();
      sheenMat.dispose();
      sheenTex.dispose();
    };
  }, [clonedScene, screenMat, screenMesh, sheenMat, sheenTex]);

  useFrame(() => {
    if (screenMatRef.current) {
      screenMatRef.current.color.lerpColors(colorFinal, colorIdle, cinematicState.screenGlowMix);
    }
    if (sheenMatRef.current && sheenMeshRef.current) {
      sheenMatRef.current.opacity = 0.085 * cinematicState.screenGlowMix;
      sheenMeshRef.current.visible = cinematicState.screenGlowMix > 0.002;
    }
  });

  return (
    <group
      name="LaptopGroup"
      position={[
        SCENE_CONFIG.laptop.position[0],
        SCENE_CONFIG.laptop.baseYOffset,
        SCENE_CONFIG.laptop.position[2],
      ]}
    >
      <group scale={SCENE_CONFIG.laptop.scale}>
        <primitive object={clonedScene} />
      </group>
    </group>
  );
}
