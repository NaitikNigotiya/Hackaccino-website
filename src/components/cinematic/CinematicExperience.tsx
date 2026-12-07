import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAdaptiveQuality } from '../../hooks/useAdaptiveQuality';
import { scrollToTarget, scrollToTopImmediate, useSmoothScroll } from '../../hooks/useSmoothScroll';
import {
  createContentTimeline,
  createStoryTimeline,
  resetCinematicState,
} from '../../scene/timeline';
import { Background } from '../Background';
import { Faq } from '../Faq';
import { Footer } from '../Footer';
import { AboutSection } from '../sections/AboutSection';
import { Timeline } from '../Timeline';
import { Tracks } from '../Tracks';
import { HeroOverlay } from '../ui/HeroOverlay';
import { BrandLogo, Navbar } from '../ui/Navbar';
import { Scene } from './Scene';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function CinematicExperience() {
  const quality = useAdaptiveQuality();
  const { hash } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const [sceneReady, setSceneReady] = useState(false);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  useSmoothScroll(quality.reducedMotion || !quality.webglSupported);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = 'CSI presents HACKACCINO';
    }
    if (!hash) {
      scrollToTopImmediate();
    }
  }, [hash]);

  useGSAP(
    () => {
      if (!quality.webglSupported || !storyRef.current) return;
      createStoryTimeline(storyRef.current, quality.reducedMotion);
      const tracksEl = mainRef.current?.querySelector('#tracks');
      const timelineEl = mainRef.current?.querySelector('#timeline');
      const faqEl = mainRef.current?.querySelector('#faq');
      const footerEl = mainRef.current?.querySelector('#footer');
      createContentTimeline(
        {
          tracksEl: tracksEl instanceof HTMLElement ? tracksEl : null,
          timelineEl: timelineEl instanceof HTMLElement ? timelineEl : null,
          faqEl: faqEl instanceof HTMLElement ? faqEl : null,
          footerEl: footerEl instanceof HTMLElement ? footerEl : null,
        },
        quality.reducedMotion
      );

      return () => {
        resetCinematicState();
      };
    },
    { scope: mainRef, dependencies: [quality.webglSupported, quality.reducedMotion] }
  );

  useEffect(() => {
    const canResolveScroll = sceneReady || !quality.webglSupported;
    if (!canResolveScroll) return;
    let active = true;

    const refresh = () => {
      if (active) {
        requestAnimationFrame(() => {
          if (active) {
            ScrollTrigger.refresh();
            if (hash && hash.length > 1) {
              requestAnimationFrame(() => {
                if (active) {
                  scrollToTarget(hash);
                }
              });
            }
          }
        });
      }
    };

    if (typeof document !== 'undefined' && document.fonts) {
      void document.fonts.ready.then(refresh);
    } else {
      refresh();
    }

    return () => {
      active = false;
    };
  }, [sceneReady, quality.webglSupported, hash]);

  if (!quality.webglSupported) {
    return (
      <main className="relative flex min-h-screen w-full flex-col bg-[#080808] text-body">
        <Background />
        <Navbar alwaysVisible />
        <div className="relative z-20 flex min-h-screen w-full flex-col items-center justify-center p-8 text-center">
          <BrandLogo />
          <h1 className="mt-8 font-array text-[clamp(2.5rem,6.4vw,5.25rem)] leading-[0.98] font-bold tracking-[0.04em] text-white-100">
            HACKACCINO 5.0
          </h1>
          <a
            href="#register"
            className="mt-8 inline-flex items-center justify-center rounded-full border border-white/25 bg-white/[0.03] px-6 py-2 font-sans text-sm font-medium text-white-100"
          >
            Register
          </a>
        </div>
        <AboutSection alwaysVisible />
        <Tracks />
        <Timeline />
        <Faq />
        <Footer />
      </main>
    );
  }

  return (
    <main ref={mainRef} className="relative w-full text-body">
      <Background />
      <Scene
        dpr={quality.dpr}
        isMobile={quality.isMobile}
        shadowMapSize={quality.shadowMapSize}
        enablePostProcessing={quality.enablePostProcessing}
        enableDepthOfField={quality.enableDepthOfField}
        reducedMotion={quality.reducedMotion}
        onSceneReady={handleSceneReady}
      />
      <Navbar />
      <section id="story" ref={storyRef} className="relative z-[2] h-screen w-full overflow-hidden">
        <HeroOverlay />
        <AboutSection />
      </section>
      <Tracks />
      <Timeline />
      <Faq />
      <Footer />
    </main>
  );
}
