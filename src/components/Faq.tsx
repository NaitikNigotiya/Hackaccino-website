import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS, type FaqItem } from '../data/faq';
import { footer } from '../data/footer';
import { SectionHeader } from './SectionHeader';

function FaqAccordionItem({
  item,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: (id: string) => void;
}) {
  const buttonId = `faq-trigger-${item.id}`;
  const panelId = `faq-panel-${item.id}`;
  const sideClass = item.column === 'left' ? 'faq-item--left' : 'faq-item--right';

  return (
    <article className={`faq-item ${sideClass} track-order-${item.order}`}>
      <div className="glass-card faq-card">
        <h3 className="m-0">
          <button
            id={buttonId}
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => onToggle(item.id)}
            className="faq-trigger"
          >
            <span className="faq-question">{item.question}</span>
            <Plus
              className={isOpen ? 'faq-plus faq-plus--open' : 'faq-plus'}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>
        </h3>

        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className="faq-answer-panel"
          data-open={isOpen ? 'true' : 'false'}
        >
          <div className="faq-answer-inner">
            <p className="glass-card-body !mt-3">{item.answer}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

export function Faq() {
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const refreshTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleToggle = (id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current);
    }

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    refreshTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
      refreshTimerRef.current = null;
    }, 380);
  };

  const leftItems = FAQ_ITEMS.filter((item) => item.column === 'left');
  const rightItems = FAQ_ITEMS.filter((item) => item.column === 'right');

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="tracks-section content-section faq-section"
    >
      <div className="tracks-grid faq-grid">
        {/* Left column: FAQ heading + items 1-3 */}
        <div className="tracks-col-left faq-col-left">
          <SectionHeader
            headingId="faq-heading"
            title="FAQ"
            intro="Everything you need to know about the hackathon."
          />

          <div className="faq-stack">
            {leftItems.map((item) => (
              <FaqAccordionItem
                key={item.id}
                item={item}
                isOpen={openIds.has(item.id)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        </div>

        {/* Center column stays completely empty so the fixed mug shows through */}
        <div className="tracks-col-center" aria-hidden="true" />

        {/* Right column: FAQ items 4-6 staggered down ~14vh */}
        <div className="tracks-col-right faq-col-right">
          <div className="faq-stack">
            {rightItems.map((item) => (
              <FaqAccordionItem
                key={item.id}
                item={item}
                isOpen={openIds.has(item.id)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Contact prompt aligned cleanly with the left column below the FAQ grid */}
      <div className="faq-footer">
        <p className="faq-contact">
          Still have questions? Email us at{' '}
          <a href={`mailto:${footer.email}`} className="faq-contact-link">
            {footer.email}
          </a>
        </p>
      </div>
    </section>
  );
}
