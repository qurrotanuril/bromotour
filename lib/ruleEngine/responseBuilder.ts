import { LivePackage, LiveDestination, LiveFaq } from "@/lib/travelAssistant";
import { formatCurrency } from "@/lib/utils";
import { getAdminWhatsAppNumber, getWhatsAppLink, WhatsAppTemplates } from "@/lib/whatsapp";
import { normalizeFaqToEnglish } from "@/lib/ai/chatbot/normalization";
import {
  ChatbotClassificationResult,
  ChatbotResponse,
  ConversationContext,
} from "./types";

/**
 * Builds deterministic, accurate, database-grounded responses in English.
 * All customer-facing messages and suggested prompts are strictly in English.
 */
export function buildChatbotResponse(
  classification: ChatbotClassificationResult,
  previousContext: ConversationContext,
  livePackages: LivePackage[],
  liveDestinations: LiveDestination[],
  _liveFaqs: LiveFaq[]
): ChatbotResponse {
  const { intent, entities, matchedFaq, clarificationPrompt } = classification;
  const adminPhone = getAdminWhatsAppNumber();

  // Helper to get package by ID or slug
  const getPackage = (idOrSlug?: string): LivePackage | undefined => {
    if (!idOrSlug) return undefined;
    return livePackages.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  };

  // Base context to retain (always enforce English for assistant dialogue)
  const newContext: ConversationContext = {
    ...previousContext,
    language: "en",
    lastIntent: intent,
  };

  // 1. OUT OF SCOPE
  if (intent === "OUT_OF_SCOPE") {
    const waLink = getWhatsAppLink(WhatsAppTemplates.generalInquiry("General Tour Assistance"));
    const message = `I'm here to help with Mount Ijen tours, destinations, travel information, and Ijen Tour services. Could you ask me something related to your trip? You can also [contact our team through WhatsApp](${waLink}) if you need further assistance.`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View tour packages", "How much is Blue Fire tour?", "How to book a trip"],
    };
  }

  // 2. AMBIGUOUS CLARIFICATION
  if (intent === "AMBIGUOUS_CLARIFICATION") {
    const isNaturalFallback =
      clarificationPrompt &&
      (clarificationPrompt.includes("couldn't quite understand that") ||
        clarificationPrompt.includes("provide a little more detail") ||
        clarificationPrompt.includes("anything else you would like to know") ||
        clarificationPrompt.includes("specify what you'd like to know more about"));

    if (isNaturalFallback) {
      return {
        success: true,
        message: clarificationPrompt,
        context: newContext,
        suggestedPrompts: ["View tour packages", "Tour prices", "Can you recommend a tour?"],
      };
    }

    const defaultClarification =
      "Which tour package would you like to know the price of? You can mention the package name so I can provide the correct information.";

    const packageOptions = livePackages.slice(0, 4).map((p) => `• **${p.title}**`).join("\n");
    const fullMessage = `${clarificationPrompt || defaultClarification}\n\nOur available tour packages:\n${packageOptions}`;

    return {
      success: true,
      message: fullMessage,
      context: newContext,
      suggestedPrompts: livePackages.slice(0, 3).map((p) => p.title),
    };
  }

  // 3. GREETING
  if (intent === "GREETING") {
    const message = `Hello! Welcome to **Ijen Tour**. How can I help you with your Mount Ijen trip today?`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View tour packages", "Blue Fire tour price", "Can you recommend a tour?"],
    };
  }

  // 3b. CORRECTION_LANGUAGE
  if (intent === "CORRECTION_LANGUAGE") {
    const message =
      "Sorry about that. I'll provide all responses in English. Mount Ijen is a volcanic complex in East Java, Indonesia, known for its acidic crater lake and blue fire phenomenon. How can I help you with your Mount Ijen trip today?";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View tour packages", "How much is Blue Fire tour?", "Can you recommend a tour?"],
    };
  }

  // 3c. WEATHER_INFO
  if (intent === "WEATHER_INFO") {
    const message =
      "As an AI travel assistant, I do not have integration with real-time live weather station sensors today. However, typical weather at Mount Ijen features cool night temperatures between 8°C and 12°C, often dropping lower with summit winds. The dry season (April to October) generally offers clear skies, while the rainy season (November to March) can cause slippery trails and heavier fog. For live summit conditions and daily hiking advisories today, we recommend checking local forecasts or reaching out to our Ijen Tour coordinators on WhatsApp.";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["What should I bring?", "View tour packages", "Contact WhatsApp support"],
    };
  }

  // 3d. GENERAL_KNOWLEDGE_IJEN
  if (intent === "GENERAL_KNOWLEDGE_IJEN") {
    const message =
      "Mount Ijen (Kawah Ijen) is an active stratovolcano complex located in East Java, Indonesia, rising to an elevation of 2,769 meters above sea level. It is world-renowned for its striking turquoise acidic crater lake—the largest highly acidic lake in the world—and the rare, mesmerizing electric Blue Fire phenomenon visible inside the crater at night. Mount Ijen is also famous for its traditional sulfur miners who hand-carry heavy sulfur blocks up the steep crater rim daily.";

    return {
      success: true,
      message,
      recommendedPackages: livePackages.slice(0, 2),
      context: newContext,
      suggestedPrompts: ["Where is Mount Ijen located?", "What is Blue Fire?", "View tour packages"],
    };
  }

  // 3e. GENERAL_KNOWLEDGE_BLUE_FIRE
  if (intent === "GENERAL_KNOWLEDGE_BLUE_FIRE") {
    const message =
      "The electric Blue Fire of Mount Ijen is an extraordinary natural wonder caused by high-pressure sulfuric gases emerging from deep volcanic vents at temperatures up to 600°C. When these concentrated gases come into contact with oxygen in the atmosphere at night, they ignite and burn with an intense, electric-blue flame reaching up to 5 meters high. Visible only in total darkness between 02:00 AM and 04:30 AM, Kawah Ijen is one of only two places on Earth where this phenomenon can be consistently observed.";

    const blueFirePkg = livePackages.find((p) => p.slug.includes("midnight") || p.slug.includes("blue-fire"));

    return {
      success: true,
      message,
      recommendedPackages: blueFirePkg ? [blueFirePkg] : livePackages.slice(0, 2),
      context: newContext,
      suggestedPrompts: ["How much is the Blue Fire tour?", "Is it safe to hike Ijen?", "View tour packages"],
    };
  }

  // 3f. GENERAL_KNOWLEDGE_LOCATION
  if (intent === "GENERAL_KNOWLEDGE_LOCATION") {
    const message =
      "Mount Ijen is located in East Java, Indonesia, situated along the geographical border between Banyuwangi Regency and Bondowoso Regency. The standard trekking basecamp and park entrance is Paltuding, situated approximately 1.5 to 2 hours' drive from Banyuwangi city center and the Ketapang Ferry Port (the main crossing point from Bali).";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["What packages do you offer?", "How much is the Blue Fire tour?", "What is Ijen?"],
    };
  }

  // 3g. SAFETY_INFO
  if (intent === "SAFETY_INFO") {
    const message =
      "Hiking Mount Ijen is a moderate to challenging 3.0 to 3.5 km trek taking approximately 1.5 to 2.5 hours at a steady pace, featuring steep dirt inclines of up to 35 degrees. While safe for individuals with normal physical fitness, it requires essential precautions due to cold night temperatures (8-12°C) and toxic sulfur dioxide (SO2) volcanic gases near the crater rim. Certified respirator gas masks are mandatory. Hikers are officially required to obtain a medical health certificate before climbing, and the trek is not recommended for individuals with severe asthma, heart conditions, respiratory ailments, or pregnant women. For children or elderly travelers, local licensed 'Trolley Taxis' (troli tambang) are available at Paltuding Basecamp.";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["What should I bring?", "What packages do you offer?", "Contact WhatsApp support"],
    };
  }

  // 4. CONTACT SUPPORT
  if (intent === "CONTACT_SUPPORT") {
    const waLink = getWhatsAppLink(WhatsAppTemplates.generalInquiry("General Tour Assistance"));
    const message =
      `You can directly reach the official Ijen Tour coordination team through our official channels:\n\n` +
      `• 📱 **Official WhatsApp**: [Chat on WhatsApp (+${adminPhone})](${waLink})\n` +
      `• ✉️ **Email Support**: info@ijentour.com\n` +
      `• 📍 **Basecamp Location**: Banyuwangi, East Java, Indonesia\n\n` +
      `Our coordinators are ready to help with custom itineraries, hiking permits, and group bookings.`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View all packages", "How to book", "Recommend a tour"],
    };
  }

  // 5. LIST PACKAGES
  if (intent === "LIST_PACKAGES") {
    if (livePackages.length === 0) {
      const message = `There are currently no active tour packages available in our system. Please contact our team via WhatsApp for upcoming departures.`;
      return { success: true, message, context: newContext };
    }

    let message = `Here are our current **${livePackages.length} official Ijen Tour packages** available in our catalog:\n\n`;

    livePackages.forEach((pkg, idx) => {
      message += `${idx + 1}. **[${pkg.title}](/packages/${pkg.id})**\n`;
      message += `   • **Price**: ${pkg.price} / person\n`;
      message += `   • **Duration**: ${pkg.duration}\n`;
      message += `   • **Difficulty**: ${pkg.difficulty}\n\n`;
    });

    message += `Feel free to ask for specific pricing, inclusions, or itineraries for any of these tours!`;

    return {
      success: true,
      message,
      recommendedPackages: livePackages.slice(0, 3),
      context: newContext,
      suggestedPrompts: livePackages.slice(0, 3).map((p) => p.title),
    };
  }

  // 6. PACKAGE PRICE
  if (intent === "PACKAGE_PRICE") {
    const targetId = entities.packageIds[0] || previousContext.lastPackageId;
    const pkg = getPackage(targetId) || livePackages[0];

    if (!pkg) {
      const message = `Price information for this package is not currently available in our system. Please contact our official team via WhatsApp at +${adminPhone}.`;
      return { success: true, message, context: newContext };
    }

    newContext.lastPackageId = pkg.id;
    newContext.lastPackageName = pkg.title;

    let message = `The official price for **[${pkg.title}](/packages/${pkg.id})** is **${pkg.price}** (${formatCurrency(
      pkg.basePrice
    )}) per person.\n\n`;

    if (pkg.groupDiscountPercent > 0) {
      message += `• 🎁 **Group Discount**: Up to ${pkg.groupDiscountPercent}% off for groups above ${pkg.minParticipants} travelers.\n`;
    }

    message +=
      `• ⏱ **Duration**: ${pkg.duration}\n` +
      `• 📍 **Meeting Point**: ${pkg.meetingPoint || "Banyuwangi Area"}\n\n` +
      `Would you like to proceed with a booking? Our team can assist you through WhatsApp, or you can ask about what's included or view the itinerary.`;

    return {
      success: true,
      message,
      recommendedPackages: [pkg],
      context: newContext,
      suggestedPrompts: [
        `What is included in ${pkg.title}?`,
        `Itinerary for ${pkg.title}`,
        "How to book this tour",
      ],
    };
  }

  // 7. PACKAGE DURATION
  if (intent === "PACKAGE_DURATION") {
    const targetId = entities.packageIds[0] || previousContext.lastPackageId;
    const pkg = getPackage(targetId) || livePackages[0];

    if (!pkg) {
      const message = `Duration information for this package is not currently available. Please contact our team at +${adminPhone}.`;
      return { success: true, message, context: newContext };
    }

    newContext.lastPackageId = pkg.id;
    newContext.lastPackageName = pkg.title;

    const message =
      `The duration for **[${pkg.title}](/packages/${pkg.id})** is **${pkg.duration}** (${pkg.durationDays} Day(s), ${pkg.durationNights} Night(s)).\n\n` +
      `• ⏰ **Departure Time**: ${pkg.departureTime || "00:00 WIB (Midnight)"}\n` +
      `• 📍 **Meeting Point**: ${pkg.meetingPoint || "Banyuwangi Area"}\n` +
      `• 🏔 **Trekking Difficulty**: ${pkg.difficulty}\n` +
      `• 💰 **Price**: ${pkg.price}`;

    return {
      success: true,
      message,
      recommendedPackages: [pkg],
      context: newContext,
      suggestedPrompts: [
        `How much is ${pkg.title}?`,
        `What is included in ${pkg.title}?`,
        "How to book",
      ],
    };
  }

  // 8. PACKAGE FACILITIES (Inclusions & Exclusions)
  if (intent === "PACKAGE_FACILITIES") {
    const targetId = entities.packageIds[0] || previousContext.lastPackageId;
    const pkg = getPackage(targetId) || livePackages[0];

    if (!pkg) {
      const message = `Facilities data for this package is not currently available. Please contact our team at +${adminPhone}.`;
      return { success: true, message, context: newContext };
    }

    newContext.lastPackageId = pkg.id;
    newContext.lastPackageName = pkg.title;

    let message =
      `Here are the official inclusions and exclusions for **[${pkg.title}](/packages/${pkg.id})**:\n\n` +
      `✅ **Included Facilities**:\n`;

    if (pkg.included.length > 0) {
      pkg.included.forEach((inc) => {
        message += `• ${inc}\n`;
      });
    } else {
      message += `• Transport, entrance tickets, and certified guide.\n`;
    }

    message += `\n❌ **Not Included (Excluded)**:\n`;
    if (pkg.excluded.length > 0) {
      pkg.excluded.forEach((exc) => {
        message += `• ${exc}\n`;
      });
    } else {
      message += `• Personal expenses, meals outside itinerary, and tips.\n`;
    }

    return {
      success: true,
      message,
      recommendedPackages: [pkg],
      context: newContext,
      suggestedPrompts: [
        `How much is ${pkg.title}?`,
        `Itinerary for ${pkg.title}`,
        "How to book this tour",
      ],
    };
  }

  // 9. PACKAGE ITINERARY
  if (intent === "PACKAGE_ITINERARY") {
    const targetId = entities.packageIds[0] || previousContext.lastPackageId;
    const pkg = getPackage(targetId) || livePackages[0];

    if (!pkg) {
      const message = `The itinerary for this package is not currently available. Please contact our coordinator at +${adminPhone}.`;
      return { success: true, message, context: newContext };
    }

    newContext.lastPackageId = pkg.id;
    newContext.lastPackageName = pkg.title;

    let message = `Here is the official travel itinerary for **[${pkg.title}](/packages/${pkg.id})** (${pkg.duration}):\n\n`;

    if (pkg.itinerary && pkg.itinerary.length > 0) {
      pkg.itinerary.forEach((item) => {
        message += `📍 **${item.day}: ${item.title}**\n${item.desc}\n\n`;
      });
    } else {
      message +=
        `• **00:00 AM**: Midnight pickup from your hotel/station in Banyuwangi to Paltuding Basecamp.\n` +
        `• **02:00 AM**: Begin the 3 km guided trek to the crater rim with our certified local guide.\n` +
        `• **03:30 AM**: Witness the rare electric Blue Fire phenomenon and traditional sulfur miners.\n` +
        `• **05:30 AM**: Enjoy the breathtaking sunrise over the turquoise acid crater lake.\n` +
        `• **07:30 AM**: Trek back down to Paltuding and return transfer to Banyuwangi.\n\n`;
    }

    message += `You can view the full details on the [Package Page](/packages/${pkg.id}).`;

    return {
      success: true,
      message,
      recommendedPackages: [pkg],
      context: newContext,
      suggestedPrompts: [
        `How much is ${pkg.title}?`,
        `Facilities included`,
        "How to book this tour",
      ],
    };
  }

  // 10. PACKAGE COMPARISON
  if (intent === "PACKAGE_COMPARISON") {
    let pkgsToCompare: LivePackage[] = [];

    if (entities.packageIds.length >= 2) {
      pkgsToCompare = entities.packageIds
        .map((id) => getPackage(id))
        .filter((p): p is LivePackage => !!p);
    }

    if (pkgsToCompare.length < 2) {
      pkgsToCompare = livePackages.slice(0, 2);
    }

    let message = `Here is a side-by-side comparison between **${pkgsToCompare[0].title}** and **${pkgsToCompare[1].title}**:\n\n`;

    pkgsToCompare.forEach((pkg, idx) => {
      message += `### ${idx + 1}. [${pkg.title}](/packages/${pkg.id})\n`;
      message += `• **Price**: ${pkg.price} / person\n`;
      message += `• **Duration**: ${pkg.duration}\n`;
      message += `• **Difficulty**: ${pkg.difficulty}\n`;
      message += `• **Category**: ${pkg.category}\n`;
      message += `• **Meeting Point**: ${pkg.meetingPoint || "Banyuwangi"}\n\n`;
    });

    message += `Click the comparison button below to inspect the full side-by-side feature matrix!`;

    return {
      success: true,
      message,
      comparisonPackages: pkgsToCompare,
      recommendedPackages: pkgsToCompare,
      context: newContext,
      suggestedPrompts: [
        `Book ${pkgsToCompare[0].title}`,
        `Book ${pkgsToCompare[1].title}`,
        "Find tour within budget",
      ],
    };
  }

  // 11. PACKAGE RECOMMENDATIONS (Budget / Duration / Destination)
  if (intent === "PACKAGE_RECOMMENDATION") {
    const maxBudget = entities.maxBudget;
    const durationDays = entities.durationDays;
    const destSlug = entities.destinationSlugs[0];

    // Filter active packages deterministically
    let filtered = [...livePackages];

    // Strictly enforce budget if provided
    if (maxBudget && maxBudget > 0) {
      filtered = filtered.filter((p) => p.basePrice <= maxBudget);
    }

    // Filter duration
    if (durationDays && durationDays > 0) {
      filtered = filtered.filter((p) => p.durationDays === durationDays);
    }

    // Filter destination
    if (destSlug) {
      filtered = filtered.filter((p) => {
        const text = `${p.title} ${p.slug} ${p.highlights.join(" ")}`.toLowerCase();
        return text.includes(destSlug.replace("-", " "));
      });
    }

    // If budget specified and NO package matches
    if (maxBudget && filtered.length === 0) {
      const minPricePkg = [...livePackages].sort((a, b) => a.basePrice - b.basePrice)[0];
      const minPriceStr = minPricePkg ? minPricePkg.price : "IDR 650,000";

      const message =
        `No standard tour package is currently listed under **IDR ${maxBudget.toLocaleString("en-US")}** per person.\n\n` +
        `Our most affordable tour package is **[${minPricePkg?.title || "Kawah Wurung & Djawatan"}](${minPricePkg ? `/packages/${minPricePkg.id}` : "/packages"})** starting from **${minPriceStr}**.\n\n` +
        `You can also tailor your own trip using our interactive [Custom Trip Builder](/custom-package) or [chat with our coordinators on WhatsApp (+${adminPhone})](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Budget Consultation"))}).`;

      return {
        success: true,
        message,
        recommendedPackages: minPricePkg ? [minPricePkg] : [],
        context: newContext,
        suggestedPrompts: [
          "View all tour packages",
          "Custom Trip Builder",
          "Contact WhatsApp support",
        ],
      };
    }

    // Limit to max 3 recommendations
    const topResults = filtered.slice(0, 3);

    let message = maxBudget
      ? `Here are our recommended tour packages matching your stated budget (under **IDR ${maxBudget.toLocaleString("en-US")}**):\n\n`
      : `Here are our top recommended tour packages for your journey:\n\n`;

    topResults.forEach((pkg, idx) => {
      message += `${idx + 1}. **[${pkg.title}](/packages/${pkg.id})**\n`;
      message += `   • **Price**: ${pkg.price} / person\n`;
      message += `   • **Duration**: ${pkg.duration}\n`;
      message += `   • **Difficulty**: ${pkg.difficulty}\n\n`;
    });

    message += `Would you like to proceed with a booking? Our team can assist you through WhatsApp, or you can click any package above for full details.`;

    return {
      success: true,
      message,
      recommendedPackages: topResults,
      context: newContext,
      suggestedPrompts: topResults.map((p) => p.title),
    };
  }

  // 12. DESTINATION INFO
  if (intent === "DESTINATION_INFO") {
    const slug = entities.destinationSlugs[0];
    const destination = liveDestinations.find((d) => d.slug === slug) || liveDestinations[0];

    if (!destination) {
      const message = `Information about this destination is not currently available in our system. Please contact our team for destination advice.`;
      return { success: true, message, context: newContext };
    }

    // Find packages that match this destination
    const matchingPackages = livePackages.filter((p) => {
      const text = `${p.title} ${p.highlights.join(" ")} ${p.slug}`.toLowerCase();
      return text.includes(destination.name.toLowerCase()) || text.includes(destination.slug.replace("-", " "));
    });

    let message =
      `### 📍 **${destination.name}**\n\n` +
      `${destination.description}\n\n` +
      (destination.tag ? `• **Category**: ${destination.tag}\n\n` : "");

    if (matchingPackages.length > 0) {
      message += `Tour packages that include **${destination.name}**:\n`;

      matchingPackages.slice(0, 3).forEach((pkg) => {
        message += `• **[${pkg.title}](/packages/${pkg.id})** — ${pkg.price} (${pkg.duration})\n`;
      });
    }

    return {
      success: true,
      message,
      recommendedPackages: matchingPackages.slice(0, 3),
      context: newContext,
      suggestedPrompts: matchingPackages.slice(0, 3).map((p) => p.title),
    };
  }

  // 13. CUSTOM TRIP INFO
  if (intent === "CUSTOM_TRIP_INFO") {
    const message =
      `### 🧭 **Custom Trip Services — Ijen Tour**\n\n` +
      `We offer flexible **Custom Private Trips** allowing you to design your own itinerary, destinations, and logistics:\n\n` +
      `• 📍 **Select Destinations**: Mount Ijen (Blue Fire), Baluran National Park, De Djawatan Forest, Kawah Wurung, and Red Island.\n` +
      `• 🚗 **Private Transport**: Comfortable MPVs, Toyota HiAce for groups, or 4WD Jeeps.\n` +
      `• 🧭 **Guides & Porters**: Certified English-speaking guides and licensed porters.\n` +
      `• 🎒 **Gear & Add-ons**: Respirator gas masks, headlamps, warm jackets, and trolley taxis.\n\n` +
      `Visit our interactive [Custom Trip Builder](/custom-package) to build your plan, or [consult via WhatsApp](${getWhatsAppLink(WhatsAppTemplates.customTourRequest())})!`;

    return {
      success: true,
      message,
      customTrip: {
        isCustomTrip: true,
        targetUrl: "/custom-package",
        formattedSummary: "Custom trip builder available on /custom-package",
      },
      context: newContext,
      suggestedPrompts: ["Open Custom Trip Builder", "View regular packages", "Chat on WhatsApp"],
    };
  }

  // 14. BOOKING PROCEDURE
  if (intent === "BOOKING_PROCEDURE") {
    const message =
      `### 📋 **How to Book a Tour with Ijen Tour**:\n\n` +
      `1. **Select a Package**: Browse our verified [Tour Packages](/packages) and select the experience you want.\n` +
      `2. **Choose Date & Group Size**: Click **'Book This Tour'**, select your departure date, and specify the number of travelers.\n` +
      `3. **Fill Reservation Details**: Enter your name, WhatsApp number, and hotel pickup location in Banyuwangi.\n` +
      `4. **Receive Booking Code**: You will receive an official booking code (e.g. *IJN-2026xxxx*).\n` +
      `5. **WhatsApp Confirmation**: Our coordinator will connect with you on WhatsApp to confirm climbing permits and payment details.\n\n` +
      `Would you like to proceed with a booking? Our team can assist you through WhatsApp: [Contact Coordinator (+${adminPhone})](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Booking Assistance"))}).`;

    return {
      success: true,
      message,
      recommendedPackages: livePackages.slice(0, 3),
      context: newContext,
      suggestedPrompts: ["View tour packages", "Payment methods", "Contact WhatsApp support"],
    };
  }

  // 15. POLICIES INFO (Payment, Cancellation, Refund)
  if (intent === "POLICIES_INFO") {
    const message =
      `### 💳 **Payment & Cancellation Policies — Ijen Tour**:\n\n` +
      `• 🏦 **Payment Methods**: Bank transfer (BCA, Mandiri, BRI) or verified payment links provided by our coordinator upon confirmation.\n` +
      `• 🔄 **Reschedule & Cancellation**: Free date rescheduling up to 48 hours before departure, subject to BKSDA climbing permit availability.\n` +
      `• ⚠️ **Force Majeure / Volcanic Closures**: If Mount Ijen is officially closed by PVMBG/BKSDA authorities due to volcanic alerts or extreme weather, you will be offered a 100% free reschedule or refund per official terms.\n\n` +
      `For invoice or policy confirmation, please [contact our official coordinator](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Payment and Policy Questions"))}).`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["How to book a tour", "View tour packages", "Chat on WhatsApp"],
    };
  }

  // 16. SCHEDULE AVAILABILITY
  if (intent === "SCHEDULE_AVAILABILITY") {
    const scheduledPkgs = livePackages.filter((p) => p.schedules && p.schedules.length > 0);

    let message = "";
    if (scheduledPkgs.length === 0) {
      message = `Regular departures run daily throughout the year. To verify available climbing slots for your specific dates, please [contact our coordinator on WhatsApp (+${adminPhone})](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Schedule Availability"))}).`;
    } else {
      message = `Here are the upcoming open departure dates recorded in our database:\n\n`;

      scheduledPkgs.slice(0, 3).forEach((pkg) => {
        message += `• **[${pkg.title}](/packages/${pkg.id})**:\n`;
        pkg.schedules.slice(0, 2).forEach((sch) => {
          message += `  - Date: **${sch.departureDate}** (${sch.availableSlots} slot(s) remaining)\n`;
        });
        message += `\n`;
      });

      message += `Private tours can also be scheduled on your custom preferred dates.`;
    }

    return {
      success: true,
      message,
      recommendedPackages: scheduledPkgs.slice(0, 3),
      context: newContext,
      suggestedPrompts: ["How to book a tour", "Check tour prices", "Chat on WhatsApp"],
    };
  }

  // 17. FAQ QUESTION (Matched from database)
  if (intent === "FAQ_QUESTION" && matchedFaq) {
    const normalizedFaq = normalizeFaqToEnglish(matchedFaq);
    let message = `### ❓ ${normalizedFaq.question}\n\n${normalizedFaq.answer}\n\n`;
    message += `This information is sourced directly from the official Ijen Tour guide. Would you like to know anything else?`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View all tour packages", "How much is Blue Fire tour?", "Contact WhatsApp support"],
    };
  }

  // Fallback if unexpected intent
  const fallbackMessage = `Sorry, I couldn't find that information in our current website data. Would you like to contact our team through WhatsApp for further assistance? [Contact our official team on WhatsApp (+${adminPhone})](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("General Tour Assistance"))})`;

  return {
    success: true,
    message: fallbackMessage,
    context: newContext,
    suggestedPrompts: ["View tour packages", "Tour prices", "Can you recommend a tour?"],
  };
}
