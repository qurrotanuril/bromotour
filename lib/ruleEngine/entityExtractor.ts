import { LivePackage, LiveDestination } from "@/lib/travelAssistant";
import { ExtractedEntities } from "./types";

/**
 * Extract entities from user query based on dynamic DB knowledge
 */
export function extractEntities(
  normalizedText: string,
  livePackages: LivePackage[],
  liveDestinations: LiveDestination[]
): ExtractedEntities {
  const matchedPackageIds = new Set<string>();
  const matchedDestinationSlugs = new Set<string>();
  let maxBudget: number | undefined;
  let durationDays: number | undefined;
  let participants: number | undefined;
  let isCustomTrip = false;
  const rawKeywords: string[] = [];

  // 1. Match Packages dynamically by checking title, slug, and keywords
  for (const pkg of livePackages) {
    const pkgTitle = pkg.title.toLowerCase();
    const pkgSlug = pkg.slug.toLowerCase();

    // Direct title or slug substring match
    if (normalizedText.includes(pkgSlug) || normalizedText.includes(pkgTitle)) {
      matchedPackageIds.add(pkg.id);
      continue;
    }

    // Specific package distinctive signature words
    if (
      (pkgSlug.includes("midnight") || pkgSlug.includes("sunrise")) &&
      (normalizedText.includes("midnight") ||
        normalizedText.includes("sunrise") ||
        normalizedText.includes("matahari terbit") ||
        normalizedText.includes("bromo sunrise"))
    ) {
      matchedPackageIds.add(pkg.id);
    } else if (
      (pkgSlug.includes("jeep") || pkgSlug.includes("4wd") || pkgSlug.includes("panorama")) &&
      (normalizedText.includes("jeep") ||
        normalizedText.includes("4wd") ||
        normalizedText.includes("hardtop") ||
        normalizedText.includes("panorama"))
    ) {
      matchedPackageIds.add(pkg.id);
    } else if (
      (pkgSlug.includes("madakaripura") || pkgSlug.includes("waterfall")) &&
      (normalizedText.includes("madakaripura") ||
        normalizedText.includes("waterfall") ||
        normalizedText.includes("air terjun"))
    ) {
      matchedPackageIds.add(pkg.id);
    } else if (
      (pkgSlug.includes("tumpak") || pkgSlug.includes("sewu") || pkgSlug.includes("malang") || pkgSlug.includes("overland")) &&
      (normalizedText.includes("tumpak") ||
        normalizedText.includes("sewu") ||
        normalizedText.includes("malang") ||
        normalizedText.includes("overland"))
    ) {
      matchedPackageIds.add(pkg.id);
    } else if (
      (pkgSlug.includes("savanna") || pkgSlug.includes("caldera")) &&
      (normalizedText.includes("savanna") ||
        normalizedText.includes("teletubbies") ||
        normalizedText.includes("caldera"))
    ) {
      matchedPackageIds.add(pkg.id);
    }
  }

  // Ordinal package references: "second package", "first package", "third package", "paket kedua"
  if (livePackages.length > 1 && /(second package|2nd package|second tour|the second one|paket kedua|paket no 2|paket nomor 2)/i.test(normalizedText)) {
    matchedPackageIds.add(livePackages[1].id);
  } else if (livePackages.length > 0 && /(first package|1st package|first tour|the first one|paket pertama|paket no 1|paket nomor 1)/i.test(normalizedText)) {
    matchedPackageIds.add(livePackages[0].id);
  } else if (livePackages.length > 2 && /(third package|3rd package|third tour|the third one|paket ketiga|paket no 3|paket nomor 3)/i.test(normalizedText)) {
    matchedPackageIds.add(livePackages[2].id);
  }

  // 2. Match Destinations dynamically
  for (const dest of liveDestinations) {
    const destName = dest.name.toLowerCase();
    const destSlug = dest.slug.toLowerCase();

    if (
      normalizedText.includes(destName) ||
      normalizedText.includes(destSlug) ||
      (destSlug.includes("penanjakan") && (normalizedText.includes("penanjakan") || normalizedText.includes("viewpoint"))) ||
      (destSlug.includes("sea-of-sand") && (normalizedText.includes("sea of sand") || normalizedText.includes("lautan pasir"))) ||
      (destSlug.includes("savanna") && (normalizedText.includes("savanna") || normalizedText.includes("teletubbies"))) ||
      (destSlug.includes("whispering") && (normalizedText.includes("whispering") || normalizedText.includes("pasir berbisik"))) ||
      (destSlug.includes("madakaripura") && normalizedText.includes("madakaripura")) ||
      (destSlug.includes("bromo") && normalizedText.includes("bromo"))
    ) {
      matchedDestinationSlugs.add(dest.slug);
    }
  }

  // 3. Extract Budget
  // Formats like: "Rp 800.000", "800k", "800 rb", "800ribu", "1.5 jt", "1.5 juta", "1.5 million", "budget 1000000"
  const budgetRegex = /(?:rp\.?|idr|budget|anggaran|biaya|maksimal|under|dibawah|di bawah)?\s*(\d+(?:[\.,]\d+)?)\s*(k|rb|ribu|jt|juta|million|m)?\b/i;
  const matches = normalizedText.match(budgetRegex);

  if (matches) {
    const numStr = matches[1].replace(/\./g, "").replace(/,/g, ".");
    let multiplier = 1;
    const unit = matches[2]?.toLowerCase();

    if (unit === "k" || unit === "rb" || unit === "ribu") multiplier = 1000;
    else if (unit === "jt" || unit === "juta" || unit === "million" || unit === "m") multiplier = 1000000;

    let val = parseFloat(numStr) * multiplier;

    // Handle decimal multiplier (e.g., "1.5 jt" -> 1500000)
    if (matches[1].includes(".") || matches[1].includes(",")) {
      const parts = matches[1].split(/[\.,]/);
      if (multiplier === 1000000 && parts.length === 2 && parts[1].length < 6) {
        val = parseFloat(matches[1].replace(",", ".")) * 1000000;
      }
    }

    if (val >= 100000 && val <= 50000000) {
      maxBudget = Math.round(val);
    }
  }

  // Fallback check for numbers written plainly if budget context is present
  if (!maxBudget && (normalizedText.includes("budget") || normalizedText.includes("anggaran") || normalizedText.includes("murah"))) {
    const rawNum = normalizedText.match(/\b(\d{3,7})\b/);
    if (rawNum) {
      const parsed = parseInt(rawNum[1], 10);
      if (parsed >= 100 && parsed <= 5000) {
        maxBudget = parsed * 1000; // e.g. "800" in "budget 800"
      } else if (parsed >= 100000) {
        maxBudget = parsed;
      }
    }
  }

  // 4. Extract Duration
  if (normalizedText.includes("3d2n") || normalizedText.includes("3 hari") || normalizedText.includes("3 days")) {
    durationDays = 3;
  } else if (normalizedText.includes("2d1n") || normalizedText.includes("2 hari") || normalizedText.includes("2 days")) {
    durationDays = 2;
  } else if (
    normalizedText.includes("1d") ||
    normalizedText.includes("1 hari") ||
    normalizedText.includes("1 day") ||
    normalizedText.includes("seharian") ||
    normalizedText.includes("one day") ||
    normalizedText.includes("full day")
  ) {
    durationDays = 1;
  }

  // 5. Extract Participants
  const paxMatch = normalizedText.match(/(\d+)\s*(?:orang|pax|person|people|peserta)/);
  if (paxMatch) {
    participants = parseInt(paxMatch[1], 10);
  } else if (normalizedText.includes("solo") || normalizedText.includes("sendiri")) {
    participants = 1;
  } else if (normalizedText.includes("keluarga") || normalizedText.includes("family")) {
    participants = 4;
  }

  // 6. Custom Trip Flag
  if (
    normalizedText.includes("custom") ||
    normalizedText.includes("kustom") ||
    normalizedText.includes("atur sendiri") ||
    normalizedText.includes("rute sendiri") ||
    normalizedText.includes("private custom")
  ) {
    isCustomTrip = true;
  }

  // Keywords extraction
  if (normalizedText.includes("4wd") || normalizedText.includes("jeep")) rawKeywords.push("jeep");
  if (normalizedText.includes("sunrise") || normalizedText.includes("matahari terbit")) rawKeywords.push("sunrise");
  if (normalizedText.includes("trekking") || normalizedText.includes("hiking") || normalizedText.includes("mendaki")) rawKeywords.push("trekking");
  if (normalizedText.includes("waterfall") || normalizedText.includes("air terjun")) rawKeywords.push("waterfall");
  if (normalizedText.includes("safari") || normalizedText.includes("savana")) rawKeywords.push("safari");

  return {
    packageIds: Array.from(matchedPackageIds),
    destinationSlugs: Array.from(matchedDestinationSlugs),
    maxBudget,
    durationDays,
    participants,
    isCustomTrip,
    rawKeywords,
  };
}
