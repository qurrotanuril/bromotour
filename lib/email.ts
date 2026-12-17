import { Resend } from "resend";

export interface ResendEmailConfigStatus {
  configured: boolean;
  hasApiKey: boolean;
  hasFrom: boolean;
  hasAdminEmail: boolean;
  missingVars: string[];
}

export interface EmailSendResult {
  sent: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DISPLAY_EMAIL_REGEX = /^.+\s*<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>$/;

function isValidSender(value: string): boolean {
  const clean = value.trim();
  return BASIC_EMAIL_REGEX.test(clean) || DISPLAY_EMAIL_REGEX.test(clean);
}

function parseRecipientList(raw: string): string[] {
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => BASIC_EMAIL_REGEX.test(entry));
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getAppBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL || "";
  return raw.replace(/\/+$/, "");
}

/**
 * Inspects whether all required Resend environment variables are present
 * without leaking any credentials.
 */
export function getResendEmailConfig(): ResendEmailConfigStatus {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.EMAIL_FROM || "").trim();
  const adminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || "").trim();

  const missingVars: string[] = [];
  if (!apiKey) missingVars.push("RESEND_API_KEY");
  if (!from) missingVars.push("EMAIL_FROM");
  if (!adminEmail) missingVars.push("ADMIN_NOTIFICATION_EMAIL");

  return {
    configured: Boolean(apiKey && from && adminEmail),
    hasApiKey: Boolean(apiKey),
    hasFrom: Boolean(from),
    hasAdminEmail: Boolean(adminEmail),
    missingVars,
  };
}

function wrapBrandedEmailLayout(title: string, badge: string, bodyHtml: string, adminUrl?: string): string {
  const ctaHtml = adminUrl
    ? `<div style="margin-top:24px;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background-color:#f97316;color:#ffffff;font-weight:700;font-size:13px;text-decoration:none;padding:12px 22px;border-radius:10px;">
          Open Admin Dashboard
        </a>
      </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#FCFAF6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#17191C;">
    <div style="max-width:600px;margin:24px auto;background:#ffffff;border:1px solid #e5e7eb;border-radius:18px;overflow:hidden;">
      <div style="background:#17191C;padding:22px 28px;color:#ffffff;">
        <span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#fb923c;">
          ${escapeHtml(badge)}
        </span>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:800;color:#ffffff;">
          ${escapeHtml(title)}
        </h1>
      </div>
      <div style="padding:24px 28px;font-size:14px;line-height:1.6;color:#374151;">
        ${bodyHtml}
        ${ctaHtml}
      </div>
      <div style="padding:16px 28px;background:#F7F1E8;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
        Automated notification from <strong>Mount Bromo Trip</strong> &bull; Coordinator Portal
      </div>
    </div>
  </body>
</html>`;
}

/**
 * Low-level server-only Resend sender targeting ADMIN_NOTIFICATION_EMAIL.
 * Never throws or leaks API keys when unconfigured or rejected by Resend.
 */
export async function sendAdminNotificationEmail(params: {
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  if (typeof window !== "undefined") {
    return { sent: false, error: "Resend email sending is restricted to server-side execution." };
  }

  const config = getResendEmailConfig();
  if (!config.configured) {
    console.info(
      `[Resend Email] Skipped "${params.subject}": missing environment variable(s): ${config.missingVars.join(", ")}.`
    );
    return {
      sent: false,
      skipped: true,
      error: `Email not sent because Resend configuration is incomplete (${config.missingVars.join(", ")}).`,
    };
  }

  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.EMAIL_FROM || "").trim();
  const recipients = parseRecipientList(process.env.ADMIN_NOTIFICATION_EMAIL || "");

  if (!isValidSender(from)) {
    console.error("[Resend Email] Invalid EMAIL_FROM format. Expected email@domain.com or Name <email@domain.com>.");
    return { sent: false, error: "Invalid EMAIL_FROM configuration." };
  }

  if (recipients.length === 0) {
    console.error("[Resend Email] ADMIN_NOTIFICATION_EMAIL does not contain a valid recipient email address.");
    return { sent: false, error: "Invalid ADMIN_NOTIFICATION_EMAIL configuration." };
  }

  const safeReplyTo = params.replyTo && BASIC_EMAIL_REGEX.test(params.replyTo.trim())
    ? params.replyTo.trim()
    : undefined;

  try {
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from,
      to: recipients,
      subject: params.subject,
      html: params.html,
      text: params.text,
      ...(safeReplyTo ? { replyTo: safeReplyTo } : {}),
    });

    if (error) {
      const safeMsg = typeof error.message === "string" ? error.message : "Resend API rejected email request.";
      console.error(`[Resend Email] Failed to send "${params.subject}": ${safeMsg}`);
      return { sent: false, error: safeMsg };
    }

    return { sent: true, id: data?.id };
  } catch (err: unknown) {
    const safeMsg = err instanceof Error ? err.message : "Unexpected error sending email via Resend.";
    console.error(`[Resend Email] Error sending "${params.subject}": ${safeMsg}`);
    return { sent: false, error: safeMsg };
  }
}

export async function notifyAdminNewBooking(payload: {
  bookingCode: string;
  bookingType: "REGULAR" | "CUSTOM";
  packageName: string;
  customerName: string;
  customerEmail?: string | null;
  whatsappNumber: string;
  departureDate: Date | string;
  numParticipants: number;
  estimatedAmount: number;
  pickupLocation?: string | null;
  specialRequests?: string | null;
}): Promise<EmailSendResult> {
  const isCustom = payload.bookingType === "CUSTOM";
  const label = isCustom ? "Custom Trip Inquiry" : "Trip Inquiry";
  const subject = `[Mount Bromo Trip] New ${label}: ${payload.bookingCode} (${payload.customerName})`;

  const parsedDate =
    payload.departureDate instanceof Date
      ? payload.departureDate
      : new Date(payload.departureDate);
  const formattedDate = Number.isNaN(parsedDate.getTime())
    ? String(payload.departureDate)
    : parsedDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
  const formattedPrice =
    payload.estimatedAmount > 0
      ? `IDR ${payload.estimatedAmount.toLocaleString("id-ID")}`
      : "To be quoted via WhatsApp";

  const baseUrl = getAppBaseUrl();
  const adminUrl = baseUrl ? `${baseUrl}/admin/bookings` : undefined;

  const bodyHtml = `
    <p style="margin-top:0;">A new Mount Bromo traveler inquiry has been saved and awaits manual coordinator follow-up via WhatsApp.</p>
    <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:13px;">
      <tr><td style="padding:7px 0;color:#6b7280;width:155px;">Reference Code</td><td style="padding:7px 0;font-weight:700;">${escapeHtml(payload.bookingCode)}</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">Type</td><td style="padding:7px 0;font-weight:600;">${escapeHtml(label)}</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">Package / Route</td><td style="padding:7px 0;font-weight:600;">${escapeHtml(payload.packageName)}</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">Traveler Name</td><td style="padding:7px 0;">${escapeHtml(payload.customerName)}</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">WhatsApp</td><td style="padding:7px 0;">${escapeHtml(payload.whatsappNumber)}</td></tr>
      ${payload.customerEmail ? `<tr><td style="padding:7px 0;color:#6b7280;">Email</td><td style="padding:7px 0;">${escapeHtml(payload.customerEmail)}</td></tr>` : ""}
      <tr><td style="padding:7px 0;color:#6b7280;">Departure Date</td><td style="padding:7px 0;">${escapeHtml(formattedDate)}</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">Participants</td><td style="padding:7px 0;">${payload.numParticipants} pax</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">Pickup Area</td><td style="padding:7px 0;">${escapeHtml(payload.pickupLocation || "Malang / Surabaya Area")}</td></tr>
      <tr><td style="padding:7px 0;color:#6b7280;">Estimated Quote</td><td style="padding:7px 0;font-weight:700;color:#c2410c;">${escapeHtml(formattedPrice)}</td></tr>
    </table>
    ${
      payload.specialRequests
        ? `<div style="margin-top:14px;padding:12px 14px;background:#F7F1E8;border-radius:10px;font-size:13px;">
            <strong>Notes:</strong><br/>${escapeHtml(payload.specialRequests)}
          </div>`
        : ""
    }
  `;

  const text = [
    `New ${label} — Mount Bromo Trip`,
    `Reference: ${payload.bookingCode}`,
    `Package: ${payload.packageName}`,
    `Traveler: ${payload.customerName}`,
    `WhatsApp: ${payload.whatsappNumber}`,
    payload.customerEmail ? `Email: ${payload.customerEmail}` : "",
    `Departure: ${formattedDate}`,
    `Participants: ${payload.numParticipants} pax`,
    `Estimated Quote: ${formattedPrice}`,
    payload.specialRequests ? `Notes: ${payload.specialRequests}` : "",
    adminUrl ? `Manage in Admin: ${adminUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return sendAdminNotificationEmail({
    subject,
    html: wrapBrandedEmailLayout("New Mount Bromo Inquiry Received", "Booking & Inquiry Alert", bodyHtml, adminUrl),
    text,
    replyTo: payload.customerEmail || undefined,
  });
}

export async function notifyAdminNewReview(payload: {
  authorName: string;
  rating: number;
  comment: string;
  packageTitle?: string | null;
}): Promise<EmailSendResult> {
  const subject = `[Mount Bromo Trip] New Customer Review (${payload.rating}/5) by ${payload.authorName}`;
  const baseUrl = getAppBaseUrl();
  const adminUrl = baseUrl ? `${baseUrl}/admin/reviews` : undefined;

  const stars = `${"★".repeat(Math.max(1, Math.min(5, payload.rating)))}${"☆".repeat(
    5 - Math.max(1, Math.min(5, payload.rating))
  )}`;

  const bodyHtml = `
    <p style="margin-top:0;">A new traveler review has been submitted and is currently <strong>pending Admin approval</strong> before appearing on the public website.</p>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:13px;">
      <tr><td style="padding:6px 0;color:#6b7280;width:140px;">Traveler</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(payload.authorName)}</td></tr>
      <tr><td style="padding:6px 0;color:#6b7280;">Rating</td><td style="padding:6px 0;color:#d97706;font-weight:700;">${escapeHtml(stars)} (${payload.rating}/5)</td></tr>
      ${payload.packageTitle ? `<tr><td style="padding:6px 0;color:#6b7280;">Tour Package</td><td style="padding:6px 0;">${escapeHtml(payload.packageTitle)}</td></tr>` : ""}
    </table>
    <div style="margin-top:14px;padding:14px;background:#F7F1E8;border-radius:10px;font-size:13px;font-style:italic;">
      &ldquo;${escapeHtml(payload.comment)}&rdquo;
    </div>
  `;

  const text = [
    "New Customer Review Pending Moderation — Mount Bromo Trip",
    `Traveler: ${payload.authorName}`,
    `Rating: ${payload.rating}/5`,
    payload.packageTitle ? `Tour Package: ${payload.packageTitle}` : "",
    `Comment: "${payload.comment}"`,
    adminUrl ? `Moderate in Admin: ${adminUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return sendAdminNotificationEmail({
    subject,
    html: wrapBrandedEmailLayout("New Review Awaiting Moderation", "Customer Review Alert", bodyHtml, adminUrl),
    text,
  });
}

export async function notifyAdminNewContact(payload: {
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
}): Promise<EmailSendResult> {
  const emailSubject = `[Mount Bromo Trip] New Contact Message: ${payload.subject}`;
  const baseUrl = getAppBaseUrl();
  const adminUrl = baseUrl ? `${baseUrl}/admin/contacts` : undefined;

  const bodyHtml = `
    <p style="margin-top:0;">A visitor has submitted an inquiry through the Mount Bromo Trip Contact Us form.</p>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:13px;">
      <tr><td style="padding:6px 0;color:#6b7280;width:130px;">Name</td><td style="padding:6px 0;font-weight:700;">${escapeHtml(payload.name)}</td></tr>
      <tr><td style="padding:6px 0;color:#6b7280;">Email</td><td style="padding:6px 0;">${escapeHtml(payload.email)}</td></tr>
      ${payload.phone ? `<tr><td style="padding:6px 0;color:#6b7280;">Phone</td><td style="padding:6px 0;">${escapeHtml(payload.phone)}</td></tr>` : ""}
      <tr><td style="padding:6px 0;color:#6b7280;">Subject</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(payload.subject)}</td></tr>
    </table>
    <div style="margin-top:14px;padding:14px;background:#F7F1E8;border-radius:10px;font-size:13px;white-space:pre-line;">
      ${escapeHtml(payload.message)}
    </div>
  `;

  const text = [
    "New Contact Inquiry — Mount Bromo Trip",
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.phone ? `Phone: ${payload.phone}` : "",
    `Subject: ${payload.subject}`,
    `Message:\n${payload.message}`,
    adminUrl ? `View in Admin: ${adminUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return sendAdminNotificationEmail({
    subject: emailSubject,
    html: wrapBrandedEmailLayout("New Contact Inquiry Received", "Contact Us Alert", bodyHtml, adminUrl),
    text,
    replyTo: payload.email,
  });
}
