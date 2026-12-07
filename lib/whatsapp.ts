/**
 * Centralized WhatsApp Configuration & Utilities
 * Single source of truth for Mount Bromo Trip.
 */

export function getAdminWhatsAppNumber(): string {
  const envNumber =
    process.env.NEXT_PUBLIC_ADMIN_WHATSAPP_NUMBER ||
    process.env.ADMIN_WHATSAPP_NUMBER ||
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
    "6282268177188";

  return envNumber.replace(/[^0-9]/g, "");
}

export function formatPhoneNumber(phone: string): string {
  let cleaned = phone.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (!cleaned.startsWith("62")) {
    cleaned = "62" + cleaned;
  }
  return cleaned;
}

export function getWhatsAppLink(message?: string, customPhone?: string): string {
  const number = customPhone ? formatPhoneNumber(customPhone) : getAdminWhatsAppNumber();
  const baseUrl = `https://wa.me/${number}`;
  if (!message) return baseUrl;
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

export const WhatsAppTemplates = {
  generalInquiry: (topic: string = "Mount Bromo Tour Packages") =>
    `Hello Mount Bromo Trip team, I would like to inquire about ${topic}. Could you please share availability and itinerary details?`,

  bookTrip: (tripTitle: string, price?: string, date?: string, pax?: number) => {
    let msg = `Hello Mount Bromo Trip team, I would like to inquire about the "${tripTitle}" package`;
    if (price) msg += ` (est. ${price})`;
    if (date) msg += ` for preferred departure date ${date}`;
    if (pax) msg += ` for ${pax} guest(s)`;
    msg += `. Could you please confirm 4WD jeep availability, final pricing, and pickup details?`;
    return msg;
  },

  checkBookingStatus: (bookingCode: string) =>
    `Hello Mount Bromo Trip team, I would like to check the status of my trip inquiry / booking reference: ${bookingCode}.`,

  customTourRequest: () =>
    `Hello Mount Bromo Trip team, I would like to plan a custom private Mount Bromo expedition.`,
};

export interface TourBookingInquiryData {
  bookingCode?: string;
  fullName: string;
  nationality: string;
  email: string;
  whatsapp: string;
  packageName: string;
  tourDate: string;
  participants: number | string;
  pickupLocation: string;
  estimatedTotal?: string;
  addonsSummary?: string;
  specialRequests?: string;
}

export function createTourBookingWhatsAppMessage(data: TourBookingInquiryData): string {
  const parts = [
    `*MOUNT BROMO TRIP — TRIP INQUIRY*`,
    `Hello Mount Bromo Trip team, I would like to inquire about planning a tour with the following details:`,
    ``,
  ];

  if (data.bookingCode) {
    parts.push(`• *Inquiry Reference*: ${data.bookingCode}`);
  }

  parts.push(
    `• *Full Name*: ${data.fullName.trim()}`,
    `• *Nationality*: ${data.nationality.trim()}`,
    `• *Email Address*: ${data.email.trim()}`,
    `• *WhatsApp Number*: ${data.whatsapp.trim()}`,
    ``,
    `• *Tour Package*: ${data.packageName}`,
    `• *Departure Date*: ${data.tourDate}`,
    `• *Travelers*: ${data.participants} Guest(s)`,
    `• *Pickup Location*: ${data.pickupLocation.trim()}`
  );

  if (data.addonsSummary && data.addonsSummary.trim()) {
    parts.push(`• *Selected Add-ons*: ${data.addonsSummary.trim()}`);
  }

  if (data.estimatedTotal && data.estimatedTotal.trim()) {
    parts.push(`• *Estimated Total*: ${data.estimatedTotal.trim()}`);
  }

  if (data.specialRequests && data.specialRequests.trim()) {
    parts.push(``, `• *Special Requests*:`, `${data.specialRequests.trim()}`);
  }

  parts.push(``, `Could you please check 4WD jeep availability, share the final quote, and guide us through the next steps? Thank you!`);
  return parts.join("\n");
}
