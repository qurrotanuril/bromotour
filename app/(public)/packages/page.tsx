'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  Clock,
  Star,
  Check,
  ArrowUpRight,
  SlidersHorizontal,
  Sparkles,
  Mountain,
} from 'lucide-react';
import { TourPackage } from '../../lib/packagesStorage';
import { useBookingModal } from '@/lib/bookingModalStore';
import { getWhatsAppLink, WhatsAppTemplates } from '@/lib/whatsapp';
import { FaWhatsapp } from 'react-icons/fa';

function parseNumericPrice(priceStr?: string): number {
  if (!priceStr) return 0;
  const digits = priceStr.replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

function PackagesMarketplaceContent() {
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get('category');
  const { openBookingModal } = useBookingModal();

  const [packagesData, setPackagesData] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryFromUrl || 'all');
  const [durationFilter, setDurationFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<string>('all');

  useEffect(() => {
    if (categoryFromUrl) {
      setSelectedCategory(categoryFromUrl);
    }
  }, [categoryFromUrl]);

  useEffect(() => {
    setLoading(true);
    fetch('/api/trips')
      .then((res) => res.json())
      .then((data) => {
        const list = data.packages || data.trips;
        if (data.success && Array.isArray(list)) {
          setPackagesData(list);
        } else {
          setPackagesData([]);
        }
      })
      .catch(() => setPackagesData([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredPackages = useMemo(() => {
    return packagesData.filter((pkg) => {
      if (selectedCategory !== 'all' && pkg.category !== selectedCategory) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = pkg.title.toLowerCase().includes(q);
        const matchesDesc = (pkg.description || '').toLowerCase().includes(q);
        const matchesHighlights = (pkg.highlights || []).some((h) => h.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesHighlights) return false;
      }

      if (durationFilter !== 'all') {
        const dur = (pkg.duration || '').toLowerCase();
        if (durationFilter === '1day' && !dur.includes('1 day') && !dur.includes('1 hari') && !dur.includes('sunrise') && !dur.includes('midnight')) {
          return false;
        }
        if (durationFilter === 'multi' && (dur.includes('1 day') || dur.includes('1 hari'))) {
          return false;
        }
      }

      if (priceFilter !== 'all') {
        const num = parseNumericPrice(pkg.price);
        if (priceFilter === 'under1m' && num >= 1000000) return false;
        if (priceFilter === '1m-2m' && (num < 1000000 || num > 2000000)) return false;
        if (priceFilter === 'above2m' && num <= 2000000) return false;
      }

      return true;
    });
  }, [packagesData, selectedCategory, searchQuery, durationFilter, priceFilter]);

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Cinematic Page Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/bromo-jeep-adventure.jpg"
            alt="Mount Bromo 4WD Land Cruiser tour packages"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/65 to-[#17191C]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <Mountain className="w-3.5 h-3.5" />
            Mount Bromo Expeditions
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            Curated Bromo &amp; East Java{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Tour Packages
            </span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-4 leading-relaxed">
            Compare sunrise 4WD jeep tours, private family expeditions, and multi-day East Java overland adventures with direct WhatsApp inquiry and personalized coordination.
          </p>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="relative z-20 -mt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-4 sm:p-6 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-secondary-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Bromo sunrise, jeep, waterfall..."
                className="w-full h-11 pl-11 pr-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full h-11 px-3.5 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
              >
                <option value="all">All Categories</option>
                <option value="midnight">Midnight Sunrise</option>
                <option value="private">Private Tours</option>
                <option value="regular">Shared Open Trip</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value)}
                aria-label="Filter by duration"
                className="w-full h-11 px-3.5 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
              >
                <option value="all">Any Duration</option>
                <option value="1day">1 Day / Sunrise</option>
                <option value="multi">2D1N &amp; Multi-Day</option>
              </select>
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                aria-label="Filter by price"
                className="w-full h-11 px-3.5 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
              >
                <option value="all">Any Budget</option>
                <option value="under1m">Under IDR 1,000,000</option>
                <option value="1m-2m">IDR 1M – 2M</option>
                <option value="above2m">Above IDR 2,000,000</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400">
            <SlidersHorizontal className="w-4 h-4 text-primary-500" />
            <span>
              Showing <strong className="text-secondary-950 dark:text-white">{filteredPackages.length}</strong> expedition{filteredPackages.length === 1 ? '' : 's'}
            </span>
          </div>

          <Link
            href="/custom-package"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Need a custom private itinerary?</span>
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] rounded-3xl skeleton-shimmer" />
            ))}
          </div>
        ) : packagesData.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-10 sm:p-14 text-center max-w-3xl mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-primary-500/15 text-primary-600 dark:text-primary-400 flex items-center justify-center mx-auto">
              <Mountain className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-heading text-2xl font-extrabold text-secondary-950 dark:text-white">
                No Tour Packages Published Yet
              </h3>
              <p className="text-sm text-secondary-600 dark:text-secondary-400 max-w-xl mx-auto leading-relaxed">
                Our curated Mount Bromo tour packages are currently being prepared by the administrator. In the meantime, feel free to send a Trip Inquiry or reach out via WhatsApp to plan your dates and pickup route.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openBookingModal({ packageName: 'Custom / Flexible Mount Bromo Inquiry' })}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition cursor-pointer"
              >
                <span>Plan Trip Inquiry</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href={getWhatsAppLink(WhatsAppTemplates.generalInquiry())}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366]/10 hover:bg-[#25D366]/20 border border-[#25D366]/40 text-emerald-700 dark:text-emerald-400 text-sm font-bold transition"
              >
                <FaWhatsapp className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        ) : filteredPackages.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-12 text-center">
            <h3 className="font-heading text-xl font-bold text-secondary-950 dark:text-white mb-2">
              No matching packages found
            </h3>
            <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
              Try clearing your filters or submit a Trip Inquiry tailored to your schedule.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setDurationFilter('all');
                setPriceFilter('all');
              }}
              className="px-6 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => {
              const detailHref = `/packages/${pkg.slug || pkg.id}`;
              const displayPrice = pkg.price?.trim();
              const hasImage = Boolean(pkg.image?.trim());

              return (
                <article
                  key={pkg.id}
                  className="group rounded-3xl overflow-hidden bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] flex flex-col justify-between hover:border-primary-500/50 transition-all shadow-sm"
                >
                  <div>
                    <Link href={detailHref} className="block relative aspect-[16/11] overflow-hidden bg-secondary-100 dark:bg-[#17191C]">
                      {hasImage ? (
                        <Image
                          src={pkg.image}
                          alt={pkg.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-secondary-400">
                          <Mountain className="w-10 h-10" />
                        </div>
                      )}
                      {pkg.badge?.trim() && (
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary-500 text-white text-[11px] font-bold uppercase tracking-wider">
                          {pkg.badge}
                        </span>
                      )}
                    </Link>

                    <div className="p-6">
                      {(pkg.duration?.trim() || (pkg.rating && pkg.rating > 0)) && (
                        <div className="flex items-center justify-between text-xs text-secondary-500 dark:text-secondary-400 mb-2.5">
                          {pkg.duration?.trim() ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-primary-600 dark:text-primary-400">
                              <Clock className="w-3.5 h-3.5" />
                              {pkg.duration}
                            </span>
                          ) : <span />}
                          {pkg.rating && pkg.rating > 0 ? (
                            <span className="inline-flex items-center gap-1 font-bold text-secondary-950 dark:text-white">
                              <Star className="w-3.5 h-3.5 text-primary-500 fill-primary-500" />
                              {pkg.rating.toFixed(1)}
                            </span>
                          ) : null}
                        </div>
                      )}

                      <h2 className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white leading-snug mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        <Link href={detailHref}>{pkg.title}</Link>
                      </h2>

                      {pkg.description && (
                        <p className="text-xs sm:text-sm text-secondary-500 dark:text-secondary-400 line-clamp-2 mb-4 leading-relaxed">
                          {pkg.description}
                        </p>
                      )}

                      {Array.isArray(pkg.highlights) && pkg.highlights.length > 0 && (
                        <ul className="space-y-1.5 mb-2">
                          {pkg.highlights.slice(0, 3).map((hl, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-secondary-700 dark:text-secondary-300">
                              <Check className="w-3.5 h-3.5 text-primary-500 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{hl}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="px-6 py-5 border-t border-secondary-100 dark:border-[#32363E] flex items-end justify-between gap-3">
                    <div>
                      {displayPrice ? (
                        <>
                          <span className="block text-[10px] uppercase tracking-wider text-secondary-500 dark:text-secondary-400">
                            Rate
                          </span>
                          <span className="font-heading text-lg font-extrabold text-secondary-950 dark:text-white">
                            {displayPrice}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs font-semibold text-secondary-500 dark:text-secondary-400">
                          Quote via WhatsApp
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={detailHref}
                        className="px-3.5 py-2 rounded-full border border-secondary-200 dark:border-[#32363E] text-xs font-semibold text-secondary-900 dark:text-white hover:border-primary-500 transition"
                      >
                        Details
                      </Link>
                      <button
                        type="button"
                        onClick={() => openBookingModal({ tripPackageId: pkg.id, packageName: pkg.title })}
                        className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold transition cursor-pointer"
                      >
                        <span>Inquire</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function PackagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]" />}>
      <PackagesMarketplaceContent />
    </Suspense>
  );
}
