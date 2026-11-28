'use client';

import { Compass, Truck, SlidersHorizontal, ShieldCheck, Headphones } from 'lucide-react';
import { motion } from 'framer-motion';

const REASONS = [
  {
    icon: Compass,
    title: 'Experienced Local Guides',
    desc: 'Born and raised around the Tengger Caldera, our guides know the quietest sunrise ledges and safest crater trails.',
  },
  {
    icon: Truck,
    title: 'Comfortable 4WD Jeep',
    desc: 'Well-maintained Toyota Land Cruisers engineered for steep mountain switchbacks and deep volcanic ash.',
  },
  {
    icon: SlidersHorizontal,
    title: 'Flexible Tour Packages',
    desc: 'Choose from shared sunrise runs, private family expeditions, or custom multi-day East Java overlands.',
  },
  {
    icon: ShieldCheck,
    title: 'Safe and Reliable Service',
    desc: 'Licensed mountain crew, official National Park permits, dust masks, and punctual pre-dawn pickups.',
  },
  {
    icon: Headphones,
    title: 'Professional Customer Support',
    desc: 'Responsive English-speaking trip planners available 24/7 via WhatsApp and email before and during your tour.',
  },
];

export default function ChooseUs() {
  return (
    <section className="py-20 lg:py-24 bg-[#F7F1E8] dark:bg-[#22252A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary-600 dark:text-primary-400">
            Why Travel With Us
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-secondary-950 dark:text-white tracking-tight mt-2">
            Crafted for Unforgettable{' '}
            <span className="font-editorial italic font-normal text-primary-600 dark:text-primary-400">
              Highland Journeys
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {REASONS.map((reason, idx) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="rounded-2xl bg-white dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] p-6 flex flex-col justify-between hover:border-primary-500/50 transition-colors"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-heading text-base font-bold text-secondary-950 dark:text-white mb-2">
                    {reason.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-secondary-500 dark:text-secondary-400 leading-relaxed">
                    {reason.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
