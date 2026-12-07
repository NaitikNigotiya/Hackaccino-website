import { useState, type MouseEvent } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Mail } from 'lucide-react';
import { footer } from '../data/footer';
import { scrollToTarget } from '../hooks/useSmoothScroll';
import { BrandMark } from './ui/Navbar';

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href) || href.toLowerCase().endsWith('.pdf');
}

function isOnPageSectionHref(href: string): boolean {
  return href.startsWith('#') && href.length > 1;
}

function handleFooterLinkClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
  if (!isOnPageSectionHref(href)) return;
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  event.preventDefault();
  scrollToTarget(href);
}

export function Footer() {
  const [failedLogos, setFailedLogos] = useState<Set<string>>(() => new Set());
  const [csiFailed, setCsiFailed] = useState(false);

  const handleLogoError = (name: string) => {
    setFailedLogos((prev) => {
      if (prev.has(name)) return prev;
      const next = new Set(prev);
      next.add(name);
      return next;
    });
  };

  const handleLogoLoad = () => {
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  };

  return (
    <footer id="footer" role="contentinfo" className="site-footer">
      <div className="tracks-grid footer-grid">
        {/* Left column: Brand mark, wordmark & Bennett address */}
        <div className="footer-col footer-brand-col">
          <div className="footer-brand-row">
            <BrandMark className="h-6 w-6 shrink-0 text-silver" />
            <span className="footer-brand-name">{footer.brand}</span>
          </div>

          <address className="footer-address">
            {footer.address.map((line, index) => (
              <span key={line}>
                {line}
                {index < footer.address.length - 1 && <br />}
              </span>
            ))}
          </address>
        </div>

        {/* Center column: Optional CSI glass tile + Partner logo row */}
        <div className="footer-col footer-partners-col">
          {footer.csiLogo.trim().length > 0 && !csiFailed && (
            <div className="footer-csi-tile">
              <img
                src={footer.csiLogo}
                alt="CSI Bennett University"
                width={48}
                height={48}
                className="footer-csi-img"
                onLoad={handleLogoLoad}
                onError={() => setCsiFailed(true)}
              />
            </div>
          )}

          <div className="footer-partners-row">
            {footer.partners.map((partner, index) => {
              const showFallback = failedLogos.has(partner.name) || !partner.logo;
              const content = showFallback ? (
                <span className="footer-partner-fallback">{partner.name}</span>
              ) : (
                <span className="footer-partner-logo-slot">
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    height={44}
                    className="footer-partner-logo"
                    onLoad={handleLogoLoad}
                    onError={() => handleLogoError(partner.name)}
                  />
                </span>
              );

              const hasHref = partner.href.trim().length > 0;
              const external = isExternalHref(partner.href);

              return (
                <span key={partner.name} className="footer-partner-item">
                  {index > 0 && (
                    <span className="footer-partner-sep" aria-hidden="true">
                      ×
                    </span>
                  )}
                  {hasHref ? (
                    <a
                      href={partner.href}
                      target={external ? '_blank' : undefined}
                      rel={external ? 'noopener noreferrer' : undefined}
                      onClick={(e) => handleFooterLinkClick(e, partner.href)}
                      className="footer-partner-link"
                    >
                      {content}
                    </a>
                  ) : (
                    content
                  )}
                </span>
              );
            })}
          </div>
        </div>

        {/* Right column: Contact Us & Quick Links (display:contents on mobile for 40px group order) */}
        <div className="footer-col footer-right-col">
          <div className="footer-contact-group">
            <h2 className="footer-heading">Contact Us</h2>
            <a href={`mailto:${footer.email}`} className="footer-email-chip">
              <Mail
                className="h-4 w-4 shrink-0 text-[#F5A524]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{footer.email}</span>
            </a>
          </div>

          <div className="footer-links-group">
            <h2 className="footer-heading">Quick Links</h2>
            <nav aria-label="Quick links" className="footer-quick-links">
              {footer.links.map((link) => {
                const external = isExternalHref(link.href);
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    onClick={(e) => handleFooterLinkClick(e, link.href)}
                    className="footer-quick-link"
                  >
                    <span>{link.label}</span>
                    <ArrowRight size={14} className="footer-quick-arrow" aria-hidden="true" />
                  </a>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* Removable bottom copyright bar */}
      <div className="footer-bottom">
        <p className="footer-copyright">
          &copy; {footer.year} {footer.brand} &middot; CSI, Bennett University
        </p>
      </div>
    </footer>
  );
}
