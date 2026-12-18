import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { requireAdmin } from "@/lib/auth";
import {
  GEMINI_MODEL_CHAIN,
  SYSTEM_BLOG_CATEGORIES,
  normalizeSystemBlogCategory,
  validateBromoBlogScope,
  type SystemBlogCategory,
} from "@/lib/ai/bromo-topic-guard";

export const runtime = "nodejs";

export type SuggestionType =
  | "topics"
  | "categories"
  | "focus"
  | "audiences"
  | "purposes"
  | "primaryKeywords"
  | "secondaryKeywords";

export interface TopicSuggestionOption {
  title: string;
  description: string;
  category: SystemBlogCategory;
  focus: string;
  targetAudience: string;
  primaryKeyword: string;
}

export interface BlogSuggestionRequest {
  type: SuggestionType;
  context?: {
    topic?: string;
    category?: string;
    focus?: string;
    targetAudience?: string | string[];
    purpose?: string;
    writingStyle?: string;
    primaryKeyword?: string;
    existingCategories?: string[];
  };
}

const FALLBACK_MODELS = GEMINI_MODEL_CHAIN;
const SYSTEM_CATEGORIES = SYSTEM_BLOG_CATEGORIES;

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Please sign in as an administrator." },
        { status: 401 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          error: "GEMINI_API_KEY configuration was not found on the server.",
        },
        { status: 500 }
      );
    }

    let body: BlogSuggestionRequest;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const { type, context = {} } = body;
    const {
      topic = "",
      category = "",
      focus = "",
      targetAudience = "",
      purpose = "",
      primaryKeyword = "",
    } = context;

    // Enforce strict Mount Bromo & surrounding area topic scope on user-provided fields
    const scopeCheck = await validateBromoBlogScope({
      apiKey,
      topic,
      category,
      focus,
      primaryKeyword,
      targetAudience,
      purpose,
      allowEmptyTopic: true,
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

    let instruction = "";
    let userPrompt = "";

    const scopeSuffix =
      "\nSTRICT RULE: All suggestions MUST strictly focus on travel and trips located in and around Mount Bromo, Tengger Caldera, and its East Java access routes/nearby attractions (Penanjakan, King Kong Hill, Seruni Point, Sea of Sand, Cemoro Lawang, Malang/Surabaya Bromo transit, Madakaripura, Tumpak Sewu). Do NOT suggest unrelated destinations or non-travel subjects.";

    switch (type) {
      case "topics":
        instruction = `You are an expert travel editor and editorial strategist for Mount Bromo Trip (mountbromotrip.com) in East Java, Indonesia.
Mount Bromo is famous for its golden sunrise from Mount Penanjakan, King Kong Hill, Seruni Point, 4WD Land Cruiser jeep expeditions across the Sea of Sand, Savanna Teletubbies, Whispering Sands, Tenggerese culture, and nearby Madakaripura Waterfall & Tumpak Sewu.
Your goal is to propose 5 to 6 curated Mount Bromo article topic options in English so the admin simply chooses one without manual configuration.
For each topic option, provide:
- "title": A clear, compelling article topic title focused strictly on trips around Mount Bromo.
- "description": A helpful 1-2 sentence explanation describing what the article will cover and why it helps travelers.
- "category": Pick strictly ONE exact system category from: ${SYSTEM_CATEGORIES.join(", ")}.
- "focus": A concise focal angle sentence the article will take.
- "targetAudience": The most suitable target traveler segment(s), e.g. "First-Time Visitors, International Travelers".
- "primaryKeyword": One natural main SEO search phrase for this topic.`;
        userPrompt = topic.trim()
          ? `User topic request: "${topic.trim()}". Propose 5 to 6 tailored Mount Bromo trip article topics with explanations and auto-assigned system categories/metadata.`
          : `Propose 5 to 6 popular, high-value Mount Bromo & East Java trip article topics with explanations and auto-assigned system categories/metadata.`;
        break;

      case "categories":
        instruction = `You are a content organizer for Mount Bromo Trip.
The blog has standard primary categories: ${SYSTEM_CATEGORIES.join(", ")}.
Based on the article topic and focus, suggest 4 to 5 most relevant categories in English.`;
        userPrompt = `Topic: "${topic || "Mount Bromo Tour"}"
${focus ? `Focus/Angle: "${focus}"` : ""}
Suggest 4 to 5 relevant category names for this blog article.`;
        break;

      case "focus":
        instruction = `You are a travel content planner for Mount Bromo Trip.
Suggest 4 to 5 clear, actionable angles / focal points for the given article topic in English.
Examples of angles:
- For first-time international travelers planning a Mount Bromo sunrise tour
- Choosing between Mount Penanjakan, King Kong Hill, and Seruni Point viewpoints
- Highland cold preparation and dust protection in the Sea of Sand
- Transit guide from Surabaya Airport or Malang City to Cemoro Lawang
- Sunrise photography and 4WD jeep route planning across Savanna Teletubbies`;
        userPrompt = `Topic: "${topic || "Mount Bromo Expedition"}"
${category ? `Category: "${category}"` : ""}
Suggest 4 to 5 distinct article focus angles in English (concise 1-sentence options).`;
        break;

      case "audiences":
        instruction = `You are an audience targeting specialist for Mount Bromo Trip.
Suggest 4 to 6 relevant target audience segments for this travel article in English.
Examples: International Travelers, First-Time Visitors, Adventure Seekers, Solo Travelers, Photography Enthusiasts, Backpackers, Family Travelers, Couples.`;
        userPrompt = `Topic: "${topic || "Mount Bromo Sunrise Tour"}"
${focus ? `Focus: "${focus}"` : ""}
${category ? `Category: "${category}"` : ""}
Suggest 5 to 6 target audiences most interested in this article.`;
        break;

      case "purposes":
        instruction = `You are a content strategist for Mount Bromo Trip.
Suggest 4 to 5 clear article purposes/goals suitable for the article topic and focus in English.
Examples: Travel Guide, Sunrise Viewpoint Guide, Packing & Gear Guide, Transportation Guide, Destination Overview, Cultural Story.`;
        userPrompt = `Topic: "${topic || "Mount Bromo Sunrise Tour"}"
${focus ? `Focus: "${focus}"` : ""}
Suggest 4 to 5 specific article purposes/types.`;
        break;

      case "primaryKeywords":
        instruction = `You are a travel content specialist for Mount Bromo Trip.
Suggest 4 to 5 natural primary search topics/phrases for this travel article in English.`;
        userPrompt = `Topic: "${topic || "Mount Bromo"}"
${focus ? `Focus: "${focus}"` : ""}
${category ? `Category: "${category}"` : ""}
${audienceStr ? `Audience: "${audienceStr}"` : ""}
${purpose ? `Purpose: "${purpose}"` : ""}
Suggest 4 to 5 clear primary phrases.`;
        break;

      case "secondaryKeywords":
        instruction = `You are a travel content specialist for Mount Bromo Trip.
Suggest 6 to 8 supporting phrases and semantic tags for this article topic in English.`;
        userPrompt = `Topic: "${topic || "Mount Bromo"}"
${primaryKeyword ? `Primary Phrase: "${primaryKeyword}"` : ""}
${focus ? `Focus: "${focus}"` : ""}
${category ? `Category: "${category}"` : ""}
Suggest 6 to 8 supporting phrases and tags.`;
        break;

      default:
        return NextResponse.json(
          { success: false, error: `Suggestion type "${type}" is not supported.` },
          { status: 400 }
        );
    }

    const ai = new GoogleGenAI({ apiKey });

    const responseSchema =
      type === "topics"
        ? {
            type: Type.OBJECT,
            properties: {
              topicOptions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    category: {
                      type: Type.STRING,
                      enum: [...SYSTEM_CATEGORIES],
                    },
                    focus: { type: Type.STRING },
                    targetAudience: { type: Type.STRING },
                    primaryKeyword: { type: Type.STRING },
                  },
                  required: [
                    "title",
                    "description",
                    "category",
                    "focus",
                    "targetAudience",
                    "primaryKeyword",
                  ],
                },
                description:
                  "List of 5-6 curated Mount Bromo topic options with explanations and system metadata",
              },
            },
            required: ["topicOptions"],
          }
        : {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "List of recommended suggestions for the requested type",
              },
            },
            required: ["suggestions"],
          };

    let rawText = "";

    for (const modelName of FALLBACK_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
          contents: userPrompt,
          config: {
            systemInstruction: `${instruction}${scopeSuffix}`,
            responseMimeType: "application/json",
            responseSchema,
          },
        });

        if (response && response.text) {
          rawText = response.text;
          break;
        }
      } catch {
        console.warn(`[Blog Suggestions] Model ${modelName} failed, trying next fallback...`);
      }
    }

    if (!rawText) {
      return NextResponse.json(
        {
          success: false,
          error: "Unable to generate suggestions. Please try again.",
        },
        { status: 503 }
      );
    }

    try {
      const cleanJson = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
      const parsed = JSON.parse(cleanJson);

      if (type === "topics") {
        const rawOptions = Array.isArray(parsed.topicOptions) ? parsed.topicOptions : [];
        const topicOptions: TopicSuggestionOption[] = rawOptions
          .filter((o: any) => o && typeof o.title === "string" && o.title.trim().length > 0)
          .map((o: any) => ({
            title: o.title.trim(),
            description:
              typeof o.description === "string" && o.description.trim()
                ? o.description.trim()
                : "Comprehensive travel guide focused on Mount Bromo expeditions.",
            category: normalizeSystemBlogCategory(o.category),
            focus:
              typeof o.focus === "string" && o.focus.trim()
                ? o.focus.trim()
                : `Practical Mount Bromo insights on ${o.title.trim()}`,
            targetAudience:
              typeof o.targetAudience === "string" && o.targetAudience.trim()
                ? o.targetAudience.trim()
                : "International Travelers, First-Time Visitors",
            primaryKeyword:
              typeof o.primaryKeyword === "string" && o.primaryKeyword.trim()
                ? o.primaryKeyword.trim()
                : o.title.trim(),
          }));

        return NextResponse.json({
          success: true,
          type,
          suggestions: topicOptions.map((o) => o.title),
          topicOptions,
        });
      }

      const suggestions = Array.isArray(parsed.suggestions)
        ? parsed.suggestions.filter((s: any) => typeof s === "string" && s.trim().length > 0)
        : [];

      return NextResponse.json({
        success: true,
        type,
        suggestions,
      });
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Unable to generate suggestions. Please try again.",
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("[Blog Suggestions Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to generate suggestions. Please try again.",
      },
      { status: 500 }
    );
  }
}
