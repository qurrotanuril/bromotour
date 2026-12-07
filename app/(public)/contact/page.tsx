'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { FaWhatsapp, FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa';
import { COMPANY_INFO, OFFICIAL_SOCIAL_LINKS } from '@/lib/constants';
import { getWhatsAppLink, WhatsAppTemplates } from '@/lib/whatsapp';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) {
      setError('Please fill in your name, email, and message.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          subject: subject || 'Mount Bromo Travel Inquiry',
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send message.');
      }

      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'An error occurred, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCFAF6] dark:bg-[#17191C]">
      {/* Hero */}
      <section className="relative pt-32 pb-20 bg-[#17191C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/bromo/bromo-penanjakan.jpg"
            alt="Contact Mount Bromo Trip team"
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/65 to-[#17191C]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary-500/20 border border-primary-500/35 text-primary-300 text-xs font-bold uppercase tracking-[0.18em] mb-4">
            <Mail className="w-3.5 h-3.5" />
            Get in Touch
          </span>
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl">
            Plan Your{' '}
            <span className="font-editorial italic font-normal text-primary-400">
              Mount Bromo
            </span>{' '}
            Expedition
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mt-4 leading-relaxed">
            Questions about 4WD jeep availability, private pickups from Surabaya or Malang, or custom group itineraries? Our local team is ready to help.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-7 space-y-6">
              <div>
                <h2 className="font-heading text-2xl font-extrabold text-secondary-950 dark:text-white mb-2">
                  Basecamp &amp; Support
                </h2>
                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                  Reach us directly via WhatsApp for immediate dispatch assistance or send an email inquiry.
                </p>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-950 dark:text-white">Basecamp Address</p>
                    <p className="text-secondary-500 dark:text-secondary-400 mt-0.5">{COMPANY_INFO.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-950 dark:text-white">Phone &amp; WhatsApp</p>
                    <p className="text-secondary-500 dark:text-secondary-400 mt-0.5">{COMPANY_INFO.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-950 dark:text-white">Email</p>
                    <p className="text-secondary-500 dark:text-secondary-400 mt-0.5">{COMPANY_INFO.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-600 dark:text-primary-400 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-secondary-950 dark:text-white">Operating Hours</p>
                    <p className="text-secondary-500 dark:text-secondary-400 mt-0.5">{COMPANY_INFO.operatingHours}</p>
                  </div>
                </div>
              </div>

              <a
                href={getWhatsAppLink(WhatsAppTemplates.generalInquiry())}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
              >
                <FaWhatsapp className="w-5 h-5" />
                <span>Chat on WhatsApp</span>
              </a>

              {(OFFICIAL_SOCIAL_LINKS.instagram || OFFICIAL_SOCIAL_LINKS.facebook || OFFICIAL_SOCIAL_LINKS.youtube) && (
                <div className="pt-4 border-t border-secondary-100 dark:border-[#32363E] flex items-center gap-3">
                  {OFFICIAL_SOCIAL_LINKS.instagram && (
                    <a href={OFFICIAL_SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-9 h-9 rounded-full bg-secondary-100 dark:bg-[#17191C] flex items-center justify-center text-secondary-700 dark:text-secondary-300 hover:text-primary-500 transition">
                      <FaInstagram className="w-4 h-4" />
                    </a>
                  )}
                  {OFFICIAL_SOCIAL_LINKS.facebook && (
                    <a href={OFFICIAL_SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-9 h-9 rounded-full bg-secondary-100 dark:bg-[#17191C] flex items-center justify-center text-secondary-700 dark:text-secondary-300 hover:text-primary-500 transition">
                      <FaFacebook className="w-4 h-4" />
                    </a>
                  )}
                  {OFFICIAL_SOCIAL_LINKS.youtube && (
                    <a href={OFFICIAL_SOCIAL_LINKS.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-9 h-9 rounded-full bg-secondary-100 dark:bg-[#17191C] flex items-center justify-center text-secondary-700 dark:text-secondary-300 hover:text-primary-500 transition">
                      <FaYoutube className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] p-7 sm:p-9">
              <h2 className="font-heading text-2xl font-extrabold text-secondary-950 dark:text-white mb-2">
                Send a Message
              </h2>
              <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-6">
                We typically reply within 1–2 hours during operating hours.
              </p>

              {submitted && (
                <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 text-sm flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Thank you! Your message has been received by our Mount Bromo Trip team.</span>
                </div>
              )}

              {error && (
                <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-sm flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full h-11 px-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@example.com"
                      className="w-full h-11 px-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                      WhatsApp / Phone
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+62 812 3456 7890"
                      className="w-full h-11 px-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                      Subject
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Private Sunrise Jeep Inquiry"
                      className="w-full h-11 px-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-secondary-700 dark:text-secondary-300 mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your preferred travel dates, pickup city, and group size..."
                    className="w-full p-4 rounded-xl bg-secondary-50 dark:bg-[#17191C] border border-secondary-200 dark:border-[#32363E] text-sm text-secondary-950 dark:text-white focus:outline-none focus:border-primary-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-primary-500 hover:bg-primary-600 disabled:opacity-60 text-white font-bold text-sm transition cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{loading ? 'Sending...' : 'Send Inquiry'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
