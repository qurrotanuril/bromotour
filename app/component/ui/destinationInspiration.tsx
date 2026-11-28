'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { defaultDestinations, Destination } from '@/app/lib/destinationsStorage';

export default function DestinationInspiration() {
  const [destinations, setDestinations] = useState<Destination[]>(defaultDestinations);

  useEffect(() => {
    fetch('/api/destinations')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.destinations) && data.destinations.length > 0) {
          setDestinations(data.destinations);
        }
      })
      .catch(() => {});
  }, []);

  const visibleDestinations = destinations.slice(0, 7);

  return (
    <section className="py-20 lg:py-24 bg-[#FCFAF6] dark:bg-[#17191C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Popular Destinations
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary-950 dark:text-white tracking-tight mt-2">
              Iconic Landscapes of the{' '}
              <span className="font-editorial italic font-normal text-primary-500">
                Tengger Caldera
              </span>
            </h2>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-sm font-bold text-secondary-950 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 transition group self-start md:self-auto"
          >
            <span>Explore All Destinations</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>

        {/* Varying Vertical & Editorial Photography Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5">
          {visibleDestinations.map((dest, idx) => {
            // Varying column spans & heights for editorial composition
            const layoutClass =
              idx === 0
                ? 'lg:col-span-5 aspect-[4/5] sm:aspect-[4/5]'
                : idx === 1 || idx === 2
                ? 'lg:col-span-3 sm:aspect-[3/4] aspect-[4/5]'
                : idx === 3
                ? 'lg:col-span-4 aspect-[4/4]'
                : 'lg:col-span-4 aspect-[4/4]';

            const slug = dest.slug || dest.id.replace('dest-', '');

            return (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className={`group relative rounded-3xl overflow-hidden bg-[#22252A] ${layoutClass}`}
              >
                <Image
                  src={dest.image || '/images/bromo/bromo-hero-sunrise.jpg'}
                  alt={dest.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17191C]/95 via-[#17191C]/35 to-transparent" />

                <div className="absolute top-4 left-4">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#17191C]/75 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-primary-300">
                    <MapPin className="w-3 h-3 text-primary-400" />
                    {dest.tag || 'East Java'}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <h3 className="font-heading text-xl font-extrabold text-white mb-1.5">
                    {dest.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 line-clamp-2 mb-4 leading-relaxed">
                    {dest.description}
                  </p>
                  <Link
                    href={`/destinations/${slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-400 hover:text-primary-300 transition"
                  >
                    <span>View Details</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
