import { OFFICIAL_EMAIL } from "@/lib/constants";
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
    const message = `I'm here to help with Mount Bromo tours, destinations, travel information, and Mount Bromo Trip services. Could you ask me something related to your trip? You can also [contact our team through WhatsApp](${waLink}) if you need further assistance.`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View tour packages", "How much is a Bromo sunrise tour?", "How to submit a trip inquiry"],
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
    const message = `Hello! Welcome to **Mount Bromo Trip**. How can I help you with your Mount Bromo trip today?`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View tour packages", "Bromo sunrise tour price", "Can you recommend a tour?"],
    };
  }

  // 3b. CORRECTION_LANGUAGE
  if (intent === "CORRECTION_LANGUAGE") {
    const message =
      "Sorry about that. I'll provide all responses in English. Mount Bromo is an iconic active volcano in East Java's Tengger Caldera, known for golden sunrises, 4WD Sea of Sand routes, and sweeping viewpoints. How can I help you with your Mount Bromo trip today?";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View tour packages", "How much is a Bromo sunrise tour?", "Can you recommend a tour?"],
    };
  }

  // 3c. WEATHER_INFO
  if (intent === "WEATHER_INFO") {
    const message =
      "As an AI travel assistant, I do not have integration with real-time live weather station sensors today. However, typical pre-dawn weather at Mount Bromo viewpoints drops to chilly temperatures between 4°C and 10°C. The dry season (April to October) generally offers clearer sunrise skies, while the rainy season (November to March) brings mist and occasional rain. For live morning conditions today, we recommend checking local forecasts or reaching out to our Mount Bromo Trip coordinators on WhatsApp.";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["What should I bring?", "View tour packages", "Contact WhatsApp support"],
    };
  }

  // 3d. GENERAL_KNOWLEDGE_BROMO (Mount Bromo overview)
  if (intent === "GENERAL_KNOWLEDGE_BROMO") {
    const message =
      "Mount Bromo is an iconic active stratovolcano standing at 2,329 meters above sea level inside the dramatic Tengger Caldera of Bromo Tengger Semeru National Park, East Java. Famous for its golden sunrise panoramas above a sea of clouds, classic 4WD Land Cruiser jeep tracks across the Sea of Sand, emerald Savanna hills, and accessible crater rim staircase, it is one of Indonesia's most unforgettable volcanic landscapes.";

    return {
      success: true,
      message,
      recommendedPackages: livePackages.slice(0, 2),
      context: newContext,
      suggestedPrompts: ["Where is Mount Bromo located?", "How is the sunrise schedule?", "View tour packages"],
    };
  }

  // 3e. GENERAL_KNOWLEDGE_SUNRISE (Sunrise & Sea of Sand highlights)
  if (intent === "GENERAL_KNOWLEDGE_SUNRISE") {
    const message =
      "Mount Bromo sunrise typically reaches peak golden light between 05:15 AM and 05:45 AM from elevated viewpoints like Mount Penanjakan and King Kong Hill. After sunrise, 4WD jeeps descend into the vast Sea of Sand surrounding the smoking crater rim before continuing toward Whispering Sands and the emerald Savanna hills.";

    const sunrisePkg = livePackages.find((p) => p.slug.includes("midnight") || p.slug.includes("sunrise"));

    return {
      success: true,
      message,
      recommendedPackages: sunrisePkg ? [sunrisePkg] : livePackages.slice(0, 2),
      context: newContext,
      suggestedPrompts: ["How much is a Bromo sunrise tour?", "Is Bromo safe for families?", "View tour packages"],
    };
  }

  // 3f. GENERAL_KNOWLEDGE_LOCATION
  if (intent === "GENERAL_KNOWLEDGE_LOCATION") {
    const message =
      "Mount Bromo is located in Bromo Tengger Semeru National Park, East Java, Indonesia, spanning Probolinggo, Pasuruan, Malang, and Lumajang regencies. Visitors commonly depart from Surabaya (~3-3.5 hours), Malang (~2.5-3 hours), or nearby Cemoro Lawang village at the caldera rim.";

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["What packages do you offer?", "How much is a Bromo sunrise tour?", "What is Mount Bromo?"],
    };
  }

  // 3g. SAFETY_INFO
  if (intent === "SAFETY_INFO") {
    const message =
      "Visiting Mount Bromo is generally safe and accessible for most travelers because 4WD jeeps handle the steep mountain roads and volcanic Sea of Sand. The main walk involves roughly 1.5 km on flat sand (with optional local horses) plus ~250 concrete stairs with railings to the crater rim. Because pre-dawn temperatures dip to 4-10°C and volcanic dust can blow across the sand, bring a warm jacket, closed shoes, and a dust mask/scarf, and always follow TNBTS park safety barriers.";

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
      `You can directly reach the Mount Bromo Trip coordination team through our available channels:\n\n` +
      `• 📱 **Official WhatsApp**: [Chat on WhatsApp (+${adminPhone})](${waLink})\n` +
      `• ✉️ **Email Support**: ${OFFICIAL_EMAIL}\n` +
      `• 📍 **Operating Area**: Malang, Surabaya & Probolinggo, East Java, Indonesia\n\n` +
      `Our coordinators are ready to help with custom itineraries, 4WD jeep availability, and group inquiries.`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View all packages", "How to inquire", "Recommend a tour"],
    };
  }

  // 5. LIST PACKAGES
  if (intent === "LIST_PACKAGES") {
    if (livePackages.length === 0) {
      const message = `There are currently no active tour packages published on the website. Please contact our team via WhatsApp for custom Mount Bromo trip arrangements.`;
      return { success: true, message, context: newContext };
    }

    let message = `Here are our current **${livePackages.length} active Mount Bromo Trip packages** available in our catalog:\n\n`;

    livePackages.forEach((pkg, idx) => {
      message += `${idx + 1}. **[${pkg.title}](/packages/${pkg.id})**\n`;
      if (pkg.price) message += `   • **Price**: ${pkg.price} / person\n`;
      if (pkg.duration) message += `   • **Duration**: ${pkg.duration}\n`;
      if (pkg.difficulty) message += `   • **Difficulty**: ${pkg.difficulty}\n`;
      message += `\n`;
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

    let message = pkg.price
      ? `The listed price for **[${pkg.title}](/packages/${pkg.id})** is **${pkg.price}** (${formatCurrency(pkg.basePrice)}) per person.\n\n`
      : `Pricing for **[${pkg.title}](/packages/${pkg.id})** is provided upon inquiry.\n\n`;

    if (pkg.groupDiscountPercent > 0) {
      message += `• 🎁 **Group Discount**: Up to ${pkg.groupDiscountPercent}% off for groups above ${pkg.minParticipants} travelers.\n`;
    }

    if (pkg.duration) message += `• ⏱ **Duration**: ${pkg.duration}\n`;
    if (pkg.meetingPoint) message += `• 📍 **Meeting Point**: ${pkg.meetingPoint}\n`;
    message += `\nWould you like to submit a trip inquiry? Our coordinator can confirm availability and final details with you via WhatsApp.`;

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

    const messageParts = [
      `The duration for **[${pkg.title}](/packages/${pkg.id})** is **${pkg.duration || "Customizable"}** (${pkg.durationDays} Day(s), ${pkg.durationNights} Night(s)).`,
    ];
    if (pkg.departureTime) messageParts.push(`• ⏰ **Departure Time**: ${pkg.departureTime}`);
    if (pkg.meetingPoint) messageParts.push(`• 📍 **Meeting Point**: ${pkg.meetingPoint}`);
    if (pkg.difficulty) messageParts.push(`• 🏔 **Difficulty**: ${pkg.difficulty}`);
    if (pkg.price) messageParts.push(`• 💰 **Price**: ${pkg.price}`);
    const message = messageParts.join("\n");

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
      `Here are the listed inclusions and exclusions for **[${pkg.title}](/packages/${pkg.id})**:\n\n` +
      `✅ **Included Facilities**:\n`;

    if (pkg.included.length > 0) {
      pkg.included.forEach((inc) => {
        message += `• ${inc}\n`;
      });
    } else {
      message += `• Specific inclusions are confirmed per inquiry on WhatsApp.\n`;
    }

    if (pkg.excluded.length > 0) {
      message += `\n❌ **Not Included (Excluded)**:\n`;
      pkg.excluded.forEach((exc) => {
        message += `• ${exc}\n`;
      });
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
      message += `Detailed day-by-day itinerary schedules for this package will be shared by our coordinator upon inquiry.\n\n`;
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
      const fallbackMsg = `There are currently not enough active packages published to compare side by side. Feel free to browse our [Tour Packages](/packages) or build a [Custom Trip](/custom-package).`;
      return { success: true, message: fallbackMsg, context: newContext };
    }

    let message = `Here is a side-by-side comparison between **${pkgsToCompare[0].title}** and **${pkgsToCompare[1].title}**:\n\n`;

    pkgsToCompare.forEach((pkg, idx) => {
      message += `### ${idx + 1}. [${pkg.title}](/packages/${pkg.id})\n`;
      if (pkg.price) message += `• **Price**: ${pkg.price} / person\n`;
      if (pkg.duration) message += `• **Duration**: ${pkg.duration}\n`;
      if (pkg.difficulty) message += `• **Difficulty**: ${pkg.difficulty}\n`;
      if (pkg.category) message += `• **Category**: ${pkg.category}\n`;
      if (pkg.meetingPoint) message += `• **Meeting Point**: ${pkg.meetingPoint}\n`;
      message += `\n`;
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
      const minPricePkg = [...livePackages].filter((p) => p.basePrice > 0).sort((a, b) => a.basePrice - b.basePrice)[0];

      const message =
        `No standard tour package is currently listed under **IDR ${maxBudget.toLocaleString("en-US")}** per person.\n\n` +
        (minPricePkg
          ? `Our lowest-priced listed package is **[${minPricePkg.title}](/packages/${minPricePkg.id})** starting from **${minPricePkg.price}**.\n\n`
          : ``) +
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
      `### 🧭 **Custom Trip Services — Mount Bromo Trip**\n\n` +
      `We offer flexible **Custom Private Trips** allowing you to design your own itinerary, destinations, and logistics:\n\n` +
      `• 📍 **Select Destinations**: Mount Penanjakan & Sunrise Viewpoints, Sea of Sand, Bromo Crater, Savanna (Teletubbies Hill), Whispering Sands, and nearby waterfalls.\n` +
      `• 🚙 **Private 4WD & Transfers**: Dedicated 4WD Land Cruiser jeeps inside the caldera plus comfortable private transport from Malang, Surabaya, or Probolinggo.\n` +
      `• 🧭 **Local Drivers & Guides**: Experienced Bromo drivers and local tour coordinators.\n\n` +
      `Visit our interactive [Custom Trip Builder](/custom-package) to plan your itinerary, or [inquire via WhatsApp](${getWhatsAppLink(WhatsAppTemplates.customTourRequest())})!`;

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
      `### 📋 **How to Submit a Trip Inquiry with Mount Bromo Trip**:\n\n` +
      `1. **Select a Package or Plan Custom**: Browse our [Tour Packages](/packages) or use our [Custom Trip Builder](/custom-package).\n` +
      `2. **Choose Date & Group Size**: Click **'Plan Trip'** or open a package to select your preferred date, pickup city, and traveler count.\n` +
      `3. **Save Inquiry Reference**: Submit your details to receive an inquiry reference code (e.g. *BRM-2026xxxx*) so you can track status online.\n` +
      `4. **Manual WhatsApp Confirmation**: Our coordinator will follow up directly on WhatsApp to verify 4WD jeep availability, finalize pricing, and confirm your schedule.\n\n` +
      `Ready to discuss your trip? [Chat with our Coordinator (+${adminPhone})](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Trip Inquiry Assistance"))}).`;

    return {
      success: true,
      message,
      recommendedPackages: livePackages.slice(0, 3),
      context: newContext,
      suggestedPrompts: ["View tour packages", "Inquiry & policies", "Contact WhatsApp support"],
    };
  }

  // 15. POLICIES INFO (Inquiry, Coordination, Cancellation)
  if (intent === "POLICIES_INFO") {
    const message =
      `### 💳 **Trip Inquiry & Coordination Policies — Mount Bromo Trip**:\n\n` +
      `• 💬 **Pricing & Payment Coordination**: Final pricing, deposit instructions, and payment details are shared manually by our coordinator via WhatsApp once availability is verified.\n` +
      `• 🔄 **Schedule Changes**: Need to adjust your preferred departure date or pickup point? Contact us directly on WhatsApp as early as possible.\n` +
      `• ⚠️ **Weather / TNBTS Park Advisories**: If Bromo Tengger Semeru National Park (TNBTS) restricts access due to weather or volcanic activity, our coordinator will help reschedule or adjust your plan.\n\n` +
      `For specific questions, please [contact our coordinator on WhatsApp](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Payment and Policy Questions"))}).`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["How to submit a trip inquiry", "View tour packages", "Chat on WhatsApp"],
    };
  }

  // 16. SCHEDULE AVAILABILITY
  if (intent === "SCHEDULE_AVAILABILITY") {
    const scheduledPkgs = livePackages.filter((p) => p.schedules && p.schedules.length > 0);

    let message = "";
    if (scheduledPkgs.length === 0) {
      message = `Departures are arranged subject to daily 4WD jeep and TNBTS park availability. Please [contact our coordinator on WhatsApp (+${adminPhone})](${getWhatsAppLink(WhatsAppTemplates.generalInquiry("Schedule Availability"))}) to check your preferred date.`;
    } else {
      message = `Here are the upcoming departure schedules currently recorded in our system:\n\n`;

      scheduledPkgs.slice(0, 3).forEach((pkg) => {
        message += `• **[${pkg.title}](/packages/${pkg.id})**:\n`;
        pkg.schedules.slice(0, 2).forEach((sch) => {
          message += `  - Date: **${sch.departureDate}** (${sch.availableSlots} slot(s) remaining)\n`;
        });
        message += `\n`;
      });

      message += `Private tours can also be inquired for your preferred dates via WhatsApp.`;
    }

    return {
      success: true,
      message,
      recommendedPackages: scheduledPkgs.slice(0, 3),
      context: newContext,
      suggestedPrompts: ["How to submit a trip inquiry", "Check tour prices", "Chat on WhatsApp"],
    };
  }

  // 17. FAQ QUESTION (Matched from database)
  if (intent === "FAQ_QUESTION" && matchedFaq) {
    const normalizedFaq = normalizeFaqToEnglish(matchedFaq);
    let message = `### ❓ ${normalizedFaq.question}\n\n${normalizedFaq.answer}\n\n`;
    message += `This information is sourced from our Mount Bromo Trip guide. Would you like to know anything else?`;

    return {
      success: true,
      message,
      context: newContext,
      suggestedPrompts: ["View all tour packages", "How much is a Bromo sunrise tour?", "Contact WhatsApp support"],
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
