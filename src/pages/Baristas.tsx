import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Background } from '../components/Background';
import { Footer } from '../components/Footer';
import { SectionHeader } from '../components/SectionHeader';
import { Navbar } from '../components/ui/Navbar';
import { baristas, type Member } from '../data/baristas';
import { scrollToTopImmediate, useSmoothScroll } from '../hooks/useSmoothScroll';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function InstagramIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const HOME_TITLE = 'CSI presents HACKACCINO';
const BARISTAS_TITLE = 'Baristas \u00b7 Hackaccino 5.0';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function toGroupId(title: string, index: number): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `baristas-group-${slug || index}`;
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

function BaristaCard({ member, isFirstRow }: { member: Member; isFirstRow: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = member.photo?.trim() || '';
  const showPhoto = photoSrc.length > 0 && !imgFailed;

  const socials = [
    member.instagram?.trim()
      ? {
          key: 'instagram',
          href: member.instagram.trim(),
          label: `${member.name} on Instagram`,
          Icon: InstagramIcon,
        }
      : null,
    member.github?.trim()
      ? {
          key: 'github',
          href: member.github.trim(),
          label: `${member.name} on GitHub`,
          Icon: GithubIcon,
        }
      : null,
    member.linkedin?.trim()
      ? {
          key: 'linkedin',
          href: member.linkedin.trim(),
          label: `${member.name} on LinkedIn`,
          Icon: LinkedinIcon,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <li className="barista-item">
      <article className="glass-card barista-card">
        <div className="barista-photo-wrap">
          {showPhoto ? (
            <img
              src={photoSrc}
              alt={member.name}
              width={640}
              height={800}
              loading={isFirstRow ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setImgFailed(true)}
              className="barista-photo"
            />
          ) : (
            <div className="barista-initials-tile" role="img" aria-label={member.name}>
              <span className="barista-initials-text">{getInitials(member.name)}</span>
            </div>
          )}
        </div>

        <h3 className="barista-name">{member.name}</h3>

        {member.role?.trim() && <p className="barista-role">{member.role.trim()}</p>}

        {socials.length > 0 && (
          <>
            <hr className="barista-divider" />
            <nav aria-label="Social links" className="barista-socials">
              {socials.map(({ key, href, label, Icon }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="barista-social-link"
                >
                  <Icon />
                </a>
              ))}
            </nav>
          </>
        )}
      </article>
    </li>
  );
}

export function Baristas() {
  const pageRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useSmoothScroll(reducedMotion);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = BARISTAS_TITLE;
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

      const items = gsap.utils.toArray<HTMLElement>('.barista-item', pageRef.current);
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

      <main id="baristas" className="baristas-main flex-1">
        <SectionHeader
          as="h1"
          headingId="baristas-heading"
          eyebrow="The visionaries behind the brew"
          title="Our Baristas"
          intro="A dedicated collective of innovators and leaders crafting the future of the technology ecosystem."
          className="baristas-header"
        />

        {baristas.map((group, groupIndex) => {
          const groupId = toGroupId(group.title, groupIndex);
          return (
            <section key={group.title} aria-labelledby={groupId} className="baristas-group">
              <div className="baristas-group-heading-row">
                <h2 id={groupId} className="baristas-group-title">
                  {group.title}
                </h2>
                <span className="baristas-group-rule" aria-hidden="true" />
              </div>

              <ul className="baristas-grid">
                {group.members.map((member, memberIndex) => (
                  <BaristaCard
                    key={member.name}
                    member={member}
                    isFirstRow={groupIndex === 0 && memberIndex < 5}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </main>

      <Footer />
    </div>
  );
}

export default Baristas;
