/**
 * Application-wide constants & centralized contact configuration for Mount Bromo Trip.
 * Temporary contact values fall back cleanly until official company details are confirmed via environment variables.
 */

import { getAdminWhatsAppNumber, getWhatsAppLink, WhatsAppTemplates } from "./whatsapp";

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Mount Bromo Trip";
export const APP_TAGLINE = "Cinematic Sunrise Expeditions & 4WD Jeep Adventures in East Java";
export const APP_DESCRIPTION =
  "Mount Bromo tour organizer offering golden sunrise viewpoints, 4WD Land Cruiser jeep expeditions across the Sea of Sand, Savanna Teletubbies, and Madakaripura Waterfall.";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://mountbromotrip.com";

export const OFFICIAL_PHONE = process.env.NEXT_PUBLIC_COMPANY_PHONE || "+62 857-4871-1646";
export const OFFICIAL_EMAIL = process.env.NEXT_PUBLIC_COMPANY_EMAIL || "hello@mountbromotrip.com";
export const OFFICIAL_ADDRESS =
  process.env.NEXT_PUBLIC_COMPANY_ADDRESS || "Cemoro Lawang / Probolinggo Area, East Java, Indonesia";
export const OFFICIAL_OPERATING_HOURS =
  process.env.NEXT_PUBLIC_OPERATING_HOURS || "Daily, 05:00 - 22:00 WIB (WhatsApp Dispatch Support)";

/**
 * Verified Official Social Media Links (empty string when awaiting official company handles)
 */
export const OFFICIAL_SOCIAL_LINKS = {
  whatsapp: getWhatsAppLink(WhatsAppTemplates.generalInquiry()),
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL || "",
  youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL || "",
  email: `mailto:${OFFICIAL_EMAIL}`,
} as const;

export const COMPANY_INFO = {
  name: APP_NAME,
  address: OFFICIAL_ADDRESS,
  phone: OFFICIAL_PHONE,
  whatsAppNumber: getAdminWhatsAppNumber(),
  email: OFFICIAL_EMAIL,
  operatingHours: OFFICIAL_OPERATING_HOURS,
} as const;
