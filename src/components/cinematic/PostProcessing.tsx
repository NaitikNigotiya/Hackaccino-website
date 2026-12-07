import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  EffectComposer,
  N8AO,
  Noise,
  SMAA,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction, ToneMappingMode, type VignetteEffect } from 'postprocessing';
import { SCENE_CONFIG } from '../../config/sceneConfig';
import { cinematicState } from '../../scene/timeline';

interface PostProcessingProps {
  isMobile: boolean;
  enableDepthOfField: boolean;
}

export function PostProcessing({ isMobile }: PostProcessingProps) {
  const vignetteRef = useRef<VignetteEffect>(null);

  useFrame(() => {
    if (vignetteRef.current) {
      vignetteRef.current.darkness = cinematicState.vignetteDarkness;
    }
  });

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <N8AO
        aoRadius={0.32}
        distanceFalloff={0.85}
        intensity={0.9}
        quality={isMobile ? 'performance' : 'medium'}
        halfRes={isMobile}
      />
      <Bloom
        mipmapBlur
        luminanceThreshold={SCENE_CONFIG.postProcessing.bloomThreshold}
        luminanceSmoothing={SCENE_CONFIG.postProcessing.bloomSmoothing}
        intensity={SCENE_CONFIG.postProcessing.bloomIntensity}
      />
      <Vignette
        ref={vignetteRef}
        eskil={false}
        offset={SCENE_CONFIG.postProcessing.vignetteOffset}
        darkness={SCENE_CONFIG.postProcessing.vignetteDarknessInitial}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Noise
        opacity={SCENE_CONFIG.postProcessing.noiseOpacity}
        blendFunction={BlendFunction.OVERLAY}
      />
      <SMAA />
    </EffectComposer>
  );
}
