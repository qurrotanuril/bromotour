'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Mountain, ShieldCheck, Truck, Compass, HeartHandshake, ArrowRight } from 'lucide-react';
import { useBookingModal } from '@/lib/bookingModalStore';

const VALUES = [
  {
    icon: Compass,
    title: 'Authentic Local Expertise',
    desc: 'Our guides and 4WD jeep drivers live around the Tengger Caldera and know every sunrise ridge, ash trail, and hidden viewpoint.',
  },
  {
    icon: Truck,
    title: 'Reliable 4WD Fleet',
    desc: 'Well-maintained Toyota Land Cruisers and private air-conditioned transfers ensure safe, comfortable travel across mountain terrain.',
  },
  {
    icon: ShieldCheck,
    title: 'Transparent Operations',
    desc: 'Clear itineraries, official National Park entry tickets, and straightforward pricing with zero surprise fees.',
  },
  {
    icon: HeartHandshake,
    title: 'Respect for Tengger Culture',
    desc: 'We partner directly with local Cemoro Lawang families and highland communities to support sustainable mountain tourism.',
  },
];

export default function AboutPage() {
  const { openBookingModal } = useBookingModal();

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/tengger-village.jpg"
            alt="Cemoro Lawang highland village at Mount Bromo"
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
            About Mount Bromo Trip
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            Guiding Travelers Across the{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Tengger Caldera
            </span>
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-4 leading-relaxed">
            Dedicated to crafting safe, memorable, and deeply authentic Mount Bromo and East Java adventures for international travelers.
          </p>
        </div>
      </section>

      {/* Editorial Intro */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Who We Are
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-secondary-950 dark:text-white leading-tight">
              A Local Expedition Team Built Around{' '}
              <span className="text-primary-500">Mount Bromo</span>
            </h2>
            <p className="text-secondary-600 dark:text-secondary-400 leading-relaxed">
              Mount Bromo Trip connects international travelers with the dramatic volcanic landscapes of East Java. From pre-dawn 4WD Land Cruiser ascents up Mount Penanjakan to quiet walks across the Sea of Sand and Savanna Teletubbies, every itinerary is designed for comfort, timing, and safety.
            </p>
            <p className="text-secondary-600 dark:text-secondary-400 leading-relaxed">
              Whether you are departing from Surabaya, Malang, Probolinggo, or continuing overland across East Java, our responsive team handles logistics seamlessly so you can focus on the sunrise.
            </p>
            <div className="pt-3 flex flex-wrap gap-3">
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition"
              >
                <span>Explore Tour Packages</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => openBookingModal()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-secondary-950 dark:text-white text-sm font-bold hover:border-primary-500 transition cursor-pointer"
              >
                Plan Your Trip
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-[#22252A]">
              <Image
                src="/images/bromo/bromo-jeep-adventure.jpg"
                alt="4WD Land Cruiser Jeep at Mount Bromo"
                fill
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-[#22252A] mt-8">
              <Image
                src="/images/bromo/madakaripura-waterfall.jpg"
                alt="Madakaripura Waterfall in East Java"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24 bg-[#F7F1E8] dark:bg-[#22252A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
              Our Principles
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-secondary-950 dark:text-white mt-2">
              Why Travelers Trust Us
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map((val) => {
              const Icon = val.icon;
              return (
                <div
                  key={val.title}
                  className="rounded-3xl bg-white dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] p-6"
                >
                  <div className="w-11 h-11 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading text-lg font-bold text-secondary-950 dark:text-white mb-2">
                    {val.title}
                  </h3>
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
