'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Star, Check, ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { defaultPackages, TourPackage } from '@/app/lib/packagesStorage';
import { useBookingModal } from '@/lib/bookingModalStore';

export default function PackagesSections() {
  const [packages, setPackages] = useState<TourPackage[]>(defaultPackages);
  const { openBookingModal } = useBookingModal();

  useEffect(() => {
    fetch('/api/trips')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.packages || data.trips) && (data.packages || data.trips).length > 0) {
          setPackages(data.packages || data.trips);
        }
      })
      .catch(() => {});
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
              Popular Mount Bromo{' '}
              <span className="text-primary-500">Tour Packages</span>
            </h2>
            <p className="text-sm sm:text-base text-secondary-400 mt-3 leading-relaxed">
              From midnight 4WD sunrise runs to multi-day East Java overland journeys, every expedition is crafted for comfort, safety, and unforgettable light.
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

        {/* Horizontal Editorial Package Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {featuredPackages.map((pkg, idx) => (
            <motion.article
              key={pkg.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="group grid grid-cols-1 sm:grid-cols-12 rounded-3xl overflow-hidden bg-[#22252A] border border-[#32363E] hover:border-primary-500/50 transition-all"
            >
              {/* Image */}
              <div className="sm:col-span-5 relative min-h-[240px] sm:min-h-full overflow-hidden">
                <Image
                  src={pkg.image || '/images/bromo/bromo-hero-sunrise.jpg'}
                  alt={pkg.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 40vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {pkg.badge && (
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-primary-500 text-white text-[11px] font-bold uppercase tracking-wider shadow-sm">
                    {pkg.badge}
                  </span>
                )}
              </div>

              {/* Content */}
              <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-secondary-400 mb-2.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-primary-400">
                      <Clock className="w-3.5 h-3.5" />
                      {pkg.duration}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-white">
                      <Star className="w-3.5 h-3.5 text-primary-400 fill-primary-400" />
                      {pkg.rating?.toFixed(1) || '5.0'}
                    </span>
                  </div>

                  <h3 className="font-heading text-xl font-extrabold text-white leading-snug mb-2 group-hover:text-primary-400 transition-colors">
                    <Link href={`/packages/${pkg.id}`}>{pkg.title}</Link>
                  </h3>

                  <p className="text-xs sm:text-sm text-secondary-400 line-clamp-2 mb-4 leading-relaxed">
                    {pkg.description}
                  </p>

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
                    <span className="block text-[10px] uppercase tracking-wider text-secondary-400">
                      Starting from
                    </span>
                    <span className="font-heading text-lg font-extrabold text-white">
                      {pkg.price}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/packages/${pkg.id}`}
                      className="px-3.5 py-2 rounded-full border border-[#32363E] hover:border-white/40 text-xs font-semibold text-white transition"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => openBookingModal({ packageName: pkg.title })}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <span>Book Now</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
