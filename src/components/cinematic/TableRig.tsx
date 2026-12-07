import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { ContactShadows } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { cinematicRefs, cinematicState } from '../../scene/timeline';
import { createLeatherNormalTexture } from '../../utils/assetLoader';

interface TableRigProps {
  children?: ReactNode;
}

export function TableRig({ children }: TableRigProps) {
  const groupRef = useRef<THREE.Group>(null);

  const resources = useMemo(() => {
    const r = SCENE_CONFIG.table.radius;
    const h = SCENE_CONFIG.table.thickness;
    const b = 0.018;

    // Multi-segment smooth chamfer/bevel around top and bottom rim so highlights catch cleanly
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0, -h),
      new THREE.Vector2(r - b, -h),
      new THREE.Vector2(r - b * 0.35, -h + b * 0.25),
      new THREE.Vector2(r, -h + b),
      new THREE.Vector2(r, -b),
      new THREE.Vector2(r - b * 0.25, -b * 0.35),
      new THREE.Vector2(r - b * 0.65, -b * 0.08),
      new THREE.Vector2(r - b, 0),
      new THREE.Vector2(0, 0),
    ];

    const tableGeo = new THREE.LatheGeometry(profile, 96);
    tableGeo.computeVertexNormals();

    // Planar UVs across the top surface so leather grain never pinches radially at center
    const posAttr = tableGeo.attributes.position;
    const uvAttr = tableGeo.attributes.uv;
    for (let i = 0; i < posAttr.count; i++) {
      const px = posAttr.getX(i);
      const py = posAttr.getY(i);
      const pz = posAttr.getZ(i);
      if (py > -0.025) {
        uvAttr.setXY(i, px / (r * 2) + 0.5, pz / (r * 2) + 0.5);
      }
    }
    uvAttr.needsUpdate = true;

    const pedestalGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.4, 48);

    // Fine procedural leather-like grain normal map
    const normalMap = createLeatherNormalTexture(512);

    const tableMat = new THREE.MeshPhysicalMaterial({
      color: SCENE_CONFIG.table.color,
      metalness: 0.6,
      roughness: 0.38,
      clearcoat: 0.4,
      clearcoatRoughness: 0.14,
      normalMap,
      normalScale: new THREE.Vector2(0.14, 0.14),
      envMapIntensity: 1.25,
    });

    const pedestalMat = new THREE.MeshStandardMaterial({
      color: '#101012',
      roughness: 0.7,
      metalness: 0.26,
      envMapIntensity: 0.45,
    });

    return { tableGeo, pedestalGeo, normalMap, tableMat, pedestalMat };
  }, []);

  useEffect(() => {
    cinematicRefs.tableRigGroup = groupRef.current;
    if (groupRef.current) {
      groupRef.current.rotation.y = cinematicState.tableRotationY;
    }
    return () => {
      cinematicRefs.tableRigGroup = null;
      resources.tableGeo.dispose();
      resources.pedestalGeo.dispose();
      resources.normalMap.dispose();
      resources.tableMat.dispose();
      resources.pedestalMat.dispose();
    };
  }, [resources]);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.visible = cinematicState.tableRigVisible && cinematicState.showcaseMix < 0.5;
    groupRef.current.rotation.y = cinematicState.tableRotationY;
  });

  return (
    <group ref={groupRef} name="TableRig" position={[0, 0, 0]}>
      <mesh
        name="StudioTableTop"
        geometry={resources.tableGeo}
        material={resources.tableMat}
        receiveShadow
      />
      <mesh
        name="StudioTablePedestal"
        geometry={resources.pedestalGeo}
        material={resources.pedestalMat}
        position={[0, -(SCENE_CONFIG.table.thickness + 0.7), 0]}
      />
      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.48}
        scale={2.9}
        blur={0.75}
        far={0.45}
        resolution={512}
        frames={1}
        color="#000000"
      />
      {children}
    </group>
  );
}
