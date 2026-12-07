export type Member = {
  name: string;
  photo?: string;
  role?: string;
  instagram?: string;
  github?: string;
  linkedin?: string;
};

export type Group = {
  title: string;
  members: Member[];
};

/**
 * Team member profiles rendered on `/baristas`.
 * Photos live under `public/baristas/` and should be exported around 640px wide
 * (WebP or AVIF recommended) for the 4:5 portrait tiles.
 */
export const baristas: Group[] = [
  {
    title: 'Lead Organisers',
    members: [
      {
        name: 'Rudraksh Jurel',
        photo: '/baristas/rudraksh-jurel.jpg',
        // TODO: add Instagram, GitHub, and LinkedIn URLs
        instagram: '',
        github: '',
        linkedin: '',
      },
      {
        name: 'Goutam Kumar',
        photo: '/baristas/goutam-kumar.jpg',
        // TODO: add Instagram, GitHub, and LinkedIn URLs
        instagram: '',
        github: '',
        linkedin: '',
      },
      {
        name: 'Radhika Basneth', // TODO: confirm spelling
        photo: '/baristas/radhika-basneth.jpg',
        // TODO: add Instagram, GitHub, and LinkedIn URLs
        instagram: '',
        github: '',
        linkedin: '',
      },
      {
        name: 'Arushi Singh',
        photo: '/baristas/arushi-singh.jpg',
        // TODO: add Instagram, GitHub, and LinkedIn URLs
        instagram: '',
        github: '',
        linkedin: '',
      },
      {
        name: 'Aditya Gupta',
        photo: '/baristas/aditya-gupta.jpg',
        // TODO: add Instagram, GitHub, and LinkedIn URLs
        instagram: '',
        github: '',
        linkedin: '',
      },
    ],
  },
  // TODO: more groups (core team, mentors...) to be added by me
];
