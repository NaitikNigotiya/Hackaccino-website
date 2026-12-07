import { Award, ExternalLink, Handshake, UserCheck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface AboutSectionProps {
  alwaysVisible?: boolean;
}

interface CollaborationFormItem {
  label: string;
  href: string;
  Icon: LucideIcon;
}

const COLLABORATION_FORMS: readonly CollaborationFormItem[] = [
  {
    label: 'Sponsor Form',
    href: '#sponsor-form',
    Icon: Award,
  },
  {
    label: 'Community Partner Form',
    href: '#community-partner-form',
    Icon: Users,
  },
  {
    label: 'Judges & Mentors Form',
    href: '#judges-mentors-form',
    Icon: UserCheck,
  },
] as const;

export function AboutSection({ alwaysVisible = false }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className={
        alwaysVisible
          ? 'about relative z-20 w-full px-6 py-20 md:px-[6vw]'
          : 'about invisible pointer-events-none absolute inset-0 z-20 flex w-full items-end overflow-y-auto px-6 pt-[36vh] pb-6 opacity-0 md:items-center md:overflow-hidden md:px-[6vw] md:pt-0 md:pb-0'
      }
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-center gap-5 md:grid-cols-[1fr_minmax(260px,0.8fr)_1fr] md:gap-8">
        {/* Left column: About Hackaccino editorial headline + copy */}
        <div
          className={
            alwaysVisible
              ? 'about-left max-w-[420px]'
              : 'about-left max-w-[420px] will-change-[transform,opacity]'
          }
        >
          <h2
            id="about-heading"
            className="font-display text-[clamp(2.25rem,3.9vw,3.65rem)] leading-[1.0] font-extrabold tracking-[-0.03em] text-white-100 italic"
          >
            About
            <br />
            Hackaccino.
          </h2>

          <div className="mt-3.5 space-y-3 font-sans text-[13.5px] leading-[1.62] text-[#A8ABB3] md:mt-5 md:space-y-3.5 md:text-[15px]">
            <p>
              Get ready for Bennett&rsquo;s biggest hackathon. Hackaccino 5.0, the flagship 24-hour
              open-innovation event by CSI, is back on April 11&ndash;12, 2027. Following last
              year&rsquo;s incredible turnout of 3,600 hackers, we&rsquo;re scaling up to give you
              more tracks, better mentorship, and bigger rewards.
            </p>
            <p>
              From AI/ML to Web3, this is the ultimate platform to build, break, and innovate. If
              you&rsquo;re ready to turn a wild idea into a working prototype in just one night,
              we&rsquo;ll see you there.
            </p>
          </div>
        </div>

        {/* Center column intentionally empty so the floating Hail CSI mug sits clear */}
        <div className="hidden md:block" aria-hidden="true" />

        {/* Right column: Frosted glass Collaborate With Us card */}
        <div
          className={
            alwaysVisible
              ? 'about-right pointer-events-auto md:flex md:justify-end'
              : 'about-right pointer-events-auto will-change-[transform,opacity] md:flex md:justify-end'
          }
        >
          <div className="glass-card md:max-w-[390px]">
            <div className="glass-card-icon" aria-hidden="true">
              <Handshake className="h-[22px] w-[22px]" strokeWidth={1.75} />
            </div>

            <h3 className="glass-card-title">
              Collaborate <span className="font-normal italic text-white/95">With Us</span>
            </h3>

            <p className="glass-card-body">
              We&apos;re looking for sponsors, judges, mentors, and community partners to help make
              this event a massive success. Interested in being part of Hackaccino 5.0? Let&apos;s
              collaborate!
            </p>

            <ul className="mt-5 flex flex-col gap-2.5">
              {COLLABORATION_FORMS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a href={href} className="glass-card-row group">
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className="h-4 w-4 shrink-0 text-[#F5A524]/85 transition-colors duration-200 group-hover:text-[#F5A524]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{label}</span>
                    </span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0 text-[#7E818B] transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white/90"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
