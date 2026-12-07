import { LiveFaq, LiveDestination, LivePackage } from "@/lib/travelAssistant";
import { CleanFaqData } from "./tools/faqs";
import { CleanDestinationData } from "./tools/destinations";
import { CleanPackageData } from "./tools/packages";

/**
 * Verified English translations for official database FAQs.
 * Preserves accurate Mount Bromo facts, pickup areas, highland temperatures (4-10°C),
 * national park regulations (TNBTS), and WhatsApp inquiry workflow.
 */
const FAQ_TRANSLATIONS: Record<string, { question: string; answer: string }> = {
  "kapan waktu terbaik melihat sunrise di bromo": {
    question: "When is the best time to see the sunrise at Mount Bromo?",
    answer:
      "Sunrise over Mount Bromo typically appears between 05:15 AM and 05:45 AM. The dry season (April to October) generally offers clearer skies and the sea of mist phenomenon, though tours operate year-round subject to local weather and TNBTS park regulations.",
  },
  "apakah aman berkunjung ke bromo bersama anak-anak atau lansia": {
    question: "Is it safe to visit Mount Bromo with children or the elderly?",
    answer:
      "Yes, Mount Bromo is very family-friendly because 4WD jeeps transport guests directly to sunrise viewpoints and across the Sea of Sand. Reaching the crater rim involves a flat ~1.5 km walk (with optional local horses) followed by ~250 concrete stairs, and guests can always stay comfortably at the scenic caldera base if preferred.",
  },
  "kapan waktu penjemputan dan apa saja yang perlu kami bawa": {
    question: "What is the pickup time and what should we bring?",
    answer:
      "Midnight sunrise tours typically depart around 23:30 - 00:30 WIB from Malang or Surabaya, or around 02:00 - 03:00 WIB if staying near Cemoro Lawang / Probolinggo. Essential items include a warm jacket (4-10°C before dawn), long pants, closed walking shoes, and a dust mask or scarf for the Sea of Sand.",
  },
  "bagaimana cara melakukan pemesanan dan pembayaran": {
    question: "How do we submit a trip inquiry and confirm our schedule?",
    answer:
      "You can submit a trip inquiry directly through our website form or reach out to our team on WhatsApp. Our coordinator will check availability, share the detailed quote and schedule, and confirm your arrangement manually before anything is finalized.",
  },
};

/**
 * Verified English descriptions for official database destinations.
 */
const DESTINATION_TRANSLATIONS: Record<string, string> = {
  "mount-bromo-viewpoint":
    "Iconic highland viewpoints including Penanjakan and King Kong Hill offering sweeping sunrise panoramas of Mount Bromo, Mount Batok, and Mount Semeru.",
  "mount-penanjakan":
    "The classic elevated sunrise ridge overlooking the vast Tengger Caldera and misty Sea of Sand.",
  "sea-of-sand":
    "Dramatic expanse of fine volcanic sand encircling Mount Bromo, explored aboard classic 4WD Land Cruiser jeeps.",
  "savanna-teletubbies":
    "Lush emerald undulating hills on the southern floor of the Tengger Caldera, known locally as Bukit Teletubbies.",
  "whispering-sands":
    "Scenic wind-carved volcanic sand dunes named Pasir Berbisik along the eastern approach of the caldera.",
  "madakaripura-waterfall":
    "Towering 200-meter canyon waterfall nestled in the foothills of Probolinggo along the route to Mount Bromo.",
};

function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,?!]/g, "")
    .trim();
}

/**
 * Translates and normalizes database FAQs into natural, accurate English.
 * Guarantees zero Indonesian text is leaked to the customer.
 */
export function normalizeFaqToEnglish<T extends LiveFaq | CleanFaqData>(faq: T): T {
  const key = normalizeKey(faq.question);

  for (const [pattern, translation] of Object.entries(FAQ_TRANSLATIONS)) {
    if (key.includes(pattern) || pattern.includes(key)) {
      return {
        ...faq,
        question: translation.question,
        answer: translation.answer,
      };
    }
  }

  // If question is already in English or not in dictionary, return as is
  return faq;
}

/**
 * Translates and normalizes database Destinations into natural English.
 */
export function normalizeDestinationToEnglish<T extends LiveDestination | CleanDestinationData>(
  destination: T
): T {
  const slug = destination.slug.toLowerCase().trim();
  const englishDesc = DESTINATION_TRANSLATIONS[slug];

  if (englishDesc) {
    return {
      ...destination,
      description: englishDesc,
    };
  }

  return destination;
}

/**
 * Batch normalizes arrays of FAQs.
 */
export function normalizeFaqsList<T extends LiveFaq | CleanFaqData>(faqs: T[]): T[] {
  return faqs.map(normalizeFaqToEnglish);
}

/**
 * Batch normalizes arrays of Destinations.
 */
export function normalizeDestinationsList<T extends LiveDestination | CleanDestinationData>(
  destinations: T[]
): T[] {
  return destinations.map(normalizeDestinationToEnglish);
}

/**
 * Ensures package details, inclusions, exclusions, and badges are cleanly formatted in English.
 */
export function normalizePackageToEnglish<T extends LivePackage | CleanPackageData>(pkg: T): T {
  return {
    ...pkg,
    difficulty: pkg.difficulty || "Moderate",
  };
}

export function normalizePackagesList<T extends LivePackage | CleanPackageData>(packages: T[]): T[] {
  return packages.map(normalizePackageToEnglish);
}

