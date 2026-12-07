import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ANIMATION_CONFIG } from '../config/animationConfig';

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;

export function scrollToTopImmediate() {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true });
  } else {
    window.scrollTo(0, 0);
  }
}

export function scrollToTarget(href: string) {
  if (!href.startsWith('#') || typeof document === 'undefined') return;
  const targetId = href.slice(1);
  if (!targetId) return;

  const targetEl = document.getElementById(targetId);
  if (!targetEl) return;

  // #about lives inside #story; scroll to Scene 6 completion at the end of the #story pin
  if (targetId === 'about') {
    const storyTrigger = ScrollTrigger.getById('story-trigger');
    if (storyTrigger) {
      if (activeLenis) {
        activeLenis.scrollTo(storyTrigger.end);
      } else {
        window.scrollTo({ top: storyTrigger.end, behavior: 'auto' });
      }
      return;
    }
  }

  const scrollMarginTop = Number.parseFloat(getComputedStyle(targetEl).scrollMarginTop || '0') || 0;

  if (activeLenis) {
    activeLenis.scrollTo(targetEl, { offset: -scrollMarginTop });
  } else {
    targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
  }
}

export function useSmoothScroll(prefersReducedMotion: boolean) {
  useEffect(() => {
    if (prefersReducedMotion) {
      activeLenis = null;
      return;
    }

    const lenis = new Lenis({
      lerp: ANIMATION_CONFIG.lenis.lerp,
      wheelMultiplier: ANIMATION_CONFIG.lenis.wheelMultiplier,
      smoothWheel: true,
    });

    activeLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);
}
