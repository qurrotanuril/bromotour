export interface Destination {
  id: string;
  slug?: string;
  name: string;
  description: string;
  image: string;
  tag?: string;
}

export interface HeroStat {
  value: string;
  label: string;
}

export const defaultHeroStats: HeroStat[] = [
  { value: '2,329m', label: 'Mount Bromo summit altitude' },
  { value: '03:30 AM', label: '4WD jeep sunrise departure' },
  { value: '4.9 ★', label: 'verified traveler rating' },
];

export const defaultDestinations: Destination[] = [
  {
    id: 'dest-bromo-viewpoint',
    slug: 'mount-bromo-viewpoint',
    name: 'Mount Bromo Viewpoint',
    description: 'Panoramic golden dawn over Mount Bromo, Mount Batok, and distant Mount Semeru.',
    image: '/images/bromo/bromo-hero-sunrise.jpg',
    tag: 'Sunrise Panorama',
  },
  {
    id: 'dest-sea-of-sand',
    slug: 'sea-of-sand',
    name: 'Sea of Sand',
    description: 'Vast 10km volcanic ash caldera crossed by classic 4WD Land Cruiser jeeps.',
    image: '/images/bromo/bromo-sea-of-sand.jpg',
    tag: '4WD Caldera',
  },
  {
    id: 'dest-savanna',
    slug: 'savanna-teletubbies',
    name: 'Savanna Teletubbies',
    description: 'Lush emerald highland meadows and rolling volcanic hills behind the crater.',
    image: '/images/bromo/bromo-savanna.jpg',
    tag: 'Highland Meadows',
  },
  {
    id: 'dest-whispering-sands',
    slug: 'whispering-sands',
    name: 'Whispering Sands',
    description: 'Serene desert-like volcanic dunes where mountain winds hum across the basin.',
    image: '/images/bromo/bromo-jeep-adventure.jpg',
    tag: 'Volcanic Dunes',
  },
  {
    id: 'dest-penanjakan',
    slug: 'mount-penanjakan',
    name: 'Mount Penanjakan',
    description: 'The highest iconic ridge at 2,770m overlooking the Tengger Caldera sea of clouds.',
    image: '/images/bromo/bromo-penanjakan.jpg',
    tag: '2,770m Ridge',
  },
  {
    id: 'dest-madakaripura',
    slug: 'madakaripura-waterfall',
    name: 'Madakaripura Waterfall',
    description: '200-meter sacred canyon waterfall veiled in mist and sunbeams near Probolinggo.',
    image: '/images/bromo/madakaripura-waterfall.jpg',
    tag: 'Sacred Canyon',
  },
  {
    id: 'dest-tengger-village',
    slug: 'tengger-village',
    name: 'Tengger Village',
    description: 'Cemoro Lawang highland settlement perched on the rim of the ancient caldera.',
    image: '/images/bromo/tengger-village.jpg',
    tag: 'Local Heritage',
  },
];

export function getDestinationBySlugFromList(destinations: Destination[], slug: string): Destination | undefined {
  const norm = slug.toLowerCase().trim();
  const found = destinations.find((d) => (d.slug && d.slug === norm) || d.id === norm || d.id === `dest-${norm}`);
  if (found) return found;
  return defaultDestinations.find(
    (d) =>
      (d.slug && d.slug === norm) ||
      d.id === norm ||
      d.id === `dest-${norm}` ||
      d.name.toLowerCase().includes(norm.replace(/-/g, ' '))
  );
}
