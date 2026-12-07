export interface AboutStat {
  value: string;
  label: string;
  detail: string;
}

export interface AboutPillar {
  id: string;
  title: string;
  description: string;
  icon: 'cpu' | 'users' | 'compass';
}

export interface AboutCollaborationLink {
  label: string;
  href: string;
  icon: 'award' | 'users' | 'judge';
}

export const aboutPageData = {
  eyebrow: 'Built by CSI \u00b7 Bennett University',
  title: 'About Hackaccino',
  intro:
    'Get ready for Bennett\u2019s biggest hackathon. Returning April 11\u201312, 2027 for 24 hours of building, mentorship, and open innovation.',
  stats: [
    {
      value: '3,600+',
      label: 'Last Year Turnout',
      detail: 'Hackers and builders across last year\u2019s edition',
    },
    {
      value: '24 hrs',
      label: 'Non-Stop Sprint',
      detail: 'Overnight prototyping on April 11\u201312, 2027',
    },
    {
      value: '5',
      label: 'Curated Tracks',
      detail: 'AI/ML, Cloud, Duality, Web3 & Open Innovation',
    },
    {
      value: '5.0',
      label: 'Flagship Edition',
      detail: 'Organized by CSI, Bennett University chapter',
    },
  ] satisfies readonly AboutStat[],
  pillars: [
    {
      id: 'prototype',
      title: 'From Wild Idea to Prototype',
      description:
        'Following last year\u2019s turnout of 3,600 hackers, Hackaccino 5.0 scales up with more tracks, sharper mentorship, and bigger rewards for teams turning bold concepts into working software overnight.',
      icon: 'cpu',
    },
    {
      id: 'community',
      title: 'Flagship CSI Initiative',
      description:
        'Hosted by the Computer Society of India (CSI) student chapter at Bennett University, uniting student developers, mentors, and judges in an intense 24-hour open-innovation sprint.',
      icon: 'users',
    },
    {
      id: 'domains',
      title: 'Five Technical Frontiers',
      description:
        'From applied AI/ML and scalable Cloud infrastructure to Duality autonomous terrain segmentation, decentralized Web3, and Open Innovation, builders pick where to push boundaries.',
      icon: 'compass',
    },
  ] satisfies readonly AboutPillar[],
  venue: {
    dates: 'April 11\u201312, 2027',
    window: 'Check-in 08:00 AM Day 1 \u00b7 Closing 05:30 PM Day 2',
    location: 'Bennett University, Plot Nos 8-11, TechZone II, Greater Noida 201310, Uttar Pradesh',
  },
  collaborationLinks: [
    { label: 'Sponsor Form', href: '#sponsor-form', icon: 'award' }, // TODO: real form URL
    { label: 'Community Partner Form', href: '#community-partner-form', icon: 'users' }, // TODO: real form URL
    { label: 'Judges & Mentors Form', href: '#judges-mentors-form', icon: 'judge' }, // TODO: real form URL
  ] satisfies readonly AboutCollaborationLink[],
} as const;
