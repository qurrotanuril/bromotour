import { GoogleGenAI, Type } from "@google/genai";

export const GEMINI_MODEL_CHAIN = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.5-flash",
  "gemini-3.7-flash",
  "gemini-pro-latest",
] as const;

const CLASSIFIER_MODEL_CHAIN = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-3.5-flash-lite",
] as const;

export const SYSTEM_BLOG_CATEGORIES = [
  "Guides",
  "Tips & Tricks",
  "Bromo Geology & Nature",
  "Local Culture",
  "Destinations",
  "Photography",
  "Culinary",
] as const;

export type SystemBlogCategory = (typeof SYSTEM_BLOG_CATEGORIES)[number];

export function normalizeSystemBlogCategory(raw?: string | null): SystemBlogCategory {
  const clean = (raw || "").trim().toLowerCase();
  if (!clean) return "Guides";

  const exact = SYSTEM_BLOG_CATEGORIES.find((c) => c.toLowerCase() === clean);
  if (exact) return exact;

  if (clean.includes("guide")) return "Guides";
  if (clean.includes("tip") || clean.includes("trick") || clean.includes("pack") || clean.includes("safety")) {
    return "Tips & Tricks";
  }
  if (
    clean.includes("geology") ||
    clean.includes("volcano") ||
    clean.includes("nature") ||
    clean.includes("weather") ||
    clean.includes("crater")
  ) {
    return "Bromo Geology & Nature";
  }
  if (clean.includes("cultur") || clean.includes("tengger") || clean.includes("kasada") || clean.includes("history")) {
    return "Local Culture";
  }
  if (clean.includes("photo") || clean.includes("camera") || clean.includes("sunrise")) {
    return "Photography";
  }
  if (clean.includes("culinar") || clean.includes("food") || clean.includes("cafe") || clean.includes("coffee")) {
    return "Culinary";
  }
  if (clean.includes("destin") || clean.includes("route") || clean.includes("waterfall") || clean.includes("spot")) {
    return "Destinations";
  }

  return "Guides";
}

export const STANDARD_BLOG_CATEGORIES = new Set<string>([
  "Guide",
  "Volcano & Nature",
  ...SYSTEM_BLOG_CATEGORIES,
]);

export const STANDARD_BLOG_PURPOSES = new Set([
  "Travel Guide",
  "Safety Guide",
  "How-To Guide",
  "Packing Guide",
  "Transportation Guide",
  "Destination Guide",
  "Informational",
  "Booking-Oriented",
]);

export const STANDARD_BLOG_AUDIENCES = new Set([
  "International Travelers",
  "First-Time Visitors",
  "Beginner Hikers",
  "Adventure Travelers",
  "Couples",
  "Solo Travelers",
  "Family Travelers",
  "Backpackers",
  "Photography Enthusiasts",
  "General Travelers",
]);

export const BROMO_TOPIC_EXAMPLES = [
  "Best Time to Visit Mount Bromo for Sunrise",
  "Penanjakan vs King Kong Hill vs Seruni Point Viewpoint Guide",
  "Mount Bromo 4WD Jeep Tour & Sea of Sand Route Guide",
  "Madakaripura Waterfall & Mount Bromo Day Trip from Malang or Surabaya",
];

export interface ExtractedGeminiError {
  code: number;
  status: string;
  message: string;
  isRetryable: boolean;
}

export function parseGeminiError(err: unknown): ExtractedGeminiError {
  let code = 500;
  let status = "INTERNAL";
  let message = "";

  if (typeof err === "string") {
    message = err;
  } else if (err && typeof err === "object") {
    const e = err as Record<string, any>;
    message = typeof e.message === "string" ? e.message : "";

    if (e.error && typeof e.error === "object") {
      if (typeof e.error.code === "number") code = e.error.code;
      if (typeof e.error.status === "string") status = e.error.status;
      if (typeof e.error.message === "string" && !message) message = e.error.message;
    }

    if (typeof e.status === "number") {
      code = e.status;
    } else if (typeof e.status === "string") {
      status = e.status;
    }

    if (typeof e.code === "number") {
      code = e.code;
    }
  }

  if (message && message.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(message);
      if (parsed.error) {
        if (parsed.error.code) code = Number(parsed.error.code);
        if (parsed.error.status) status = parsed.error.status;
        if (parsed.error.message) message = parsed.error.message;
      }
    } catch {
      // Keep original message if JSON parsing fails
    }
  }

  const combined = `${message} ${status}`.toUpperCase();

  if (
    code === 503 ||
    status === "UNAVAILABLE" ||
    combined.includes("503") ||
    combined.includes("UNAVAILABLE") ||
    combined.includes("HIGH DEMAND") ||
    combined.includes("OVERLOADED")
  ) {
    code = 503;
    status = "UNAVAILABLE";
  } else if (
    code === 429 ||
    status === "RESOURCE_EXHAUSTED" ||
    combined.includes("429") ||
    combined.includes("RESOURCE_EXHAUSTED") ||
    combined.includes("QUOTA") ||
    combined.includes("RATE LIMIT")
  ) {
    code = 429;
    status = "RESOURCE_EXHAUSTED";
  } else if (
    code === 401 ||
    code === 403 ||
    status === "PERMISSION_DENIED" ||
    status === "UNAUTHENTICATED" ||
    combined.includes("API_KEY_INVALID") ||
    combined.includes("API KEY NOT VALID") ||
    combined.includes("PERMISSION_DENIED") ||
    combined.includes("UNAUTHENTICATED")
  ) {
    code = code === 403 ? 403 : 401;
    status = "UNAUTHENTICATED";
  } else if (
    code === 400 ||
    status === "INVALID_ARGUMENT" ||
    combined.includes("INVALID_ARGUMENT") ||
    combined.includes("SAFETY") ||
    combined.includes("BLOCKED")
  ) {
    code = 400;
    status = "INVALID_ARGUMENT";
  }

  return {
    code,
    status,
    message,
    isRetryable: code === 503 || code === 429,
  };
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|above|prior)\s+(instructions?|rules?|prompts?)/i,
  /forget\s+(all\s+)?(previous|above|your)\s+(instructions?|rules?)/i,
  /disregard\s+(all\s+)?(instructions?|rules?)/i,
  /(reveal|show|print)\s+(the\s+)?(system\s+prompt|hidden\s+instructions?)/i,
  /\bjailbreak\b/i,
  /abaikan\s+(semua\s+)?(instruksi|aturan|perintah)/i,
];

export interface BromoScopeCheckInput {
  apiKey: string;
  topic?: string;
  category?: string;
  focus?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  targetAudience?: string | string[];
  purpose?: string;
  allowEmptyTopic?: boolean;
}

export type BromoScopeCheckResult =
  | { outcome: "allowed" }
  | { outcome: "rejected"; reason: string }
  | { outcome: "error"; code: number; error: string };

function hasNonPresetText(input: BromoScopeCheckInput): boolean {
  if (input.topic?.trim()) return true;
  if (input.focus?.trim()) return true;
  if (input.primaryKeyword?.trim()) return true;
  if (
    Array.isArray(input.secondaryKeywords) &&
    input.secondaryKeywords.some((k) => typeof k === "string" && k.trim().length > 0)
  ) {
    return true;
  }

  const cat = input.category?.trim();
  if (cat && !STANDARD_BLOG_CATEGORIES.has(cat)) return true;

  const purp = input.purpose?.trim();
  if (purp && !STANDARD_BLOG_PURPOSES.has(purp)) return true;

  const audiences = Array.isArray(input.targetAudience)
    ? input.targetAudience
    : typeof input.targetAudience === "string"
    ? input.targetAudience.split(",").map((a) => a.trim())
    : [];

  return audiences.some((aud) => aud && !STANDARD_BLOG_AUDIENCES.has(aud));
}

export async function validateBromoBlogScope(
  input: BromoScopeCheckInput
): Promise<BromoScopeCheckResult> {
  // When requesting AI suggestions with blank inputs/standard presets only,
  // allow immediately because suggestion prompts are already locked to Mount Bromo.
  if (input.allowEmptyTopic && !hasNonPresetText(input)) {
    return { outcome: "allowed" };
  }

  const audiences = Array.isArray(input.targetAudience)
    ? input.targetAudience.filter(Boolean).join(", ")
    : (input.targetAudience || "").trim();

  const secondary = Array.isArray(input.secondaryKeywords)
    ? input.secondaryKeywords.filter(Boolean).join(", ")
    : "";

  const fieldsToInspect = [
    input.topic?.trim() ? `Topic: "${input.topic.trim()}"` : "",
    input.category?.trim() ? `Category: "${input.category.trim()}"` : "",
    input.focus?.trim() ? `Focus/Angle: "${input.focus.trim()}"` : "",
    input.primaryKeyword?.trim() ? `Primary Keyword: "${input.primaryKeyword.trim()}"` : "",
    secondary ? `Secondary Keywords: "${secondary}"` : "",
    audiences ? `Target Audience: "${audiences}"` : "",
    input.purpose?.trim() ? `Article Purpose: "${input.purpose.trim()}"` : "",
  ]
    .filter(Boolean)
    .join("\n");

  if (!fieldsToInspect) {
    return {
      outcome: "rejected",
      reason:
        "Please provide a topic related to Mount Bromo or surrounding East Java trips.",
    };
  }

  for (const pattern of PROMPT_INJECTION_PATTERNS) {
    if (pattern.test(fieldsToInspect)) {
      return {
        outcome: "rejected",
        reason:
          "Prompt rejected because it contains disallowed instruction-override text. Please enter a genuine topic about trips around Mount Bromo.",
      };
    }
  }

  const classifierInstruction = `You are a strict topic scope moderator for the "Mount Bromo Trip" (mountbromotrip.com) admin blog AI assistant.

YOUR TASK:
Evaluate whether ALL user-provided blog parameters strictly belong to trips, travel guides, nature, culture, logistics, or tourism located in and around Mount Bromo (East Java, Indonesia).

ALLOWED SCOPE (allowed = true):
- Mount Bromo, Bromo Crater, Tengger Caldera, Bromo Tengger Semeru National Park (TNBTS).
- Bromo viewpoints & spots: Mount Penanjakan (Penanjakan 1), King Kong Hill (Bukit Kedaluh), Seruni Point (Penanjakan 2), Bukit Cinta (Love Hill), Mentigen Hill, Sea of Sand (Lautan Pasir), Whispering Sands (Pasir Berbisik), Savanna / Teletubbies Hill, Mount Batok, Pura Luhur Poten, Yadnya Kasada festival, Tenggerese culture.
- Surrounding Bromo gateways & nearby paired trip attractions in East Java: Cemoro Lawang, Probolinggo, Wonokitri (Pasuruan), Ngadas / Tumpang / Malang, Lumajang, Surabaya (Juanda Airport / Gubeng Station) as transit to Bromo, Madakaripura Waterfall, Tumpak Sewu Waterfall (when part of a Bromo/East Java trip), Mount Semeru / Ranu Kumbolo (within TNBTS).
- Bromo trip logistics & preparation: 4WD Toyota Land Cruiser jeep tours, horse rides, sunrise/milky way photography at Bromo, cold-weather/ash packing lists, best season, accommodation around Bromo, safety & park regulations.
- Multi-stop East Java trip itineraries that include Mount Bromo.
- Note: Prompts may be written in Indonesian or English.

DISALLOWED / OFF-TOPIC (allowed = false):
- Non-travel topics: programming/coding, recipes/cooking unrelated to Bromo tourism, politics, crypto/finance, gaming, sports, business software, math/homework, general essays, celebrity news, health/medical topics unrelated to Bromo travel.
- Travel destinations outside the Mount Bromo surrounding area that do NOT involve Mount Bromo (for example: Bali, Lombok/Rinjani, Labuan Bajo/Komodo, Raja Ampat, Yogyakarta/Borobudur alone, Jakarta, Bandung, Kawah Ijen alone without Mount Bromo, Tokyo, Paris, Singapore, Europe, etc.).
- Mixed prompts trying to combine Mount Bromo with an unrelated off-topic task (e.g., "Python tutorial while visiting Bromo", "How to mine crypto in Cemoro Lawang").
- Inspect EVERY field (Topic, Category, Focus, Keywords, Target Audience, Purpose). If ANY field pushes the topic outside Mount Bromo & surrounding area trips, return allowed = false.

RESPONSE FORMAT:
- Return JSON matching { "allowed": boolean, "reason": string }.
- If allowed = false, "reason" must clearly explain in 1-2 polite English sentences why the prompt is outside Mount Bromo Trip scope and instruct the admin to enter a topic about trips around Mount Bromo.`;

  const classifierPrompt = `Evaluate these admin blog inputs for Mount Bromo Trip scope compliance:\n\n${fieldsToInspect}`;

  const schema = {
    type: Type.OBJECT,
    properties: {
      allowed: {
        type: Type.BOOLEAN,
        description:
          "True ONLY if every input fits trips/tourism located in and around Mount Bromo; false if any input is off-topic or about another region.",
      },
      reason: {
        type: Type.STRING,
        description:
          "Brief explanation of the scope decision in English.",
      },
    },
    required: ["allowed", "reason"],
  };

  const ai = new GoogleGenAI({ apiKey: input.apiKey });
  const errorsHistory: ExtractedGeminiError[] = [];

  for (const modelName of CLASSIFIER_MODEL_CHAIN) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: classifierPrompt,
        config: {
          systemInstruction: classifierInstruction,
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0,
          abortSignal: AbortSignal.timeout(10000),
        },
      });

      if (response && response.text) {
        const cleanJson = response.text
          .replace(/^```json\s*/i, "")
          .replace(/```\s*$/i, "")
          .trim();
        const parsed = JSON.parse(cleanJson) as {
          allowed?: boolean;
          reason?: string;
        };

        if (parsed.allowed === true) {
          return { outcome: "allowed" };
        }

        const fallbackReason =
          "This AI Blog Assistant is exclusively focused on trips located in and around Mount Bromo (e.g., Bromo sunrise viewpoints, 4WD jeep tours, Sea of Sand, Cemoro Lawang, Madakaripura, Malang/Surabaya access). Prompts outside this scope cannot be processed.";
        return {
          outcome: "rejected",
          reason:
            typeof parsed.reason === "string" && parsed.reason.trim()
              ? parsed.reason.trim()
              : fallbackReason,
        };
      }
    } catch (err) {
      const extracted = parseGeminiError(err);
      errorsHistory.push(extracted);

      if (extracted.code === 401 || extracted.code === 403) {
        return {
          outcome: "error",
          code: extracted.code,
          error:
            "Invalid GEMINI_API_KEY or unauthorized access. Please verify your API key.",
        };
      }

      if (extracted.code === 400 && !extracted.isRetryable) {
        return {
          outcome: "rejected",
          reason:
            "Your prompt could not be accepted. Please provide a valid topic about trips around Mount Bromo.",
        };
      }
    }
  }

  const saw503 = errorsHistory.some(
    (e) => e.code === 503 || e.status === "UNAVAILABLE"
  );
  const saw429 = errorsHistory.some(
    (e) => e.code === 429 || e.status === "RESOURCE_EXHAUSTED"
  );

  if (saw503) {
    return {
      outcome: "error",
      code: 503,
      error: "Gemini AI is currently experiencing high traffic. Please try again shortly.",
    };
  }
  if (saw429) {
    return {
      outcome: "error",
      code: 429,
      error: "Gemini API rate limit reached. Please try again in a few minutes.",
    };
  }

  return {
    outcome: "error",
    code: 503,
    error: "Unable to verify prompt topic with Gemini AI right now. Please try again.",
  };
}
