export interface TourPackage {
  id: string;
  title: string;
  category: 'regular' | 'private' | 'midnight';
  duration: string;
  savedCount: string;
  rawSaved: number;
  image: string;
  price: string;
  rating: number;
  badge?: string;
  isTrending?: boolean;
  isRecent?: boolean;
  highlights: string[];
  itinerary: { day: string; title: string; desc: string }[];
  description?: string;
  difficulty?: string;
  altitude?: string;
  meetingPoint?: string;
  departureTime?: string;
  groupSize?: string;
  languages?: string[];
  gallery?: string[];
  included?: string[];
  excluded?: string[];
  packingList?: { item: string; note: string; category?: string }[];
  faqs?: { q: string; a: string; category?: string }[];
  slug?: string;
  packageType?: string;
  pickupArea?: string;
  safetyInfo?: string;
  importantNotes?: string;
  currency?: string;
  pricingUnit?: string;
  discountPrice?: number;
  priceNotes?: string;
  metaTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  addons?: { id: string; name: string; description?: string; price: number; currency?: string; pricingUnit?: string; isActive?: boolean }[];
}

export const defaultPackages: TourPackage[] = [
  {
    id: 'bromo-sunrise-jeep',
    slug: 'mount-bromo-midnight-sunrise-4wd-jeep',
    title: 'Mount Bromo Midnight Sunrise & 4WD Jeep Expedition',
    category: 'midnight',
    duration: '1 Day (Midnight)',
    savedCount: '4.280K',
    rawSaved: 4280,
    image: '/images/bromo/bromo-hero-sunrise.jpg',
    price: 'IDR 850,000',
    rating: 5.0,
    badge: 'Best Seller',
    isTrending: true,
    isRecent: true,
    description:
      'Witness the iconic golden sunrise from Mount Penanjakan before descending in a classic 4WD Land Cruiser across the Sea of Sand to climb the steaming crater rim of Mount Bromo.',
    difficulty: 'Easy – Moderate (250 Crater Stairs)',
    altitude: '2,770m ASL (Penanjakan)',
    meetingPoint: 'Surabaya / Malang / Probolinggo Hotels & Stations',
    departureTime: '00:00 – 01:00 AM (Midnight)',
    groupSize: 'Private or Shared (1 – 12 Guests)',
    languages: ['English', 'Indonesian'],
    gallery: [
      '/images/bromo/bromo-hero-sunrise.jpg',
      '/images/bromo/bromo-jeep-adventure.jpg',
      '/images/bromo/bromo-sea-of-sand.jpg',
      '/images/bromo/bromo-crater-rim.jpg',
    ],
    highlights: [
      'Golden Sunrise at Mount Penanjakan / King Kong Hill',
      'Private 4WD Toyota Land Cruiser Across Sea of Sand',
      'Mount Bromo Crater Rim Walk & Luhur Poten Temple',
      'Savanna Teletubbies & Whispering Sands Photo Stops',
      'Hotel Pickup & Drop-off in Malang or Surabaya',
    ],
    itinerary: [
      { day: '00:30 AM', title: 'Hotel or Station Pickup', desc: 'Meet your private driver in Malang or Surabaya and travel comfortably toward Cemoro Lawang.' },
      { day: '03:00 AM', title: '4WD Jeep Transfer to Penanjakan', desc: 'Board your classic 4WD Land Cruiser and ascend the winding mountain road to the sunrise ridge.' },
      { day: '05:15 AM', title: 'Golden Sunrise Over Tengger Caldera', desc: 'Watch the first light illuminate Mount Bromo, Mount Batok, and distant Mount Semeru above the mist.' },
      { day: '06:30 AM', title: 'Sea of Sand & Crater Rim Ascent', desc: 'Cross the volcanic basin to Luhur Poten Temple and climb the 250 steps to the Bromo crater rim.' },
      { day: '08:30 AM', title: 'Savanna Teletubbies & Whispering Sands', desc: 'Explore the lush green valleys and dramatic volcanic dunes before returning to your hotel.' },
    ],
    included: [
      'Private AC Car Transfer (Surabaya / Malang)',
      '4WD Land Cruiser Jeep & Experienced Local Driver',
      'Bromo Tengger Semeru National Park Entry Ticket',
      'English-Speaking Mountain Guide & Mineral Water',
    ],
    excluded: [
      'Horse Rental Across the Sea of Sand (Optional)',
      'Personal Meals & Travel Insurance',
    ],
  },
  {
    id: 'bromo-madakaripura-2d1n',
    slug: 'bromo-sunrise-madakaripura-waterfall-2d1n',
    title: '2D1N Mount Bromo Sunrise & Madakaripura Waterfall',
    category: 'private',
    duration: '2 Days 1 Night',
    savedCount: '3.150K',
    rawSaved: 3150,
    image: '/images/bromo/madakaripura-waterfall.jpg',
    price: 'IDR 1,950,000',
    rating: 4.9,
    badge: 'Private Favorite',
    isTrending: true,
    isRecent: true,
    description:
      'Combine a peaceful overnight stay in Cemoro Lawang Tengger Village with the towering 200-meter canyon curtains of Madakaripura Waterfall and a full 4WD Bromo sunrise circuit.',
    difficulty: 'Moderate',
    altitude: '2,770m ASL',
    meetingPoint: 'Surabaya Airport (SUB) / Malang / Probolinggo',
    departureTime: 'Flexible Morning or Afternoon',
    groupSize: 'Private Tour (Min. 2 Guests)',
    languages: ['English', 'Indonesian'],
    gallery: [
      '/images/bromo/madakaripura-waterfall.jpg',
      '/images/bromo/tengger-village.jpg',
      '/images/bromo/bromo-penanjakan.jpg',
      '/images/bromo/bromo-savanna.jpg',
    ],
    highlights: [
      'Guided Canyon Trek to Madakaripura Waterfall',
      'Boutique Highland Stay at Cemoro Lawang Ridge',
      'Full 4WD Bromo Sunrise & Savanna Jeep Circuit',
      'Milky Way Stargazing Opportunity (Weather Permitting)',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Madakaripura Waterfall & Tengger Check-In', desc: 'Pickup in Surabaya or Malang, explore Madakaripura canyon waterfall, and check into your Cemoro Lawang lodge.' },
      { day: 'Day 2', title: 'Bromo Sunrise, Crater & Savanna Circuit', desc: '03:30 AM 4WD jeep departure for sunrise, crater rim walk, Savanna Teletubbies, and return transfer.' },
    ],
    included: [
      '1 Night Highland Lodge in Cemoro Lawang with Breakfast',
      'Private AC Vehicle & Fuel',
      'Private 4WD Jeep & Madakaripura Local Guide + Raincoat',
      'All National Park & Waterfall Entrance Fees',
    ],
    excluded: [
      'Lunches, Dinners & Personal Expenses',
    ],
  },
  {
    id: 'bromo-open-trip-jeep',
    slug: 'bromo-sunrise-shared-jeep-open-trip',
    title: 'Mount Bromo Sunrise Shared 4WD Jeep Experience',
    category: 'regular',
    duration: '1 Day (Sunrise)',
    savedCount: '2.840K',
    rawSaved: 2840,
    image: '/images/bromo/bromo-jeep-adventure.jpg',
    price: 'IDR 450,000',
    rating: 4.9,
    badge: 'Best Value',
    isTrending: true,
    isRecent: false,
    description:
      'Ideal for solo travelers and backpackers looking to join a daily shared 4WD jeep expedition from Malang or Cemoro Lawang covering all 4 iconic Bromo viewpoints.',
    difficulty: 'Easy – Moderate',
    altitude: '2,770m ASL',
    meetingPoint: 'Malang City Center / Cemoro Lawang',
    departureTime: '01:00 AM (from Malang)',
    groupSize: 'Shared Jeep (Max 5 Guests / Jeep)',
    languages: ['English', 'Indonesian'],
    gallery: [
      '/images/bromo/bromo-jeep-adventure.jpg',
      '/images/bromo/bromo-sea-of-sand.jpg',
      '/images/bromo/bromo-savanna.jpg',
    ],
    highlights: [
      'Daily Departure Subject to Availability from Malang',
      '4 Iconic Spots: Penanjakan, Crater, Savanna, Whispering Sands',
      'Friendly Local Jeep Crew & Photographer Assistance',
    ],
    itinerary: [
      { day: '01:00 AM', title: 'Shared Transfer from Malang', desc: 'Pickup from central Malang meeting points and scenic drive up to the Tengger highlands.' },
      { day: '04:30 AM', title: 'Sunrise Viewpoint & Breakfast Break', desc: 'Enjoy hot coffee at the viewpoint while waiting for dawn over the caldera.' },
      { day: '06:30 AM', title: 'Volcanic Crater & Savanna Loop', desc: 'Visit Bromo Crater, Savanna Teletubbies, and Whispering Sands before heading back to Malang.' },
    ],
    included: [
      'Shared 4WD Jeep Transport',
      'Driver & National Park Entrance Ticket',
      'Hot Coffee/Tea Voucher at Viewpoint',
    ],
    excluded: [
      'Horse Ride & Personal Meals',
    ],
  },
  {
    id: 'bromo-savanna-photography',
    slug: 'east-java-bromo-savanna-editorial-tour',
    title: '3D2N Mount Bromo, Savanna & Tumpak Sewu Overland',
    category: 'private',
    duration: '3 Days 2 Nights',
    savedCount: '1.960K',
    rawSaved: 1960,
    image: '/images/bromo/bromo-savanna.jpg',
    price: 'IDR 3,250,000',
    rating: 5.0,
    badge: 'Signature Overland',
    isTrending: false,
    isRecent: true,
    description:
      'An unhurried East Java expedition pairing Mount Bromo’s volcanic desert and emerald savanna with the dramatic curtain waterfalls of Tumpak Sewu.',
    difficulty: 'Moderate',
    altitude: '2,770m ASL',
    meetingPoint: 'Surabaya or Malang',
    departureTime: '08:00 AM',
    groupSize: 'Private (Min. 2 Guests)',
    languages: ['English', 'Indonesian'],
    gallery: [
      '/images/bromo/bromo-savanna.jpg',
      '/images/bromo/bromo-penanjakan.jpg',
      '/images/bromo/madakaripura-waterfall.jpg',
    ],
    highlights: [
      'Golden Hour & Sunrise Photography at Two Bromo Ridges',
      'Full-Day Tumpak Sewu Waterfall Canyon Exploration',
      'Handpicked Highland Accommodations',
    ],
    itinerary: [
      { day: 'Day 1', title: 'Surabaya / Malang to Lumajang Highlands', desc: 'Scenic overland drive and sunset view of Mount Semeru.' },
      { day: 'Day 2', title: 'Tumpak Sewu Waterfall & Transfer to Bromo', desc: 'Explore the thousand-curtain waterfall before ascending to Cemoro Lawang.' },
      { day: 'Day 3', title: 'Mount Bromo Sunrise & Drop-off', desc: '4WD jeep sunrise circuit followed by transfer to Surabaya or Malang.' },
    ],
    included: [
      '2 Nights Boutique Accommodations',
      'Private AC Car, 4WD Jeep & Local Guides',
      'All Entrance Tickets & Daily Breakfast',
    ],
    excluded: [
      'Personal Expenses & Flights',
    ],
  },
];

export const packagesStorageKey = 'bromo-tour-packages';

export function getPackageByIdFromList(packages: TourPackage[], id: string): TourPackage | undefined {
  const norm = id.toLowerCase().trim();
  const match = (p: TourPackage) =>
    p.id.toLowerCase() === norm ||
    ((p as any).slug && (p as any).slug.toLowerCase() === norm) ||
    p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').includes(norm);

  return packages.find(match) || defaultPackages.find(match);
}
