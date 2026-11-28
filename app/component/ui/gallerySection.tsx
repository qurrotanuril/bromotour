'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface GalleryPhoto {
  id: string;
  title: string;
  image: string;
  category?: string;
  caption?: string;
}

const FALLBACK_GALLERY: GalleryPhoto[] = [
  {
    id: 'gal-1',
    title: 'Golden Dawn Over Mount Bromo & Semeru',
    image: '/images/bromo/bromo-hero-sunrise.jpg',
    category: 'Sunrise',
    caption: 'First light illuminating the Tengger Caldera above the morning sea of clouds.',
  },
  {
    id: 'gal-2',
    title: '4WD Land Cruiser in the Sea of Sand',
    image: '/images/bromo/bromo-sea-of-sand.jpg',
    category: 'Jeep',
    caption: 'Crossing the volcanic ash desert toward Luhur Poten Temple.',
  },
  {
    id: 'gal-3',
    title: 'Emerald Hills of Savanna Teletubbies',
    image: '/images/bromo/bromo-savanna.jpg',
    category: 'Savanna',
    caption: 'Lush green meadows tucked behind the volcanic crater rim.',
  },
  {
    id: 'gal-4',
    title: 'Madakaripura Sacred Canyon',
    image: '/images/bromo/madakaripura-waterfall.jpg',
    category: 'Waterfall',
    caption: 'Sunbeams piercing through the 200-meter waterfall mist.',
  },
  {
    id: 'gal-5',
    title: 'Crater Rim Sulfur Mist',
    image: '/images/bromo/bromo-crater-rim.jpg',
    category: 'Crater',
    caption: 'Walking along Mount Bromo’s dramatic volcanic ridge.',
  },
  {
    id: 'gal-6',
    title: 'Cemoro Lawang Twilight',
    image: '/images/bromo/tengger-village.jpg',
    category: 'Culture',
    caption: 'The highland Tenggerese village perched above the caldera.',
  },
];

export default function GallerySection() {
  const [items, setItems] = useState<GalleryPhoto[]>(FALLBACK_GALLERY);
  const [lightboxItem, setLightboxItem] = useState<GalleryPhoto | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items.slice(0, 6));
        }
      })
      .catch(() => {});
  }, []);

  const displayItems = items.slice(0, 6);

  return (
    <section className="py-20 lg:py-24 bg-[#FCFAF6] dark:bg-[#17191C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Immersive Travel Gallery
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-secondary-950 dark:text-white tracking-tight mt-2">
              Captured Across{' '}
              <span className="text-primary-500">East Java</span>
            </h2>
          </div>

          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-sm font-bold text-secondary-950 dark:text-white hover:border-primary-500 hover:text-primary-600 transition self-start md:self-auto"
          >
            <span>View All Gallery</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Asymmetrical Editorial Masonry Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 auto-rows-[220px] sm:auto-rows-[240px]">
          {displayItems.map((item, idx) => {
            // Asymmetrical spans
            const spanClass =
              idx === 0
                ? 'lg:col-span-6 lg:row-span-2'
                : idx === 1
                ? 'lg:col-span-3 lg:row-span-1'
                : idx === 2
                ? 'lg:col-span-3 lg:row-span-2'
                : idx === 3
                ? 'lg:col-span-3 lg:row-span-1'
                : idx === 4
                ? 'lg:col-span-6 lg:row-span-1'
                : 'lg:col-span-6 lg:row-span-1';

            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, scale: 0.98 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                onClick={() => setLightboxItem(item)}
                className={`group relative rounded-2xl overflow-hidden bg-[#22252A] text-left cursor-pointer ${spanClass}`}
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17191C]/85 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

                <div className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#17191C]/60 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                  {item.category && (
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-primary-400 mb-1">
                      {item.category}
                    </span>
                  )}
                  <h3 className="font-heading text-sm sm:text-base font-bold text-white line-clamp-1">
                    {item.title}
                  </h3>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-[100] bg-[#17191C]/95 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full rounded-3xl overflow-hidden bg-[#22252A] border border-white/15 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close lightbox"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#17191C]/80 text-white hover:bg-primary-500 transition flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative aspect-[16/10] w-full bg-black">
                <Image
                  src={lightboxItem.image}
                  alt={lightboxItem.title}
                  fill
                  className="object-contain"
                />
              </div>
              <div className="p-5 sm:p-6">
                <span className="text-xs font-bold uppercase tracking-wider text-primary-400">
                  {lightboxItem.category || 'Mount Bromo'}
                </span>
                <h3 className="font-heading text-xl font-bold text-white mt-1">
                  {lightboxItem.title}
                </h3>
                {lightboxItem.caption && (
                  <p className="text-sm text-secondary-400 mt-1">{lightboxItem.caption}</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
