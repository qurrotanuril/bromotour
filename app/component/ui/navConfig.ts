export interface NavChildItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
}

export interface NavItem {
  label: string;
  href?: string;
  children?: NavChildItem[];
}

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Packages',
    href: '/packages',
    children: [
      {
        title: 'All Tour Packages',
        href: '/packages',
        description: 'Browse all curated Mount Bromo & East Java expeditions',
      },
      {
        title: 'Midnight Sunrise Tours',
        href: '/packages?category=midnight',
        description: 'Classic 4WD Land Cruiser sunrise runs to Penanjakan',
        badge: 'Popular',
      },
      {
        title: 'Private Tours',
        href: '/packages?category=private',
        description: 'Exclusive itineraries tailored for families & small groups',
      },
      {
        title: 'Shared Open Trips',
        href: '/packages?category=regular',
        description: 'Budget-friendly shared 4WD jeep departures',
      },
      {
        title: 'Custom Package Builder',
        href: '/custom-package',
        description: 'Design your own multi-destination Mount Bromo journey',
        badge: 'Custom',
      },
    ],
  },
  {
    label: 'Explore',
    children: [
      {
        title: 'Destinations',
        href: '/destinations',
        description: 'Penanjakan, Sea of Sand, Savanna Teletubbies & Madakaripura',
      },
      {
        title: 'Photo Gallery',
        href: '/gallery',
        description: 'Visual dispatches across the Tengger Caldera',
      },
      {
        title: 'Travel Blog',
        href: '/blog',
        description: 'Sunrise tips, packing guides & Tenggerese culture',
      },
      {
        title: 'FAQ',
        href: '/faq',
        description: 'Answers on weather, 4WD jeeps, schedules & safety',
      },
      {
        title: 'Track Booking',
        href: '/booking',
        description: 'Check your reservation status using your booking code',
      },
    ],
  },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];
