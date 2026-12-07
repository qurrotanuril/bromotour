'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Play,
  Calendar,
  Users,
  MapPin,
  ChevronDown,
  X,
  Compass,
} from 'lucide-react';
import { useBookingModal } from '@/lib/bookingModalStore';

export default function HeroSection() {
  const { openBookingModal } = useBookingModal();
  const [pickup, setPickup] = useState('Malang');
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState(2);
  const [tripInterest, setTripInterest] = useState('Custom / Flexible Mount Bromo Inquiry');
  const [videoOpen, setVideoOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleQuickInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    openBookingModal({
      packageName: tripInterest,
      pickupLocation: `${pickup} City / Hotel`,
      tourDate: date || todayStr,
      participants: guests,
    });
  };

  return (
    <section className="relative min-h-[92vh] lg:min-h-[96vh] flex items-center bg-[#17191C] text-white overflow-hidden pt-28 pb-24 lg:pb-28">
      {/* Full-bleed Panoramic Mount Bromo Sunrise Photograph */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/bromo/bromo-hero-sunrise.jpg"
          alt="Panoramic golden sunrise over Mount Bromo, Mount Batok, and Mount Semeru in East Java"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#17191C]/90 via-[#17191C]/65 to-[#17191C]/45" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17191C] via-transparent to-[#17191C]/50" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-end">
          {/* Editorial Headline & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="lg:col-span-7 xl:col-span-8"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs font-semibold tracking-wider uppercase text-primary-300 mb-6">
              <span className="w-2 h-2 rounded-full bg-primary-500 animate-pulse" />
              Tengger Caldera • East Java, Indonesia
            </div>

            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-extrabold tracking-tight leading-[1.08] text-white mb-6">
              Explore the{' '}
              <span className="font-editorial italic font-normal text-primary-400">
                Majestic
              </span>{' '}
              <br className="hidden sm:block" />
              <span className="text-primary-500">Mount Bromo</span>
            </h1>

            <p className="text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed mb-8">
              Witness breathtaking sunrises, vast seas of sand, and unforgettable 4WD jeep adventures in the heart of East Java with licensed local expedition guides.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm sm:text-base transition-all shadow-lg hover:translate-y-[-1px]"
              >
                <span>Explore Tour Packages</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                className="inline-flex items-center gap-3 px-6 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-md text-white font-semibold text-sm sm:text-base transition-all cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center text-white">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </span>
                <span>Watch Video</span>
              </button>
            </div>
          </motion.div>

          {/* Floating Trip Inquiry / Plan Your Trip Panel */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
            className="lg:col-span-5 xl:col-span-4"
          >
            <form
              onSubmit={handleQuickInquiry}
              className="rounded-3xl bg-[#22252A]/90 backdrop-blur-xl border border-white/15 p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary-400">
                    Trip Inquiry
                  </p>
                  <h2 className="font-heading text-lg font-bold text-white mt-0.5">
                    Plan Your Bromo Trip
                  </h2>
                </div>
                <div className="w-10 h-10 rounded-xl bg-primary-500/15 border border-primary-500/30 flex items-center justify-center text-primary-400">
                  <Compass className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                    Trip Style
                  </label>
                  <select
                    value={tripInterest}
                    onChange={(e) => setTripInterest(e.target.value)}
                    aria-label="Trip Style"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#17191C] border border-white/15 text-sm text-white focus:outline-none focus:border-primary-500"
                  >
                    <option value="Custom / Flexible Mount Bromo Inquiry">Custom / Flexible Mount Bromo Trip</option>
                    <option value="Mount Bromo Sunrise 4WD Jeep Inquiry">Mount Bromo Sunrise 4WD Jeep</option>
                    <option value="Multi-Day Bromo & East Java Inquiry">Multi-Day Bromo &amp; East Java</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                    Pickup City
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-primary-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={pickup}
                      onChange={(e) => setPickup(e.target.value)}
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#17191C] border border-white/15 text-sm text-white focus:outline-none focus:border-primary-500"
                    >
                      <option value="Malang">Malang City / Station</option>
                      <option value="Surabaya">Surabaya Airport / Hotel</option>
                      <option value="Probolinggo">Probolinggo Station / Hotel</option>
                      <option value="Cemoro Lawang">Cemoro Lawang Village Rim</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                      Preferred Date
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-primary-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="date"
                        min={todayStr}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#17191C] border border-white/15 text-sm text-white focus:outline-none focus:border-primary-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-white/70 mb-1.5">
                      Travelers
                    </label>
                    <div className="relative">
                      <Users className="w-4 h-4 text-primary-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={guests}
                        onChange={(e) => setGuests(Number(e.target.value))}
                        className="w-full h-11 pl-10 pr-3 rounded-xl bg-[#17191C] border border-white/15 text-sm text-white focus:outline-none focus:border-primary-500"
                      >
                        {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                          <option key={num} value={num}>
                            {num} {num === 1 ? 'Guest' : 'Guests'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full h-12 mt-1 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue Trip Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-white/65 text-center mt-3.5">
                Saves your inquiry reference &bull; Pricing &amp; schedule confirmed via WhatsApp
              </p>
            </form>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <a
        href="#highlights"
        aria-label="Scroll to experience highlights"
        className="hidden sm:flex absolute bottom-16 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-1 text-white/65 hover:text-primary-400 transition"
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.22em]">Scroll</span>
        <ChevronDown className="w-4 h-4 animate-bounce" />
      </a>

      {/* Expedition Reel / Preview Modal */}
      <AnimatePresence>
        {videoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-[#17191C]/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setVideoOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl rounded-3xl overflow-hidden bg-[#22252A] border border-white/15 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setVideoOpen(false)}
                aria-label="Close video preview"
                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#17191C]/80 text-white hover:bg-primary-500 transition flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative aspect-video w-full">
                <Image
                  src="/images/bromo/bromo-penanjakan.jpg"
                  alt="Mount Bromo Penanjakan sunrise expedition preview"
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#17191C] via-[#17191C]/30 to-transparent flex flex-col justify-end p-6 sm:p-8">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-400 mb-2">
                    Mount Bromo Expedition Reel
                  </span>
                  <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white mb-2">
                    03:30 AM Jeep Ascent to Golden Dawn
                  </h3>
                  <p className="text-sm text-white/80 max-w-xl mb-5">
                    Experience the full circuit from Mount Penanjakan&apos;s 2,770m ridge across the volcanic Sea of Sand to the smoking Bromo crater rim and emerald Savanna Teletubbies.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/packages"
                      onClick={() => setVideoOpen(false)}
                      className="px-6 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition"
                    >
                      Explore All Packages
                    </Link>
                    <Link
                      href="/gallery"
                      onClick={() => setVideoOpen(false)}
                      className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 transition"
                    >
                      Open Photo Gallery
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
