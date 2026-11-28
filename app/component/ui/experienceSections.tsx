'use client';

import { Sunrise, Truck, ShieldCheck, Headphones } from 'lucide-react';
import { motion } from 'framer-motion';

const HIGHLIGHTS = [
  {
    icon: Sunrise,
    title: 'Stunning Sunrise Experience',
    description: 'Front-row access to Penanjakan & King Kong Hill viewpoints above the sea of clouds.',
  },
  {
    icon: Truck,
    title: '4WD Jeep Adventure',
    description: 'Classic Toyota Land Cruisers built for the volcanic Sea of Sand and caldera trails.',
  },
  {
    icon: ShieldCheck,
    title: 'Professional Local Guide',
    description: 'Licensed English-speaking Tenggerese guides prioritizing safety and photography.',
  },
  {
    icon: Headphones,
    title: '24/7 Customer Support',
    description: 'Dedicated WhatsApp concierge from airport pickup through your final drop-off.',
  },
];

export default function ExperienceSections() {
  return (
    <section id="highlights" className="relative z-20 -mt-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white dark:bg-[#22252A] rounded-3xl p-5 sm:p-7 border border-secondary-200 dark:border-[#32363E] shadow-xl"
      >
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex items-start gap-4 p-3 rounded-2xl hover:bg-secondary-50 dark:hover:bg-[#17191C]/60 transition-colors"
            >
              <div className="w-11 h-11 rounded-2xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading text-sm font-bold text-secondary-950 dark:text-white leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </motion.div>
    </section>
  );
}
