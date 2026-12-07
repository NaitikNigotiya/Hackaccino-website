import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Award,
  CalendarDays,
  Compass,
  Cpu,
  ExternalLink,
  Handshake,
  Mail,
  MapPin,
  UserCheck,
  Users,
} from 'lucide-react';
import { Background } from '../components/Background';
import { Footer } from '../components/Footer';
import { SectionHeader } from '../components/SectionHeader';
import { Navbar } from '../components/ui/Navbar';
import { aboutPageData, type AboutCollaborationLink, type AboutPillar } from '../data/about';
import { footer } from '../data/footer';
import { scrollToTopImmediate, useSmoothScroll } from '../hooks/useSmoothScroll';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HOME_TITLE = 'CSI presents HACKACCINO';
const ABOUT_TITLE = 'About \u00b7 Hackaccino 5.0';

function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reducedMotion;
}

function getPillarIcon(icon: AboutPillar['icon']) {
  if (icon === 'cpu') return Cpu;
  if (icon === 'users') return Users;
  return Compass;
}

function getCollabIcon(icon: AboutCollaborationLink['icon']) {
  if (icon === 'award') return Award;
  if (icon === 'users') return Users;
  return UserCheck;
}

export function About() {
  const pageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useSmoothScroll(reducedMotion);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = ABOUT_TITLE;
    }
    scrollToTopImmediate();

    let active = true;
    const refresh = () => {
      if (!active) return;
      requestAnimationFrame(() => {
        if (active) ScrollTrigger.refresh();
      });
    };

    if (typeof document !== 'undefined' && document.fonts) {
      void document.fonts.ready.then(refresh);
    } else {
      refresh();
    }

    return () => {
      active = false;
      if (typeof document !== 'undefined') {
        document.title = HOME_TITLE;
      }
    };
  }, []);

  useGSAP(
    () => {
      if (reducedMotion) return;

      const headerEl = pageRef.current?.querySelector('.baristas-header');
      if (headerEl instanceof HTMLElement) {
        gsap.fromTo(
          headerEl,
          { autoAlpha: 0, y: 40 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform,willChange',
            scrollTrigger: {
              trigger: headerEl,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      const groupRows = gsap.utils.toArray<HTMLElement>(
        '.baristas-group-heading-row',
        pageRef.current
      );
      groupRows.forEach((row) => {
        gsap.fromTo(
          row,
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            ease: 'power3.out',
            clearProps: 'transform,willChange',
            scrollTrigger: {
              trigger: row,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      const items = gsap.utils.toArray<HTMLElement>('.subpage-reveal-item', pageRef.current);
      if (items.length > 0) {
        gsap.set(items, { autoAlpha: 0, y: 40 });
        ScrollTrigger.batch(items, {
          start: 'top 88%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,willChange',
            });
          },
        });
      }
    },
    { scope: pageRef, dependencies: [reducedMotion] }
  );

  return (
    <div ref={pageRef} className="relative flex min-h-screen w-full flex-col text-body">
      <Background />
      <Navbar alwaysVisible />

      <main id="about-page" className="baristas-main flex-1">
        <SectionHeader
          as="h1"
          headingId="about-page-heading"
          eyebrow={aboutPageData.eyebrow}
          title={aboutPageData.title}
          intro={aboutPageData.intro}
          className="baristas-header"
        />

        {/* Group 1: Scale & Edition Metrics */}
        <section aria-labelledby="about-stats-heading" className="baristas-group">
          <div className="baristas-group-heading-row">
            <h2 id="about-stats-heading" className="baristas-group-title">
              At a Glance
            </h2>
            <span className="baristas-group-rule" aria-hidden="true" />
          </div>

          <ul className="about-stats-grid">
            {aboutPageData.stats.map((stat) => (
              <li key={stat.label} className="subpage-reveal-item flex">
                <article className="glass-card subpage-card w-full">
                  <p className="subpage-stat-value">{stat.value}</p>
                  <h3 className="subpage-stat-label">{stat.label}</h3>
                  <p className="glass-card-body !mt-2 !text-sm">{stat.detail}</p>
                </article>
              </li>
            ))}
          </ul>
        </section>

        {/* Group 2: Event Pillars */}
        <section aria-labelledby="about-pillars-heading" className="baristas-group">
          <div className="baristas-group-heading-row">
            <h2 id="about-pillars-heading" className="baristas-group-title">
              The Mission
            </h2>
            <span className="baristas-group-rule" aria-hidden="true" />
          </div>

          <ul className="subpage-three-grid">
            {aboutPageData.pillars.map((pillar) => {
              const Icon = getPillarIcon(pillar.icon);
              return (
                <li key={pillar.id} className="subpage-reveal-item flex">
                  <article className="glass-card subpage-card w-full">
                    <div className="glass-card-icon" aria-hidden="true">
                      <Icon className="h-[22px] w-[22px]" strokeWidth={1.75} />
                    </div>
                    <h3 className="glass-card-title">{pillar.title}</h3>
                    <p className="glass-card-body">{pillar.description}</p>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Group 3: Venue, Schedule Links & Collaboration */}
        <section aria-labelledby="about-logistics-heading" className="baristas-group">
          <div className="baristas-group-heading-row">
            <h2 id="about-logistics-heading" className="baristas-group-title">
              Venue &amp; Collaboration
            </h2>
            <span className="baristas-group-rule" aria-hidden="true" />
          </div>

          <div className="subpage-two-grid">
            <article className="glass-card subpage-card subpage-reveal-item">
              <div className="glass-card-icon" aria-hidden="true">
                <MapPin className="h-[22px] w-[22px]" strokeWidth={1.75} />
              </div>

              <h3 className="glass-card-title">When &amp; Where</h3>

              <div className="mt-4 flex flex-col gap-3 text-sm text-[#A8ABB3]">
                <p className="flex items-start gap-2.5">
                  <CalendarDays
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A524]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold text-white">
                      {aboutPageData.venue.dates}
                    </strong>{' '}
                    &mdash; {aboutPageData.venue.window}
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A524]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{aboutPageData.venue.location}</span>
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-4">
                <Link to="/#tracks" className="glass-card-link !mt-0">
                  <span>Explore Tracks</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </Link>
                <Link to="/#timeline" className="glass-card-link !mt-0">
                  <span>24-Hour Timeline</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className="glass-card subpage-card subpage-reveal-item">
              <div className="glass-card-icon" aria-hidden="true">
                <Handshake className="h-[22px] w-[22px]" strokeWidth={1.75} />
              </div>

              <h3 className="glass-card-title">
                Collaborate <span className="font-normal italic text-white/95">With Us</span>
              </h3>

              <p className="glass-card-body">
                We&apos;re looking for sponsors, judges, mentors, and community partners to help
                make Hackaccino 5.0 a success.
              </p>

              <ul className="mt-5 flex flex-col gap-2.5">
                {aboutPageData.collaborationLinks.map((item) => {
                  const Icon = getCollabIcon(item.icon);
                  return (
                    <li key={item.label}>
                      <a href={item.href} className="glass-card-row group">
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className="h-4 w-4 shrink-0 text-[#F5A524]/85 transition-colors duration-200 group-hover:text-[#F5A524]"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0 text-[#7E818B] transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white/90"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>

              <a
                href={`mailto:${footer.email}`}
                className="glass-card-link mt-5 inline-flex items-center gap-2"
              >
                <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>{footer.email}</span>
              </a>
            </article>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default About;
