export type SponsorTierMember = {
  name: string;
  logo?: string;
  role: string;
  href?: string;
};

export type SponsorGroup = {
  title: string;
  items: SponsorTierMember[];
};

export type SponsorshipPackage = {
  tier: string;
  tagline: string;
  highlights: readonly string[];
  ctaLabel: string;
  ctaHref: string;
};

/**
 * Partner & sponsor logos live under `public/logos/` or `public/sponsors/`
 * and should be SVG or crisp high-DPI PNG assets on dark backgrounds.
 */
export const sponsorGroups: SponsorGroup[] = [
  {
    title: 'Host & Ecosystem Partners',
    items: [
      {
        name: 'CSI Bennett University',
        role: 'Organizing Chapter',
        // TODO: add logo path & website URL
        logo: '',
        href: '',
      },
      {
        name: 'Bennett University',
        role: 'Host University',
        logo: '/logos/bennett.svg',
        href: '', // TODO: real URL
      },
      {
        name: 'Genesis',
        role: 'Ecosystem Partner',
        logo: '/logos/genesis.svg',
        href: '', // TODO: real URL
      },
    ],
  },
  // TODO: add confirmed Title, Platinum, Gold, and Track sponsor groups here
];

export const sponsorshipPackages: readonly SponsorshipPackage[] = [
  {
    tier: 'Title Partner',
    tagline: 'Co-headline Hackaccino 5.0 and shape the flagship 24-hour experience.',
    highlights: [
      'Co-branded event identity & main stage presence',
      'Dedicated problem track or API challenge bounty',
      'Direct mentor & judging panel representation',
    ],
    ctaLabel: 'Inquire for Title',
    ctaHref: 'mailto:contact@hackaccino.in?subject=Hackaccino%205.0%20Title%20Sponsorship',
  },
  {
    tier: 'Track & Cloud Partner',
    tagline: 'Challenge 3,600+ builders to ship prototypes on your tools or dataset.',
    highlights: [
      'Custom track card & problem statement showcase',
      'Technical workshop slot during hackathon hours',
      'Developer evangelism & product adoption feedback',
    ],
    ctaLabel: 'Sponsor a Track',
    ctaHref: 'mailto:contact@hackaccino.in?subject=Hackaccino%205.0%20Track%20Sponsorship',
  },
  {
    tier: 'Community & Prize Partner',
    tagline: 'Support student innovators with credits, hardware, bounties, or mentorship.',
    highlights: [
      'Logo placement across website & campus venues',
      'Special category prizes & hacker perk distribution',
      'Access to shortlisted prototypes & talent pool',
    ],
    ctaLabel: 'Partner With Us',
    ctaHref: 'mailto:contact@hackaccino.in?subject=Hackaccino%205.0%20Community%20Partnership',
  },
] as const;

export const sponsorsPageData = {
  eyebrow: 'Powering innovation with us',
  title: 'Our Sponsors',
  intro:
    'Institutions, technology platforms, and partners backing Hackaccino 5.0 on April 11\u201312, 2027 at Bennett University.',
  brochureHref: '#', // TODO: real Sponsorship Brochure PDF URL
} as const;
