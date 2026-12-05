---
name: scroll-3d-scene
description: >-
  Wire up scroll-driven 3D animations — smooth scrolling with Lenis, scroll-linked
  timelines and camera choreography with GSAP ScrollTrigger and @gsap/react, or
  in-canvas scrolling with Drei ScrollControls. Use when building scroll-driven 3D
  sections, pinned scenes, or camera paths.
license: MIT
---

# Scroll-Driven 3D Scene

> Adapted from [skinnye/3d-web-pack](https://github.com/skinnye/3d-web-pack) (MIT License).

Pick **ONE** source of truth for scroll so DOM and 3D never fight:

- **Approach A — `lenis` + `gsap` / `ScrollTrigger` + `@gsap/react`**: Normal DOM page scrolls; scroll progress drives 3D refs/cameras. Best for editorial/marketing/storytelling sites mixing DOM typography and 3D.
- **Approach B — `@react-three/drei` `<ScrollControls>`**: Virtual scroll container inside `<Canvas>`. Best for self-contained pure-3D experiences.

## Approach A — Lenis + GSAP ScrollTrigger

Ensure `html { scroll-behavior: auto; }` (never `smooth` CSS). Sync Lenis to GSAP's ticker at the app root:

```tsx
import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useSmoothScroll() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);
}
```

### Driving 3D Without React Re-Renders

Never call `setState` inside `ScrollTrigger.onUpdate` or `useFrame`. Write progress to a mutable ref or lightweight external store and interpolate inside `useFrame` with `delta`:

```tsx
import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CatmullRomCurve3, Vector3 } from 'three';

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Example: read scrollState.progress inside useFrame
// const factor = 1 - Math.pow(1 - 0.08, delta * 60);
// camera.position.lerp(targetPos, factor);
```

## Approach B — Drei `<ScrollControls>`

```tsx
import { ScrollControls, Scroll, useScroll } from '@react-three/drei';

<ScrollControls pages={3} damping={0.2}>
  <Experience />
  <Scroll html>
    <section>...</section>
  </Scroll>
</ScrollControls>
```

## Checklist

- Respect `prefers-reduced-motion: reduce` (disable smooth scroll / scrub, provide static keyframes).
- Always clean up `ScrollTrigger` instances via `useGSAP` / `gsap.context()` and destroy `Lenis` on unmount.
- Test touch scroll behavior on mobile viewports.
