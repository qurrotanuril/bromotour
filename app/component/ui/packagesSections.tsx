'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Star, Check, ArrowRight, ArrowUpRight, Compass, Mountain } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { TourPackage } from '@/app/lib/packagesStorage';
import { useBookingModal } from '@/lib/bookingModalStore';
import { getWhatsAppLink, WhatsAppTemplates } from '@/lib/whatsapp';

export default function PackagesSections() {
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const { openBookingModal } = useBookingModal();

  useEffect(() => {
    fetch('/api/trips')
      .then((res) => res.json())
      .then((data) => {
        const list = data.packages || data.trips;
        if (data.success && Array.isArray(list)) {
          setPackages(list);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featuredPackages = packages.slice(0, 4);

  return (
    <section className="py-20 lg:py-28 bg-[#17191C] text-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-500">
              Curated Expeditions
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight mt-2">
              Mount Bromo{' '}
              <span className="text-primary-500">Tour Packages</span>
            </h2>
            <p className="text-sm sm:text-base text-secondary-400 mt-3 leading-relaxed">
              Explore published Mount Bromo trips curated by our local team, or submit a trip inquiry to arrange a tailored itinerary directly via WhatsApp.
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#22252A] hover:bg-primary-500 border border-[#32363E] hover:border-primary-500 text-white text-sm font-bold transition-all self-start md:self-auto"
          >
            <span>View All Packages</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[1, 2].map((n) => (
              <div key={n} className="h-72 rounded-3xl bg-[#22252A] border border-[#32363E] animate-pulse" />
            ))}
          </div>
        ) : featuredPackages.length === 0 ? (
          <div className="rounded-3xl bg-[#22252A] border border-[#32363E] p-8 sm:p-12 text-center max-w-3xl mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center text-primary-400 mx-auto">
              <Compass className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h3 className="font-heading text-2xl font-extrabold text-white">
                Packages Are Currently Being Updated
              </h3>
              <p className="text-sm text-secondary-400 max-w-xl mx-auto leading-relaxed">
                Our team is updating our tour catalog. You can still plan your dates and pickup preferences through our Trip Inquiry form or reach us directly on WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openBookingModal({ packageName: 'Custom / Flexible Mount Bromo Inquiry' })}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition cursor-pointer"
              >
                <span>Start Trip Inquiry</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href={getWhatsAppLink(WhatsAppTemplates.generalInquiry())}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-emerald-300 text-sm font-bold transition"
              >
                <FaWhatsapp className="w-4 h-4" />
                <span>Inquire via WhatsApp</span>
              </a>
            </div>
          </div>
        ) : (
          /* Horizontal Editorial Package Cards */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredPackages.map((pkg, idx) => {
              const detailHref = `/packages/${pkg.slug || pkg.id}`;
              const displayPrice = pkg.price?.trim();
              const hasImage = Boolean(pkg.image?.trim());

              return (
                <motion.article
                  key={pkg.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                  className="group grid grid-cols-1 sm:grid-cols-12 rounded-3xl overflow-hidden bg-[#22252A] border border-[#32363E] hover:border-primary-500/50 transition-all"
                >
                  {/* Image */}
                  <div className="sm:col-span-5 relative min-h-[240px] sm:min-h-full overflow-hidden bg-[#1B1D22] flex items-center justify-center">
                    {hasImage ? (
                      <Image
                        src={pkg.image}
                        alt={pkg.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 40vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <Mountain className="w-12 h-12 text-secondary-600" />
                    )}
                    {pkg.badge?.trim() && (
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary-500 text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                    <div>
                      {(pkg.duration?.trim() || (pkg.rating && pkg.rating > 0)) && (
                        <div className="flex items-center justify-between gap-2 text-xs text-secondary-400 mb-2.5">
                          {pkg.duration?.trim() ? (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-primary-400">
                              <Clock className="w-3.5 h-3.5" />
                              {pkg.duration}
                            </span>
                          ) : <span />}
                          {pkg.rating && pkg.rating > 0 ? (
                            <span className="inline-flex items-center gap-1 font-semibold text-white">
                              <Star className="w-3.5 h-3.5 text-primary-400 fill-primary-400" />
                              {pkg.rating.toFixed(1)}
                            </span>
                          ) : null}
                        </div>
                      )}

                      <h3 className="font-heading text-xl font-extrabold text-white leading-snug mb-2 group-hover:text-primary-400 transition-colors">
                        <Link href={detailHref}>{pkg.title}</Link>
                      </h3>

                      {pkg.description && (
                        <p className="text-xs sm:text-sm text-secondary-400 line-clamp-2 mb-4 leading-relaxed">
                          {pkg.description}
                        </p>
                      )}

                      {Array.isArray(pkg.highlights) && pkg.highlights.length > 0 && (
                        <ul className="space-y-1.5 mb-5">
                          {pkg.highlights.slice(0, 3).map((hl, i) => (
                            <li key={i} className="flex items-start gap-2 text-xs text-secondary-300">
                              <Check className="w-3.5 h-3.5 text-primary-500 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{hl}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#32363E] flex items-end justify-between gap-3">
                      <div>
                        {displayPrice ? (
                          <>
                            <span className="block text-[10px] uppercase tracking-wider text-secondary-400">
                              Rate
                            </span>
                            <span className="font-heading text-lg font-extrabold text-white">
                              {displayPrice}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-semibold text-secondary-400">
                            Quote via WhatsApp
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={detailHref}
                          className="px-3.5 py-2 rounded-full border border-[#32363E] hover:border-white/40 text-xs font-semibold text-white transition"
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
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
