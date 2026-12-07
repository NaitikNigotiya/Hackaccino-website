import type { MouseEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { scrollToTarget, scrollToTopImmediate } from '../../hooks/useSmoothScroll';

const SECTION_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Tracks', href: '#tracks' },
  { label: 'Timeline', href: '#timeline' },
  { label: 'FAQ', href: '#faq' },
] as const;

function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, href: string, isHome: boolean) {
  if (!isHome || !href.startsWith('#')) return;
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  event.preventDefault();
  scrollToTarget(href);
}

export function BrandMark({ className = 'shrink-0 text-silver' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M4.5 7.5H15.5V14.5C15.5 16.9853 13.4853 19 11 19H9C6.51472 19 4.5 16.9853 4.5 14.5V7.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 9.5H17.25C18.7688 9.5 20 10.7312 20 12.25C20 13.7688 18.7688 15 17.25 15H15.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.75 11.75L7.25 13.25L8.75 14.75M11.25 11.75L12.75 13.25L11.25 14.75"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!isHome) return;
    event.preventDefault();
    scrollToTopImmediate();
  };

  return (
    <Link
      to="/"
      onClick={handleLogoClick}
      className="pointer-events-auto inline-flex items-center gap-2.5 text-white-100 transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white-100"
    >
      <BrandMark />

      <span className="inline-flex items-baseline gap-1.5">
        <span className="font-display text-[15px] font-medium tracking-[-0.01em] text-white-100">
          Hackaccino
        </span>
        <span className="font-mono text-[11px] font-normal text-grey">5.0</span>
      </span>
    </Link>
  );
}

export function Navbar({ alwaysVisible = false }: { alwaysVisible?: boolean }) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const visibilityClass = alwaysVisible ? '' : 'nav invisible opacity-0';

  const getBaristasClass = (base: string, isActive: boolean) =>
    isActive
      ? `${base} relative text-[#F5A524] after:pointer-events-none after:absolute after:inset-x-0 after:-bottom-1 after:h-[2px] after:bg-[#F5A524]`
      : `${base} text-silver hover:text-white-100`;

  return (
    <div
      className={`${visibilityClass} pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col items-center border-b border-white/[0.06] bg-[#080808]/85 px-5 pt-4 pb-4 backdrop-blur-md will-change-[transform,opacity] sm:border-b-0 sm:bg-transparent sm:bg-gradient-to-b sm:from-[#080808]/95 sm:via-[#080808]/70 sm:to-transparent sm:px-8 sm:pt-6 sm:pb-6 sm:backdrop-blur-[2px] lg:px-12 lg:pt-7`}
    >
      <header className="grid w-full max-w-[1440px] grid-cols-[1fr_auto] items-center gap-4 sm:grid-cols-3">
        <div className="justify-self-start">
          <BrandLogo />
        </div>

        <nav
          aria-label="Primary"
          className="pointer-events-auto hidden items-center gap-8 justify-self-center sm:flex"
        >
          {SECTION_LINKS.map((link) =>
            isHome ? (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => handleSectionClick(e, link.href, isHome)}
                className="font-sans text-[13px] font-normal text-silver transition-colors duration-200 hover:text-white-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5A524]"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={`/${link.href}`}
                className="font-sans text-[13px] font-normal text-silver transition-colors duration-200 hover:text-white-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5A524]"
              >
                {link.label}
              </Link>
            )
          )}

          <NavLink
            to="/baristas"
            className={({ isActive }) =>
              getBaristasClass(
                'font-sans text-[13px] font-normal transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5A524]',
                isActive
              )
            }
          >
            Baristas
          </NavLink>
        </nav>

        <div className="pointer-events-auto justify-self-end">
          <a
            href="#register"
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-white/[0.03] px-5 py-1.5 font-sans text-[13px] font-medium text-white-100 transition-colors duration-200 hover:border-white/55 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white-100"
          >
            Register
          </a>
        </div>
      </header>

      <nav
        aria-label="Primary Mobile"
        className="pointer-events-auto mt-4 flex items-center gap-5 sm:hidden"
      >
        {SECTION_LINKS.map((link) =>
          isHome ? (
            <a
              key={link.label}
              href={link.href}
              onClick={(e) => handleSectionClick(e, link.href, isHome)}
              className="font-sans text-xs font-normal text-silver transition-colors duration-200 hover:text-white-100"
            >
              {link.label}
            </a>
          ) : (
            <Link
              key={link.label}
              to={`/${link.href}`}
              className="font-sans text-xs font-normal text-silver transition-colors duration-200 hover:text-white-100"
            >
              {link.label}
            </Link>
          )
        )}

        <NavLink
          to="/baristas"
          className={({ isActive }) =>
            getBaristasClass(
              'font-sans text-xs font-normal transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5A524]',
              isActive
            )
          }
        >
          Baristas
        </NavLink>
      </nav>
    </div>
  );
}
