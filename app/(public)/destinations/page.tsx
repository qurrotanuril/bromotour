'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ArrowUpRight, Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import { defaultDestinations, Destination } from '@/app/lib/destinationsStorage';

export default function DestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>(defaultDestinations);
  const [activeTag, setActiveTag] = useState('All');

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

  const tags = ['All', ...Array.from(new Set(destinations.map((d) => d.tag || 'East Java')))];
  const filtered = activeTag === 'All' ? destinations : destinations.filter((d) => (d.tag || 'East Java') === activeTag);

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Cinematic Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/bromo-sea-of-sand.jpg"
            alt="Mount Bromo Tengger Caldera destinations"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/65 to-[#17191C]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <Compass className="w-3.5 h-3.5" />
            Destination Discovery
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            Explore Mount Bromo &amp;{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Surroundings
            </span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-4 leading-relaxed">
            From 2,770m sunrise ridges and volcanic ash deserts to emerald highland savannas and sacred canyon waterfalls across East Java.
          </p>
        </div>
      </section>

      {/* Filter Pills */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                activeTag === tag
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] text-secondary-700 dark:text-secondary-300 hover:border-primary-500'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {/* Editorial Grid */}
      <section className="py-12 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((dest, idx) => {
            const slug = dest.slug || dest.id.replace('dest-', '');
            return (
              <motion.article
                key={dest.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.04 }}
                className="group rounded-3xl overflow-hidden bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] hover:border-primary-500/50 transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  <Link href={`/destinations/${slug}`} className="block relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={dest.image || '/images/bromo/bromo-hero-sunrise.jpg'}
                      alt={dest.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#17191C]/80 backdrop-blur-md text-primary-400 text-[11px] font-bold">
                      <MapPin className="w-3 h-3" />
                      {dest.tag || 'East Java'}
                    </span>
                  </Link>

                  <div className="p-6">
                    <h2 className="font-heading text-xl font-extrabold text-secondary-950 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                      <Link href={`/destinations/${slug}`}>{dest.name}</Link>
                    </h2>
                    <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                      {dest.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <Link
                    href={`/destinations/${slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    <span>Explore Destination</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
