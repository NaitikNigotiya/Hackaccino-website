import { CalendarDays, Trophy } from 'lucide-react';
import { TIMELINE_DAYS, type TimelineDay } from '../data/timeline';
import { SectionHeader } from './SectionHeader';

function TimelineDayCard({ day, side }: { day: TimelineDay; side: 'left' | 'right' }) {
  const Icon = day.icon === 'calendar' ? CalendarDays : Trophy;
  const sideClass = side === 'left' ? 'timeline-card--left' : 'timeline-card--right';

  return (
    <article
      className={`timeline-card ${sideClass}`}
      aria-labelledby={`timeline-day-title-${day.id}`}
    >
      <div className="glass-card">
        <div className="glass-card-icon" aria-hidden="true">
          <Icon className="h-[22px] w-[22px]" strokeWidth={1.75} />
        </div>

        <h3 id={`timeline-day-title-${day.id}`} className="glass-card-title">
          {day.title}
        </h3>

        <hr className="timeline-divider" />

        <ul className="timeline-rows">
          {day.rows.map((row) => (
            <li
              key={`${day.id}-${row.time}-${row.title}`}
              className="timeline-row"
              data-highlight={row.highlight ? 'true' : undefined}
            >
              <span
                className={
                  row.highlight
                    ? 'timeline-row-time timeline-row-time--highlight'
                    : 'timeline-row-time'
                }
              >
                {row.time}
              </span>
              <p
                className={
                  row.highlight
                    ? 'timeline-row-title timeline-row-title--highlight'
                    : 'timeline-row-title'
                }
              >
                {row.title}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function Timeline() {
  const [day1, day2] = TIMELINE_DAYS;

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="tracks-section content-section"
    >
      <div className="tracks-grid timeline-grid">
        {/* Row 1: SectionHeader left, empty center mug channel, right spacer */}
        <div className="timeline-header-slot">
          <SectionHeader
            headingId="timeline-heading"
            title="Timeline"
            intro="Follow the schedule to make the most out of your 24 hours."
          />
        </div>

        <div className="timeline-center-spacer" aria-hidden="true" />
        <div className="timeline-right-spacer" aria-hidden="true" />

        {/* Row 2: Day 1 left, empty center mug channel, Day 2 staggered right */}
        {day1 && <TimelineDayCard day={day1} side="left" />}
        <div className="timeline-center-spacer" aria-hidden="true" />
        {day2 && <TimelineDayCard day={day2} side="right" />}
      </div>
    </section>
  );
}
