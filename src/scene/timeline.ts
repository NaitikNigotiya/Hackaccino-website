import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { ANIMATION_CONFIG } from '../config/animationConfig';
import { SCENE_CONFIG } from '../config/sceneConfig';
import { computeShowcaseCameraPose } from './showcasePose';

gsap.registerPlugin(ScrollTrigger);

export interface CinematicState {
  progress: number;
  tableRotationY: number;
  cameraX: number;
  cameraY: number;
  cameraZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  screenGlowMix: number;
  screenLightMix: number;
  backdropOpacity: number;
  envIntensity: number;
  vignetteDarkness: number;
  enterMix: number;
  showcaseMix: number;
  tableRigVisible: boolean;
  heroMugVisible: boolean;
  heroMugY: number;
  heroMugScale: number;
  heroMugRotY: number;
  heroMugBobMix: number;
  tracksActiveMix: number;
  tracksRotY: number;
  tracksY: number;
  mugReleaseX: number;
  mugReleaseY: number;
  mugReleaseZ: number;
  mugReleasedOffscreen: boolean;
  steamOpacity: number;
  steamSoftness: number;
  steamTurbulence: number;
  steamDissipation: number;
  steamSpeed: number;
  steamEdgeFade: number;
}

const initialCinematicState: CinematicState = {
  progress: 0,
  tableRotationY: SCENE_CONFIG.table.initialRotationY,
  cameraX: SCENE_CONFIG.camera.start.position[0],
  cameraY: SCENE_CONFIG.camera.start.position[1],
  cameraZ: SCENE_CONFIG.camera.start.position[2],
  targetX: SCENE_CONFIG.camera.start.target[0],
  targetY: SCENE_CONFIG.camera.start.target[1],
  targetZ: SCENE_CONFIG.camera.start.target[2],
  screenGlowMix: 1,
  screenLightMix: 1,
  backdropOpacity: 1,
  envIntensity: SCENE_CONFIG.lighting.envIntensityInitial,
  vignetteDarkness: SCENE_CONFIG.postProcessing.vignetteDarknessInitial,
  enterMix: 0,
  showcaseMix: 0,
  tableRigVisible: true,
  heroMugVisible: false,
  heroMugY: SCENE_CONFIG.heroMug.startY,
  heroMugScale: SCENE_CONFIG.heroMug.startScale,
  heroMugRotY: SCENE_CONFIG.heroMug.startRotY,
  heroMugBobMix: 0,
  tracksActiveMix: 0,
  tracksRotY: -0.35,
  tracksY: 0,
  mugReleaseX: 0,
  mugReleaseY: 0,
  mugReleaseZ: 0,
  mugReleasedOffscreen: false,
  steamOpacity: SCENE_CONFIG.steam.initialOpacity,
  steamSoftness: SCENE_CONFIG.steam.initialSoftness,
  steamTurbulence: SCENE_CONFIG.steam.initialTurbulence,
  steamDissipation: SCENE_CONFIG.steam.initialDissipation,
  steamSpeed: SCENE_CONFIG.steam.initialSpeed,
  steamEdgeFade: SCENE_CONFIG.steam.initialEdgeFade,
};

const globalStore = globalThis as typeof globalThis & {
  __hackaccinoCinematicState?: CinematicState;
  __hackaccinoCinematicRefs?: CinematicRefs;
};

export const cinematicState: CinematicState = (globalStore.__hackaccinoCinematicState ??=
  initialCinematicState);

export interface CinematicRefs {
  screenMesh: THREE.Mesh | null;
  tableRigGroup: THREE.Group | null;
  mugBodyMesh: THREE.Mesh | null;
}

export const cinematicRefs: CinematicRefs = (globalStore.__hackaccinoCinematicRefs ??= {
  screenMesh: null,
  tableRigGroup: null,
  mugBodyMesh: null,
});

export function resetCinematicState() {
  Object.assign(cinematicState, initialCinematicState);
}

interface ReleaseMetrics {
  mugPx: number;
  halfPx: number;
  distancePx: number;
  startBottomPx: number;
  scrollRangePx: number;
  deltaWorld: number;
  upVec: THREE.Vector3;
}

const releaseProjCam = new THREE.PerspectiveCamera(SCENE_CONFIG.camera.fov, 1, 0.1, 100);
const releaseCamPos = new THREE.Vector3();
const releaseCamTarget = new THREE.Vector3();
const releaseCamForward = new THREE.Vector3();
const releaseCamUp = new THREE.Vector3();
const releaseCorner = new THREE.Vector3();
const releaseMeshMatrix = new THREE.Matrix4();
const releaseOuterMatrix = new THREE.Matrix4();
const releaseLocalChainMatrix = new THREE.Matrix4();
const releaseIdentQuat = new THREE.Quaternion();
const releaseScaleVec = new THREE.Vector3();
const releasePosVec = new THREE.Vector3();
const releaseBodyCenter = new THREE.Vector3();
const releaseToBody = new THREE.Vector3();

const RELEASE_GAP_PX = 80;
const TRACKS_FINAL_Y = 0.03;
const RELEASE_MAX_DESKTOP_PX = 240;

/**
 * Measure exact screen-space mug center, half-height, and linear camera-up world displacement
 * needed to translate the mug upward until cleared past the viewport top edge.
 * Holds the mug fixed through the middle of #faq before releasing over the final footer approach.
 */
function measureReleaseMetrics(
  faqEl: HTMLElement | null,
  footerEl: HTMLElement | null
): ReleaseMetrics {
  const width = typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 1440;
  const height = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : 900;
  const footerHeight = footerEl ? footerEl.getBoundingClientRect().height : 0;
  const faqHeight = faqEl ? faqEl.getBoundingClientRect().height : 0;
  const faqBottomAtMaxScroll = Math.max(0, height - footerHeight);

  const clampReleaseWindow = (distancePx: number) => {
    const idealStartBottomPx = faqBottomAtMaxScroll + distancePx;
    const isNarrow = width <= 900;
    if (isNarrow || faqHeight <= faqBottomAtMaxScroll + 120) {
      const startBottomPx =
        faqHeight > faqBottomAtMaxScroll + 80
          ? Math.min(idealStartBottomPx, faqHeight)
          : idealStartBottomPx;
      return {
        startBottomPx,
        scrollRangePx: Math.max(120, startBottomPx - faqBottomAtMaxScroll),
      };
    }

    // Desktop: keep mug fixed while #faq sits centered, then release cleanly over final ~240px
    const startBottomPx = Math.min(
      idealStartBottomPx,
      faqBottomAtMaxScroll + RELEASE_MAX_DESKTOP_PX,
      Math.max(faqBottomAtMaxScroll + 120, faqHeight - 80)
    );
    const scrollRangePx = Math.max(120, startBottomPx - faqBottomAtMaxScroll);
    return { startBottomPx, scrollRangePx };
  };

  computeShowcaseCameraPose(width, height, releaseCamPos, releaseCamTarget);
  releaseProjCam.fov = SCENE_CONFIG.camera.fov;
  releaseProjCam.aspect = width / height;
  releaseProjCam.position.copy(releaseCamPos);
  releaseProjCam.lookAt(releaseCamTarget);
  releaseProjCam.updateMatrixWorld(true);
  releaseProjCam.updateProjectionMatrix();

  releaseCamUp.set(0, 1, 0).applyQuaternion(releaseProjCam.quaternion).normalize();
  releaseProjCam.getWorldDirection(releaseCamForward);

  const isNarrow = width <= 900;
  const responsiveScale = isNarrow ? 0.6 : SCENE_CONFIG.heroMug.endScale;
  releasePosVec.set(0, TRACKS_FINAL_Y, 0);
  releaseScaleVec.setScalar(responsiveScale);
  releaseOuterMatrix.compose(releasePosVec, releaseIdentQuat, releaseScaleVec);

  const mesh = cinematicRefs.mugBodyMesh;
  if (mesh) {
    if (!mesh.geometry.boundingBox) {
      mesh.geometry.computeBoundingBox();
    }
    const bbox = mesh.geometry.boundingBox;
    if (bbox) {
      releaseLocalChainMatrix.identity();
      let node: THREE.Object3D | null = mesh;
      while (
        node &&
        node.name !== 'mugFloat' &&
        node.name !== 'mugOuter' &&
        node.name !== 'mugRelease'
      ) {
        node.updateMatrix();
        releaseLocalChainMatrix.premultiply(node.matrix);
        node = node.parent;
      }
      releaseMeshMatrix.multiplyMatrices(releaseOuterMatrix, releaseLocalChainMatrix);

      let minScreenY = Infinity;
      let maxScreenY = -Infinity;
      let sumX = 0;
      let sumY = 0;
      let sumZ = 0;

      for (let i = 0; i < 8; i++) {
        releaseCorner.set(
          i & 1 ? bbox.max.x : bbox.min.x,
          i & 2 ? bbox.max.y : bbox.min.y,
          i & 4 ? bbox.max.z : bbox.min.z
        );
        releaseCorner.applyMatrix4(releaseMeshMatrix);
        sumX += releaseCorner.x;
        sumY += releaseCorner.y;
        sumZ += releaseCorner.z;
        releaseCorner.project(releaseProjCam);
        const sy = (1 - releaseCorner.y) * 0.5 * height;
        if (sy < minScreenY) minScreenY = sy;
        if (sy > maxScreenY) maxScreenY = sy;
      }

      releaseBodyCenter.set(sumX * 0.125, sumY * 0.125, sumZ * 0.125);
      releaseCorner.copy(releaseBodyCenter).project(releaseProjCam);
      const mugPx = (1 - releaseCorner.y) * 0.5 * height;
      const halfPx = (maxScreenY - minScreenY) * 0.5;
      const distancePx = Math.max(120, mugPx + halfPx + RELEASE_GAP_PX);

      releaseToBody.subVectors(releaseBodyCenter, releaseCamPos);
      const depth = Math.max(0.1, releaseToBody.dot(releaseCamForward));
      const unitsPerPx =
        (2 * depth * Math.tan(THREE.MathUtils.degToRad(releaseProjCam.fov * 0.5))) / height;

      const { startBottomPx, scrollRangePx } = clampReleaseWindow(distancePx);

      return {
        mugPx,
        halfPx,
        distancePx,
        startBottomPx,
        scrollRangePx,
        deltaWorld: distancePx * unitsPerPx,
        upVec: releaseCamUp.clone(),
      };
    }
  }

  // Fallback before mesh bounds mount (re-evaluated on ScrollTrigger.refresh once sceneReady fires)
  releaseBodyCenter.set(0, TRACKS_FINAL_Y, 0);
  releaseCorner.copy(releaseBodyCenter).project(releaseProjCam);
  const fallbackMugPx = (1 - releaseCorner.y) * 0.5 * height;
  const fallbackHalfWorld = 0.14 * responsiveScale * SCENE_CONFIG.heroMug.baseScale * 0.5;
  releaseToBody.subVectors(releaseBodyCenter, releaseCamPos);
  const depth = Math.max(0.1, releaseToBody.dot(releaseCamForward));
  const unitsPerPx =
    (2 * depth * Math.tan(THREE.MathUtils.degToRad(releaseProjCam.fov * 0.5))) / height;
  const fallbackHalfPx = fallbackHalfWorld / unitsPerPx;
  const distancePx = Math.max(120, fallbackMugPx + fallbackHalfPx + RELEASE_GAP_PX);
  const { startBottomPx, scrollRangePx } = clampReleaseWindow(distancePx);

  return {
    mugPx: fallbackMugPx,
    halfPx: fallbackHalfPx,
    distancePx,
    startBottomPx,
    scrollRangePx,
    deltaWorld: distancePx * unitsPerPx,
    upVec: releaseCamUp.clone(),
  };
}

export function createStoryTimeline(triggerEl: HTMLElement, reducedMotion = false) {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const pinHeightVh = isMobile ? ANIMATION_CONFIG.pinHeightMobileVh : ANIMATION_CONFIG.pinHeightVh;

  const syncDiscreteState = (unit: number) => {
    const inShowcase = unit >= ANIMATION_CONFIG.stages.mugReveal.start;
    cinematicState.tableRigVisible = !inShowcase;
    cinematicState.heroMugVisible = inShowcase;
    cinematicState.showcaseMix = inShowcase ? 1 : 0;
  };

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      id: 'story-trigger',
      trigger: triggerEl,
      pin: true,
      start: 'top top',
      end: `+=${pinHeightVh}%`,
      scrub: reducedMotion ? 0 : 0.8,
      invalidateOnRefresh: true,
      onRefresh: (self) => {
        if (self.animation) {
          syncDiscreteState(self.animation.time());
        }
      },
    },
  });

  // Synchronize discrete Scene 4 <-> Scene 5 visibility switch cleanly at unit 65
  tl.eventCallback('onUpdate', () => {
    syncDiscreteState(tl.time());
  });

  // Normalized 0..1 progress over the 100-unit storyboard
  tl.to(
    cinematicState,
    {
      progress: 1,
      duration: ANIMATION_CONFIG.totalUnits,
      ease: 'none',
    },
    0
  );

  // Scene 2 (10-30): rotate table/laptop/mug into front view while camera aligns
  tl.to(
    cinematicState,
    {
      tableRotationY: 0,
      cameraX: SCENE_CONFIG.camera.aligned.position[0],
      cameraY: SCENE_CONFIG.camera.aligned.position[1],
      cameraZ: SCENE_CONFIG.camera.aligned.position[2],
      targetX: SCENE_CONFIG.camera.aligned.target[0],
      targetY: SCENE_CONFIG.camera.aligned.target[1],
      targetZ: SCENE_CONFIG.camera.aligned.target[2],
      duration: 20,
      ease: 'power2.inOut',
    },
    ANIMATION_CONFIG.stages.rotation.start
  );

  // Scene 2 (14-28): reveal navbar and hero headline as model settles facing front
  tl.fromTo(
    '.nav',
    { autoAlpha: 0, y: reducedMotion ? 0 : -16 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 14,
      ease: 'power2.out',
      immediateRender: true,
    },
    14
  );

  tl.fromTo(
    '.hero',
    { autoAlpha: 0, y: reducedMotion ? 0 : 28 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 14,
      ease: 'power2.out',
      immediateRender: true,
    },
    14
  );

  // Scene 3 (26-38): fade glossy screen sheen overlay to 0 by scroll 38%
  tl.to(
    cinematicState,
    {
      screenGlowMix: 0,
      screenLightMix: 0,
      duration: 12,
      ease: 'power1.out',
    },
    26
  );

  // Scene 3-4 transition (32-44): clear hero headline & navbar before screen takeover
  tl.to(
    '.hero',
    {
      autoAlpha: 0,
      y: reducedMotion ? 0 : -60,
      duration: 8,
      ease: 'power2.in',
    },
    32
  );

  tl.to(
    '.nav',
    {
      autoAlpha: 0,
      y: reducedMotion ? 0 : -16,
      duration: 8,
      ease: 'power2.in',
    },
    38
  );

  // Fade radial glow + grid background down ahead of full #080808 screen entry
  tl.to(
    '.bg-fx',
    {
      opacity: 0,
      duration: 16,
      ease: 'power1.inOut',
    },
    38
  );

  tl.to(
    cinematicState,
    {
      backdropOpacity: 0,
      envIntensity: SCENE_CONFIG.lighting.envIntensityAligned,
      vignetteDarkness: SCENE_CONFIG.postProcessing.vignetteDarknessAligned,
      duration: 18,
      ease: 'power1.inOut',
    },
    38
  );

  // Scene 4 (40-60): zoom camera directly into the #080808 laptop screen
  tl.to(
    cinematicState,
    {
      enterMix: 1,
      duration: 20,
      ease: 'power2.inOut',
    },
    ANIMATION_CONFIG.stages.enterScreen.start
  );

  // Scene 5 (65-85): reveal floating HeroMug, restore studio glow + grid, soften steam
  tl.fromTo(
    cinematicState,
    { showcaseMix: 0 },
    {
      showcaseMix: 1,
      duration: 0.001,
      ease: 'none',
      immediateRender: false,
    },
    ANIMATION_CONFIG.stages.mugReveal.start
  );

  tl.to(
    cinematicState,
    {
      heroMugY: SCENE_CONFIG.heroMug.endY,
      heroMugScale: SCENE_CONFIG.heroMug.endScale,
      heroMugRotY: SCENE_CONFIG.heroMug.endRotY,
      duration: 20,
      ease: 'power2.out',
    },
    ANIMATION_CONFIG.stages.mugReveal.start
  );

  tl.to(
    cinematicState,
    {
      heroMugBobMix: 1,
      duration: 8,
      ease: 'power1.out',
    },
    77
  );

  tl.to(
    '.bg-fx',
    {
      opacity: 1,
      duration: 16,
      ease: 'power2.out',
    },
    66
  );

  tl.to(
    cinematicState,
    {
      backdropOpacity: 1,
      envIntensity: 1.05,
      vignetteDarkness: 0.42,
      duration: 16,
      ease: 'power2.out',
    },
    66
  );

  tl.to(
    cinematicState,
    {
      steamOpacity: 0.22,
      steamSoftness: 0.88,
      steamDissipation: 0.72,
      steamEdgeFade: 0.52,
      duration: 26,
      ease: 'power1.out',
    },
    68
  );

  // Scene 6 (85-100): reveal .about layout with left heading/copy and right Collaborate glass card
  tl.fromTo(
    '.about',
    { autoAlpha: 0 },
    {
      autoAlpha: 1,
      duration: 5,
      ease: 'power2.out',
      immediateRender: true,
    },
    ANIMATION_CONFIG.stages.experience.start
  );

  tl.fromTo(
    '.about-left',
    { autoAlpha: 0, x: reducedMotion ? 0 : -64 },
    {
      autoAlpha: 1,
      x: 0,
      duration: 14,
      ease: 'power2.out',
      immediateRender: true,
    },
    ANIMATION_CONFIG.stages.experience.start
  );

  tl.fromTo(
    '.about-right',
    { autoAlpha: 0, x: reducedMotion ? 0 : 64 },
    {
      autoAlpha: 1,
      x: 0,
      duration: 14,
      ease: 'power2.out',
      immediateRender: true,
    },
    ANIMATION_CONFIG.stages.experience.start
  );

  return tl;
}

export interface ContentSectionRefs {
  tracksEl: HTMLElement | null;
  timelineEl: HTMLElement | null;
  faqEl: HTMLElement | null;
  footerEl: HTMLElement | null;
}

export function createContentTimeline(
  { tracksEl, timelineEl, faqEl, footerEl }: ContentSectionRefs,
  reducedMotion = false
) {
  const sections = [tracksEl, timelineEl, faqEl].filter((el): el is HTMLElement => el !== null);
  const firstSection = sections[0];
  const lastSection = sections[sections.length - 1];
  if (!firstSection || !lastSection) return null;

  // One continuous ScrollTrigger from top of #tracks until release starts; ends with "Hail CSI" facing camera
  const releaseTarget = faqEl ?? lastSection;
  const mugTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: firstSection,
      start: 'top bottom',
      endTrigger: lastSection,
      end: () => 'bottom top+=' + measureReleaseMetrics(releaseTarget, footerEl).startBottomPx,
      scrub: reducedMotion ? 0 : 1,
      invalidateOnRefresh: true,
    },
  });

  // Smoothly hand off from Scene 6 centered mug as #tracks enters the viewport
  mugTl.fromTo(
    cinematicState,
    { tracksActiveMix: 0 },
    { tracksActiveMix: 1, duration: 0.04, immediateRender: false },
    0
  );

  // Continuous rotation legs (-0.35 <-> +0.35), ending at 0 so "Hail CSI" faces the camera squarely
  mugTl.fromTo(
    cinematicState,
    { tracksRotY: -0.35 },
    { tracksRotY: 0.35, duration: 0.33, ease: 'power1.inOut', immediateRender: false },
    0
  );
  mugTl.to(cinematicState, { tracksRotY: -0.35, duration: 0.34, ease: 'power1.inOut' }, 0.33);
  mugTl.to(cinematicState, { tracksRotY: 0, duration: 0.33, ease: 'power1.inOut' }, 0.67);

  // Gentle centered vertical drift (+0.03 max) held cleanly into release
  mugTl.fromTo(
    cinematicState,
    { tracksY: 0 },
    { tracksY: TRACKS_FINAL_Y, duration: 1, immediateRender: false },
    0
  );

  // Release: moves the mug cleanly off the top edge after FAQ sits centered as the footer lands in view
  let cachedRelease = measureReleaseMetrics(releaseTarget, footerEl);
  const releaseUp = new THREE.Vector3().copy(cachedRelease.upVec);
  let releaseDeltaWorld = cachedRelease.deltaWorld;

  const syncRelease = (progress: number) => {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    const dist = p * releaseDeltaWorld;
    cinematicState.mugReleaseX = releaseUp.x * dist;
    cinematicState.mugReleaseY = releaseUp.y * dist;
    cinematicState.mugReleaseZ = releaseUp.z * dist;
    cinematicState.mugReleasedOffscreen = p >= 1;
  };

  const releaseTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: releaseTarget,
      start: () => 'bottom top+=' + measureReleaseMetrics(releaseTarget, footerEl).startBottomPx,
      end: () => '+=' + measureReleaseMetrics(releaseTarget, footerEl).scrollRangePx,
      scrub: true,
      invalidateOnRefresh: true,
      onRefresh: (self) => {
        cachedRelease = measureReleaseMetrics(releaseTarget, footerEl);
        releaseUp.copy(cachedRelease.upVec);
        releaseDeltaWorld = cachedRelease.deltaWorld;
        syncRelease(self.progress);
      },
      onUpdate: (self) => {
        syncRelease(self.progress);
      },
      onLeave: () => {
        syncRelease(1);
      },
      onEnterBack: (self) => {
        syncRelease(self.progress);
      },
      onLeaveBack: () => {
        syncRelease(0);
      },
    },
  });
  releaseTl.to({}, { duration: 1, ease: 'none' });

  // Shared SectionHeader reveals across #tracks, #timeline, and #faq
  sections.forEach((sec) => {
    const header = sec.querySelector('.tracks-header');
    if (!(header instanceof HTMLElement)) return;

    gsap.fromTo(
      header,
      { autoAlpha: 0, x: reducedMotion ? 0 : -24, y: reducedMotion ? 0 : 32 },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: reducedMotion ? 0.01 : 0.8,
        ease: 'power3.out',
        clearProps: 'willChange',
        scrollTrigger: {
          trigger: header,
          start: 'top 85%',
          once: true,
        },
      }
    );
  });

  // Tracks cards reveal
  const trackCards = tracksEl ? gsap.utils.toArray<HTMLElement>('.track-card', tracksEl) : [];
  trackCards.forEach((card) => {
    const isLeft = card.classList.contains('track-card--left');
    const startX = reducedMotion ? 0 : isLeft ? -24 : 24;
    const startY = reducedMotion ? 0 : 40;

    gsap.fromTo(
      card,
      { autoAlpha: 0, x: startX, y: startY },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: reducedMotion ? 0.01 : 0.8,
        ease: 'power3.out',
        clearProps: 'willChange',
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          once: true,
        },
      }
    );
  });

  // Timeline day cards reveal + 0.06s staggered row fade-up after card appears
  const timelineCards = timelineEl
    ? gsap.utils.toArray<HTMLElement>('.timeline-card', timelineEl)
    : [];
  timelineCards.forEach((card) => {
    const isLeft = card.classList.contains('timeline-card--left');
    const startX = reducedMotion ? 0 : isLeft ? -24 : 24;
    const startY = reducedMotion ? 0 : 40;
    const rows = gsap.utils.toArray<HTMLElement>('.timeline-row', card);

    const cardTl = gsap.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        once: true,
      },
    });

    cardTl.fromTo(
      card,
      { autoAlpha: 0, x: startX, y: startY },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: reducedMotion ? 0.01 : 0.8,
        ease: 'power3.out',
        clearProps: 'willChange',
      }
    );

    if (rows.length > 0) {
      cardTl.fromTo(
        rows,
        { autoAlpha: 0, y: reducedMotion ? 0 : 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: reducedMotion ? 0.01 : 0.45,
          stagger: reducedMotion ? 0 : 0.06,
          ease: 'power2.out',
        },
        reducedMotion ? 0 : 0.28
      );
    }
  });

  // FAQ items reveal per column with 0.08s stagger + contact line
  const faqStacks = faqEl ? gsap.utils.toArray<HTMLElement>('.faq-stack', faqEl) : [];
  faqStacks.forEach((stack) => {
    const isLeft = stack.closest('.faq-col-left') !== null;
    const items = gsap.utils.toArray<HTMLElement>('.faq-item', stack);
    if (items.length === 0) return;

    const startX = reducedMotion ? 0 : isLeft ? -24 : 24;
    const startY = reducedMotion ? 0 : 40;

    gsap.fromTo(
      items,
      { autoAlpha: 0, x: startX, y: startY },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: reducedMotion ? 0.01 : 0.8,
        stagger: reducedMotion ? 0 : 0.08,
        ease: 'power3.out',
        clearProps: 'willChange',
        scrollTrigger: {
          trigger: stack,
          start: 'top 85%',
          once: true,
        },
      }
    );
  });

  const faqContact = faqEl ? faqEl.querySelector('.faq-contact') : null;
  if (faqContact instanceof HTMLElement) {
    gsap.fromTo(
      faqContact,
      { autoAlpha: 0, x: reducedMotion ? 0 : -24, y: reducedMotion ? 0 : 24 },
      {
        autoAlpha: 1,
        x: 0,
        y: 0,
        duration: reducedMotion ? 0.01 : 0.7,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: faqContact,
          start: 'top 92%',
          once: true,
        },
      }
    );
  }

  // Footer staggered column reveal (top 90%, once)
  if (footerEl) {
    const footerCols = gsap.utils.toArray<HTMLElement>('.footer-col', footerEl);
    if (footerCols.length > 0) {
      gsap.fromTo(
        footerCols,
        { autoAlpha: 0, y: reducedMotion ? 0 : 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: reducedMotion ? 0.01 : 0.8,
          stagger: reducedMotion ? 0 : 0.1,
          ease: 'power3.out',
          clearProps: 'willChange',
          scrollTrigger: {
            trigger: footerEl,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }
  }

  // On viewports <= 900px, keep static 0.35 canvas opacity across the content sections (not per-card animated)
  const mm = gsap.matchMedia();
  mm.add('(max-width: 900px)', () => {
    const syncStaticOpacity = (inContent: boolean) => {
      gsap.set('.scene-canvas', { opacity: inContent ? 0.35 : 1 });
    };

    const st = ScrollTrigger.create({
      trigger: firstSection,
      start: 'top 95%',
      endTrigger: footerEl ?? lastSection,
      end: 'bottom top',
      onEnter: () => syncStaticOpacity(true),
      onLeaveBack: () => syncStaticOpacity(false),
      onRefresh: (self) => syncStaticOpacity(self.progress > 0),
    });

    return () => {
      st.kill();
      gsap.set('.scene-canvas', { opacity: 1 });
    };
  });

  return mugTl;
}
