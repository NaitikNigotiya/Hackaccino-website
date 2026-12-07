import { Suspense, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { Rig } from '../../scene/Rig';
import { preloadCinematicAssets } from '../../utils/assetLoader';
import { StudioLighting } from './StudioLighting';
import { PostProcessing } from './PostProcessing';
import { TableRig } from './TableRig';
import { Laptop } from './Laptop';
import { CoffeeMug } from './CoffeeMug';
import { HeroMug } from './HeroMug';
import { Steam } from './Steam';

preloadCinematicAssets();

interface SceneProps {
  dpr: [number, number];
  isMobile: boolean;
  shadowMapSize: number;
  enablePostProcessing: boolean;
  enableDepthOfField: boolean;
  reducedMotion?: boolean;
  onSceneReady?: () => void;
}

function SceneReadyNotifier({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    onReady?.();
  }, [onReady]);
  return null;
}

export function Scene({
  dpr,
  isMobile,
  shadowMapSize,
  enablePostProcessing,
  enableDepthOfField,
  reducedMotion = false,
  onSceneReady,
}: SceneProps) {
  const [ready, setReady] = useState(false);
  const [isPageHidden, setIsPageHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );

  useEffect(() => {
    const handleVisibility = () => {
      setIsPageHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const handleReady = useCallback(() => {
    setReady(true);
    onSceneReady?.();
  }, [onSceneReady]);

  return (
    <div
      className="scene-canvas pointer-events-none fixed inset-0 z-[1] h-screen w-full"
      style={{ pointerEvents: 'none' }}
    >
      {!ready && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center bg-[#080808]"
        >
          <span className="font-mono text-xs tracking-[0.16em] text-grey">Preparing studio</span>
        </div>
      )}

      <Canvas
        frameloop={isPageHidden ? 'never' : 'always'}
        shadows={{ type: THREE.PCFShadowMap }}
        dpr={dpr}
        style={{ pointerEvents: 'none' }}
        camera={{
          fov: SCENE_CONFIG.camera.fov,
          near: SCENE_CONFIG.camera.near,
          far: SCENE_CONFIG.camera.far,
          position: [
            SCENE_CONFIG.camera.start.position[0],
            SCENE_CONFIG.camera.start.position[1],
            SCENE_CONFIG.camera.start.position[2],
          ],
        }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: SCENE_CONFIG.lighting.exposure,
        }}
      >
        <Suspense fallback={null}>
          <StudioLighting shadowMapSize={shadowMapSize} />
          <TableRig>
            <Laptop />
            <CoffeeMug
              name="TableMug"
              position={[
                SCENE_CONFIG.tableMug.position[0],
                SCENE_CONFIG.tableMug.position[1],
                SCENE_CONFIG.tableMug.position[2],
              ]}
              rotation={[0, SCENE_CONFIG.tableMug.rotationY, 0]}
              scale={SCENE_CONFIG.tableMug.scale}
            >
              <Steam position={[0, 0.16, 0]} />
            </CoffeeMug>
          </TableRig>
          <HeroMug reducedMotion={reducedMotion} />
          <Rig reducedMotion={reducedMotion} />
          {enablePostProcessing && (
            <PostProcessing isMobile={isMobile} enableDepthOfField={enableDepthOfField} />
          )}
          <SceneReadyNotifier onReady={handleReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
