'use client';

import { use, useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, MapPin, ArrowUpRight, Clock, Star } from 'lucide-react';
import { defaultDestinations, Destination, getDestinationBySlugFromList } from '@/app/lib/destinationsStorage';
import { TourPackage } from '@/app/lib/packagesStorage';
import { useBookingModal } from '@/lib/bookingModalStore';

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { openBookingModal } = useBookingModal();

  const [destination, setDestination] = useState<Destination | undefined>(() =>
    getDestinationBySlugFromList(defaultDestinations, slug)
  );
  const [packages, setPackages] = useState<TourPackage[]>([]);

  useEffect(() => {
    fetch('/api/destinations')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.destinations)) {
          const found = getDestinationBySlugFromList(data.destinations, slug);
          if (found) setDestination(found);
        }
      })
      .catch(() => {});

    fetch('/api/trips')
      .then((res) => res.json())
      .then((data) => {
        const list = data.packages || data.trips;
        if (data.success && Array.isArray(list)) {
          setPackages(list);
        }
      })
      .catch(() => {});
  }, [slug]);

  if (!destination) {
    return (
      <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C] flex flex-col items-center justify-center p-6 text-center pt-28">
        <h1 className="font-heading text-3xl font-extrabold text-secondary-950 dark:text-white mb-3">
          Destination Not Found
        </h1>
        <Link
          href="/destinations"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 text-white text-sm font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Destinations
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={destination.image || '/images/bromo/bromo-hero-sunrise.jpg'}
            alt={destination.name}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#17191C] via-[#17191C]/60 to-[#17191C]/80" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/80 hover:text-primary-400 mb-6 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            All Destinations
          </Link>

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-primary-500 text-white text-xs font-bold">
              <MapPin className="w-3.5 h-3.5" />
              {destination.tag || 'Tengger Caldera'}
            </span>
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            {destination.name}
          </h1>
          <p className="text-base sm:text-lg text-white/85 max-w-2xl mt-4 leading-relaxed">
            {destination.description}
          </p>
        </div>
      </section>

      {/* Editorial Details + Related Tour Packages */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-16">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-secondary-950 dark:text-white">
              About {destination.name}
            </h2>
            <p className="text-secondary-600 dark:text-secondary-400 leading-relaxed">
              Located within the Bromo Tengger Semeru National Park ecosystem in East Java, {destination.name} is one of the essential highlights of any Mount Bromo expedition. Whether experienced at first light aboard a 4WD Toyota Land Cruiser or explored during a multi-day highland overland, the landscape delivers dramatic volcanic geology and unforgettable photography.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() =>
                  openBookingModal({
                    specialRequests: `Interested in visiting ${destination.name}`,
                  })
                }
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm transition cursor-pointer"
              >
                <span>Plan a Trip to {destination.name}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-6 space-y-4">
              <h3 className="font-heading text-lg font-bold text-secondary-950 dark:text-white">
                Visitor Essentials
              </h3>
              <ul className="space-y-3 text-sm text-secondary-600 dark:text-secondary-400">
                <li className="flex justify-between border-b border-secondary-100 dark:border-[#32363E] pb-2.5">
                  <span>Region</span>
                  <strong className="text-secondary-950 dark:text-white">East Java, Indonesia</strong>
                </li>
                <li className="flex justify-between border-b border-secondary-100 dark:border-[#32363E] pb-2.5">
                  <span>Best Time</span>
                  <strong className="text-secondary-950 dark:text-white">04:30 AM – 09:30 AM</strong>
                </li>
                <li className="flex justify-between border-b border-secondary-100 dark:border-[#32363E] pb-2.5">
                  <span>Recommended Gear</span>
                  <strong className="text-secondary-950 dark:text-white">Warm Jacket &amp; Dust Mask</strong>
                </li>
                <li className="flex justify-between">
                  <span>Access</span>
                  <strong className="text-secondary-950 dark:text-white">4WD Jeep / Guided Tour</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Related Tour Packages (only shown when active packages exist in DB) */}
        {packages.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
                  Expeditions
                </span>
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-secondary-950 dark:text-white mt-1">
                  Related Tour Packages
                </h2>
              </div>
              <Link href="/packages" className="text-sm font-bold text-primary-600 dark:text-primary-400 hover:underline">
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {packages.slice(0, 3).map((pkg) => (
                <article
                  key={pkg.id}
                  className="rounded-3xl overflow-hidden bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] flex flex-col justify-between"
                >
                  <div>
                    <Link href={`/packages/${pkg.slug || pkg.id}`} className="block relative aspect-[16/10] overflow-hidden bg-secondary-100 dark:bg-[#17191C]">
                      {pkg.image && (
                        <Image
                          src={pkg.image}
                          alt={pkg.title}
                          fill
                          className="object-cover"
                        />
                      )}
                    </Link>
                    <div className="p-5">
                      {(pkg.duration?.trim() || (pkg.rating && pkg.rating > 0)) && (
                        <div className="flex items-center justify-between text-xs text-secondary-500 mb-2">
                          {pkg.duration?.trim() ? (
                            <span className="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 font-semibold">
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
                      <h3 className="font-heading text-base font-extrabold text-secondary-950 dark:text-white mb-2">
                        <Link href={`/packages/${pkg.slug || pkg.id}`}>{pkg.title}</Link>
                      </h3>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center justify-between">
                    {pkg.price?.trim() ? (
                      <span className="font-heading text-sm font-extrabold text-secondary-950 dark:text-white">
                        {pkg.price}
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-secondary-500 dark:text-secondary-400">
                        Quote via WhatsApp
                      </span>
                    )}
                    <Link
                      href={`/packages/${pkg.slug || pkg.id}`}
                      className="px-4 py-2 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold transition"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
