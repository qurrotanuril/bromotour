/**
 * Custom Tour Package Engine & Pricing Rules - Mount Bromo Trip
 * Provides transparent, deterministic price estimation on both client and server.
 */

export interface CustomDestinationItem {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  tag?: string;
  ticketPrice: number; // Operational entry/permit fee per person in IDR
}

export interface CustomDurationOption {
  id: string;
  name: string;
  days: number;
  nights: number;
  description: string;
}

export interface CustomTransportOption {
  id: string;
  name: string;
  capacity: string;
  pricePerDay: number; // IDR per day
  description: string;
}

export interface CustomGuideOption {
  id: string;
  name: string;
  pricePerDay: number; // IDR per day
  description: string;
}

export interface CustomAddonOption {
  id: string;
  name: string;
  price: number; // IDR
  perPerson: boolean; // true = multiplied by pax, false = flat per trip
  description: string;
}

// Operational Pricing Rules for Known Mount Bromo & East Java Destinations
export const DESTINATION_PRICING_MAP: Record<string, number> = {
  'mount-bromo-viewpoint': 255000, // Includes Bromo Tengger Semeru National Park entry & conservation fee
  'dest-bromo-viewpoint': 255000,
  'sea-of-sand': 50000, // Sea of Sand & Luhur Poten caldera area pass
  'dest-sea-of-sand': 50000,
  'savanna-teletubbies': 35000, // Savanna Teletubbies highland route
  'dest-savanna': 35000,
  'whispering-sands': 35000, // Whispering Sands volcanic dunes route
  'dest-whispering-sands': 35000,
  'mount-penanjakan': 50000, // Penanjakan / King Kong Hill sunrise ridge access
  'dest-penanjakan': 50000,
  'madakaripura-waterfall': 125000, // Madakaripura Waterfall entry, ojek & local guide permit
  'dest-madakaripura': 125000,
  'tengger-village': 25000, // Cemoro Lawang highland village stop
  'dest-tengger-village': 25000,
};

export const DEFAULT_DESTINATION_TICKET_PRICE = 50000;

export const DURATION_OPTIONS: CustomDurationOption[] = [
  {
    id: '1d',
    name: '1 Day (Midnight Sunrise Expedition)',
    days: 1,
    nights: 0,
    description: 'Classic midnight departure from Malang or Surabaya for Penanjakan sunrise, Sea of Sand, and Bromo crater',
  },
  {
    id: '2d1n',
    name: '2 Days 1 Night (2D1N Bromo & Waterfall)',
    days: 2,
    nights: 1,
    description: 'Relaxed pace combining Mount Bromo sunrise, Savanna Teletubbies, and Madakaripura Waterfall',
  },
  {
    id: '3d2n',
    name: '3 Days 2 Nights (3D2N East Java Explorer)',
    days: 3,
    nights: 2,
    description: 'Extended private overland adventure across the Tengger Caldera, waterfalls, and East Java highlands',
  },
];

export const TRANSPORT_OPTIONS: CustomTransportOption[] = [
  {
    id: 'jeep',
    name: 'Private 4WD Toyota Land Cruiser Jeep',
    capacity: '1 - 5 Travelers',
    pricePerDay: 950000,
    description: 'Iconic open-terrain 4WD jeep for Mount Penanjakan, Sea of Sand, and Savanna Teletubbies',
  },
  {
    id: 'mpv',
    name: 'Private AC MPV + 4WD Bromo Jeep Combo',
    capacity: '1 - 5 Travelers',
    pricePerDay: 1250000,
    description: 'Door-to-door Surabaya/Malang hotel transfer by AC MPV paired with Bromo 4WD jeep',
  },
  {
    id: 'hiace',
    name: 'Executive Minibus (Toyota HiAce) + Jeep Fleet',
    capacity: '6 - 13 Travelers',
    pricePerDay: 1850000,
    description: 'Spacious group commuter minibus from Surabaya/Malang plus coordinated 4WD jeeps at Cemoro Lawang',
  },
  {
    id: 'none',
    name: 'Meet at Cemoro Lawang (Own Transport)',
    capacity: 'Meet at Village Rim',
    pricePerDay: 0,
    description: 'Arrive independently at Cemoro Lawang and coordinate directly with our local team',
  },
];

export const GUIDE_OPTIONS: CustomGuideOption[] = [
  {
    id: 'certified-guide',
    name: 'Certified English Mountain Guide',
    pricePerDay: 350000,
    description: 'Licensed local Tenggerese guide with photography tips, caldera insights, and first-aid kit',
  },
  {
    id: 'guide-photographer',
    name: 'Guide + Dedicated Sunrise Photographer',
    pricePerDay: 850000,
    description: 'Licensed local guide paired with an experienced landscape photographer for dawn portraits',
  },
  {
    id: 'none',
    name: 'Driver-Led Tour (No Separate Guide)',
    pricePerDay: 0,
    description: 'Experienced 4WD jeep driver navigates the circuit; ideal for independent travelers',
  },
];

export const ADDON_OPTIONS: CustomAddonOption[] = [
  {
    id: 'horse-ride',
    name: 'Roundtrip Sea of Sand Horse Ride',
    price: 250000,
    perPerson: true,
    description: 'Traditional Tenggerese horse ride across the volcanic sand plain to the crater staircase',
  },
  {
    id: 'thermal-jacket',
    name: 'Warm Mountain Windbreaker & Dust Mask',
    price: 50000,
    perPerson: true,
    description: 'Insulated windproof jacket for 5°C Penanjakan dawn plus volcanic ash dust mask',
  },
  {
    id: 'documentation',
    name: '4K Drone & Cinematic Photo Package',
    price: 650000,
    perPerson: false,
    description: 'Aerial sunrise highlights and high-resolution digital photos delivered to your phone',
  },
  {
    id: 'meal-box',
    name: 'Sunrise Coffee & Highland Breakfast Box',
    price: 75000,
    perPerson: true,
    description: 'Hot coffee or tea at the viewpoint plus freshly packed breakfast box and mineral water',
  },
];

export interface CustomTourCalculationInput {
  destinations: Array<{ id: string; name: string; slug?: string }>;
  durationId: string;
  transportId: string;
  guideId: string;
  addonIds: string[];
  numParticipants: number;
}

export interface CustomTourPriceBreakdown {
  destinationsList: Array<{ name: string; unitPrice: number; total: number }>;
  destinationsTotal: number;
  durationName: string;
  durationDays: number;
  transportName: string;
  transportDailyPrice: number;
  transportTotal: number;
  guideName: string;
  guideDailyPrice: number;
  guideTotal: number;
  addonsList: Array<{ name: string; unitPrice: number; qty: number; total: number }>;
  addonsTotal: number;
  numParticipants: number;
  subtotal: number;
  estimatedTotal: number;
}

/**
 * Deterministic server and client calculation engine
 */
export function calculateCustomTourEstimate(input: CustomTourCalculationInput): CustomTourPriceBreakdown {
  const pax = Math.max(1, Number(input.numParticipants) || 1);

  // 1. Duration
  const duration = DURATION_OPTIONS.find((d) => d.id === input.durationId) || DURATION_OPTIONS[0];
  const days = duration.days;

  // 2. Destinations
  const destinationsList = (input.destinations || []).map((dest) => {
    const slugKey = dest.slug || dest.id;
    const unitPrice = DESTINATION_PRICING_MAP[slugKey] ?? DEFAULT_DESTINATION_TICKET_PRICE;
    return {
      name: dest.name,
      unitPrice,
      total: unitPrice * pax,
    };
  });
  const destinationsTotal = destinationsList.reduce((sum, d) => sum + d.total, 0);

  // 3. Transport
  const transport = TRANSPORT_OPTIONS.find((t) => t.id === input.transportId) || TRANSPORT_OPTIONS[0];
  const transportTotal = transport.pricePerDay * days;

  // 4. Guide
  const guide = GUIDE_OPTIONS.find((g) => g.id === input.guideId) || GUIDE_OPTIONS[0];
  const guideTotal = guide.pricePerDay * days;

  // 5. Addons
  const selectedAddonIds = new Set(input.addonIds || []);
  const addonsList = ADDON_OPTIONS.filter((a) => selectedAddonIds.has(a.id)).map((addon) => {
    const qty = addon.perPerson ? pax : 1;
    const total = addon.price * qty;
    return {
      name: addon.name,
      unitPrice: addon.price,
      qty,
      total,
    };
  });
  const addonsTotal = addonsList.reduce((sum, a) => sum + a.total, 0);

  // 6. Subtotal & Estimated Total
  const subtotal = destinationsTotal + transportTotal + guideTotal + addonsTotal;
  const estimatedTotal = subtotal;

  return {
    destinationsList,
    destinationsTotal,
    durationName: duration.name,
    durationDays: days,
    transportName: transport.name,
    transportDailyPrice: transport.pricePerDay,
    transportTotal,
    guideName: guide.name,
    guideDailyPrice: guide.pricePerDay,
    guideTotal,
    addonsList,
    addonsTotal,
    numParticipants: pax,
    subtotal,
    estimatedTotal,
  };
}
