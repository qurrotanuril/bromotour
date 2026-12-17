'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Star,
  Clock,
  MapPin,
  Calendar,
  Users,
  Compass,
  Check,
  X,
  Share2,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Flame,
  Maximize2,
  Info,
  Mountain,
  UserCheck,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { getWhatsAppLink, WhatsAppTemplates } from '@/lib/whatsapp';
import { useBookingModal } from '@/lib/bookingModalStore';
import { Skeleton } from '@/app/component/ui/skeleton';

interface PageProps {
  params: Promise<{ id: string }>;
}

type PackageTabId = 'overview' | 'itinerary' | 'facilities' | 'packing' | 'faq';

function hasText(val: unknown): val is string {
  return typeof val === 'string' && val.trim().length > 0;
}

export default function PackageDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const packageId = resolvedParams.id;
  const { openBookingModal } = useBookingModal();

  const [loading, setLoading] = useState(true);
  const [currentPkg, setCurrentPkg] = useState<any>(null);
  const [relatedPackages, setRelatedPackages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<PackageTabId>('overview');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Trip Inquiry Calculator State
  const [selectedPax, setSelectedPax] = useState<number>(2);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedAddons, setSelectedAddons] = useState<{ [key: string]: boolean }>({});

  // Load package strictly from database API by id or slug
  useEffect(() => {
    setLoading(true);
    fetch(`/api/trips/${packageId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.package) {
          setCurrentPkg(data.package);
          if (typeof data.package.minParticipants === 'number' && data.package.minParticipants > 0) {
            setSelectedPax((prev) => Math.max(data.package.minParticipants, prev));
          }
        } else {
          setCurrentPkg(null);
        }
      })
      .catch((err) => {
        console.error('Failed to load package:', err);
        setCurrentPkg(null);
      })
      .finally(() => setLoading(false));

    // Load related packages from DB
    fetch('/api/trips')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.packages)) {
          const others = data.packages
            .filter((p: any) => p.id !== packageId && p.slug !== packageId)
            .slice(0, 3);
          setRelatedPackages(others);
        }
      })
      .catch(() => {});
  }, [packageId]);

  // Set default tomorrow date for inquiry
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-white max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 space-y-8">
        <Skeleton className="w-48 h-6" rounded="lg" />
        <div className="space-y-4">
          <Skeleton className="w-32 h-6" rounded="full" />
          <Skeleton className="w-3/4 h-12" rounded="2xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-8 h-96" rounded="3xl" />
          <Skeleton className="lg:col-span-4 h-96" rounded="3xl" />
        </div>
      </div>
    );
  }

  if (!currentPkg) {
    return (
      <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-white flex flex-col items-center justify-center px-4 pt-28 pb-20 text-center">
        <div className="bg-white dark:bg-[#22252A] p-8 sm:p-12 rounded-3xl shadow-xl border border-secondary-200/80 dark:border-[#32363E] max-w-md w-full">
          <div className="w-16 h-16 bg-primary-500/15 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black mb-2 text-secondary-950 dark:text-white">Package Not Found</h1>
          <p className="text-secondary-600 dark:text-secondary-400 text-sm mb-6 leading-relaxed">
            The tour package you are looking for is unavailable, unpublished, or has not been created yet.
          </p>
          <div className="space-y-3">
            <Link
              href="/packages"
              className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-6 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-bold transition-all shadow-md"
            >
              <span>View Tour Packages</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={() => openBookingModal({ packageName: 'Custom / Flexible Mount Bromo Inquiry' })}
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-2xl border border-secondary-200 dark:border-[#32363E] text-secondary-800 dark:text-secondary-200 hover:border-primary-500 text-sm font-bold transition cursor-pointer"
            >
              <span>Send Trip Inquiry Instead</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Strictly parse Admin-entered values without inventing defaults
  const numericFromPriceStr = hasText(currentPkg.price)
    ? parseInt(currentPkg.price.replace(/[^0-9]/g, ''), 10) || 0
    : 0;
  const cleanPrice = Number(currentPkg.basePrice) > 0 ? Number(currentPkg.basePrice) : numericFromPriceStr;
  const hasDisplayPrice = hasText(currentPkg.price) || cleanPrice > 0;

  const rawAddons = Array.isArray(currentPkg.addons)
    ? currentPkg.addons.filter((a: any) => a.isActive !== false && hasText(a.name))
    : [];

  let calculatedAddonTotal = 0;
  rawAddons.forEach((addon: any) => {
    if (selectedAddons[addon.id]) {
      calculatedAddonTotal += Number(addon.price) || 0;
    }
  });

  const totalPrice = cleanPrice * selectedPax + calculatedAddonTotal;
  const currencyCode = hasText(currentPkg.currency) ? currentPkg.currency.trim() : 'IDR';
  const formattedTotal =
    totalPrice > 0
      ? new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: currencyCode,
          maximumFractionDigits: 0,
        }).format(totalPrice)
      : '';

  // Gallery list strictly from Admin upload
  const galleryList: string[] = [];
  if (hasText(currentPkg.coverImage)) galleryList.push(currentPkg.coverImage.trim());
  if (Array.isArray(currentPkg.gallery)) {
    currentPkg.gallery.forEach((img: string) => {
      if (hasText(img) && !galleryList.includes(img.trim())) {
        galleryList.push(img.trim());
      }
    });
  } else if (Array.isArray(currentPkg.galleryImages)) {
    currentPkg.galleryImages.forEach((g: any) => {
      const url = typeof g === 'string' ? g : g?.url;
      if (hasText(url) && !galleryList.includes(url.trim())) {
        galleryList.push(url.trim());
      }
    });
  }
  const activePhoto = galleryList[activeImageIndex] || galleryList[0] || '';

  // Clean lists strictly from Admin entries
  const highlightsList: string[] = Array.isArray(currentPkg.highlights)
    ? currentPkg.highlights.filter((h: any) => hasText(h))
    : [];
  const itineraryList: any[] = Array.isArray(currentPkg.itinerary)
    ? currentPkg.itinerary.filter((it: any) => hasText(it?.title))
    : [];
  const includedList: string[] = Array.isArray(currentPkg.included)
    ? currentPkg.included
        .map((i: any) => (typeof i === 'string' ? i.trim() : (i?.item || '').trim()))
        .filter(Boolean)
    : [];
  const excludedList: string[] = Array.isArray(currentPkg.excluded)
    ? currentPkg.excluded
        .map((e: any) => (typeof e === 'string' ? e.trim() : (e?.item || '').trim()))
        .filter(Boolean)
    : [];
  const packingList: any[] = Array.isArray(currentPkg.packingList)
    ? currentPkg.packingList.filter((p: any) => hasText(p?.item))
    : [];
  const faqsList: any[] = Array.isArray(currentPkg.faqs)
    ? currentPkg.faqs.filter((f: any) => hasText(f?.q) && hasText(f?.a))
    : [];

  // Build quick specifications strictly from fields Admin actually filled
  const minPax = Number(currentPkg.minParticipants) || 0;
  const maxPax = Number(currentPkg.maxParticipants) || 0;
  const groupSizeDisplay =
    minPax > 0 && maxPax > 0
      ? `${minPax} – ${maxPax} Pax`
      : maxPax > 0
      ? `Up to ${maxPax} Pax`
      : minPax > 0
      ? `Min ${minPax} Pax`
      : '';

  const specItems = [
    hasText(currentPkg.duration)
      ? { label: 'Duration', value: currentPkg.duration.trim(), icon: Clock }
      : null,
    hasText(currentPkg.altitude)
      ? { label: 'Altitude', value: currentPkg.altitude.trim(), icon: Compass }
      : null,
    hasText(currentPkg.difficulty)
      ? { label: 'Difficulty', value: currentPkg.difficulty.trim(), icon: Sparkles }
      : null,
    hasText(currentPkg.departureTime)
      ? { label: 'Departure', value: currentPkg.departureTime.trim(), icon: Calendar }
      : null,
    groupSizeDisplay
      ? { label: 'Group Size', value: groupSizeDisplay, icon: Users }
      : null,
    hasText(currentPkg.meetingPoint)
      ? { label: 'Meeting Point', value: currentPkg.meetingPoint.trim(), icon: MapPin }
      : null,
    hasText(currentPkg.pickupArea)
      ? { label: 'Pickup Area', value: currentPkg.pickupArea.trim(), icon: MapPin }
      : null,
    hasText(currentPkg.recommendedAge)
      ? { label: 'Recommended Age', value: currentPkg.recommendedAge.trim(), icon: UserCheck }
      : null,
  ].filter(Boolean) as Array<{ label: string; value: string; icon: any }>;

  // Dynamic tabs strictly matching available data
  const hasOverviewContent =
    hasText(currentPkg.description) ||
    hasText(currentPkg.shortDescription) ||
    highlightsList.length > 0 ||
    hasText(currentPkg.safetyInfo) ||
    hasText(currentPkg.importantNotes) ||
    hasText(currentPkg.pickupArea);

  const availableTabs: Array<{ id: PackageTabId; label: string }> = [];
  if (hasOverviewContent) availableTabs.push({ id: 'overview', label: 'Overview' });
  if (itineraryList.length > 0) availableTabs.push({ id: 'itinerary', label: 'Itinerary' });
  if (includedList.length > 0 || excludedList.length > 0) {
    availableTabs.push({ id: 'facilities', label: 'Inclusions' });
  }
  if (packingList.length > 0) availableTabs.push({ id: 'packing', label: 'Packing List' });
  if (faqsList.length > 0) availableTabs.push({ id: 'faq', label: 'Package FAQ' });

  const resolvedActiveTab: PackageTabId = availableTabs.some((t) => t.id === activeTab)
    ? activeTab
    : availableTabs[0]?.id || 'overview';

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleInquireNow = () => {
    const activeAddonsList = rawAddons
      .filter((a: any) => selectedAddons[a.id])
      .map((a: any) => ({
        id: String(a.id),
        name: String(a.name),
        price: Number(a.price) || 0,
      }));

    const addonsSummary = activeAddonsList
      .map((a: { name: string; price: number }) =>
        a.price > 0 ? `${a.name} (Rp ${a.price.toLocaleString('id-ID')})` : a.name
      )
      .join(', ');

    openBookingModal({
      tripPackageId: currentPkg.id,
      packageName: currentPkg.title,
      tourDate: selectedDate || '',
      participants: selectedPax,
      basePrice: cleanPrice,
      addons: activeAddonsList,
      addonTotal: calculatedAddonTotal,
      totalPrice,
      addonsSummary: addonsSummary || undefined,
      estimatedTotal: formattedTotal || undefined,
      pickupLocation: hasText(currentPkg.pickupArea) ? currentPkg.pickupArea : '',
    });
  };

  const categoryLabel =
    currentPkg.category === 'midnight'
      ? 'Midnight Sunrise'
      : currentPkg.category === 'private'
      ? 'Private Tour'
      : currentPkg.category === 'regular'
      ? 'Shared Open Trip'
      : '';

  return (
    <div className="bg-[#FCFAF6] dark:bg-[#17191C] text-secondary-950 dark:text-[#FCFAF6] min-h-screen pt-20 pb-24 selection:bg-primary-500 selection:text-white">
      {/* BREADCRUMBS & TOP BAR */}
      <div className="border-b border-secondary-200/80 dark:border-[#32363E] bg-white/90 dark:bg-[#17191C]/90 backdrop-blur-md sticky top-[60px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <nav className="flex items-center space-x-2 text-xs sm:text-sm text-secondary-600 dark:text-secondary-400 font-medium overflow-x-auto whitespace-nowrap py-1">
            <Link href="/" className="hover:text-primary-600 transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-secondary-400 shrink-0" />
            <Link href="/packages" className="hover:text-primary-600 transition-colors">Tour Packages</Link>
            <ChevronRight className="w-3.5 h-3.5 text-secondary-400 shrink-0" />
            <span className="text-secondary-950 dark:text-white font-bold truncate max-w-40 sm:max-w-xs">
              {currentPkg.title}
            </span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border border-secondary-300 dark:border-[#32363E] hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-[#22252A] text-secondary-800 dark:text-secondary-200 transition-all cursor-pointer shadow-2xs"
            title="Share this tour package"
          >
            <Share2 className="w-3.5 h-3.5 text-primary-600" />
            <span>{copiedLink ? 'Link Copied ✓' : 'Share'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* PACKAGE HEADER TITLE & BADGES */}
        <div className="mb-6 sm:mb-8">
          {(hasText(currentPkg.badge) || categoryLabel || hasText(currentPkg.packageType) || currentPkg.isTrending) && (
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              {hasText(currentPkg.badge) && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-primary-500 text-white shadow-sm">
                  <Flame className="w-3.5 h-3.5" />
                  {currentPkg.badge}
                </span>
              )}
              {categoryLabel && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-secondary-100 dark:bg-[#22252A] text-secondary-800 dark:text-secondary-200 border border-secondary-200 dark:border-[#32363E]">
                  {categoryLabel}
                </span>
              )}
              {hasText(currentPkg.packageType) && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-secondary-100 dark:bg-[#22252A] text-secondary-800 dark:text-secondary-200 border border-secondary-200 dark:border-[#32363E]">
                  {currentPkg.packageType}
                </span>
              )}
              {currentPkg.isTrending && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                  Popular
                </span>
              )}
            </div>
          )}

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-secondary-950 dark:text-white tracking-tight leading-tight mb-4">
            {currentPkg.title}
          </h1>

          {(Number(currentPkg.rating) > 0 || hasText(currentPkg.duration) || hasText(currentPkg.meetingPoint)) && (
            <div className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm text-secondary-700 dark:text-secondary-300 font-medium">
              {Number(currentPkg.rating) > 0 && (
                <div className="flex items-center gap-1 text-primary-500 font-black">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star < Math.round(currentPkg.rating)
                          ? 'fill-primary-500 text-primary-500'
                          : 'text-secondary-300 dark:text-secondary-600'
                      }`}
                    />
                  ))}
                  <span className="text-secondary-950 dark:text-white font-bold ml-1">
                    {Number(currentPkg.rating).toFixed(1)}
                  </span>
                  {hasText(currentPkg.savedCount) && (
                    <span className="text-secondary-500 dark:text-secondary-400 font-normal">
                      ({currentPkg.savedCount})
                    </span>
                  )}
                </div>
              )}

              {hasText(currentPkg.duration) && (
                <div className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                  <span>Duration: <strong>{currentPkg.duration}</strong></span>
                </div>
              )}

              {hasText(currentPkg.meetingPoint) && (
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                  <span>{currentPkg.meetingPoint}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* HERO MEDIA GALLERY (only rendered if Admin uploaded images) */}
        {galleryList.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-10">
            <div
              className={`${
                galleryList.length > 1 ? 'lg:col-span-8' : 'lg:col-span-12'
              } relative aspect-16/10 max-h-[520px] rounded-3xl overflow-hidden bg-secondary-900 border border-secondary-200 dark:border-[#32363E] shadow-xl group`}
            >
              <Image
                src={activePhoto}
                alt={`${currentPkg.title} - Cover photo`}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 66vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary-950/70 via-transparent to-black/20 pointer-events-none" />

              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="absolute bottom-4 right-4 z-10 flex items-center gap-2 bg-secondary-950/80 hover:bg-secondary-950 text-white backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-lg hover:scale-105"
              >
                <Maximize2 className="w-4 h-4 text-primary-400" />
                <span>View Full Photo</span>
              </button>

              {hasDisplayPrice && (
                <div className="absolute top-4 left-4 z-10 bg-white/95 dark:bg-[#22252A]/95 backdrop-blur-md px-3.5 py-1.5 rounded-xl text-xs font-black text-secondary-950 dark:text-white shadow-md">
                  {currentPkg.price || `${currencyCode} ${cleanPrice.toLocaleString('id-ID')}`}
                  {hasText(currentPkg.pricingUnit) ? ` / ${currentPkg.pricingUnit}` : ''}
                </div>
              )}
            </div>

            {galleryList.length > 1 && (
              <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3.5">
                {galleryList.slice(0, 4).map((imgUrl: string, idx: number) => (
                  <div
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-16/9 lg:aspect-auto lg:h-27 rounded-2xl overflow-hidden border-2 cursor-pointer transition-all shadow-sm ${
                      activeImageIndex === idx
                        ? 'border-primary-500 ring-3 ring-primary-500/30 scale-[1.02]'
                        : 'border-white/80 dark:border-[#32363E] hover:border-secondary-300 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt={`${currentPkg.title} photo ${idx + 1}`}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    <div className="absolute bottom-2 left-2 bg-secondary-950/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
                      Photo {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DYNAMIC SPECIFICATIONS MATRIX (only shows items filled by Admin) */}
        {specItems.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 mb-12">
            {specItems.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#22252A] rounded-2xl p-4 border border-secondary-200/80 dark:border-[#32363E] shadow-2xs flex flex-col justify-between"
                >
                  <div className="flex items-center gap-2 mb-2 text-primary-600 dark:text-primary-400">
                    <IconComp className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
                      {item.label}
                    </span>
                  </div>
                  <p
                    className="text-xs sm:text-sm font-extrabold text-secondary-950 dark:text-white leading-snug break-words"
                    title={item.value}
                  >
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        {/* MAIN BODY: LEFT CONTENT & RIGHT TRIP INQUIRY SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT 8 COLUMNS: TABS & DYNAMIC CONTENT */}
          <div className="lg:col-span-8 space-y-8">
            {availableTabs.length > 1 && (
              <div className="flex items-center gap-2 border-b border-secondary-200/80 dark:border-[#32363E] overflow-x-auto pb-px no-scrollbar">
                {availableTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-3 text-xs sm:text-sm font-extrabold transition-all border-b-2 whitespace-nowrap cursor-pointer ${
                      resolvedActiveTab === tab.id
                        ? 'border-primary-500 text-primary-700 dark:text-primary-400 bg-primary-50/50 dark:bg-primary-500/10 rounded-t-xl'
                        : 'border-transparent text-secondary-600 dark:text-secondary-400 hover:text-secondary-950 dark:hover:text-white hover:border-secondary-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* TAB 1: OVERVIEW & HIGHLIGHTS */}
            {resolvedActiveTab === 'overview' && (
              <div className="space-y-8 animate-fadeIn">
                {(hasText(currentPkg.description) || hasText(currentPkg.shortDescription)) && (
                  <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-secondary-200/80 dark:border-[#32363E] shadow-sm space-y-4">
                    <h2 className="text-xl sm:text-2xl font-black text-secondary-950 dark:text-white">
                      About This Package
                    </h2>
                    {hasText(currentPkg.shortDescription) && (
                      <p className="text-secondary-800 dark:text-secondary-200 text-sm sm:text-base font-semibold leading-relaxed">
                        {currentPkg.shortDescription}
                      </p>
                    )}
                    {hasText(currentPkg.description) && (
                      <p className="text-secondary-700 dark:text-secondary-300 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                        {currentPkg.description}
                      </p>
                    )}
                  </div>
                )}

                {highlightsList.length > 0 && (
                  <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-secondary-200/80 dark:border-[#32363E] shadow-sm">
                    <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 font-bold text-xs uppercase tracking-wider mb-2">
                      <Sparkles className="w-4 h-4" /> Expedition Highlights
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-secondary-950 dark:text-white mb-6">
                      Key Highlights
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {highlightsList.map((highlight: string, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3.5 p-4 rounded-2xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200/60 dark:border-[#32363E] hover:border-primary-400 transition-all"
                        >
                          <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center shrink-0 mt-0.5 font-black text-xs">
                            ✓
                          </div>
                          <span className="text-xs sm:text-sm font-bold text-secondary-900 dark:text-secondary-200 leading-snug">
                            {highlight}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(hasText(currentPkg.safetyInfo) || hasText(currentPkg.pickupArea)) && (
                  <div className="bg-linear-to-br from-primary-500/10 via-white to-secondary-100 dark:from-primary-500/10 dark:via-[#22252A] dark:to-[#17191C] rounded-3xl p-6 sm:p-8 border border-primary-200/80 dark:border-primary-500/30 shadow-sm">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary-500 text-white flex items-center justify-center shrink-0 shadow-md">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div className="space-y-3">
                        <h4 className="text-base sm:text-lg font-black text-secondary-950 dark:text-white">
                          Safety &amp; Pickup Information
                        </h4>
                        {hasText(currentPkg.safetyInfo) && (
                          <p className="text-xs sm:text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed whitespace-pre-line">
                            {currentPkg.safetyInfo}
                          </p>
                        )}
                        {hasText(currentPkg.pickupArea) && (
                          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-secondary-800 dark:text-secondary-200 pt-1">
                            <span className="flex items-center gap-1.5">
                              <Check className="w-4 h-4 text-emerald-600" /> Pickup Area: {currentPkg.pickupArea}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {hasText(currentPkg.importantNotes) && (
                  <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/40 rounded-3xl p-6 sm:p-8 text-secondary-950 dark:text-amber-100">
                    <div className="flex items-start gap-3">
                      <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider mb-1">
                          Important Travel Notes &amp; Requirements
                        </h4>
                        <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-200/90 leading-relaxed whitespace-pre-line">
                          {currentPkg.importantNotes}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: ITINERARY TIMELINE */}
            {resolvedActiveTab === 'itinerary' && itineraryList.length > 0 && (
              <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-secondary-200/80 dark:border-[#32363E] shadow-sm animate-fadeIn">
                <div className="mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    Journey Timeline
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-secondary-950 dark:text-white mt-1">
                    Schedule &amp; Route (Itinerary)
                  </h3>
                </div>

                <div className="relative border-l-2 border-primary-400/50 ml-4 sm:ml-6 space-y-8 pl-6 sm:pl-8 py-2">
                  {itineraryList.map((item: any, idx: number) => (
                    <div key={idx} className="relative group">
                      <div className="absolute -left-[31px] sm:-left-[39px] top-1 w-5 h-5 rounded-full bg-primary-500 ring-4 ring-white dark:ring-[#22252A] shadow-md flex items-center justify-center text-[10px] font-bold text-white" />
                      <div className="bg-secondary-50 dark:bg-[#17191C] p-4 sm:p-5 rounded-2xl border border-secondary-200/70 dark:border-[#32363E] hover:border-primary-400 transition-all space-y-1.5">
                        {(hasText(item.day) || hasText(item.startTime) || hasText(item.location)) && (
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            {(hasText(item.day) || hasText(item.startTime)) && (
                              <span className="inline-block px-3 py-1 rounded-lg bg-primary-100 text-primary-800 text-xs font-black">
                                {item.day || item.startTime}
                              </span>
                            )}
                            {hasText(item.location) && (
                              <span className="text-xs text-secondary-500 dark:text-secondary-400 font-semibold flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-secondary-400" />
                                {item.location}
                              </span>
                            )}
                          </div>
                        )}
                        <h4 className="text-base sm:text-lg font-black text-secondary-950 dark:text-white">
                          {item.title}
                        </h4>
                        {hasText(item.desc) && (
                          <p className="text-xs sm:text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed">
                            {item.desc}
                          </p>
                        )}
                        {hasText(item.note) && (
                          <p className="text-[11px] text-primary-800 dark:text-primary-300 bg-primary-50 dark:bg-primary-500/10 px-2.5 py-1 rounded-lg font-medium inline-block mt-1">
                            Note: {item.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: FACILITIES (INCLUSIONS & EXCLUSIONS) */}
            {resolvedActiveTab === 'facilities' && (includedList.length > 0 || excludedList.length > 0) && (
              <div
                className={`grid grid-cols-1 ${
                  includedList.length > 0 && excludedList.length > 0 ? 'md:grid-cols-2' : ''
                } gap-6 animate-fadeIn`}
              >
                {includedList.length > 0 && (
                  <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-emerald-200/80 dark:border-emerald-700/40 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-emerald-100 dark:border-emerald-800/40">
                      <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black">
                        ✓
                      </div>
                      <div>
                        <h4 className="text-base sm:text-lg font-black text-secondary-950 dark:text-white">Included</h4>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">
                          Facilities &amp; services provided
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-3.5">
                      {includedList.map((text: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-secondary-800 dark:text-secondary-200">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {excludedList.length > 0 && (
                  <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-rose-200/80 dark:border-rose-700/40 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-rose-100 dark:border-rose-800/40">
                      <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-black">
                        ✕
                      </div>
                      <div>
                        <h4 className="text-base sm:text-lg font-black text-secondary-950 dark:text-white">Not Included</h4>
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 font-bold">
                          Optional &amp; personal expenses
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-3.5">
                      {excludedList.map((text: string, i: number) => (
                        <li key={i} className="flex items-start gap-3 text-xs sm:text-sm font-semibold text-secondary-700 dark:text-secondary-300">
                          <X className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span>{text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: PACKING LIST */}
            {resolvedActiveTab === 'packing' && packingList.length > 0 && (
              <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-secondary-200/80 dark:border-[#32363E] shadow-sm animate-fadeIn space-y-6">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    Preparation
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-secondary-950 dark:text-white mt-1">
                    Recommended Packing List
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {packingList.map((pack: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200/70 dark:border-[#32363E] flex items-start gap-3"
                    >
                      <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-black text-xs mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5 className="font-black text-sm text-secondary-950 dark:text-white">{pack.item}</h5>
                          {hasText(pack.category) && (
                            <span className="text-[10px] bg-secondary-200/70 dark:bg-[#2C2F35] text-secondary-700 dark:text-secondary-300 px-2 py-0.5 rounded-md font-bold">
                              {pack.category}
                            </span>
                          )}
                        </div>
                        {hasText(pack.note) && (
                          <p className="text-xs text-secondary-600 dark:text-secondary-400 mt-0.5 leading-relaxed">
                            {pack.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: FAQ */}
            {resolvedActiveTab === 'faq' && faqsList.length > 0 && (
              <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-8 border border-secondary-200/80 dark:border-[#32363E] shadow-sm animate-fadeIn space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    Help &amp; Information
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-secondary-950 dark:text-white mt-1">
                    Package Frequently Asked Questions
                  </h3>
                </div>

                <div className="space-y-3 pt-2">
                  {faqsList.map((faq: any, idx: number) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-secondary-200 dark:border-[#32363E] overflow-hidden transition-all"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full text-left p-4 sm:p-5 bg-secondary-50/50 dark:bg-[#17191C] hover:bg-secondary-100 dark:hover:bg-[#2A2E35] flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-secondary-950 dark:text-white cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <HelpCircle className="w-4 h-4 text-primary-600 shrink-0" />
                            {faq.q}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-secondary-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isOpen && (
                          <div className="p-4 sm:p-5 bg-white dark:bg-[#22252A] border-t border-secondary-200 dark:border-[#32363E] text-xs sm:text-sm text-secondary-700 dark:text-secondary-300 leading-relaxed whitespace-pre-line">
                            {faq.a}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT 4 COLUMNS: TRIP INQUIRY SIDEBAR (STICKY) */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-7 border border-secondary-200/90 dark:border-[#32363E] shadow-xl space-y-6">
              {/* Rate Banner */}
              <div className="pb-4 border-b border-secondary-100 dark:border-[#32363E] space-y-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-secondary-500 dark:text-secondary-400 block">
                  {hasDisplayPrice ? 'Package Rate' : 'Pricing'}
                </span>

                {hasDisplayPrice ? (
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-primary-600 dark:text-primary-400">
                      {currentPkg.price || `${currencyCode} ${cleanPrice.toLocaleString('id-ID')}`}
                    </span>
                    {Number(currentPkg.discountPrice) > 0 && (
                      <span className="text-sm line-through text-secondary-400 font-semibold">
                        {currencyCode} {Number(currentPkg.discountPrice).toLocaleString('id-ID')}
                      </span>
                    )}
                    {hasText(currentPkg.pricingUnit) && (
                      <span className="text-xs font-semibold text-secondary-600 dark:text-secondary-400">
                        / {currentPkg.pricingUnit}
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-lg font-black text-secondary-950 dark:text-white">
                    Custom Quote via WhatsApp
                  </p>
                )}

                {Number(currentPkg.groupDiscountPercent) > 0 && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                    Group discount info: {currentPkg.groupDiscountPercent}% available (confirm via WhatsApp)
                  </p>
                )}

                {hasText(currentPkg.priceNotes) && (
                  <p className="text-[11px] text-secondary-600 dark:text-secondary-400 leading-relaxed pt-1">
                    {currentPkg.priceNotes}
                  </p>
                )}
              </div>

              {/* Date Picker */}
              <div>
                <label className="block text-xs font-extrabold text-secondary-950 dark:text-white uppercase tracking-wider mb-2">
                  Preferred Departure Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-secondary-200 dark:border-[#32363E] bg-secondary-50 dark:bg-[#17191C] text-secondary-950 dark:text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
              </div>

              {/* Travelers Selector */}
              <div>
                <label className="block text-xs font-extrabold text-secondary-950 dark:text-white uppercase tracking-wider mb-2">
                  Number of Travelers (Pax)
                </label>
                <div className="flex items-center justify-between bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] rounded-xl p-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPax((prev) => Math.max(1, prev - 1))}
                    className="w-10 h-10 rounded-lg bg-white dark:bg-[#22252A] border border-secondary-300 dark:border-[#32363E] hover:bg-secondary-100 text-secondary-950 dark:text-white font-black text-lg flex items-center justify-center transition cursor-pointer"
                  >
                    -
                  </button>
                  <div className="text-center">
                    <span className="text-lg font-black text-secondary-950 dark:text-white">{selectedPax}</span>
                    <span className="text-xs text-secondary-500 dark:text-secondary-400 font-medium block">
                      {selectedPax === 1 ? 'Guest' : 'Guests'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedPax((prev) => prev + 1)}
                    className="w-10 h-10 rounded-lg bg-primary-500 hover:bg-primary-400 text-white font-black text-lg flex items-center justify-center transition cursor-pointer shadow-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Dynamic Add-ons Checklist (strictly from Admin) */}
              {rawAddons.length > 0 && (
                <div>
                  <label className="block text-xs font-extrabold text-secondary-950 dark:text-white uppercase tracking-wider mb-2">
                    Optional Add-ons
                  </label>
                  <div className="space-y-2.5">
                    {rawAddons.map((addon: any) => (
                      <label
                        key={addon.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border transition cursor-pointer ${
                          selectedAddons[addon.id]
                            ? 'border-primary-500 bg-primary-50/40 dark:bg-primary-500/10'
                            : 'border-secondary-200/80 dark:border-[#32363E] bg-white dark:bg-[#17191C] hover:border-secondary-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={!!selectedAddons[addon.id]}
                          onChange={(e) =>
                            setSelectedAddons((prev) => ({
                              ...prev,
                              [addon.id]: e.target.checked,
                            }))
                          }
                          className="mt-1 w-4 h-4 accent-primary-600 rounded cursor-pointer"
                        />
                        <div className="text-xs">
                          <p className="font-bold text-secondary-950 dark:text-white leading-tight">{addon.name}</p>
                          {Number(addon.price) > 0 && (
                            <p className="text-[11px] text-primary-700 dark:text-primary-400 font-black mt-0.5">
                              +Rp {Number(addon.price).toLocaleString('id-ID')} {hasText(addon.pricingUnit) ? `(${addon.pricingUnit})` : ''}
                            </p>
                          )}
                          {hasText(addon.description) && (
                            <p className="text-[10px] text-secondary-500 dark:text-secondary-400 mt-0.5 leading-snug">
                              {addon.description}
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Total Calculation Display (only shown when Admin configured numeric pricing) */}
              {(cleanPrice > 0 || calculatedAddonTotal > 0) && (
                <div className="bg-secondary-100 dark:bg-[#17191C] p-4 rounded-2xl border border-secondary-200 dark:border-[#32363E]">
                  {cleanPrice > 0 && (
                    <div className="flex justify-between text-xs text-secondary-600 dark:text-secondary-400 mb-1">
                      <span>
                        Rp {cleanPrice.toLocaleString('id-ID')} × {selectedPax} {selectedPax === 1 ? 'guest' : 'guests'}
                      </span>
                      <span>Rp {(cleanPrice * selectedPax).toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  {calculatedAddonTotal > 0 && (
                    <div className="flex justify-between text-xs text-secondary-600 dark:text-secondary-400 mb-1">
                      <span>Optional Add-ons</span>
                      <span>Rp {calculatedAddonTotal.toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="border-t border-secondary-300/60 dark:border-[#32363E] pt-2 mt-2 flex justify-between items-baseline">
                    <span className="font-black text-xs uppercase tracking-wider text-secondary-950 dark:text-white">
                      Estimated Total
                    </span>
                    <span className="text-xl font-black text-primary-600 dark:text-primary-400">{formattedTotal}</span>
                  </div>
                </div>
              )}

              {/* CTA Trip Inquiry Buttons */}
              <button
                type="button"
                onClick={handleInquireNow}
                className="w-full py-4 px-6 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-black text-sm tracking-wide shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
              >
                <Sparkles className="w-5 h-5 text-white" />
                <span>INQUIRE THIS PACKAGE</span>
              </button>

              <a
                href={getWhatsAppLink(
                  WhatsAppTemplates.bookTrip(currentPkg.title, formattedTotal || currentPkg.price || undefined, selectedDate, selectedPax)
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-6 rounded-2xl bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/40 text-[#128C7E] dark:text-[#25D366] font-bold text-xs tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <FaWhatsapp className="w-4 h-4 text-[#25D366]" />
                <span>DIRECT WHATSAPP CHAT</span>
              </a>

              <p className="text-[11px] text-center text-secondary-500 dark:text-secondary-400 leading-tight">
                No automatic charge. Submitting opens WhatsApp so our coordinator can manually verify availability and final pricing with you.
              </p>
            </div>
          </div>
        </div>

        {/* DEPARTURE SCHEDULES & PACKAGE REVIEWS (shown strictly when present) */}
        {((Array.isArray(currentPkg.schedules) &&
          currentPkg.schedules.some((s: any) => s.status === 'OPEN')) ||
          (Array.isArray(currentPkg.reviews) && currentPkg.reviews.length > 0)) && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.isArray(currentPkg.schedules) &&
              currentPkg.schedules.some((s: any) => s.status === 'OPEN') && (
                <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-7 border border-secondary-200/80 dark:border-[#32363E] shadow-xs space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                      Availability Calendar
                    </span>
                    <h3 className="text-xl font-black text-secondary-950 dark:text-white mt-1">
                      Open Departure Schedules
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {currentPkg.schedules
                      .filter((s: any) => s.status === 'OPEN')
                      .map((sch: any) => {
                        const remaining = Math.max(0, (Number(sch.availableSlots) || 0) - (Number(sch.bookedSlots) || 0));
                        return (
                          <div
                            key={sch.id || sch.departureDate}
                            className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200/70 dark:border-[#32363E] text-xs"
                          >
                            <div className="flex items-center gap-2.5 font-bold text-secondary-950 dark:text-white">
                              <Calendar className="w-4 h-4 text-primary-500" />
                              <span>{sch.departureDate}</span>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                              {remaining} slot{remaining !== 1 ? 's' : ''} left
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

            {Array.isArray(currentPkg.reviews) && currentPkg.reviews.length > 0 && (
              <div className="bg-white dark:bg-[#22252A] rounded-3xl p-6 sm:p-7 border border-secondary-200/80 dark:border-[#32363E] shadow-xs space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    Verified Feedback
                  </span>
                  <h3 className="text-xl font-black text-secondary-950 dark:text-white mt-1">
                    Traveler Reviews
                  </h3>
                </div>
                <div className="space-y-3">
                  {currentPkg.reviews.slice(0, 4).map((rev: any) => (
                    <div
                      key={rev.id}
                      className="p-4 rounded-2xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200/70 dark:border-[#32363E] space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-secondary-950 dark:text-white">
                          {rev.authorName}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= (Number(rev.rating) || 5)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-secondary-300 dark:text-secondary-600'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-secondary-700 dark:text-secondary-300 leading-relaxed italic">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* RELATED PACKAGES SECTION */}
        {relatedPackages.length > 0 && (
          <div className="mt-20 pt-12 border-t border-secondary-200/80 dark:border-[#32363E]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                  More Expeditions
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-secondary-950 dark:text-white mt-1">
                  Related Tour Packages
                </h3>
              </div>
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 dark:text-primary-400 hover:underline transition"
              >
                <span>View All Packages</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedPackages.map((pkg) => {
                const relHref = `/packages/${pkg.slug || pkg.id}`;
                return (
                  <div
                    key={pkg.id}
                    className="bg-white dark:bg-[#22252A] rounded-3xl border border-secondary-200/80 dark:border-[#32363E] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="relative aspect-16/10 overflow-hidden bg-secondary-100 dark:bg-[#17191C] flex items-center justify-center">
                        {hasText(pkg.coverImage || pkg.image) ? (
                          <Image
                            src={pkg.coverImage || pkg.image}
                            alt={pkg.title}
                            fill
                            unoptimized
                            sizes="(max-width: 1024px) 100vw, 33vw"
                            className="object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <Mountain className="w-8 h-8 text-secondary-400" />
                        )}
                        {hasText(pkg.duration) && (
                          <span className="absolute top-3 left-3 bg-secondary-950/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-md">
                            {pkg.duration}
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        {Number(pkg.rating) > 0 && (
                          <div className="flex items-center gap-1 text-primary-500 text-xs mb-2 font-bold">
                            <Star className="w-3.5 h-3.5 fill-primary-500" />
                            <span>{Number(pkg.rating).toFixed(1)}</span>
                          </div>
                        )}
                        <h4 className="font-extrabold text-base text-secondary-950 dark:text-white group-hover:text-primary-600 transition leading-snug line-clamp-2 mb-2">
                          {pkg.title}
                        </h4>
                        {(Array.isArray(pkg.highlights) && pkg.highlights.length > 0) ? (
                          <p className="text-xs text-secondary-600 dark:text-secondary-400 line-clamp-2">
                            {pkg.highlights.join(' • ')}
                          </p>
                        ) : hasText(pkg.shortDescription || pkg.description) ? (
                          <p className="text-xs text-secondary-600 dark:text-secondary-400 line-clamp-2">
                            {pkg.shortDescription || pkg.description}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="p-5 pt-4 border-t border-secondary-100 dark:border-[#32363E] mt-2 flex items-center justify-between">
                      <div>
                        {hasText(pkg.price) ? (
                          <>
                            <span className="text-[10px] text-secondary-500 dark:text-secondary-400 block">Rate</span>
                            <span className="text-sm font-black text-primary-600 dark:text-primary-400">{pkg.price}</span>
                          </>
                        ) : (
                          <span className="text-xs font-semibold text-secondary-500 dark:text-secondary-400">
                            Quote via WhatsApp
                          </span>
                        )}
                      </div>
                      <Link
                        href={relHref}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-secondary-950 hover:bg-primary-500 text-white text-xs font-bold transition-all"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {isLightboxOpen && galleryList.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-secondary-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8 animate-fadeIn"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div className="flex items-center justify-between text-white max-w-7xl mx-auto w-full">
            <span className="text-sm font-bold">
              {currentPkg.title} - Photo {activeImageIndex + 1} of {galleryList.length}
            </span>
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div
            className="relative max-w-5xl max-h-[75vh] mx-auto w-full flex items-center justify-center my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activePhoto}
              alt="Lightbox photo"
              width={1600}
              height={1067}
              unoptimized
              className="max-h-[75vh] w-auto object-contain rounded-2xl shadow-2xl"
            />
          </div>

          {galleryList.length > 1 && (
            <div className="flex items-center justify-center gap-3 overflow-x-auto py-2" onClick={(e) => e.stopPropagation()}>
              {galleryList.map((img: string, i: number) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition cursor-pointer ${
                    activeImageIndex === i ? 'border-primary-500 scale-110' : 'border-white/40 opacity-60'
                  }`}
                >
                  <Image src={img} alt="thumb" width={64} height={48} unoptimized className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
