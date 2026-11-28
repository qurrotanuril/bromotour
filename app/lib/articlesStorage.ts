export interface Article {
  id: string;
  slug?: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  image: string;
  content?: string;
  author?: string;
  isFeatured?: boolean;
}

export const defaultArticles: Article[] = [
  {
    id: 'complete-guide-mount-bromo-sunrise',
    title: 'The Complete Guide to Witnessing Mount Bromo’s Golden Sunrise',
    category: 'Guides',
    date: 'October 18, 2026',
    readTime: '6 Min Read',
    excerpt:
      'From choosing between Penanjakan 1, King Kong Hill, and Seruni Point to timing your 4WD jeep departure, here is everything you need for an unforgettable Bromo dawn.',
    image: '/images/bromo/bromo-penanjakan.jpg',
    isFeatured: true,
    author: 'Mount Bromo Editorial Team',
    content: `Standing on the rim of the ancient Tengger Caldera as the sky shifts from deep indigo to blazing amber is one of Southeast Asia's most iconic travel moments. As morning mist blankets the Sea of Sand below, Mount Bromo, the fluted cone of Mount Batok, and towering Mount Semeru emerge in silhouette.

## Choosing Your Sunrise Viewpoint

- **Mount Penanjakan 1 (2,770m)**: The highest and most panoramic ridge, offering unobstructed framing of all three peaks.
- **King Kong Hill (Bukit Kedaluh)**: Slightly lower, wider viewing ledges, and ideal for photographers seeking fewer crowds.
- **Seruni Point**: Features the dramatic stone archway stairs and sweeping views of Cemoro Lawang village.

## What to Expect After Sunrise

Once the sun rises over the caldera around 05:30 AM, your 4WD Land Cruiser descends the steep switchbacks into the **Sea of Sand** (*Lautan Pasir*), crossing the volcanic basin toward Luhur Poten Hindu Temple and the 250-step staircase up to Bromo's smoking crater rim.`,
  },
  {
    id: 'packing-for-bromo-highland-cold',
    title: 'What to Pack for Mount Bromo: Surviving 5°C Dawn Temperatures',
    category: 'Tips & Tricks',
    date: 'October 04, 2026',
    readTime: '4 Min Read',
    excerpt:
      'Even in tropical East Java, pre-dawn temperatures at Penanjakan can drop near freezing. Pack smart with our layered highland gear checklist.',
    image: '/images/bromo/bromo-crater-rim.jpg',
    isFeatured: true,
    author: 'Bromo Expedition Guides',
    content: `Many travelers are surprised to learn how cold Mount Bromo gets before sunrise. At 2,770 meters above sea level, wind chill can make 5°C feel even brisker while waiting for first light.

## Essential Layers

- **Thermal Base Layer & Fleece**: Traps body heat during the 03:30 AM jeep ride.
- **Windproof Outer Shell**: Essential on exposed ridges like Penanjakan and the crater rim.
- **Beanie, Gloves & Scarf**: Keeps extremities warm while operating cameras or smartphones.
- **Dust Mask or Buff**: Protects against fine volcanic ash in the Sea of Sand.`,
  },
  {
    id: 'tengger-culture-and-kasada-ceremony',
    title: 'Living Traditions of the Tenggerese People at Cemoro Lawang',
    category: 'Local Culture',
    date: 'September 22, 2026',
    readTime: '5 Min Read',
    excerpt:
      'Meet the resilient highland communities of the Tengger Caldera and discover the centuries-old Yadnya Kasada festival held at Bromo’s crater.',
    image: '/images/bromo/tengger-village.jpg',
    isFeatured: false,
    author: 'Cultural Field Notes',
    content: `Perched along the northern rim of the caldera, Cemoro Lawang is home to the Tenggerese people—descendants of the ancient Majapahit kingdom who have preserved their unique Hindu traditions for centuries.

## Yadnya Kasada

Every year during the fourteenth day of the Kasada month, Tenggerese families trek to the crater rim bearing harvests, fruits, and livestock as offerings of gratitude to Sang Hyang Widhi and Mount Bromo.`,
  },
  {
    id: 'madakaripura-sacred-canyon-waterfall',
    title: 'Inside Madakaripura: Java’s Tallest Sacred Canyon Waterfall',
    category: 'Destinations',
    date: 'September 09, 2026',
    readTime: '5 Min Read',
    excerpt:
      'Just 45 minutes from Mount Bromo lies a moss-draped amphitheater of cascading water steeped in Majapahit legend.',
    image: '/images/bromo/madakaripura-waterfall.jpg',
    isFeatured: false,
    author: 'East Java Explorers',
    content: `Tucked inside a narrow emerald gorge on the foothills of Mount Bromo, Madakaripura Waterfall plunges 200 meters from towering cliff walls. Local legend holds that Gajah Mada, the famed Majapahit prime minister, spent his final years meditating behind these curtains of water.`,
  },
];

export const articleCategories = [
  'All',
  'Guides',
  'Tips & Tricks',
  'Local Culture',
  'Destinations',
  'Photography',
];

export const articlesStorageKey = 'bromo-tour-articles';
