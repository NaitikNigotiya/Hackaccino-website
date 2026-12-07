import { Bot, Cloud, Glasses, Lightbulb, Link2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SectionHeader } from './SectionHeader';

interface TrackItem {
  id: string;
  order: number;
  column: 'left' | 'right';
  title: string;
  description: string;
  Icon: LucideIcon;
  readMoreHref?: string;
}

const TRACKS: readonly TrackItem[] = [
  {
    id: 'ai-ml',
    order: 1,
    column: 'left',
    title: 'AI/ML',
    description:
      'Design intelligent systems that learn from data, automate decisions, and solve real-world problems using artificial intelligence and machine learning.',
    Icon: Bot,
  },
  {
    id: 'cloud',
    order: 2,
    column: 'right',
    title: 'Cloud',
    description:
      'Develop scalable, secure, and high-performance applications using cloud platforms and modern deployment technologies.',
    Icon: Cloud,
  },
  {
    id: 'duality',
    order: 3,
    column: 'left',
    title: 'Duality',
    description:
      'Design intelligent models that understand and interpret off-road environments by segmenting terrain elements, enabling robust decision-making in real-world autonomous systems.',
    Icon: Glasses,
    readMoreHref:
      'https://hackcultureplatform.blob.core.windows.net/event-assets/hackathons/6989114b15a2d173b79df879/problem_explanation_hjuarpwjhvm.pdf',
  },
  {
    id: 'web3',
    order: 4,
    column: 'right',
    title: 'Web3',
    description:
      'Build decentralized applications and explore the future of the internet with blockchain technology and smart contracts.',
    Icon: Link2,
  },
  {
    id: 'open-innovation',
    order: 5,
    column: 'right',
    title: 'Open Innovation',
    description:
      'Propose and build innovative solutions to real-life challenges using any technology of your choice.',
    Icon: Lightbulb,
  },
] as const;

function TrackCard({ track }: { track: TrackItem }) {
  const { Icon } = track;
  const sideClass = track.column === 'left' ? 'track-card--left' : 'track-card--right';

  return (
    <article
      className={`track-card ${sideClass} track-order-${track.order}`}
      aria-labelledby={`track-title-${track.id}`}
    >
      <div className="glass-card">
        <div className="glass-card-icon" aria-hidden="true">
          <Icon className="h-[22px] w-[22px]" strokeWidth={1.75} />
        </div>

        <h3 id={`track-title-${track.id}`} className="glass-card-title">
          {track.title}
        </h3>

        <p className="glass-card-body">{track.description}</p>

        {track.readMoreHref && (
          <a
            href={track.readMoreHref}
            target={track.readMoreHref.startsWith('http') ? '_blank' : undefined}
            rel={track.readMoreHref.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="glass-card-link"
          >
            Read more
          </a>
        )}
      </div>
    </article>
  );
}

export function Tracks() {
  const leftTracks = TRACKS.filter((track) => track.column === 'left');
  const rightTracks = TRACKS.filter((track) => track.column === 'right');

  return (
    <section id="tracks" aria-labelledby="tracks-heading" className="tracks-section">
      <div className="tracks-grid">
        {/* Left column: Tracks heading + description followed by 2 track cards */}
        <div className="tracks-col-left">
          <SectionHeader
            headingId="tracks-heading"
            title="Tracks"
            intro="Choose from our carefully curated tracks designed to inspire innovation and creativity in different domains of technology and problem-solving."
          />

          {leftTracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>

        {/* Center column stays completely clear so the fixed floating mug shows through */}
        <div className="tracks-col-center" aria-hidden="true" />

        {/* Right column: remaining 3 track cards */}
        <div className="tracks-col-right">
          {rightTracks.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </div>
      </div>
    </section>
  );
}
