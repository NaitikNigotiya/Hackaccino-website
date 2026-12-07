export interface FooterPartner {
  name: string;
  logo: string;
  href: string;
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterConfig {
  brand: string;
  address: readonly [string, string, string];
  email: string;
  partners: readonly FooterPartner[];
  csiLogo: string;
  links: readonly FooterLink[];
  year: number;
}

export const footer: FooterConfig = {
  brand: 'Hackaccino',
  address: [
    'Bennett University,',
    'Plot Nos 8-11, TechZone II,',
    'Greater Noida 201310, Uttar Pradesh',
  ],
  email: 'contact@hackaccino.in', // single source, also used in the FAQ line
  partners: [
    { name: 'Bennett University', logo: '/logos/bennett.svg', href: '' },
    { name: 'Genesis', logo: '/logos/genesis.svg', href: '' },
  ],
  csiLogo: '', // optional, leave empty to hide
  links: [
    { label: 'About CSI', href: '#' }, // TODO: real URL
    { label: 'Terms & Conditions', href: '#' }, // TODO: real URL
    { label: 'Sponsorship Brochure', href: '#' }, // TODO: real URL, PDF is fine
  ],
  year: 2027,
};
