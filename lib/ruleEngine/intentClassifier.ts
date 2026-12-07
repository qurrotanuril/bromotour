import { LivePackage, LiveDestination, LiveFaq } from "@/lib/travelAssistant";
import {
  ChatbotClassificationResult,
  ConversationContext,
  ExtractedEntities,
  SupportedLanguage,
} from "./types";
import { matchLiveFaq } from "./faqMatcher";

/**
 * Classify user intent deterministically using rule-based scoring and context
 */
export function classifyIntent(
  normalizedText: string,
  entities: ExtractedEntities,
  context: ConversationContext,
  language: SupportedLanguage,
  livePackages: LivePackage[],
  liveDestinations: LiveDestination[],
  liveFaqs: LiveFaq[]
): ChatbotClassificationResult {
  const text = normalizedText.toLowerCase().trim();

  // 1. Check for OUT OF SCOPE / Unrelated Topics first
  const outOfScopePatterns = [
    /\b(pr|tugas sekolah|homework|matematika|fisika|kimia|koding|coding|python|javascript|html|css|php|react)\b/,
    /\b(politik|pemilu|presiden|menteri|partai|perang|russia|ukraine|israel|gaza|senjata)\b/,
    /\b(resep masakan|cara memasak|resep kue|baking|goreng|nasi goreng|resep masakan)\b/,
    /\b(film|movie|anime|manga|drama korea|drakor|lagu|chord gitar|lirik lagu)\b/,
    /\b(cuaca di (paris|london|tokyo|jakarta|new york|america|australia))\b/,
    /\b(siapa namamu|who made you|siapa penciptamu|openai|chatgpt|deepseek|claude|gemini)\b/,
    /\b(helikopter|helicopter|jet ski|jetski|kapal pesiar|cruise ship|submarine|kapal selam|sewa pesawat|private jet|raja ampat)\b/,
  ];

  for (const pattern of outOfScopePatterns) {
    if (pattern.test(text)) {
      return {
        intent: "OUT_OF_SCOPE",
        confidence: 0.95,
        language,
        entities,
      };
    }
  }

  // Pure single-word unrelated queries or gibberish check
  const commonUnrelatedWords = [
    "halo siapa kamu", "kamu ai apa", "tes 123", "lorem ipsum",
    "bikin puisi", "buatkan cerpen", "tulis artikel tentang kopi", "translate to spanish"
  ];
  if (commonUnrelatedWords.some((w) => text === w || text.startsWith(w))) {
    return {
      intent: "OUT_OF_SCOPE",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // Check for unclear single characters, pure punctuation, pure numbers, or keyboard gibberish
  const isSingleChar = text.length === 1;
  const isPunctuationOnly = !/[a-zA-Z0-9]/.test(text);
  const isDigitsOnly = /^\d+$/.test(text);
  const isGibberish =
    /^(.)\1{3,}$/i.test(text) ||
    /^(asdfgh|qwerty|zxcvbn|lkjhgf)/i.test(text) ||
    /[bcdfghjklmnpqrstvwxyz]{5,}/i.test(text) ||
    (text.length >= 4 && !/[aeiouy]/i.test(text));

  if (isSingleChar) {
    return {
      intent: "AMBIGUOUS_CLARIFICATION",
      confidence: 0.99,
      language: "en",
      entities,
      clarificationPrompt: "Could you please provide a little more detail so I can help you?",
    };
  }

  if (isPunctuationOnly || (isDigitsOnly && !context.lastPackageId) || isGibberish) {
    return {
      intent: "AMBIGUOUS_CLARIFICATION",
      confidence: 0.99,
      language: "en",
      entities,
      clarificationPrompt: "Sorry, I couldn't quite understand that. Could you tell me a little more about what you'd like to know?",
    };
  }

  // Acknowledgement check (OK, thanks, etc.)
  const ackWords = ["ok", "okay", "oke", "sip", "baik", "siap", "noted", "thanks", "thank you", "terima kasih", "makasih"];
  const isOnlyAck = ackWords.some((a) => text === a || text === a + "!" || text === a + ".");
  if (isOnlyAck) {
    return {
      intent: "AMBIGUOUS_CLARIFICATION",
      confidence: 0.9,
      language: "en",
      entities,
      clarificationPrompt: "Great! Is there anything else you would like to know about Mount Bromo or our tour packages? I'm here to help.",
    };
  }

  // Isolated "Why?" check
  if (/^(why|kenapa|mengapa)[\s?!.]*$/i.test(text)) {
    if (!context.lastPackageId && !context.lastIntent) {
      return {
        intent: "AMBIGUOUS_CLARIFICATION",
        confidence: 0.9,
        language: "en",
        entities,
        clarificationPrompt: "Could you specify what you'd like to know more about? For instance, are you asking about Mount Bromo packing tips, 4WD jeep routes, or our tour packages?",
      };
    }
  }

  // 2. Greeting check (only if text is solely a greeting)
  const greetingWords = ["halo", "hello", "hi", "hai", "selamat pagi", "selamat siang", "selamat sore", "selamat malam", "good morning", "good afternoon", "hey"];
  const isOnlyGreeting = greetingWords.some((g) => text === g || text === g + "!" || text === g + "?");
  if (isOnlyGreeting) {
    return {
      intent: "GREETING",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // 2b. Language Correction / Complaint / Instruction (Section 6)
  const isLanguageCorrection =
    /(why still|why are you|why is it|kenapa masih|kok masih|use|speak|explain|tolong|pakai|ganti).*(indo|indonesian|bahasa indonesia|english|bahasa inggris)/i.test(text) ||
    /^(please explain in english|in english please|english please|speak english|speak in english|use english|use english please|can you speak english)[\s?!.]*$/i.test(text) ||
    /^(why still indo language|why still indo|why still indonesian)[\s?!.]*$/i.test(text) ||
    /^(kenapa masih bahasa indonesia|tolong bahasa inggris|pakai bahasa inggris)[\s?!.]*$/i.test(text);

  if (isLanguageCorrection) {
    return {
      intent: "CORRECTION_LANGUAGE",
      confidence: 0.99,
      language: "en",
      entities,
    };
  }

  // 2c. Weather Inquiry (Section 4 & 9)
  const isWeatherInquiry =
    /^(what is the weather|how is the weather|weather today|current weather|cuaca hari ini|perkiraan cuaca|suhu hari ini)[\s?!.]*$/i.test(text) ||
    ((text.includes("weather") || text.includes("cuaca")) &&
      (text.includes("today") || text.includes("hari ini") || text.includes("now") || text.includes("sekarang")));

  if (isWeatherInquiry) {
    return {
      intent: "WEATHER_INFO",
      confidence: 0.95,
      language: "en",
      entities,
    };
  }

  // 2d. General Knowledge: What is Mount Bromo
  const isWhatIsBromo =
    /^(what is|tell me about|explain|apa itu|apakah itu) (mount bromo|bromo|gunung bromo|tengger caldera)[\s?!.]*$/i.test(text) ||
    /^(what is bromo|apa itu bromo|what is mount bromo)[\s?!.]*$/i.test(text);

  if (isWhatIsBromo) {
    return {
      intent: "GENERAL_KNOWLEDGE_BROMO",
      confidence: 0.95,
      language: "en",
      entities,
    };
  }

  // 2e. General Knowledge: Sunrise & Sea of Sand
  const isBromoSunrise =
    /^(what is|tell me about|explain|apa itu) (the sea of sand|sea of sand|lautan pasir|penanjakan|bromo sunrise)[\s?!.]*$/i.test(text) ||
    /^(what time is bromo sunrise|jam berapa sunrise bromo)[\s?!.]*$/i.test(text);

  if (isBromoSunrise) {
    return {
      intent: "GENERAL_KNOWLEDGE_SUNRISE",
      confidence: 0.95,
      language: "en",
      entities,
    };
  }

  // 2f. General Knowledge: Location
  const isWhereIsBromo =
    /^(where is|where is located|dimana|lokasi|dimanakah) (mount bromo|bromo|gunung bromo)[\s\w]*$/i.test(text) ||
    text.includes("where is mount bromo") ||
    text.includes("where is bromo located");

  if (isWhereIsBromo) {
    return {
      intent: "GENERAL_KNOWLEDGE_LOCATION",
      confidence: 0.95,
      language: "en",
      entities,
    };
  }

  // 2g. Safety Info
  const isGeneralSafety =
    /^(is it safe to hike|is bromo safe|is it safe|safety of hiking|safety of visiting|apakah aman ke bromo)/i.test(text) &&
    !/(anak|child|children|kids|lansia|elderly|tua)/i.test(text);

  if (isGeneralSafety) {
    return {
      intent: "SAFETY_INFO",
      confidence: 0.95,
      language: "en",
      entities,
    };
  }

  // 2h. Direct Booking Inquiry
  const isDirectBooking =
    /^(can i book|how can i book|can we book|i want to book|mau booking|bisa booking|cara pesan|booking this tour)/i.test(text) ||
    text === "can i book this tour?" ||
    text === "can i book this tour";

  if (isDirectBooking) {
    return {
      intent: "BOOKING_PROCEDURE",
      confidence: 0.95,
      language: "en",
      entities,
    };
  }

  // 3. Contact Support / Speak to Admin / WhatsApp
  const contactKeywords = [
    "hubungi", "kontak", "nomor wa", "whatsapp", "wa admin", "admin", "customer service",
    "cs", "bicara dengan admin", "bicara dengan orang", "contact", "phone number",
    "call", "speak with agent", "human", "customer support", "telepon", "email"
  ];
  if (contactKeywords.some((kw) => text.includes(kw))) {
    return {
      intent: "CONTACT_SUPPORT",
      confidence: 0.95,
      language,
      entities,
    };
  }

  // 4. Custom Trip Inquiry
  if (
    entities.isCustomTrip ||
    text.includes("custom trip") ||
    text.includes("custom tour") ||
    text.includes("kustom trip") ||
    text.includes("atur perjalanan sendiri") ||
    text.includes("rute sendiri") ||
    text.includes("bisa buat itinerary sendiri") ||
    text.includes("custom package") ||
    text.includes("bikin trip sendiri")
  ) {
    return {
      intent: "CUSTOM_TRIP_INFO",
      confidence: 0.95,
      language,
      entities,
    };
  }

  // 5. Package Comparison
  const comparisonKeywords = ["compare", "bandingkan", "perbandingan", "beda", "bedanya", "perbedaan", "difference between", "which is better", "mana yang lebih"];
  if (
    comparisonKeywords.some((kw) => text.includes(kw)) ||
    (entities.packageIds.length >= 2 && (text.includes("dan") || text.includes("and") || text.includes("vs")))
  ) {
    return {
      intent: "PACKAGE_COMPARISON",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // 6. Booking Procedure
  const bookingKeywords = [
    "cara booking", "cara pesan", "bagaimana booking", "bagaimana pesan", "cara order",
    "cara reservasi", "how to book", "how do i book", "booking procedure", "how to reserve",
    "langkah pemesanan", "pesan paket", "pesan tour", "reservasi paket"
  ];
  if (bookingKeywords.some((kw) => text.includes(kw))) {
    return {
      intent: "BOOKING_PROCEDURE",
      confidence: 0.95,
      language,
      entities,
    };
  }

  // 7. Policies: Payment, Cancellation, Refund
  const policyKeywords = [
    "cara bayar", "metode pembayaran", "payment method", "rekening", "transfer bank",
    "kebijakan pembatalan", "cancellation policy", "refund", "bisa refund", "uang kembali",
    "reschedule", "ganti tanggal", "pembayaran"
  ];
  if (policyKeywords.some((kw) => text.includes(kw))) {
    return {
      intent: "POLICIES_INFO",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // 8. Schedule & Availability
  const scheduleKeywords = [
    "jadwal keberangkatan", "kapan berangkat", "tanggal keberangkatan", "open departure",
    "ketersediaan", "available slot", "slots left", "slot kosong", "ada kuota", "departure date", "schedule"
  ];
  if (scheduleKeywords.some((kw) => text.includes(kw))) {
    return {
      intent: "SCHEDULE_AVAILABILITY",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // 9. Facilities (Inclusions & Exclusions)
  const facilityKeywords = [
    "fasilitas", "termasuk", "tidak termasuk", "include", "included", "exclude", "excluded",
    "inclusions", "exclusions", "dapat apa saja", "fasilitas yang didapat", "dapet apa aja", "what is included"
  ];
  if (facilityKeywords.some((kw) => text.includes(kw))) {
    // If no package mentioned, check context
    if (entities.packageIds.length === 0 && context.lastPackageId) {
      entities.packageIds.push(context.lastPackageId);
    }

    if (entities.packageIds.length === 0) {
      return {
        intent: "AMBIGUOUS_CLARIFICATION",
        confidence: 0.85,
        language: "en",
        entities,
        clarificationPrompt:
          "Which tour package would you like to know the facilities for? You can mention the package name so I can provide the exact details.",
      };
    }

    return {
      intent: "PACKAGE_FACILITIES",
      confidence: 0.95,
      language,
      entities,
    };
  }

  // 10. Package Itinerary / Rundown
  const itineraryKeywords = [
    "itinerary", "rundown", "jadwal perjalanan", "jadwal trip", "agenda", "rute perjalanan",
    "susunan acara", "timeline", "itinerari", "day 1", "hari ke"
  ];
  if (itineraryKeywords.some((kw) => text.includes(kw))) {
    if (entities.packageIds.length === 0 && context.lastPackageId) {
      entities.packageIds.push(context.lastPackageId);
    }

    if (entities.packageIds.length === 0) {
      return {
        intent: "AMBIGUOUS_CLARIFICATION",
        confidence: 0.85,
        language: "en",
        entities,
        clarificationPrompt:
          "Which tour package would you like to view the itinerary for? You can mention the package name.",
      };
    }

    return {
      intent: "PACKAGE_ITINERARY",
      confidence: 0.95,
      language,
      entities,
    };
  }

  // 11. Package Duration
  const durationKeywords = [
    "durasi", "duration", "berapa lama", "how long", "how long does it take",
    "berapa jam", "berapa hari", "lama perjalanan", "how many days", "how many hours"
  ];
  if (durationKeywords.some((kw) => text.includes(kw))) {
    if (entities.packageIds.length === 0 && context.lastPackageId) {
      entities.packageIds.push(context.lastPackageId);
    }

    if (entities.packageIds.length === 0) {
      return {
        intent: "AMBIGUOUS_CLARIFICATION",
        confidence: 0.85,
        language: "en",
        entities,
        clarificationPrompt:
          "Which tour package would you like to know the duration of? You can mention the package name.",
      };
    }

    return {
      intent: "PACKAGE_DURATION",
      confidence: 0.95,
      language,
      entities,
    };
  }

  // 12. Package Price
  const priceKeywords = [
    "harga", "biaya", "tarif", "price", "pricing", "cost", "how much", "how much is",
    "berapa harganya", "berapa biayanya", "how much does it cost", "rate"
  ];
  const hasPriceKeyword = priceKeywords.some((kw) => text.includes(kw));

  if (hasPriceKeyword) {
    // If user specified a budget or requested a recommendation, prioritize recommendation
    if (entities.maxBudget || text.includes("rekomendasi") || text.includes("recommend") || text.includes("murah") || text.includes("budget")) {
      return {
        intent: "PACKAGE_RECOMMENDATION",
        confidence: 0.9,
        language,
        entities,
      };
    }

    // If package is specified in query
    if (entities.packageIds.length > 0) {
      return {
        intent: "PACKAGE_PRICE",
        confidence: 0.95,
        language,
        entities,
      };
    }

    // If context has lastPackageId
    if (context.lastPackageId) {
      entities.packageIds.push(context.lastPackageId);
      return {
        intent: "PACKAGE_PRICE",
        confidence: 0.9,
        language,
        entities,
      };
    }

    // Ambiguous price query with NO package mentioned and NO context
    // Prompt 9.A: "Misalnya customer hanya menulis “price” ketika ada beberapa paket."
    return {
      intent: "AMBIGUOUS_CLARIFICATION",
      confidence: 0.95,
      language: "en",
      entities,
      clarificationPrompt:
        "Which tour package would you like to know the price of? You can mention the package name so I can provide the correct information.",
    };
  }

  // 13. Package Recommendations by Budget, Duration, or Criteria
  const recommendationKeywords = [
    "rekomendasi", "recommend", "recommendation", "paket murah", "murah", "cheap",
    "budget", "anggaran", "terjangkau", "affordable", "saran", "suggest", "suggestion",
    "paling cocok", "best for", "pemula", "keluarga", "family"
  ];
  if (
    entities.maxBudget !== undefined ||
    recommendationKeywords.some((kw) => text.includes(kw))
  ) {
    return {
      intent: "PACKAGE_RECOMMENDATION",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // 14. List All Packages / Catalog
  const catalogKeywords = [
    "daftar paket", "paket apa saja", "paket wisata", "lihat paket", "semua paket",
    "list packages", "available packages", "show packages", "all tours", "tour catalog",
    "pilihan paket", "apa saja paketnya", "katalog", "paket", "what packages", "what tours",
    "what do you offer", "packages do you offer", "tour packages", "packages", "tours",
    "our packages", "your packages", "available tours", "what package"
  ];
  if (
    catalogKeywords.some((kw) => text === kw || text.includes(kw)) &&
    entities.packageIds.length === 0
  ) {
    return {
      intent: "LIST_PACKAGES",
      confidence: 0.9,
      language,
      entities,
    };
  }

  // 15. Check FAQ Matching
  const faqMatch = matchLiveFaq(text, liveFaqs);
  if (faqMatch.matchedFaq && faqMatch.score >= 0.45) {
    return {
      intent: "FAQ_QUESTION",
      confidence: faqMatch.score,
      language,
      entities,
      matchedFaq: faqMatch.matchedFaq,
    };
  }

  // 16. Destination Inquiry
  if (entities.destinationSlugs.length > 0) {
    return {
      intent: "DESTINATION_INFO",
      confidence: 0.85,
      language,
      entities,
    };
  }

  // 17. Single Package mention without explicit intent (e.g., "Midnight Bromo Sunrise")
  if (entities.packageIds.length === 1) {
    return {
      intent: "PACKAGE_PRICE",
      confidence: 0.8,
      language,
      entities,
    };
  }

  // 18. General fallback: if contains tour-related words, ask clarification
  const generalTravelKeywords = [
    "bromo", "kawah", "gunung", "malang", "surabaya", "probolinggo", "trip", "tour", "travel", "jalan", "liburan", "vacation"
  ];
  if (generalTravelKeywords.some((kw) => text.includes(kw))) {
    return {
      intent: "AMBIGUOUS_CLARIFICATION",
      confidence: 0.7,
      language: "en",
      entities,
      clarificationPrompt:
        "Your question related to Mount Bromo Trip services is a bit broad. You can ask about our tour package catalog, prices, duration, facilities, destinations, or get recommendations based on your budget.",
    };
  }

  // 19. Out of Scope fallback
  return {
    intent: "OUT_OF_SCOPE",
    confidence: 0.95,
    language,
    entities,
  };
}
