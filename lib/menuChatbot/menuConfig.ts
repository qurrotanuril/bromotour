/**
 * Static menu configuration for the Interactive Menu Chatbot
 * Mount Bromo Trip – 9 categories (A–I), all text in English
 * Database as Single Source of Truth: dynamic items delegate to dataService
 */

import type { MenuItem, CategoryId } from "./types";

export interface CategoryConfig {
  id: CategoryId;
  label: string;
  icon: string;
  description: string;
  subItems: MenuItem[];
}

// ─── A. Travel Destinations ───────────────────────────────────────────────────
const destinationsCategory: CategoryConfig = {
  id: "destinations",
  label: "Travel Destinations",
  icon: "🗺️",
  description: "Explore iconic viewpoints and landscapes around Mount Bromo & East Java",
  subItems: [
    {
      id: "destinations-all",
      label: "Explore All Destinations",
      icon: "📋",
      description: "Browse all available Mount Bromo destinations from database",
      action: "ITEM_LIST",
      categoryId: "destinations",
    },
    {
      id: "destinations-popular",
      label: "Popular Destinations",
      icon: "⭐",
      description: "Featured sunrise viewpoints, Sea of Sand & waterfalls",
      action: "ITEM_LIST",
      categoryId: "destinations",
      subAction: "popular",
    },
    {
      id: "destinations-overview",
      label: "Destination Overview",
      icon: "📖",
      description: "General overview of Mount Bromo & the Tengger Caldera",
      action: "FAQ_ANSWER",
      categoryId: "destinations",
      subAction: "destination_overview",
    },
    {
      id: "destinations-activities",
      label: "Available Activities",
      icon: "🚙",
      description: "4WD jeep tours, Penanjakan sunrise, crater walk & photography",
      action: "FAQ_ANSWER",
      categoryId: "destinations",
      subAction: "destination_activities",
    },
    {
      id: "destinations-access",
      label: "Location & Access",
      icon: "📍",
      description: "How to reach Mount Bromo from Surabaya, Malang & Probolinggo",
      action: "FAQ_ANSWER",
      categoryId: "destinations",
      subAction: "destination_access",
    },
    {
      id: "destinations-packages",
      label: "Available Tour Packages",
      icon: "🎒",
      description: "Find tour packages visiting these destinations",
      action: "ITEM_LIST",
      categoryId: "packages",
    },
  ],
};

// ─── B. Tour Packages ─────────────────────────────────────────────────────────
const packagesCategory: CategoryConfig = {
  id: "packages",
  label: "Tour Packages",
  icon: "🎒",
  description: "Browse open trip and private 4WD Bromo packages with live pricing",
  subItems: [
    {
      id: "packages-all",
      label: "View All Tour Packages",
      icon: "📋",
      description: "Complete list of active packages from our official catalog",
      action: "ITEM_LIST",
      categoryId: "packages",
    },
    {
      id: "packages-open-trip",
      label: "Open Trip Packages",
      icon: "👥",
      description: "Join scheduled shared 4WD jeep tours at friendly per-person rates",
      action: "ITEM_LIST",
      categoryId: "packages",
      subAction: "open_trip",
    },
    {
      id: "packages-private-trip",
      label: "Private Trip Packages",
      icon: "🔑",
      description: "Exclusive private 4WD jeep tours tailored to your schedule",
      action: "ITEM_LIST",
      categoryId: "packages",
      subAction: "private_trip",
    },
    {
      id: "packages-itineraries",
      label: "Tour Itineraries",
      icon: "⏱️",
      description: "Typical Mount Bromo midnight & golden sunrise schedules",
      action: "FAQ_ANSWER",
      categoryId: "packages",
      subAction: "tour_itinerary",
    },
    {
      id: "packages-included",
      label: "What's Included & Excluded",
      icon: "✅",
      description: "4WD Land Cruiser, National Park tickets, guide & transfer inclusions",
      action: "FAQ_ANSWER",
      categoryId: "packages",
      subAction: "whats_included",
    },
    {
      id: "packages-duration",
      label: "Tour Duration Guide",
      icon: "⏳",
      description: "Single-day sunrise runs, 2D1N & multi-day overland durations",
      action: "FAQ_ANSWER",
      categoryId: "packages",
      subAction: "tour_duration",
    },
  ],
};

// ─── C. Prices & Payment ──────────────────────────────────────────────────────
const pricesCategory: CategoryConfig = {
  id: "prices",
  label: "Prices & Payment",
  icon: "💰",
  description: "Official tour prices, WhatsApp confirmation & payment options",
  subItems: [
    {
      id: "prices-tour-prices",
      label: "Tour Prices (Live Catalog)",
      icon: "💵",
      description: "Live package pricing directly from our database",
      action: "FAQ_ANSWER",
      categoryId: "prices",
      subAction: "tour_prices",
    },
    {
      id: "prices-additional-fees",
      label: "Optional Extras & Upgrades",
      icon: "🏷️",
      description: "Optional horse rides, jacket rentals & photo upgrades",
      action: "FAQ_ANSWER",
      categoryId: "prices",
      subAction: "additional_fees",
    },
    {
      id: "prices-payment-methods",
      label: "Payment & Booking Terms",
      icon: "💳",
      description: "Flexible confirmation arranged directly with our coordinator",
      action: "FAQ_ANSWER",
      categoryId: "prices",
      subAction: "payment_methods",
    },
    {
      id: "prices-deposit-info",
      label: "Deposit Information",
      icon: "🏦",
      description: "How deposit & final balance work via WhatsApp confirmation",
      action: "FAQ_ANSWER",
      categoryId: "prices",
      subAction: "deposit_info",
    },
  ],
};

// ─── D. Booking Information ───────────────────────────────────────────────────
const bookingCategory: CategoryConfig = {
  id: "booking",
  label: "Booking Information",
  icon: "📋",
  description: "Reservation steps, requirements, and cancellation policies",
  subItems: [
    {
      id: "booking-how-to",
      label: "How to Book?",
      icon: "📝",
      description: "Step-by-step online & WhatsApp reservation guide",
      action: "FAQ_ANSWER",
      categoryId: "booking",
      subAction: "how_to_book",
    },
    {
      id: "booking-requirements",
      label: "Booking Requirements",
      icon: "🪪",
      description: "Guest details needed for National Park entry & jeep allocation",
      action: "FAQ_ANSWER",
      categoryId: "booking",
      subAction: "booking_requirements",
    },
    {
      id: "booking-group",
      label: "Group & Family Bookings",
      icon: "👥",
      description: "Private arrangements for families and larger groups",
      action: "FAQ_ANSWER",
      categoryId: "booking",
      subAction: "group_booking",
    },
    {
      id: "booking-cancellation",
      label: "Cancellation & Rescheduling",
      icon: "🔄",
      description: "Flexible date changes and refund policy",
      action: "FAQ_ANSWER",
      categoryId: "booking",
      subAction: "cancellation_policy",
    },
    {
      id: "booking-inquiry-wa",
      label: "Reserve via WhatsApp",
      icon: "💬",
      description: "Chat with our coordinator to confirm 4WD jeep availability",
      action: "WHATSAPP_HANDOFF",
      categoryId: "booking",
      subAction: "booking_inquiry",
    },
  ],
};

// ─── E. Transfers & Meeting Info ──────────────────────────────────────────────
const transportCategory: CategoryConfig = {
  id: "transport",
  label: "Transfers & Access",
  icon: "🚙",
  description: "Surabaya, Malang & Probolinggo pickup areas and 4WD jeep circuits",
  subItems: [
    {
      id: "transport-services",
      label: "4WD Jeep & Private Transfers",
      icon: "🚗",
      description: "Toyota Land Cruiser 4WD jeeps and AC transfers",
      action: "FAQ_ANSWER",
      categoryId: "transport",
      subAction: "transport_services",
    },
    {
      id: "transport-hotel-pickup",
      label: "Pickup Areas",
      icon: "📍",
      description: "Surabaya, Malang, Probolinggo & Cemoro Lawang areas",
      action: "FAQ_ANSWER",
      categoryId: "transport",
      subAction: "hotel_pickup",
    },
    {
      id: "transport-station-pickup",
      label: "Airport & Train Station Transfers",
      icon: "✈️",
      description: "Surabaya Juanda (SUB), Gubeng & Malang Station pickups",
      action: "FAQ_ANSWER",
      categoryId: "transport",
      subAction: "station_pickup",
    },
  ],
};

// ─── F. Safety & Preparation ──────────────────────────────────────────────────
const safetyCategory: CategoryConfig = {
  id: "safety",
  label: "Safety & Preparation",
  icon: "🧥",
  description: "Highland cold tips, packing checklist & crater walk guidance",
  subItems: [
    {
      id: "safety-preparation",
      label: "Travel Preparation",
      icon: "🎒",
      description: "Fitness level and crater staircase preparation",
      action: "FAQ_ANSWER",
      categoryId: "safety",
      subAction: "travel_preparation",
    },
    {
      id: "safety-clothing",
      label: "Clothing Recommendations",
      icon: "🧥",
      description: "Warm layers for 4°C–10°C pre-dawn Penanjakan temperatures",
      action: "FAQ_ANSWER",
      categoryId: "safety",
      subAction: "clothing_recommendations",
    },
    {
      id: "safety-equipment",
      label: "Recommended Essentials",
      icon: "🔦",
      description: "Dust mask/buff, gloves, beanie, headlamp & comfortable shoes",
      action: "FAQ_ANSWER",
      categoryId: "safety",
      subAction: "recommended_equipment",
    },
    {
      id: "safety-age-restrictions",
      label: "Family & Health Guidance",
      icon: "👪",
      description: "Tips for children, seniors & travelers sensitive to volcanic dust",
      action: "FAQ_ANSWER",
      categoryId: "safety",
      subAction: "restrictions",
    },
  ],
};

// ─── G. Weather & Travel Conditions ───────────────────────────────────────────
const weatherCategory: CategoryConfig = {
  id: "weather",
  label: "Weather & Conditions",
  icon: "⛅",
  description: "Best sunrise seasons, viewpoint visibility & park updates",
  subItems: [
    {
      id: "weather-best-season",
      label: "Best Time to Visit Bromo",
      icon: "🗓️",
      description: "Dry season (April – October) sunrise clarity vs green savanna months",
      action: "FAQ_ANSWER",
      categoryId: "weather",
      subAction: "best_season",
    },
    {
      id: "weather-trail-conditions",
      label: "Trail & Sea of Sand Conditions",
      icon: "🥾",
      description: "What to expect on the Penanjakan ridge & 250 crater stairs",
      action: "FAQ_ANSWER",
      categoryId: "weather",
      subAction: "trail_conditions",
    },
    {
      id: "weather-volcanic-status",
      label: "National Park & Safety Status",
      icon: "🌋",
      description: "Official Bromo Tengger Semeru National Park safety updates",
      action: "FAQ_ANSWER",
      categoryId: "weather",
      subAction: "volcanic_alert",
    },
  ],
};

// ─── H. About Mount Bromo Trip ────────────────────────────────────────────────
const aboutCategory: CategoryConfig = {
  id: "about",
  label: "About Mount Bromo Trip",
  icon: "ℹ️",
  description: "Local Tengger Caldera specialists, operating hours & contact details",
  subItems: [
    {
      id: "about-overview",
      label: "About Our Company",
      icon: "🏢",
      description: "Dedicated Mount Bromo & East Java expedition team",
      action: "FAQ_ANSWER",
      categoryId: "about",
      subAction: "who_we_are",
    },
    {
      id: "about-why-choose",
      label: "Why Choose Us?",
      icon: "🏆",
      description: "Reliable 4WD fleet, local guides & transparent pricing",
      action: "FAQ_ANSWER",
      categoryId: "about",
      subAction: "why_choose_us",
    },
    {
      id: "about-location",
      label: "Basecamp Location",
      icon: "📍",
      description: "Cemoro Lawang, Probolinggo operational address",
      action: "FAQ_ANSWER",
      categoryId: "about",
      subAction: "company_location",
    },
    {
      id: "about-contact",
      label: "Contact Information",
      icon: "📞",
      description: "Official phone, email, and 24/7 WhatsApp support",
      action: "FAQ_ANSWER",
      categoryId: "about",
      subAction: "contact_info",
    },
  ],
};

// ─── I. Customer Support ─────────────────────────────────────────────────────
const supportCategory: CategoryConfig = {
  id: "support",
  label: "Customer Support",
  icon: "💬",
  description: "Direct assistance with our coordinator via official WhatsApp",
  subItems: [
    {
      id: "support-team",
      label: "Contact Our Team",
      icon: "👨‍💼",
      description: "Connect with our local Mount Bromo travel specialist",
      action: "WHATSAPP_HANDOFF",
      categoryId: "support",
      subAction: "general",
    },
    {
      id: "support-whatsapp",
      label: "WhatsApp Support",
      icon: "💬",
      description: "24/7 direct WhatsApp messaging channel",
      action: "WHATSAPP_HANDOFF",
      categoryId: "support",
      subAction: "general",
    },
    {
      id: "support-custom-trip",
      label: "Custom Trip Inquiry",
      icon: "✨",
      description: "Tailor a custom private itinerary for your group",
      action: "WHATSAPP_HANDOFF",
      categoryId: "support",
      subAction: "custom_trip",
    },
    {
      id: "support-assistance",
      label: "Need Urgent Help?",
      icon: "🆘",
      description: "Immediate help for ongoing bookings or pickup questions",
      action: "WHATSAPP_HANDOFF",
      categoryId: "support",
      subAction: "emergency",
    },
  ],
};

// ─── Exported config (9 Categories) ───────────────────────────────────────────
export const MENU_CATEGORIES: CategoryConfig[] = [
  destinationsCategory,
  packagesCategory,
  pricesCategory,
  bookingCategory,
  transportCategory,
  safetyCategory,
  weatherCategory,
  aboutCategory,
  supportCategory,
];

/** Map for quick lookup by category ID */
export const MENU_CATEGORY_MAP: Record<string, CategoryConfig> = Object.fromEntries(
  MENU_CATEGORIES.map((c) => [c.id, c])
);

/** Main menu items (one per category) */
export const MAIN_MENU_ITEMS: MenuItem[] = MENU_CATEGORIES.map((cat) => ({
  id: `main-${cat.id}`,
  label: cat.label,
  icon: cat.icon,
  description: cat.description,
  action: "CATEGORY" as const,
  categoryId: cat.id,
}));
