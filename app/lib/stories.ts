export type Story = {
  id: string;
  title: string;
  image: string;
  category?: string;
  caption?: string;
};

export const defaultStories: Story[] = [
  {
    id: "bromo-golden-sunrise",
    title: "Golden Dawn Over Mount Bromo",
    image: "/images/bromo/bromo-hero-sunrise.jpg",
    category: "sunrise",
    caption: "First light over Mount Bromo, Mount Batok, and distant Mount Semeru.",
  },
  {
    id: "sea-of-sand-jeep",
    title: "4WD Land Cruiser Across Sea of Sand",
    image: "/images/bromo/bromo-sea-of-sand.jpg",
    category: "jeep",
    caption: "Crossing the vast volcanic ash plains of the Tengger Caldera.",
  },
  {
    id: "savanna-teletubbies",
    title: "Emerald Savanna Teletubbies",
    image: "/images/bromo/bromo-savanna.jpg",
    category: "savanna",
    caption: "Morning mist drifting across Bromo's lush highland meadows.",
  },
  {
    id: "madakaripura-canyon",
    title: "Madakaripura Sacred Canyon",
    image: "/images/bromo/madakaripura-waterfall.jpg",
    category: "waterfall",
    caption: "Towering 200-meter waterfall curtains near Mount Bromo.",
  },
  {
    id: "bromo-crater-rim",
    title: "Mount Bromo Crater Rim Walk",
    image: "/images/bromo/bromo-crater-rim.jpg",
    category: "crater",
    caption: "Wisps of volcanic steam rising from the active caldera.",
  },
  {
    id: "cemoro-lawang-twilight",
    title: "Cemoro Lawang Tengger Village",
    image: "/images/bromo/tengger-village.jpg",
    category: "culture",
    caption: "Highland Tenggerese settlement perched on the caldera rim.",
  },
];

export const storiesStorageKey = "bromo-tour-stories";
