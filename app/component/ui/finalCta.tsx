'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useBookingModal } from '@/lib/bookingModalStore';

export default function FinalCta() {
  const { openBookingModal } = useBookingModal();

  return (
    <section className="relative py-24 lg:py-32 bg-[#17191C] text-white overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src="/images/bromo/bromo-penanjakan.jpg"
          alt="Mount Bromo and Mount Batok above a glowing sea of clouds"
          fill
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17191C] via-[#17191C]/65 to-[#17191C]/80" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-500/20 border border-primary-500/40 text-primary-300 text-xs font-bold uppercase tracking-[0.2em] mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          Mount Bromo Expeditions
        </span>

        <h2 className="font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-5">
          Ready for Your Next{' '}
          <span className="font-editorial italic font-normal text-primary-400">
            Adventure?
          </span>
        </h2>

        <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed mb-9">
          Discover the beauty of Mount Bromo, cross the volcanic Sea of Sand in a classic 4WD jeep, and create unforgettable memories in East Java.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => openBookingModal()}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm sm:text-base transition-all shadow-lg cursor-pointer"
          >
            <span>Plan Your Trip</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <Link
            href="/custom-package"
            className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-md text-white font-semibold text-sm sm:text-base transition"
          >
            Plan Custom Itinerary
          </Link>
        </div>
      </div>
    </section>
  );
}
