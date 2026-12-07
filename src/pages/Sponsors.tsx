import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Award, Check, FileText, Globe, Layers, Mail, Sparkles } from 'lucide-react';
import { Background } from '../components/Background';
import { Footer } from '../components/Footer';
import { SectionHeader } from '../components/SectionHeader';
import { Navbar } from '../components/ui/Navbar';
import { footer } from '../data/footer';
import {
  sponsorGroups,
  sponsorshipPackages,
  sponsorsPageData,
  type SponsorTierMember,
} from '../data/sponsors';
import { scrollToTopImmediate, useSmoothScroll } from '../hooks/useSmoothScroll';

gsap.registerPlugin(useGSAP, ScrollTrigger);

const HOME_TITLE = 'CSI presents HACKACCINO';
const SPONSORS_TITLE = 'Sponsors \u00b7 Hackaccino 5.0';

function getMonogram(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toGroupId(title: string, index: number): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `sponsors-group-${slug || index}`;
}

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

function SponsorPartnerCard({ item }: { item: SponsorTierMember }) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logoSrc = item.logo?.trim() || '';
  const showLogo = logoSrc.length > 0 && !logoFailed;
  const href = item.href?.trim() || '';

  return (
    <li className="subpage-reveal-item flex">
      <article className="glass-card subpage-card sponsor-card w-full">
        <div className="sponsor-logo-tile">
          {showLogo ? (
            <img
              src={logoSrc}
              alt={item.name}
              width={320}
              height={160}
              loading="lazy"
              decoding="async"
              onError={() => setLogoFailed(true)}
              className="sponsor-logo-img"
            />
          ) : (
            <div className="barista-initials-tile" role="img" aria-label={item.name}>
              <span className="barista-initials-text">{getMonogram(item.name)}</span>
            </div>
          )}
        </div>

        <h3 className="barista-name">{item.name}</h3>
        <p className="barista-role">{item.role}</p>

        {href.length > 0 && (
          <>
            <hr className="barista-divider" />
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card-link !mt-0"
            >
              <Globe className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Visit Partner</span>
            </a>
          </>
        )}
      </article>
    </li>
  );
}

export function Sponsors() {
  const pageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useSmoothScroll(reducedMotion);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = SPONSORS_TITLE;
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

  const getPackageIcon = (index: number) => {
    if (index === 0) return Award;
    if (index === 1) return Layers;
    return Sparkles;
  };

  return (
    <div ref={pageRef} className="relative flex min-h-screen w-full flex-col text-body">
      <Background />
      <Navbar alwaysVisible />

      <main id="sponsors-page" className="baristas-main flex-1">
        <SectionHeader
          as="h1"
          headingId="sponsors-page-heading"
          eyebrow={sponsorsPageData.eyebrow}
          title={sponsorsPageData.title}
          intro={sponsorsPageData.intro}
          className="baristas-header"
        />

        {/* Host & Ecosystem Partners */}
        {sponsorGroups.map((group, groupIndex) => {
          const groupId = toGroupId(group.title, groupIndex);
          return (
            <section key={group.title} aria-labelledby={groupId} className="baristas-group">
              <div className="baristas-group-heading-row">
                <h2 id={groupId} className="baristas-group-title">
                  {group.title}
                </h2>
                <span className="baristas-group-rule" aria-hidden="true" />
              </div>

              <ul className="subpage-three-grid">
                {group.items.map((item) => (
                  <SponsorPartnerCard key={item.name} item={item} />
                ))}
              </ul>
            </section>
          );
        })}

        {/* Sponsorship Tiers */}
        <section aria-labelledby="sponsors-tiers-heading" className="baristas-group">
          <div className="baristas-group-heading-row">
            <h2 id="sponsors-tiers-heading" className="baristas-group-title">
              Sponsorship Tiers
            </h2>
            <span className="baristas-group-rule" aria-hidden="true" />
          </div>

          <ul className="subpage-three-grid">
            {sponsorshipPackages.map((pkg, idx) => {
              const Icon = getPackageIcon(idx);
              return (
                <li key={pkg.tier} className="subpage-reveal-item flex">
                  <article className="glass-card subpage-card flex w-full flex-col">
                    <div className="glass-card-icon" aria-hidden="true">
                      <Icon className="h-[22px] w-[22px]" strokeWidth={1.75} />
                    </div>

                    <h3 className="glass-card-title">{pkg.tier}</h3>
                    <p className="glass-card-body">{pkg.tagline}</p>

                    <hr className="barista-divider !my-4" />

                    <ul className="flex flex-1 flex-col gap-2.5 text-sm text-[#A8ABB3]">
                      {pkg.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A524]"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    <a href={pkg.ctaHref} className="glass-card-link mt-6">
                      <span>{pkg.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                    </a>
                  </article>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Prospectus & Direct Contact */}
        <section aria-labelledby="sponsors-cta-heading" className="baristas-group">
          <div className="baristas-group-heading-row">
            <h2 id="sponsors-cta-heading" className="baristas-group-title">
              Become a Sponsor
            </h2>
            <span className="baristas-group-rule" aria-hidden="true" />
          </div>

          <article className="glass-card subpage-card subpage-reveal-item flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-[600px]">
              <h3 className="glass-card-title !mt-0">Partner With Hackaccino 5.0</h3>
              <p className="glass-card-body">
                Interested in sponsoring a problem statement, hosting a technical workshop, or
                supporting prizes for 3,600+ builders? Reach our organizing team directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={sponsorsPageData.brochureHref}
                className="glass-card-row !w-auto !px-4 !py-2.5"
              >
                <FileText
                  className="h-4 w-4 text-[#F5A524]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Sponsorship Brochure</span>
              </a>

              <a
                href={`mailto:${footer.email}?subject=Hackaccino%205.0%20Sponsorship%20Inquiry`}
                className="glass-card-row !w-auto !px-4 !py-2.5"
              >
                <Mail className="h-4 w-4 text-[#F5A524]" strokeWidth={1.75} aria-hidden="true" />
                <span>{footer.email}</span>
              </a>
            </div>
          </article>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Sponsors;
