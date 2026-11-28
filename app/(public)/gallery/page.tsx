'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Camera, Maximize2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { defaultStories } from '@/app/lib/stories';

interface GalleryItem {
  id: string;
  title: string;
  image: string;
  category?: string;
  caption?: string;
}

export default function GalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>(defaultStories);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetch('/api/gallery')
      .then((res) => res.json())
      .then((data) => {
        const list = data.items || data.gallery;
        if (data.success && Array.isArray(list) && list.length > 0) {
          setItems(list);
        }
      })
      .catch(() => {});
  }, []);

  const categories = ['all', ...Array.from(new Set(items.map((i) => (i.category || 'bromo').toLowerCase())))];
  const filtered =
    selectedCategory === 'all'
      ? items
      : items.filter((i) => (i.category || 'bromo').toLowerCase() === selectedCategory);

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/bromo-crater-rim.jpg"
            alt="Mount Bromo editorial photography gallery"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/65 to-[#17191C]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <Camera className="w-3.5 h-3.5" />
            Editorial Photography
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            Mount Bromo{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Visual Journal
            </span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-4 leading-relaxed">
            Moments captured across golden sunrises, volcanic ash plains, emerald savannas, and East Java&apos;s highland trails.
          </p>
        </div>
      </section>

      {/* Category Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] text-secondary-700 dark:text-secondary-300 hover:border-primary-500'
              }`}
            >
              {cat === 'all' ? 'All Photos' : cat}
            </button>
          ))}
        </div>
      </section>

      {/* Masonry Grid */}
      <section className="py-12 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 space-y-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative w-full break-inside-avoid rounded-2xl overflow-hidden bg-[#22252A] text-left cursor-pointer block"
            >
              <div className="relative w-full aspect-[4/3]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17191C]/85 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#17191C]/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-4 h-4" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-primary-400">
                    {item.category || 'Bromo'}
                  </span>
                  <h2 className="font-heading text-sm sm:text-base font-bold text-white mt-0.5">
                    {item.title}
                  </h2>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Fullscreen Lightbox */}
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
              <div className="p-6">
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
    </div>
  );
}
