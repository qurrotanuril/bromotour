/**
 * Self-contained Data Service Layer for the Interactive Menu Chatbot
 * Queries Prisma directly with safe fallbacks to static Bromo catalogs.
 */

import { prisma, safeJsonParse } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { defaultPackages } from "@/app/lib/packagesStorage";
import { defaultDestinations } from "@/app/lib/destinationsStorage";
import type { PackageSummary, DestinationSummary } from "./types";

export interface CleanPackageData {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  shortDescription?: string | null;
  duration: string;
  durationDays: number;
  durationNights: number;
  price: string;
  basePrice: number;
  groupDiscountPercent: number;
  minParticipants: number;
  maxParticipants: number;
  difficulty: string;
  altitude?: string | null;
  meetingPoint?: string | null;
  departureTime?: string | null;
  pickupArea?: string | null;
  safetyInfo?: string | null;
  importantNotes?: string | null;
  badge?: string | null;
  rating: number;
  isActive: boolean;
  coverImage: string;
  highlights: string[];
  includedItems: string[];
  excludedItems: string[];
  itineraries: Array<{ day?: string; title: string; desc: string }>;
  faqs: Array<{ q: string; a: string }>;
  schedules: Array<{
    id: string;
    departureDate: string;
    availableSlots: number;
    bookedSlots: number;
    status: string;
  }>;
}

export interface CleanDestinationData {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  tag?: string | null;
  isFeatured: boolean;
}

export interface CleanFaqData {
  id: string;
  question: string;
  answer: string;
  category: string;
}

function mapPrismaPackage(pkg: any): CleanPackageData {
  return {
    id: pkg.id,
    title: pkg.title,
    slug: pkg.slug,
    category: pkg.category,
    description: pkg.description,
    shortDescription: pkg.shortDescription,
    duration: pkg.duration,
    durationDays: pkg.durationDays,
    durationNights: pkg.durationNights,
    price: pkg.price || formatCurrency(pkg.basePrice),
    basePrice: pkg.basePrice,
    groupDiscountPercent: pkg.groupDiscountPercent,
    minParticipants: pkg.minParticipants,
    maxParticipants: pkg.maxParticipants,
    difficulty: pkg.difficulty,
    altitude: pkg.altitude,
    meetingPoint: pkg.meetingPoint,
    departureTime: pkg.departureTime,
    pickupArea: pkg.pickupArea,
    safetyInfo: pkg.safetyInfo,
    importantNotes: pkg.importantNotes,
    badge: pkg.badge,
    rating: pkg.rating,
    isActive: pkg.isActive,
    coverImage: pkg.coverImage,
    highlights: safeJsonParse<string[]>(pkg.highlights, []),
    includedItems: safeJsonParse<string[]>(pkg.includedItems, []),
    excludedItems: safeJsonParse<string[]>(pkg.excludedItems, []),
    itineraries: safeJsonParse<Array<{ day?: string; title: string; desc: string }>>(pkg.itineraries, []),
    faqs: safeJsonParse<Array<{ q: string; a: string }>>(pkg.faqs, []),
    schedules: (pkg.schedules || []).map((s: any) => ({
      id: s.id,
      departureDate: s.departureDate,
      availableSlots: s.availableSlots,
      bookedSlots: s.bookedSlots,
      status: s.status,
    })),
  };
}

async function getAllActivePackages(): Promise<CleanPackageData[]> {
  try {
    const dbPackages = await prisma.tripPackage.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        schedules: {
          where: { status: "OPEN" },
          orderBy: { departureDate: "asc" },
        },
      },
    });
    if (dbPackages.length > 0) {
      return dbPackages.map(mapPrismaPackage);
    }
  } catch {
    // Fallback below if DB is unavailable
  }

  return defaultPackages.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug || p.id,
    category: p.category,
    description: p.description || "",
    shortDescription: p.description || "",
    duration: p.duration,
    durationDays: 1,
    durationNights: 0,
    price: p.price,
    basePrice: parseInt(p.price.replace(/[^0-9]/g, ""), 10) || 850000,
    groupDiscountPercent: 10,
    minParticipants: 1,
    maxParticipants: 12,
    difficulty: p.difficulty || "Easy – Moderate",
    altitude: p.altitude || "2,770m ASL",
    meetingPoint: p.meetingPoint || "Surabaya / Malang / Probolinggo",
    departureTime: p.departureTime || "00:30 AM",
    pickupArea: p.pickupArea || "Surabaya & Malang",
    safetyInfo: p.safetyInfo || null,
    importantNotes: p.importantNotes || null,
    badge: p.badge || null,
    rating: p.rating || 5.0,
    isActive: true,
    coverImage: p.image,
    highlights: p.highlights || [],
    includedItems: p.included || [],
    excludedItems: p.excluded || [],
    itineraries: p.itinerary || [],
    faqs: p.faqs || [],
    schedules: [],
  }));
}

export async function getActivePackageSummaries(): Promise<PackageSummary[]> {
  const packages = await getAllActivePackages();
  return packages.map(mapToPackageSummary);
}

export async function getPackageDetail(idOrSlug: string): Promise<CleanPackageData | null> {
  try {
    const found = await prisma.tripPackage.findFirst({
      where: {
        isActive: true,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        schedules: {
          where: { status: "OPEN" },
          orderBy: { departureDate: "asc" },
        },
      },
    });
    if (found) return mapPrismaPackage(found);
  } catch {
    // Fallback below
  }

  const all = await getAllActivePackages();
  return all.find((p) => p.id === idOrSlug || p.slug === idOrSlug) || null;
}

async function getAllDestinations(): Promise<CleanDestinationData[]> {
  try {
    const dbDestinations = await prisma.destination.findMany({
      orderBy: { sortOrder: "asc" },
    });
    if (dbDestinations.length > 0) {
      return dbDestinations.map((d) => ({
        id: d.id,
        name: d.name,
        slug: d.slug,
        description: d.description,
        image: d.image,
        tag: d.tag,
        isFeatured: d.isFeatured,
      }));
    }
  } catch {
    // Fallback below
  }

  return defaultDestinations.map((d) => ({
    id: d.id,
    name: d.name,
    slug: d.slug || d.id,
    description: d.description,
    image: d.image,
    tag: d.tag || "Mount Bromo",
    isFeatured: true,
  }));
}

export async function getDestinationSummaries(): Promise<DestinationSummary[]> {
  const destinations = await getAllDestinations();
  return destinations.map(mapToDestinationSummary);
}

export async function getDestinationDetail(idOrSlug: string): Promise<CleanDestinationData | null> {
  try {
    const found = await prisma.destination.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    });
    if (found) {
      return {
        id: found.id,
        name: found.name,
        slug: found.slug,
        description: found.description,
        image: found.image,
        tag: found.tag,
        isFeatured: found.isFeatured,
      };
    }
  } catch {
    // Fallback below
  }

  const all = await getAllDestinations();
  return all.find((d) => d.id === idOrSlug || d.slug === idOrSlug) || null;
}

export async function getPackagesForDestination(destName: string): Promise<CleanPackageData[]> {
  const all = await getAllActivePackages();
  const lower = destName.toLowerCase().trim();
  if (!lower) return [];

  return all.filter((pkg) => {
    const corpus = [
      pkg.title,
      pkg.description,
      pkg.highlights.join(" "),
      pkg.meetingPoint ?? "",
      pkg.pickupArea ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return corpus.includes(lower);
  });
}

async function getAllActiveFaqs(): Promise<CleanFaqData[]> {
  try {
    const dbFaqs = await prisma.faq.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { id: true, question: true, answer: true, category: true },
    });
    return dbFaqs;
  } catch {
    return [];
  }
}

export async function getFaqsByCategory(categoryHint: string): Promise<CleanFaqData[]> {
  const all = await getAllActiveFaqs();
  if (!categoryHint.trim()) return all;

  const lower = categoryHint.toLowerCase().trim();
  return all.filter(
    (faq) =>
      faq.category.toLowerCase().includes(lower) ||
      faq.question.toLowerCase().includes(lower)
  );
}

export async function getFaqsByTopics(topics: string[]): Promise<CleanFaqData[]> {
  const all = await getAllActiveFaqs();
  if (!topics || topics.length === 0) return all.slice(0, 3);

  const normalised = topics.map((t) => t.toLowerCase().trim()).filter((t) => t.length > 1);

  const scored = all
    .map((faq) => {
      const q = faq.question.toLowerCase();
      const a = faq.answer.toLowerCase();
      const cat = faq.category.toLowerCase();
      let score = 0;

      for (const kw of normalised) {
        if (q.includes(kw)) score += 10;
        if (cat.includes(kw)) score += 6;
        if (a.includes(kw)) score += 3;
      }

      return { faq, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((item) => item.faq);
}

function mapToPackageSummary(pkg: CleanPackageData): PackageSummary {
  return {
    id: pkg.id,
    title: pkg.title,
    slug: pkg.slug,
    category: pkg.category,
    price: pkg.price,
    basePrice: pkg.basePrice,
    duration: pkg.duration,
    difficulty: pkg.difficulty,
    badge: pkg.badge,
    coverImage: pkg.coverImage,
    meetingPoint: pkg.meetingPoint,
    rating: pkg.rating,
  };
}

function mapToDestinationSummary(d: CleanDestinationData): DestinationSummary {
  return {
    id: d.id,
    name: d.name,
    slug: d.slug,
    description: d.description,
    image: d.image,
    tag: d.tag,
    isFeatured: d.isFeatured,
  };
}
