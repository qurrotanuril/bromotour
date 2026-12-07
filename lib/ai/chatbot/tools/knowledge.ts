/**
 * Official Mount Bromo Trip Knowledge Base
 * Authoritative facts, safety protocols, jeep circuit requirements, and inquiry policies.
 */

export interface KnowledgeItem {
  id: string;
  category: "safety" | "preparation" | "sunrise" | "transport" | "booking" | "geology";
  title: string;
  summary: string;
  details: string[];
  keywords: string[];
}

export const OFFICIAL_KNOWLEDGE_BASE: KnowledgeItem[] = [
  {
    id: "bromo-sunrise-viewpoints",
    category: "sunrise",
    title: "Mount Bromo Sunrise & Tengger Caldera Viewpoints",
    summary:
      "Iconic golden sunrise overlooking the volcanic trio of Mount Bromo (2,329m), Mount Batok, and Mount Semeru across the vast Sea of Sand.",
    details: [
      "Optimal sunrise viewing starts around 05:15 AM - 05:45 AM from classic ridges such as Mount Penanjakan, King Kong Hill, Love Hill, or Seruni Point.",
      "4WD Land Cruiser / Hardtop jeeps navigate sandy terrain and steep caldera rim roads prior to dawn.",
      "Visibility depends on seasonal weather, mist, and morning cloud cover (dry season April-October typically offers clearer vistas).",
      "After sunrise, tours usually cross the Sea of Sand to the Bromo crater base, Savanna (Teletubbies Hill), and Whispering Sands.",
    ],
    keywords: ["sunrise", "penanjakan", "king kong hill", "sunset", "jam berapa", "waktu", "crater", "kawah", "bromo", "lautan pasir"],
  },
  {
    id: "jeep-route-and-crater-access",
    category: "preparation",
    title: "4WD Jeep Circuit, Crater Walk & Difficulty",
    summary:
      "Classic caldera exploration combining 4WD jeep transport with a gentle walk across the Sea of Sand and ~250 concrete steps to Bromo Crater rim.",
    details: [
      "Standard 4WD jeep capacity fits up to 5-6 guests comfortably depending on seating configuration.",
      "Crossing from the jeep parking area to the crater stairway covers roughly 1.5 km flat volcanic sand; optional local horse rides are available on site.",
      "Climbing the Bromo Crater rim involves around 250 concrete steps with handrails; suitable for most fitness levels at a steady pace.",
      "Difficulty: Easy to moderate, making Mount Bromo accessible for couples, families, and small groups.",
    ],
    keywords: ["jarak", "jeep", "hardtop", "4wd", "tangga", "stairs", "kuda", "horse", "anak", "lansia", "elevation", "ketinggian", "cemoro lawang"],
  },
  {
    id: "required-equipment-packing",
    category: "preparation",
    title: "Required Gear and Packing List",
    summary:
      "Essential layered clothing and comfort items for pre-dawn highland cold and volcanic dust.",
    details: [
      "Warm clothing: Insulated winter or windproof jacket, fleece mid-layer, long pants, beanie/warm hat, and gloves (pre-dawn temperatures can drop to 4-10°C).",
      "Dust protection: Scarf, buff, or disposable dust mask plus sunglasses to protect against fine volcanic sand across the Sea of Sand.",
      "Footwear: Closed sneakers or trekking shoes with good grip (avoid open sandals).",
      "Personal items: Drinking water, personal medication, wet wipes, and spare camera/phone power bank.",
    ],
    keywords: ["perlengkapan", "bawa", "pakaian", "sepatu", "masker", "suhu", "dingin", "packing list", "baju", "jaket", "debu"],
  },
  {
    id: "health-safety-guidelines",
    category: "safety",
    title: "Health & Safety Guidelines",
    summary:
      "Practical health & volcanic safety precautions across the Tengger Caldera and crater rim.",
    details: [
      "Maintain warm layers before dawn to prevent cold exposure while waiting at highland viewpoints.",
      "Individuals sensitive to volcanic sulfur odors or fine dust should carry a protective mask and stay mindful of wind direction near the crater rim.",
      "Follow official Bromo Tengger Semeru National Park (TNBTS) access boundaries and your driver/guide's safety instructions at all times.",
      "Stay behind safety railings along the active crater rim.",
    ],
    keywords: ["kesehatan", "asma", "jantung", "hamil", "bahaya", "keamanan", "safety", "tnbts", "sulfur", "angin"],
  },
  {
    id: "transport-meeting-point",
    category: "transport",
    title: "Pickup Areas & Transportation",
    summary:
      "Flexible private pickup from Malang, Surabaya, Probolinggo, or Cemoro Lawang basecamp.",
    details: [
      "Standard midnight sunrise pickup runs between 23:30 - 00:30 WIB from Malang or Surabaya hotels, train stations, and Juanda Airport.",
      "Shorter early-morning departures (~02:00 - 03:00 WIB) are available when staying in Probolinggo or Cemoro Lawang.",
      "Long-distance shuttles connect seamlessly with private 4WD Land Cruiser jeeps inside the Tengger Caldera.",
      "Transport uses air-conditioned vehicles (Avanza, Innova, HiAce, etc.) for highway transfers plus dedicated 4WD jeep inside Bromo.",
    ],
    keywords: ["penjemputan", "pickup", "transportasi", "stasiun", "bandara", "malang", "surabaya", "probolinggo", "meeting point", "lokasi penjemputan"],
  },
  {
    id: "booking-and-cancellation-policy",
    category: "booking",
    title: "Trip Inquiry & Manual Coordination Policy",
    summary:
      "Transparent trip inquiry flow via website and WhatsApp with manual availability & schedule confirmation.",
    details: [
      "Trip inquiries can be submitted through the website inquiry form or direct WhatsApp consultation to check dates and availability.",
      "Custom itineraries (multi-day combinations with Tumpak Sewu, Malang city, Surabaya, or East Java overland routes) can be arranged via WhatsApp.",
      "All pricing, schedule details, and final availability are confirmed manually by our team via WhatsApp before finalizing your trip.",
      "If TNBTS temporarily restricts park zones due to volcanic activity or weather advisories, our coordinator will help reschedule or adjust routes accordingly.",
    ],
    keywords: ["booking", "inquiry", "pesan", "pembatalan", "cancel", "reschedule", "kebijakan", "custom trip", "wa", "whatsapp"],
  },
];

/**
 * Searches the Knowledge Base for items matching the user query.
 */
export function searchKnowledgeBase(query: string): KnowledgeItem[] {
  const lower = query.toLowerCase().trim();
  if (!lower || lower.length < 3) return [];

  const words = lower.split(/\s+/).filter((w) => w.length > 2);
  if (words.length === 0) return [];

  return OFFICIAL_KNOWLEDGE_BASE.filter((item) => {
    const text = `${item.title} ${item.summary} ${item.details.join(" ")} ${item.keywords.join(" ")}`.toLowerCase();
    if (lower.length >= 4 && text.includes(lower)) return true;
    return words.some((w) => item.keywords.some((kw) => kw.includes(w) || w.includes(kw)));
  });
}
