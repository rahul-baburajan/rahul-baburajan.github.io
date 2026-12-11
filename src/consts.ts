export const SITE = {
  name: 'Rahul Baburajan',
  title: 'Rahul Baburajan',
  description:
    'Rahul Baburajan is a doctoral research fellow at UiT The Arctic University of Norway, working on geometry-aware representation learning, hyperbolic neural networks and multimodal learning.',
  role: 'Doctoral Research Fellow',
  department: 'Department of Physics and Technology',
  institution: 'UiT The Arctic University of Norway',
  location: 'Tromsø, Norway',
  /** Name to highlight in publication author lists. */
  highlightAuthor: { first: 'Rahul', last: 'Baburajan' },
} as const;

export const NAV = [
  { href: '/', label: 'About' },
  { href: '/publications/', label: 'Publications' },
  { href: '/blog/', label: 'Blog' },
] as const;

export type SocialKey = 'email' | 'scholar' | 'github' | 'linkedin' | 'orcid' | 'bluesky' | 'x';

/**
 * Social links shown on the About page. Entries with an empty `url` are hidden,
 * so fill these in when ready.
 */
export const SOCIALS: { key: SocialKey; label: string; url: string }[] = [
  // TODO: email address, written as 'mailto:you@example.com'
  { key: 'email', label: 'Email', url: 'mailto:rahul.baburajan@uit.no' },
  // TODO: Google Scholar profile URL
  {
    key: 'scholar',
    label: 'Google Scholar',
    url: 'https://scholar.google.com/citations?user=egvDcGAAAAAJ&hl=en',
  },
  // TODO: confirm this GitHub URL
  { key: 'github', label: 'GitHub', url: 'https://github.com/rahul-baburajan' },
  // TODO: LinkedIn profile URL
  { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/rahul-edachali/' },
  // TODO: ORCID iD URL, e.g. https://orcid.org/0000-0000-0000-0000
  { key: 'orcid', label: 'ORCID', url: '' },
  // TODO: Bluesky profile URL
  { key: 'bluesky', label: 'Bluesky', url: '' },
  // TODO: X profile URL
  { key: 'x', label: 'X', url: '' },
];
