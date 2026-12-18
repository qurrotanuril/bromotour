import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { requireAdmin } from "@/lib/auth";
import {
  GEMINI_MODEL_CHAIN,
  SYSTEM_BLOG_CATEGORIES,
  normalizeSystemBlogCategory,
  parseGeminiError,
  validateBromoBlogScope,
  type ExtractedGeminiError,
  type SystemBlogCategory,
} from "@/lib/ai/bromo-topic-guard";

export const runtime = "nodejs";

// Simple in-memory sliding window rate limiter (10 requests / minute / IP)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10; // Max 10 generate requests per minute per IP

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  entry.count += 1;
  return false;
}

export interface GenerateBlogRequest {
  topic: string;
  category?: string;
  focus?: string;
  targetAudience?: string | string[];
  purpose?: string;
  writingStyle?: "Travel Blog" | "Informative" | "Promotional" | "Storytelling";
  articleLength?: "500 words" | "800 words" | "1200 words" | "1500 words" | "Short" | "Medium" | "Long" | "Comprehensive";
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  seoOptions?: {
    generateTitle?: boolean;
    generateMetaDescription?: boolean;
    generateSlug?: boolean;
    generateKeywords?: boolean;
    generateFaq?: boolean;
  };
  includeCta?: boolean;
}

export interface GeneratedBlogResponse {
  title: string;
  slug: string;
  category: SystemBlogCategory;
  excerpt: string;
  metaDescription: string;
  readTime: string;
  content: string;
  keywords: string[];
  tags: string[];
  faq: Array<{ question: string; answer: string }>;
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please sign in as an administrator." },
        { status: 401 }
      );
    }

    // 1. Check API Key configuration
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          error:
            "GEMINI_API_KEY has not been configured on the server. Please add GEMINI_API_KEY to your environment variables.",
        },
        { status: 500 }
      );
    }

    // 2. Simple Rate Limiting check
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "admin-client";

    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many generation requests in a short period. Please wait 1 minute before trying again.",
        },
        { status: 429 }
      );
    }

    // 3. Parse and validate body
    let body: GenerateBlogRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const {
      topic,
      category = "",
      focus = "",
      targetAudience = "",
      purpose = "",
      writingStyle = "Travel Blog",
      articleLength = "800 words",
      primaryKeyword = "",
      secondaryKeywords = [],
      seoOptions = {
        generateTitle: true,
        generateMetaDescription: true,
        generateSlug: true,
        generateKeywords: true,
        generateFaq: true,
      },
      includeCta = true,
    } = body;

    const trimmedTopic = topic?.trim();
    if (!trimmedTopic) {
      return NextResponse.json(
        { success: false, error: "Article topic is required." },
        { status: 400 }
      );
    }

    if (trimmedTopic.length < 3) {
      return NextResponse.json(
        { success: false, error: "Article topic is too short (minimum 3 characters)." },
        { status: 400 }
      );
    }

    if (trimmedTopic.length > 300) {
      return NextResponse.json(
        { success: false, error: "Article topic exceeds 300 characters limit." },
        { status: 400 }
      );
    }

    // 4. Enforce strict Mount Bromo & surrounding area topic scope
    const scopeCheck = await validateBromoBlogScope({
      apiKey,
      topic: trimmedTopic,
      category,
      focus,
      primaryKeyword,
      secondaryKeywords,
      targetAudience,
      purpose,
      allowEmptyTopic: false,
    });

    if (scopeCheck.outcome === "rejected") {
      return NextResponse.json(
        {
          success: false,
          code: "OFF_TOPIC",
          error: scopeCheck.reason,
        },
        { status: 422 }
      );
    }

    if (scopeCheck.outcome === "error") {
      return NextResponse.json(
        {
          success: false,
          error: scopeCheck.error,
        },
        { status: scopeCheck.code }
      );
    }

    const audienceStr = Array.isArray(targetAudience)
      ? targetAudience.join(", ")
      : targetAudience;

    // Map length
    let targetWordCount = "800 words";
    if (articleLength === "Short" || articleLength === "500 words") targetWordCount = "500 words";
    else if (articleLength === "Medium" || articleLength === "800 words") targetWordCount = "800 words";
    else if (articleLength === "Long" || articleLength === "1200 words") targetWordCount = "1200 words";
    else if (articleLength === "Comprehensive" || articleLength === "1500 words") targetWordCount = "1500 words";

    // 5. Construct System Instruction & Prompt
    const systemInstruction = `You are a senior travel content writer and editorial strategist for "Mount Bromo Trip" (mountbromotrip.com), a premier expedition and 4WD jeep tour operator for Mount Bromo and the Tengger Caldera in East Java, Indonesia.

STRICT TOPIC BOUNDARY:
- Every article MUST strictly stay focused on trips, tourism, nature, culture, preparation, and logistics located in and around Mount Bromo, Bromo Tengger Semeru National Park, and its East Java access routes/nearby paired spots (Penanjakan, King Kong Hill, Seruni Point, Sea of Sand, Whispering Sands, Savanna Teletubbies, Cemoro Lawang, Wonokitri, Probolinggo, Malang, Surabaya transit, Madakaripura Waterfall, Tumpak Sewu, Mount Semeru).
- NEVER write content about unrelated non-travel topics or unrelated destinations outside the Mount Bromo region.

Your writing standards:
1. Tone & Persona: Natural, engaging, inspiring, and informative. The content must feel human-crafted by seasoned local Tenggerese expedition guides and travel writers, NEVER robotic or generic AI text.
2. Tone of Voice & Style: Follow the requested style ("${writingStyle}").
${focus ? `3. Focal Angle: Strictly align the perspective with: "${focus}".` : ""}
${audienceStr ? `4. Target Audience: Tailor explanations, tips, and difficulty notes specifically for: "${audienceStr}".` : ""}
${purpose ? `5. Editorial Intent: Structure the flow to serve as a high-value "${purpose}".` : ""}
6. Factual Accuracy & Integrity:
   - ALWAYS adhere to authentic facts about Mount Bromo & East Java:
     * Located within Bromo Tengger Semeru National Park (connecting Probolinggo, Pasuruan, Malang, and Lumajang regencies in East Java).
     * Famous for golden sunrises viewed from Mount Penanjakan (2,770m), King Kong Hill (Bukit Kedaluh), and Seruni Point overlooking Mount Bromo (2,329m), Mount Batok, and Mount Semeru.
     * Iconic highlights include the 4WD Toyota Land Cruiser jeep ride across the Sea of Sand (Lautan Pasir), Whispering Sands, Savanna Teletubbies, Luhur Poten Hindu Temple, the 250-step climb to Bromo's active crater rim, and nearby Madakaripura Waterfall.
     * Pre-dawn temperatures at sunrise viewpoints typically range between 4°C and 10°C; layered warm jackets, gloves, beanies, and dust masks/buffs are recommended.
     * Accessible via Surabaya (Juanda Airport / Gubeng Station), Malang, or Probolinggo / Cemoro Lawang.
   - NEVER invent fictional prices, fake departure schedules, false regulations, or imaginary attractions. Mention that park rules follow official Bromo Tengger Semeru National Park policies or suggest consulting Mount Bromo Trip for updates.
   - Natural Keyword Integration: ${primaryKeyword ? `Naturally incorporate the primary keyword "${primaryKeyword}" in the title, introduction, and relevant subheadings.` : "Natural keyword integration."} No keyword stuffing.

7. STRICT MARKDOWN FORMATTING RULES FOR "content":
   - STRICTLY PURE MARKDOWN ONLY. NEVER use raw HTML tags (NO <h2>, <p>, <ul>, <li>, <div>, <br>, etc.).
   - NEVER output a top-level H1 title (e.g., "# Title") inside "content" because the title is stored separately in the "title" field.
   - Use "## " for main sections (e.g., "## Why Visit Mount Bromo?").
   - Use "### " for subsections under main sections (e.g., "### 1. Choosing the Best Sunrise Viewpoint").
   - Do NOT turn every sentence into a heading; use headings thoughtfully for logical structure.
   - Separate every paragraph with a double newline (blank line between paragraphs).
   - Keep paragraphs relatively short (2-4 sentences) for pleasant reading on mobile screens.
   - For bullet points, strictly use hyphen with space: "- Item name". NEVER use "•", "*", or HTML <ul><li>.
   - For sequential steps, itineraries, or preparation checklists, strictly use numbered lists: "1. Step", "2. Step".
   - Use bold ("**text**") for key highlights naturally.
   - Use italic ("*text*") sparingly only when appropriate.
   - Use blockquotes ("> Note / Quote") when providing an important safety warning, local insight, or key takeaway.
   - Structure Flow:
     * Hook opening paragraph
     * 2-4 comprehensive thematic sections with "## " headings and "### " subsections
     * Preparation or gear section with numbered list ("1. ...") or bullet points ("- ...")
     * Practical travel tips with bullet points ("- ...")
     * Clear concluding section ("## Conclusion")
   - Adapt depth to the requested target length (${targetWordCount}).

8. FAQ SEPARATION RULE:
   - Do NOT duplicate or append the FAQ section inside the "content" markdown field.
   - The FAQ questions and answers must ONLY be placed in the dedicated "faq" JSON array in the response schema.

9. Call-to-Action (CTA):
   - ${
     includeCta
       ? `Include an organic, helpful Call-to-Action at the end of the conclusion in "content", inviting travelers to join a guided Mount Bromo Trip 4WD jeep expedition (with licensed local guides, National Park tickets, and private hotel transfers from Malang or Surabaya). Keep it tasteful and professional.`
       : `Do not include promotional sales pitches or commercial booking CTAs.`
   }
10. Frequently Asked Questions (FAQ):
   - ${
     seoOptions.generateFaq !== false
       ? `Generate 3 to 5 realistic, high-value FAQ questions and thorough answers addressing common traveler concerns regarding this specific topic in the "faq" array.`
       : `Provide an empty array for faq if not requested.`
   }
`;

    const userPrompt = `Generate a complete, engaging blog post about the following Mount Bromo trip topic. Automatically determine the best system category, focal angle, target audience, SEO keywords, tags, slug, excerpt, meta description, and FAQs if not explicitly supplied:
Topic: "${trimmedTopic}"
${category ? `Preferred System Category: "${category}"` : `System Category Choices (pick strictly ONE): ${SYSTEM_BLOG_CATEGORIES.join(", ")}`}
${focus ? `Focal Angle: "${focus}"` : "Focal Angle: Determine the most practical, engaging Mount Bromo perspective"}
${audienceStr ? `Target Audience: "${audienceStr}"` : "Target Audience: Determine the ideal Mount Bromo traveler profile(s)"}
${purpose ? `Article Purpose: "${purpose}"` : "Article Purpose: Comprehensive Mount Bromo Travel Guide"}
Writing Style: ${writingStyle}
Target Length: Approximately ${targetWordCount}
${primaryKeyword ? `Primary Keyword: "${primaryKeyword}"` : "Primary Keyword: Generate the best natural SEO keyword"}
${secondaryKeywords && secondaryKeywords.length > 0 ? `Secondary Keywords: ${secondaryKeywords.join(", ")}` : "Secondary Keywords: Generate relevant LSI keywords"}

Preferences:
- Title: ${seoOptions.generateTitle !== false ? "Yes" : "Standard"}
- Summary / Meta Description: ${seoOptions.generateMetaDescription !== false ? "Yes (under 160 characters)" : "Brief summary"}
- Slug: ${seoOptions.generateSlug !== false ? "Yes (lowercase, hyphenated, clean URL)" : "Generated"}
- Primary & Secondary Keywords: ${seoOptions.generateKeywords !== false ? "Yes" : "Basic"}
- Relevant Tags: Yes
- FAQ Section: ${seoOptions.generateFaq !== false ? "Yes (3-5 items in faq array only)" : "No"}
- Include Mount Bromo Trip Booking CTA: ${includeCta ? "Yes" : "No"}

Write the entire article in high-quality, engaging English.
Remember: "content" must be clean, structured PURE MARKDOWN without HTML and without repeating the H1 title.`;

    // 5. Initialize Google Gen AI client
    const ai = new GoogleGenAI({ apiKey });

    // Define response schema for structured output
    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        title: {
          type: Type.STRING,
          description: "Engaging and SEO-friendly article title (H1)",
        },
        slug: {
          type: Type.STRING,
          description: "URL-safe lowercase hyphenated slug (e.g. best-time-to-visit-mount-bromo)",
        },
        category: {
          type: Type.STRING,
          enum: [...SYSTEM_BLOG_CATEGORIES],
          description: `Must be strictly one of the system categories: ${SYSTEM_BLOG_CATEGORIES.join(", ")}`,
        },
        excerpt: {
          type: Type.STRING,
          description: "Compelling 1-2 sentence preview excerpt (approx 120-160 characters)",
        },
        metaDescription: {
          type: Type.STRING,
          description: "SEO meta description under 160 characters with natural keywords",
        },
        readTime: {
          type: Type.STRING,
          description: "Estimated reading time, e.g. '5 min read' or '6 min read'",
        },
        content: {
          type: Type.STRING,
          description:
            "The full pure markdown content of the article using ## and ### headings, short paragraphs separated by blank lines, bullet points (-), numbered lists (1.), blockquotes (>), and bold text (**bold**). Strictly no HTML tags and no H1 (# Title). Do not duplicate FAQ inside this field.",
        },
        keywords: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "4-8 primary and secondary SEO keywords",
        },
        tags: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "3-6 relevant tags",
        },
        faq: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING },
            },
            required: ["question", "answer"],
          },
          description: "3-5 frequently asked questions and answers",
        },
      },
      required: ["title", "slug", "excerpt", "metaDescription", "content"],
    };

    // Priority fallback model chain verified via models.list() and direct generateContent tests
    const modelsToTry = GEMINI_MODEL_CHAIN;

    let rawText = "";
    const errorsHistory: ExtractedGeminiError[] = [];

    for (let i = 0; i < modelsToTry.length; i++) {
      const modelName = modelsToTry[i];
      console.log(`[Gemini Blog Generator] Trying model: ${modelName}`);

      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema,
          },
        });

        if (response && response.text) {
          rawText = response.text;
          console.log(`[Gemini Blog Generator] Successfully generated blog using ${modelName}`);
          break; // Succeeded! Stop iterating
        }
      } catch (err: any) {
        const extracted = parseGeminiError(err);
        errorsHistory.push(extracted);

        // Fatal errors: don't attempt other models if API key is invalid or request is malformed
        if (extracted.code === 401 || extracted.code === 403) {
          console.warn(`[Gemini Blog Generator] Authentication failed (${extracted.code}). Stopping.`);
          break;
        }

        if (extracted.code === 400 && !extracted.isRetryable) {
          console.warn(`[Gemini Blog Generator] Bad request or safety issue (${extracted.code}). Stopping.`);
          break;
        }

        // For 503 or 429: immediately switch to the next fallback model
        const nextModel = modelsToTry[i + 1];
        if (nextModel) {
          console.warn(
            `[Gemini Blog Generator] Model ${modelName} failed with ${extracted.code}. Trying fallback model: ${nextModel}`
          );
        } else {
          console.error(
            `[Gemini Blog Generator] All models failed. Last error: ${extracted.code} (${extracted.status})`
          );
        }
      }
    }

    if (!rawText) {
      // Prioritize 401/403, 503, or 429 encountered during the fallback sequence
      const saw401 = errorsHistory.some(
        (e) => e.code === 401 || e.code === 403 || e.status === "UNAUTHENTICATED"
      );
      const saw503 = errorsHistory.some(
        (e) => e.code === 503 || e.status === "UNAVAILABLE"
      );
      const saw429 = errorsHistory.some(
        (e) => e.code === 429 || e.status === "RESOURCE_EXHAUSTED"
      );

      if (saw401) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid GEMINI_API_KEY or unauthorized access. Please verify your API key.",
          },
          { status: 401 }
        );
      }

      if (saw503) {
        return NextResponse.json(
          {
            success: false,
            error: "Gemini AI is currently experiencing high traffic. Please try again shortly.",
          },
          { status: 503 }
        );
      }

      if (saw429) {
        return NextResponse.json(
          {
            success: false,
            error: "Gemini API rate limit reached. Please try again in a few minutes.",
          },
          { status: 429 }
        );
      }

      const lastError = errorsHistory[errorsHistory.length - 1];
      if (lastError?.code === 400) {
        const isSafety =
          lastError.message.toUpperCase().includes("SAFETY") ||
          lastError.message.toUpperCase().includes("BLOCKED");
        return NextResponse.json(
          {
            success: false,
            error: isSafety
              ? "Content was flagged by Gemini AI safety filters. Please adjust the article topic."
              : "Invalid article generation request (400 Bad Request).",
          },
          { status: 400 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: "Failed to generate article with Gemini API. Please check your API Key or try again later.",
        },
        { status: 500 }
      );
    }

    // 6. Parse structured JSON output
    let parsedData: GeneratedBlogResponse;
    try {
      // Remove any possible markdown fences if returned
      const cleanJson = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
      parsedData = JSON.parse(cleanJson);
    } catch (parseErr) {
      console.error("[Gemini Blog Generator] JSON parsing error:", parseErr, "Raw output:", rawText);
      return NextResponse.json(
        {
          success: false,
          error: "The response format from Gemini API could not be parsed. Please try generating again.",
        },
        { status: 502 }
      );
    }

    // 7. Sanitize and validate fields (always enforce valid system category)
    const resolvedCategory = normalizeSystemBlogCategory(
      category && category.trim() ? category.trim() : parsedData.category
    );

    const cleanSlug = (parsedData.slug || parsedData.title || trimmedTopic)
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Sanitize and validate content markdown
    let cleanContent = (parsedData.content || "").trim();
    // Strip accidental leading H1 (# Title)
    cleanContent = cleanContent.replace(/^#\s+[^\n]+\n*/, "").trim();

    if (!cleanContent || cleanContent.length < 50) {
      return NextResponse.json(
        {
          success: false,
          error: "AI did not generate sufficient article content. Please try generating again.",
        },
        { status: 502 }
      );
    }

    // Merge primary and secondary keywords uniquely
    const keywordsSet = new Set<string>();
    if (primaryKeyword && primaryKeyword.trim()) {
      keywordsSet.add(primaryKeyword.trim());
    }
    if (Array.isArray(secondaryKeywords)) {
      secondaryKeywords.forEach((kw) => {
        if (kw && typeof kw === "string" && kw.trim()) keywordsSet.add(kw.trim());
      });
    }
    if (Array.isArray(parsedData.keywords)) {
      parsedData.keywords.forEach((kw) => {
        if (kw && typeof kw === "string" && kw.trim()) keywordsSet.add(kw.trim());
      });
    }

    const wordCount = cleanContent.split(/\s+/).filter(Boolean).length;
    const computedReadMinutes = Math.max(1, Math.ceil(wordCount / 180));
    const finalReadTime = parsedData.readTime || `${computedReadMinutes} min read`;

    const finalResponse: GeneratedBlogResponse = {
      title: parsedData.title || trimmedTopic,
      slug: cleanSlug,
      category: resolvedCategory,
      excerpt: parsedData.excerpt || parsedData.metaDescription || "",
      metaDescription: parsedData.metaDescription || parsedData.excerpt || "",
      readTime: finalReadTime,
      content: cleanContent,
      keywords: Array.from(keywordsSet),
      tags: Array.isArray(parsedData.tags) ? parsedData.tags : [],
      faq: Array.isArray(parsedData.faq) ? parsedData.faq : [],
    };

    return NextResponse.json({
      success: true,
      data: finalResponse,
    });
  } catch (error: any) {
    console.error("[Gemini Blog Generator] Unexpected server error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error occurred while processing AI generation request.",
      },
      { status: 500 }
    );
  }
}
