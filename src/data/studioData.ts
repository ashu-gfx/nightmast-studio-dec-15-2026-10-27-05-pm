import { ProjectCaseStudy, SectionId, ServiceCardItem, TowerPanelConfig } from '../types/studio';

export const SECTION_THEME: Record<
  SectionId,
  {
    label: string;
    cardBg: string;
    ink: string;
    mutedInk: string;
    border: string;
    pillBg: string;
    headline: string;
  }
> = {
  about: {
    label: 'ABOUT US',
    cardBg: '#B2DC54',
    ink: '#121512',
    mutedInk: 'rgba(18, 21, 18, 0.82)',
    border: 'rgba(18, 21, 18, 0.26)',
    pillBg: 'rgba(18, 21, 18, 0.09)',
    headline: 'About Us',
  },
  services: {
    label: 'SERVICES',
    cardBg: '#A8DCF7',
    ink: '#0D151D',
    mutedInk: 'rgba(13, 21, 29, 0.84)',
    border: 'rgba(13, 21, 29, 0.26)',
    pillBg: 'rgba(13, 21, 29, 0.09)',
    headline: 'Services',
  },
  projects: {
    label: 'PROJECTS',
    cardBg: '#ECD47D',
    ink: '#15120D',
    mutedInk: 'rgba(21, 18, 13, 0.84)',
    border: 'rgba(21, 18, 13, 0.26)',
    pillBg: 'rgba(21, 18, 13, 0.09)',
    headline: 'Projects',
  },
  approach: {
    label: 'APPROACH',
    cardBg: '#C4B5FD',
    ink: '#151221',
    mutedInk: 'rgba(21, 18, 33, 0.82)',
    border: 'rgba(21, 18, 33, 0.24)',
    pillBg: 'rgba(21, 18, 33, 0.09)',
    headline: 'Approach',
  },
  contact: {
    label: 'CONTACT',
    cardBg: '#FF733F',
    ink: '#1A110B',
    mutedInk: 'rgba(26, 17, 11, 0.84)',
    border: 'rgba(26, 17, 11, 0.26)',
    pillBg: 'rgba(26, 17, 11, 0.1)',
    headline: 'Contact',
  },
};

export const TOWER_PANELS: TowerPanelConfig[] = [
  {
    id: 'about',
    title: 'About Us',
    subtitle: 'Where we shine for growing teams.',
    tooltip: 'Explore About Us',
    bgColor: '#B2DC54',
    inkColor: '#121512',
    accentColor: '#121512',
    angleRad: 0,
  },
  {
    id: 'services',
    title: 'Services',
    subtitle: 'Packaging, websites, branding & film.',
    tooltip: 'Explore Services',
    bgColor: '#A8DCF7',
    inkColor: '#0D151D',
    accentColor: '#0D151D',
    angleRad: -Math.PI / 2,
  },
  {
    id: 'projects',
    title: 'Projects',
    subtitle: 'Selected releases from Hobart & beyond.',
    tooltip: 'Explore Projects',
    bgColor: '#ECD47D',
    inkColor: '#15120D',
    accentColor: '#15120D',
    angleRad: Math.PI,
  },
  {
    id: 'approach',
    title: 'Approach',
    subtitle: 'A clear path. Humans you can call on.',
    tooltip: 'Explore Approach',
    bgColor: '#C4B5FD',
    inkColor: '#151221',
    accentColor: '#151221',
    angleRad: Math.PI / 2,
  },
];

export const CORE_SERVICES: ServiceCardItem[] = [
  {
    id: 'packaging',
    title: 'Packaging',
    description:
      'Give your product a glow-up on the shelf. Boxes, labels and print that join the brand with the details a buyer wants to know.',
    linkLabel: 'View Lantern & Wick Co',
    projectId: 'lantern-wick',
    footnote: 'Work made in-house with L&W Co.',
    deliverables: ['Structural dielines', 'Foil & stock specs', 'Label systems', 'Print production'],
    timeline: '4–6 weeks',
  },
  {
    id: 'websites',
    title: 'Websites',
    description:
      'Make the next click easy to take. Website design, development and ecommerce, with clean content and a path to book, visit or order.',
    linkLabel: 'View the Moonshiner website project',
    projectId: 'moonshiner',
    deliverables: ['Custom web design', 'Interactive 3D / motion', 'Headless commerce', 'Speed & SEO'],
    timeline: '6–8 weeks',
  },
  {
    id: 'branding',
    title: 'Branding',
    description:
      'Give your business a sharp direction and an unmistakable identity. Brand strategy, naming, logos and guidelines that hold up across every channel.',
    linkLabel: 'View The Ember Parlor',
    projectId: 'ember-parlor',
    deliverables: ['Positioning & naming', 'Visual identity & marks', 'Type & color systems', 'Brand playbook'],
    timeline: '4–6 weeks',
  },
  {
    id: 'photo-video',
    title: 'Photography & video',
    description:
      'Show people what makes your offer worth a second look. Art direction, product photography, films and content for premieres, websites and social.',
    linkLabel: 'View the Night Owls project',
    projectId: 'night-owls',
    deliverables: ['Campaign direction', 'Product still life', 'Launch films', 'Social cutdowns'],
    timeline: '2–4 weeks',
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'lantern-wick',
    name: 'Lantern & Wick Co',
    category: 'Packaging · Brand Identity',
    year: '2026',
    clientLocation: 'Hobart, Tasmania',
    summary:
      'Tactile apothecary candle boxes, numbered batch stamps, and embossed botanical vessels engineered to stand out in low-light retail.',
    outcome: '+64% wholesale stockist reorders across Australian independents within 90 days of shelf launch.',
    palette: ['#B2DC54', '#182416', '#F4EFE2'],
    deliverables: ['Custom Folding Cartons', 'Letterpress Batch Labels', 'Retail Point-of-Sale', 'Launch Stills'],
  },
  {
    id: 'moonshiner',
    name: 'Moonshiner',
    category: 'Websites · Interactive Commerce',
    year: '2026',
    clientLocation: 'Launceston, Tasmania',
    summary:
      'Small-batch botanical spirit tasting room & bottle shop rebuilt around an effortless booking flow, cellar notes, and direct bottle dispatch.',
    outcome: '2.4× online tasting reservations and 38% faster checkout completion on mobile.',
    palette: ['#BCE6FB', '#122130', '#FF733F'],
    deliverables: ['UX & Copywriting', 'Custom Storefront', 'Table Booking Flow', 'Bottle Photography'],
  },
  {
    id: 'ember-parlor',
    name: 'The Ember Parlor',
    category: 'Branding · Print & Signage',
    year: '2025',
    clientLocation: 'Battery Point, Hobart',
    summary:
      'A nocturnal vinyl listening bar and wood-fired dessert kitchen given a warm typographic crest, illuminated street blade, and menu system.',
    outcome: 'Booked out every Friday & Saturday sitting for four consecutive months after opening night.',
    palette: ['#FF733F', '#1D1412', '#F2DE94'],
    deliverables: ['Naming & Crest', 'Neon Signage Specs', 'Coasters & Menus', 'Social Launch Kit'],
  },
  {
    id: 'night-owls',
    name: 'Night Owls',
    category: 'Photography & Video · Campaign',
    year: '2025',
    clientLocation: 'Melbourne & Hobart',
    summary:
      'Late-shift documentary film series and 35mm product campaign following independent bakers, ceramicists, and sound engineers after 10 PM.',
    outcome: '410K organic film views and featured selection at Tasmanian Design Week.',
    palette: ['#C4B5FD', '#171529', '#BCE6FB'],
    deliverables: ['16mm & Digital Film', '35mm Still Campaign', 'Color Grade & Score', 'Premiere Microsite'],
  },
];

export const APPROACH_STEPS = [
  {
    number: '01',
    title: 'Signal Check',
    summary: 'We map your audience, shelf competition, and conversion bottlenecks in one candid working session—no 80-page decks.',
  },
  {
    number: '02',
    title: 'Shape the Beacon',
    summary: 'We build one unmistakable visual territory: typography, tactile packaging, or interactive motion prototypes you can hold and click.',
  },
  {
    number: '03',
    title: 'Craft in House',
    summary: 'Designers, developers, and photographers work side by side in Hobart so nothing gets lost between concept and final print or code.',
  },
  {
    number: '04',
    title: 'Switch On',
    summary: 'Clean launch, press-ready dielines, fast web builds, and real humans on call when your team grows into the next chapter.',
  },
];
