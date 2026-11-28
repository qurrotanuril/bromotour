'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HelpCircle, ChevronDown, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

const FALLBACK_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What time does the Mount Bromo sunrise tour start?',
    answer:
      'If you are staying in Cemoro Lawang, 4WD jeep pickup begins around 03:00 – 03:30 AM. Departures from Malang or Surabaya typically start around 00:00 – 00:30 AM to arrive at Penanjakan viewpoint comfortably before dawn.',
    category: 'schedule',
  },
  {
    id: 'faq-2',
    question: 'How cold is it at Mount Penanjakan and Bromo crater?',
    answer:
      'Pre-dawn temperatures at the 2,770m viewpoint range between 4°C and 10°C (39°F – 50°F), often with brisk mountain wind. We strongly recommend wearing a warm fleece or windproof jacket, long pants, gloves, and a beanie.',
    category: 'preparation',
  },
  {
    id: 'faq-3',
    question: 'Is the hike to Mount Bromo crater difficult?',
    answer:
      'The walk across the Sea of Sand and up the 250 concrete stairs to the crater rim is moderate and takes roughly 30–45 minutes each way. Optional local horse rides are also available across the sandy base.',
    category: 'trekking',
  },
  {
    id: 'faq-4',
    question: 'Are National Park entrance tickets and 4WD jeeps included?',
    answer:
      'Yes, all our standard and private Mount Bromo packages include the 4WD Toyota Land Cruiser jeep, local driver, and Bromo Tengger Semeru National Park admission unless noted otherwise.',
    category: 'booking',
  },
  {
    id: 'faq-5',
    question: 'Can I customize a private trip with Madakaripura Waterfall or Tumpak Sewu?',
    answer:
      'Yes! You can build a tailored itinerary via our Custom Trip planner or contact our team on WhatsApp to combine Mount Bromo with Madakaripura Waterfall, Tumpak Sewu, or Surabaya/Malang transfers.',
    category: 'custom',
  },
];

export default function FaqPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>(FALLBACK_FAQS);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    fetch('/api/faqs')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.faqs) && data.faqs.length > 0) {
          setFaqs(data.faqs);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/bromo-savanna.jpg"
            alt="Mount Bromo Savanna Teletubbies"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/65 to-[#17191C]" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <HelpCircle className="w-3.5 h-3.5" />
            Traveler Information
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight">
            Frequently Asked{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Questions
            </span>
          </h1>
          <p className="text-base text-white/80 max-w-2xl mx-auto mt-4">
            Everything you need to know about Mount Bromo sunrise timing, 4WD jeeps, weather, and bookings.
          </p>
        </div>
      </section>

      {/* Accordion */}
      <section className="py-16 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-3.5">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-heading text-base font-bold text-secondary-950 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-primary-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-5 text-sm text-secondary-600 dark:text-secondary-400 leading-relaxed border-t border-secondary-100 dark:border-[#32363E] pt-4">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-12 rounded-3xl bg-[#F7F1E8] dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-8 text-center">
          <h2 className="font-heading text-xl font-bold text-secondary-950 dark:text-white mb-2">
            Still have questions?
          </h2>
          <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-5">
            Our East Java trip specialists are available daily to help plan your Mount Bromo expedition.
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold transition"
          >
            <span>Contact Our Team</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}

