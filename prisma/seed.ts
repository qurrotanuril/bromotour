import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting Mount Bromo Trip database seed...");

  // 1. Create / Upsert Users for roles: SUPER_ADMIN, ADMIN, CUSTOMER, CUSTOMER_PRO, MITRA
  const superAdminPass = await bcrypt.hash("superadmin123", 10);
  const adminPass = await bcrypt.hash("admin123", 10);
  const custPass = await bcrypt.hash("customer123", 10);
  const mitraPass = await bcrypt.hash("mitra123", 10);

  await prisma.user.upsert({
    where: { email: "superadmin@mountbromotrip.com" },
    update: {
      name: "Mount Bromo Super Admin",
      passwordHash: superAdminPass,
      phone: "6282268177188",
      role: "SUPER_ADMIN",
      nationality: "Indonesia",
      isActive: true,
    },
    create: {
      name: "Mount Bromo Super Admin",
      email: "superadmin@mountbromotrip.com",
      passwordHash: superAdminPass,
      phone: "6282268177188",
      role: "SUPER_ADMIN",
      nationality: "Indonesia",
      isActive: true,
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@mountbromotrip.com" },
    update: {
      name: "Mount Bromo Trip Administrator",
      passwordHash: adminPass,
      phone: "6282268177188",
      role: "ADMIN",
      nationality: "Indonesia",
      isActive: true,
    },
    create: {
      name: "Mount Bromo Trip Administrator",
      email: "admin@mountbromotrip.com",
      passwordHash: adminPass,
      phone: "6282268177188",
      role: "ADMIN",
      nationality: "Indonesia",
      isActive: true,
    },
  });

  const customerPro = await prisma.user.upsert({
    where: { email: "pro@mountbromotrip.com" },
    update: {
      name: "Budi Santoso (Pro Member)",
      passwordHash: custPass,
      phone: "6281234567801",
      role: "CUSTOMER_PRO",
      nationality: "Indonesia",
      isActive: true,
    },
    create: {
      name: "Budi Santoso (Pro Member)",
      email: "pro@mountbromotrip.com",
      passwordHash: custPass,
      phone: "6281234567801",
      role: "CUSTOMER_PRO",
      nationality: "Indonesia",
      isActive: true,
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "john@example.com" },
    update: {
      name: "John Traveler",
      passwordHash: custPass,
      phone: "6281234567802",
      role: "CUSTOMER",
      nationality: "United States",
      isActive: true,
    },
    create: {
      name: "John Traveler",
      email: "john@example.com",
      passwordHash: custPass,
      phone: "6281234567802",
      role: "CUSTOMER",
      nationality: "United States",
      isActive: true,
    },
  });

  const mitra = await prisma.user.upsert({
    where: { email: "mitra@mountbromotrip.com" },
    update: {
      name: "Pak Slamet (Local Jeep Partner)",
      passwordHash: mitraPass,
      phone: "6281234567803",
      role: "MITRA",
      nationality: "Indonesia",
      isActive: true,
    },
    create: {
      name: "Pak Slamet (Local Jeep Partner)",
      email: "mitra@mountbromotrip.com",
      passwordHash: mitraPass,
      phone: "6281234567803",
      role: "MITRA",
      nationality: "Indonesia",
      isActive: true,
    },
  });

  console.log("✅ Seeded Users");

  // 2. Seed Bromo Destinations
  const destinationsData = [
    {
      name: "Mount Penanjakan Viewpoint",
      slug: "mount-penanjakan",
      description: "Iconic high-altitude sunrise viewpoint overlooking the Tengger Caldera, Mount Bromo, Mount Batok, and Mount Semeru.",
      image: "/images/bromo/bromo-penanjakan.jpg",
      tag: "Sunrise Viewpoint",
      isFeatured: true,
      sortOrder: 1,
    },
    {
      name: "Sea of Sand (Lautan Pasir)",
      slug: "sea-of-sand",
      description: "Dramatic expanse of volcanic sand surrounding Mount Bromo, explored aboard classic 4WD Land Cruiser jeeps.",
      image: "/images/bromo/bromo-sea-of-sand.jpg",
      tag: "4WD Jeep Track",
      isFeatured: true,
      sortOrder: 2,
    },
    {
      name: "Savanna & Teletubbies Hill",
      slug: "savanna-teletubbies",
      description: "Lush rolling emerald hills nestled inside the southern floor of the Tengger Caldera.",
      image: "/images/bromo/bromo-savanna.jpg",
      tag: "Highland Meadow",
      isFeatured: true,
      sortOrder: 3,
    },
    {
      name: "Bromo Crater Rim",
      slug: "bromo-crater-rim",
      description: "Active volcanic crater accessible via ~250 concrete steps rising from the Sea of Sand.",
      image: "/images/bromo/bromo-crater-rim.jpg",
      tag: "Volcano Crater",
      isFeatured: true,
      sortOrder: 4,
    },
    {
      name: "Madakaripura Waterfall",
      slug: "madakaripura-waterfall",
      description: "Monumental 200-meter canyon waterfall in Probolinggo surrounded by misty emerald cliffs.",
      image: "/images/bromo/madakaripura-waterfall.jpg",
      tag: "Waterfall",
      isFeatured: true,
      sortOrder: 5,
    },
    {
      name: "Tengger Village & Cemoro Lawang",
      slug: "tengger-village",
      description: "Traditional highland settlement along the caldera rim offering authentic Tengger culture and panoramic views.",
      image: "/images/bromo/tengger-village.jpg",
      tag: "Culture & Village",
      isFeatured: true,
      sortOrder: 6,
    },
  ];

  for (const dest of destinationsData) {
    await prisma.destination.upsert({
      where: { slug: dest.slug },
      update: dest,
      create: dest,
    });
  }
  console.log("✅ Seeded Destinations");

  // 3. Seed Mount Bromo Trip Packages
  const packages = [
    {
      title: "Midnight Mount Bromo Sunrise 4WD Jeep Tour",
      slug: "midnight-mount-bromo-sunrise-4wd",
      category: "midnight",
      duration: "1 Day (Midnight - Noon)",
      durationDays: 1,
      durationNights: 0,
      price: "Rp 650.000",
      basePrice: 650000,
      groupDiscountPercent: 10,
      minParticipants: 1,
      maxParticipants: 6,
      difficulty: "Easy - Moderate",
      altitude: "2,329m - 2,770m ASL",
      meetingPoint: "Malang / Surabaya / Probolinggo",
      departureTime: "00:00 WIB",
      badge: "Popular Inquiry",
      rating: 4.9,
      savedCount: "480",
      isTrending: true,
      isRecent: false,
      isFeatured: true,
      isActive: true,
      coverImage: "/images/bromo/bromo-hero-sunrise.jpg",
      description:
        "Classic midnight departure to watch golden sunrise over the Tengger Caldera from Penanjakan or King Kong Hill, followed by 4WD jeep exploration across Sea of Sand, Bromo Crater, Savanna, and Whispering Sands.",
      galleryImages: JSON.stringify([
        "/images/bromo/bromo-hero-sunrise.jpg",
        "/images/bromo/bromo-penanjakan.jpg",
        "/images/bromo/bromo-jeep-adventure.jpg",
      ]),
      highlights: JSON.stringify([
        "4WD Land Cruiser Hardtop Jeep across the Tengger Caldera",
        "Golden Sunrise Viewpoint at Penanjakan / King Kong Hill",
        "Bromo Crater Rim, Sea of Sand, Whispering Sands & Savanna",
      ]),
      itineraries: JSON.stringify([
        { day: "00:00 WIB", title: "Pickup & Transfer", desc: "Pickup from Malang or Surabaya and transfer toward Bromo Tengger Semeru gateway." },
        { day: "03:00 WIB", title: "4WD Jeep Board & Ascent", desc: "Switch to private 4WD jeep and climb toward the sunrise viewpoint ridge." },
        { day: "05:15 WIB", title: "Golden Sunrise View", desc: "Watch first light illuminate Mount Bromo, Mount Batok, and Mount Semeru." },
        { day: "06:30 WIB", title: "Sea of Sand & Bromo Crater", desc: "Cross the volcanic sand plain and walk up to the active Bromo crater rim." },
        { day: "08:30 WIB", title: "Savanna & Whispering Sands", desc: "Photo stops at Bukit Teletubbies Savanna and Pasir Berbisik before return transfer." },
      ]),
      includedItems: JSON.stringify([
        "Private AC shuttle transfer + Fuel + Driver",
        "4WD Hardtop Jeep inside Bromo National Park",
        "Mineral water",
      ]),
      excludedItems: JSON.stringify([
        "Bromo National Park (TNBTS) entrance ticket (adjusted per nationality)",
        "Optional horse rental across Sea of Sand",
        "Personal expenses and meals",
      ]),
      packingList: JSON.stringify([
        { item: "Warm Windproof Jacket", note: "Pre-dawn temperatures drop to 4-10°C" },
        { item: "Closed Walking Shoes", note: "Comfortable for volcanic sand and stairs" },
        { item: "Dust Mask / Scarf", note: "Protects from volcanic dust in Sea of Sand" },
      ]),
      faqs: JSON.stringify([
        { q: "When is pickup time?", a: "Pickup from Malang or Surabaya is around 23:30-00:30 WIB, and finalized manually via WhatsApp." },
      ]),
      sortOrder: 1,
    },
    {
      title: "Private Bromo Sunrise & Madakaripura Waterfall",
      slug: "private-bromo-sunrise-madakaripura-waterfall",
      category: "private",
      duration: "Full Day Trip",
      durationDays: 1,
      durationNights: 0,
      price: "Rp 950.000",
      basePrice: 950000,
      groupDiscountPercent: 10,
      minParticipants: 2,
      maxParticipants: 6,
      difficulty: "Moderate",
      altitude: "2,329m ASL",
      meetingPoint: "Surabaya / Malang / Probolinggo",
      departureTime: "00:00 WIB",
      badge: "Full Experience",
      rating: 4.9,
      savedCount: "310",
      isTrending: true,
      isRecent: true,
      isFeatured: true,
      isActive: true,
      coverImage: "/images/bromo/madakaripura-waterfall.jpg",
      description:
        "Combine Mount Bromo's iconic 4WD sunrise circuit with a refreshing visit to the dramatic canyon walls of Madakaripura Waterfall in Probolinggo.",
      galleryImages: JSON.stringify([
        "/images/bromo/madakaripura-waterfall.jpg",
        "/images/bromo/bromo-penanjakan.jpg",
        "/images/bromo/bromo-savanna.jpg",
      ]),
      highlights: JSON.stringify([
        "Private 4WD Jeep & Roundtrip Transfers",
        "Bromo Sunrise + Crater Rim + Savanna Circuit",
        "Guided Stop at Madakaripura Canyon Waterfall",
      ]),
      itineraries: JSON.stringify([
        { day: "00:00 WIB", title: "Private Pickup", desc: "Depart from Surabaya or Malang hotel/station." },
        { day: "05:15 WIB", title: "Bromo Sunrise & Caldera", desc: "Explore Penanjakan viewpoint, Sea of Sand, Crater rim, and Savanna." },
        { day: "10:30 WIB", title: "Madakaripura Waterfall", desc: "Transfer to Lumbang for local motorbike shuttle and guided waterfall walk." },
        { day: "13:30 WIB", title: "Return Drop-off", desc: "Head back comfortably to Malang or Surabaya." },
      ]),
      includedItems: JSON.stringify([
        "Private AC Car + Fuel + Driver",
        "Private 4WD Bromo Jeep",
        "Local Madakaripura guide & shuttle ojek",
      ]),
      excludedItems: JSON.stringify([
        "TNBTS National Park & Waterfall admission fees",
        "Raincoat / waterproof dry bag & meals",
      ]),
      packingList: JSON.stringify([
        { item: "Warm Jacket & Change of Clothes", note: "Extra clothes needed for waterfall spray" },
      ]),
      faqs: JSON.stringify([
        { q: "Do we get wet at Madakaripura?", a: "Yes, fine canyon mist falls near the entrance chamber, so bring extra dry clothes." },
      ]),
      sortOrder: 2,
    },
  ];

  const createdPackages: Array<{ id: string; title: string }> = [];
  for (const pkg of packages) {
    const created = await prisma.tripPackage.upsert({
      where: { slug: pkg.slug },
      update: pkg,
      create: pkg,
    });
    createdPackages.push(created);
  }
  console.log("✅ Seeded Trip Packages");

  // 4. Seed Gallery Moments
  const galleryItems = [
    {
      title: "Golden Sunrise over Mount Bromo",
      image: "/images/bromo/bromo-hero-sunrise.jpg",
      caption: "First morning rays illuminating the volcanic cones inside Tengger Caldera.",
      category: "sunrise",
      isFeatured: true,
      sortOrder: 1,
    },
    {
      title: "4WD Jeep Adventure in Sea of Sand",
      image: "/images/bromo/bromo-jeep-adventure.jpg",
      caption: "Classic Hardtop 4WD jeeps navigating the volcanic desert floor.",
      category: "jeep",
      isFeatured: true,
      sortOrder: 2,
    },
    {
      title: "Teletubbies Savanna Hills",
      image: "/images/bromo/bromo-savanna.jpg",
      caption: "Emerald green rolling hills inside southern Mount Bromo National Park.",
      category: "savanna",
      isFeatured: true,
      sortOrder: 3,
    },
    {
      title: "Madakaripura Canyon Waterfall",
      image: "/images/bromo/madakaripura-waterfall.jpg",
      caption: "Veil waterfalls cascading down towering moss-covered Probolinggo cliffs.",
      category: "waterfall",
      isFeatured: true,
      sortOrder: 4,
    },
  ];

  for (const item of galleryItems) {
    const existing = await prisma.galleryItem.findFirst({
      where: { title: item.title },
    });
    if (!existing) {
      await prisma.galleryItem.create({ data: item });
    }
  }
  console.log("✅ Seeded Gallery Moments");

  // 5. Seed Blog Articles
  const articles = [
    {
      title: "Complete Guide to Mount Bromo Sunrise Viewpoints",
      slug: "mount-bromo-sunrise-viewpoints-guide",
      category: "Guide",
      date: "12 August 2026",
      readTime: "4 Min Read",
      excerpt: "Compare Penanjakan 1, King Kong Hill, Love Hill, and Seruni Point to choose your ideal sunrise ridge in the Tengger Caldera.",
      content: `## Choosing Your Mount Bromo Sunrise Ridge\n\nWatching first light break over Mount Bromo, Mount Batok, and distant Mount Semeru is a highlight of East Java travel. Popular 4WD jeep viewpoints include Mount Penanjakan, King Kong Hill, and Love Hill, each offering slightly different angles and crowd levels.`,
      image: "/images/bromo/bromo-penanjakan.jpg",
      isFeatured: true,
      author: "Mount Bromo Trip Team",
      authorId: admin.id,
    },
    {
      title: "Essential Packing Tips for Chilly Mornings in Bromo",
      slug: "essential-packing-tips-mount-bromo",
      category: "Tips & Tricks",
      date: "28 July 2026",
      readTime: "3 Min Read",
      excerpt: "Stay warm at 4-10°C before sunrise and prepare for fine volcanic sand across the Sea of Sand.",
      content: `## What to Pack for Mount Bromo\n\nPre-dawn viewpoint temperatures regularly dip between 4°C and 10°C. Layered warm clothing, closed-toe walking shoes, and a scarf or dust mask for the Sea of Sand keep the morning comfortable.`,
      image: "/images/bromo/bromo-sea-of-sand.jpg",
      isFeatured: true,
      author: "Mount Bromo Trip Team",
      authorId: mitra.id,
    },
  ];

  for (const art of articles) {
    await prisma.blogPost.upsert({
      where: { slug: art.slug },
      update: art,
      create: art,
    });
  }
  console.log("✅ Seeded Blog Posts");

  // 6. Seed Sample Inquiry Records (using BRM-* prefix)
  const firstPkg = createdPackages[0];
  await prisma.booking.upsert({
    where: { bookingCode: "BRM-20261001-A101" },
    update: {},
    create: {
      bookingCode: "BRM-20261001-A101",
      userId: customerPro.id,
      customerName: customerPro.name,
      customerEmail: customerPro.email,
      customerPhone: "081234567801",
      whatsappNumber: "6281234567801",
      tripPackageId: firstPkg?.id,
      packageName: firstPkg?.title || "Midnight Mount Bromo Sunrise 4WD Jeep Tour",
      departureDate: "2026-10-15",
      numParticipants: 2,
      basePrice: 650000,
      addonTotal: 0,
      discountAmount: 0,
      totalPrice: 1300000,
      pickupLocation: "Malang City Center",
      status: "CONFIRMED",
      paymentStatus: "PAID",
      specialRequests: "Prefer King Kong Hill sunrise viewpoint if possible.",
    },
  });

  await prisma.booking.upsert({
    where: { bookingCode: "BRM-20261005-C202" },
    update: {},
    create: {
      bookingCode: "BRM-20261005-C202",
      userId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: "081234567802",
      whatsappNumber: "6281234567802",
      tripPackageId: null,
      packageName: "Custom / Flexible Mount Bromo Inquiry",
      departureDate: "2026-10-20",
      numParticipants: 4,
      basePrice: 0,
      addonTotal: 0,
      discountAmount: 0,
      totalPrice: 0,
      pickupLocation: "Surabaya Juanda Airport",
      status: "PENDING",
      paymentStatus: "PENDING",
      specialRequests: "Need price quote for 4 travelers with morning pickup.",
    },
  });
  console.log("✅ Seeded Sample Trip Inquiries");

  // 7. Seed Notifications
  const initialNotifs = [
    {
      type: "booking",
      title: "New Trip Inquiry Received",
      description: "John Traveler submitted an inquiry for 'Custom / Flexible Mount Bromo Inquiry' (4 pax).",
      link: "/admin/bookings",
      unread: true,
    },
  ];

  for (const n of initialNotifs) {
    const existing = await prisma.notification.findFirst({
      where: { title: n.title },
    });
    if (!existing) {
      await prisma.notification.create({ data: n });
    }
  }

  // 8. Seed FAQs
  const faqs = [
    {
      question: "When is the best time to see the sunrise at Mount Bromo?",
      answer: "Sunrise typically appears between 05:15 AM and 05:45 AM. The dry season (April to October) usually provides clearer skies, though tours run year-round subject to weather and TNBTS regulations.",
      category: "general",
      sortOrder: 1,
    },
    {
      question: "How do we submit a trip inquiry and confirm our schedule?",
      answer: "Submit your preferred dates through our website Trip Inquiry form or message us directly on WhatsApp. Our coordinator will confirm 4WD jeep availability, pricing, and pickup details manually.",
      category: "booking",
      sortOrder: 2,
    },
  ];

  for (const f of faqs) {
    const existing = await prisma.faq.findFirst({
      where: { question: f.question },
    });
    if (!existing) {
      await prisma.faq.create({ data: f });
    }
  }
  console.log("✅ Seeded FAQs");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
