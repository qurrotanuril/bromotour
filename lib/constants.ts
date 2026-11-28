/**
 * Application-wide constants & verified official links for Mount Bromo Trip
 */

import { getAdminWhatsAppNumber, getWhatsAppLink, WhatsAppTemplates } from "./whatsapp";

export const APP_NAME = "Mount Bromo Trip";
export const APP_TAGLINE = "Cinematic Sunrise Expeditions & 4WD Jeep Adventures in East Java";
export const APP_DESCRIPTION =
  "Premium Mount Bromo tour operator offering golden sunrise viewpoints, 4WD Land Cruiser jeep expeditions across the Sea of Sand, Savanna Teletubbies, and Madakaripura Waterfall.";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://mountbromotrip.com";

export const OFFICIAL_PHONE = "+62 822-6817-7188";
export const OFFICIAL_EMAIL = "hello@mountbromotrip.com";
export const OFFICIAL_ADDRESS =
  "Jl. Raya Bromo No. 88, Cemoro Lawang, Sukapura, Probolinggo, East Java 67254, Indonesia";

/**
 * Verified Official Social Media Links
 */
export const OFFICIAL_SOCIAL_LINKS = {
  whatsapp: getWhatsAppLink(WhatsAppTemplates.generalInquiry()),
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://instagram.com/mountbromotrip",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://facebook.com/mountbromotrip",
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "https://youtube.com/@mountbromotrip",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "https://tiktok.com/@mountbromotrip",
  email: `mailto:${OFFICIAL_EMAIL}`,
} as const;

export const COMPANY_INFO = {
  name: "Mount Bromo Trip",
  address: OFFICIAL_ADDRESS,
  phone: OFFICIAL_PHONE,
  whatsAppNumber: getAdminWhatsAppNumber(),
  email: OFFICIAL_EMAIL,
  operatingHours: "Daily, 05:00 - 22:00 WIB (24/7 Dispatch Support)",
} as const;
