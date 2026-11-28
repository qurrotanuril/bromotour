import { LiveFaq } from "@/lib/travelAssistant";
import { normalizeFaqToEnglish } from "@/lib/ai/chatbot/normalization";

export interface FaqMatchResult {
  matchedFaq?: LiveFaq;
  score: number;
}

const DOMAIN_STOP_WORDS = new Set([
  "what", "is", "are", "the", "a", "an", "do", "does", "can", "could", "how", "to", "in", "on", "at", "about",
  "apa", "apakah", "yang", "dan", "di", "ke", "dari", "ini", "itu", "bisa", "ada", "seperti", "tentang",
  "ijen", "kawah", "gunung", "mount", "volcano", "tour", "trip", "wisata", "liburan", "service", "layanan"
]);

/**
 * Multi-tier deterministic FAQ matcher against live database FAQs.
 * Evaluates semantic intent strictly. Does NOT force FAQ matches on general knowledge queries.
 */
export function matchLiveFaq(normalizedQuery: string, liveFaqs: LiveFaq[]): FaqMatchResult {
  if (!liveFaqs || liveFaqs.length === 0) {
    return { score: 0 };
  }

  const queryTrimmed = normalizedQuery.trim().toLowerCase();

  // 1. Guard against single characters or short abbreviations (< 4 chars)
  if (queryTrimmed.length < 4) {
    return { score: 0 };
  }

  // 2. Reject General Knowledge & Geographical inquiries from matching specific company FAQs
  // e.g. "What is Ijen?", "Where is Mount Ijen?", "What is Blue Fire?"
  const isGeneralKnowledgeQuery =
    /^(what is|what are|explain|tell me about|apa itu|apakah itu|apa yang dimaksud|where is|dimana|lokasi|seperti apa|info) (ijen|kawah ijen|mount ijen|gunung ijen|blue fire)[\s?!.]*$/i.test(
      queryTrimmed
    ) ||
    /^(what is ijen|where is ijen|dimana ijen|lokasi ijen|apa itu ijen|what is mount ijen)[\s?!.]*$/i.test(
      queryTrimmed
    );

  if (isGeneralKnowledgeQuery) {
    return { score: 0 };
  }

  // Extract meaningful tokens excluding domain stop-words
  const allTokens = queryTrimmed
    .split(/\s+/)
    .map((t) => t.replace(/[.,?!]/g, ""))
    .filter((t) => t.length > 2);

  const meaningfulTokens = allTokens.filter((t) => !DOMAIN_STOP_WORDS.has(t));

  if (meaningfulTokens.length === 0) {
    return { score: 0 };
  }

  // Explicit Topic Rules to map specific company FAQs
  const topicRules: Array<{
    targetFaqKey: string;
    requiredKeywords: string[];
    contextSynonyms: string[];
  }> = [
    {
      // Blue Fire visibility / timing: must ask about visibility / every night / guaranteed
      targetFaqKey: "blue fire",
      requiredKeywords: ["blue fire", "api biru"],
      contextSynonyms: [
        "selalu ada", "setiap malam", "terlihat", "kapan", "bisa lihat", "visible", "guaranteed",
        "appear", "jam berapa", "always", "every night", "everyday", "sepanjang tahun"
      ],
    },
    {
      // Safety specifically for children, elderly, or trolley taxi (FAQ 2)
      targetFaqKey: "anak",
      requiredKeywords: ["anak", "child", "children", "kids", "lansia", "elderly", "tua", "troli", "trolley"],
      contextSynonyms: [
        "aman", "safe", "safety", "mendaki", "hike", "hiking", "trekking", "jalan kaki", "kuat", "bisa", "jalur"
      ],
    },
    {
      // Preparation, packing list, what to bring, pickup time (FAQ 3)
      targetFaqKey: "penjemputan",
      requiredKeywords: ["bawa", "perlengkapan", "bring", "packing", "persiapan", "penjemputan", "pickup time", "pickup"],
      contextSynonyms: [
        "what should", "what to bring", "apa saja", "harus bawa", "apa yang perlu", "waktu penjemputan",
        "what to wear", "clothes", "gear", "jaket", "sepatu", "masker", "respirator", "senter"
      ],
    },
    {
      // Booking & payment procedure (FAQ 4)
      targetFaqKey: "pemesanan",
      requiredKeywords: ["booking", "pesan", "pemesanan", "bayar", "pembayaran", "payment", "cara booking", "how to book"],
      contextSynonyms: ["bagaimana", "cara", "langkah", "how to", "process", "metode", "transfer", "bank", "dp"],
    },
  ];

  // 1. Check Topic Rules first against DB FAQs
  for (const rule of topicRules) {
    const hasRequiredKeyword = rule.requiredKeywords.some((kw) => queryTrimmed.includes(kw));
    const hasContextSynonym = rule.contextSynonyms.some((syn) => queryTrimmed.includes(syn));

    if (hasRequiredKeyword && hasContextSynonym) {
      const matched = liveFaqs.find((f) => {
        const qText = f.question.toLowerCase();
        return qText.includes(rule.targetFaqKey) || rule.requiredKeywords.some((kw) => qText.includes(kw));
      });

      if (matched) {
        return { matchedFaq: normalizeFaqToEnglish(matched), score: 0.95 };
      }
    }
  }

  // 2. Token overlap: only match against FAQ question, NOT random words in answer
  let bestFaq: LiveFaq | undefined;
  let highestScore = 0;

  for (const faq of liveFaqs) {
    const questionLower = faq.question.toLowerCase();

    // Exact question match
    if (questionLower === queryTrimmed) {
      return { matchedFaq: normalizeFaqToEnglish(faq), score: 1.0 };
    }

    // Direct distinctive phrase match (minimum 12 characters)
    if (
      queryTrimmed.length >= 12 &&
      (questionLower.includes(queryTrimmed) || queryTrimmed.includes(questionLower))
    ) {
      return { matchedFaq: normalizeFaqToEnglish(faq), score: 0.95 };
    }

    const faqTokens = questionLower
      .split(/\s+/)
      .map((t) => t.replace(/[.,?!]/g, ""))
      .filter((t) => t.length > 2 && !DOMAIN_STOP_WORDS.has(t));

    if (faqTokens.length === 0) continue;

    let matchCount = 0;
    for (const qTok of meaningfulTokens) {
      if (faqTokens.includes(qTok)) {
        matchCount++;
      }
    }

    // Must match at least 2 meaningful tokens or at least 65% of query tokens
    const score = matchCount / meaningfulTokens.length;
    if (matchCount >= 2 && score >= 0.65 && score > highestScore) {
      highestScore = score;
      bestFaq = faq;
    }
  }

  if (highestScore >= 0.65 && bestFaq) {
    return { matchedFaq: normalizeFaqToEnglish(bestFaq), score: highestScore };
  }

  return { score: 0 };
}
