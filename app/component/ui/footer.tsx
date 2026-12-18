'use client';

import Link from 'next/link';
import { Mail, Phone, MapPin, Instagram, Facebook, Youtube } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { COMPANY_INFO, OFFICIAL_SOCIAL_LINKS } from '@/lib/constants';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="bg-[#17191C] text-[#FCFAF6] border-t border-[#2C2F35]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
        {/* Brand Identity */}
        <div className="pb-8 border-b border-[#2C2F35]">
          <Link href="/" className="inline-flex items-center" aria-label="Bromo Travel & Tour Home">
            <BrandLogo variant="dark-bg" size="footer" />
          </Link>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-10">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-primary-500 mb-4">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-secondary-400">
              <li><Link href="/" className="hover:text-white transition">Home</Link></li>
              <li><Link href="/packages" className="hover:text-white transition">Tour Packages</Link></li>
              <li><Link href="/destinations" className="hover:text-white transition">Destinations</Link></li>
              <li><Link href="/gallery" className="hover:text-white transition">Photo Gallery</Link></li>
              <li><Link href="/blog" className="hover:text-white transition">Travel Journal</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-primary-500 mb-4">
              Support &amp; Planning
            </h3>
            <ul className="space-y-2.5 text-sm text-secondary-400">
              <li><Link href="/custom-package" className="hover:text-white transition">Custom Private Trip</Link></li>
              <li><Link href="/booking" className="hover:text-white transition">Check Booking Status</Link></li>
              <li><Link href="/about" className="hover:text-white transition">About Us</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">Frequently Asked Questions</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact &amp; Inquiries</Link></li>
            </ul>
          </div>

          <div className="sm:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-primary-500 mb-4">
              Basecamp &amp; Contact
            </h3>
            <div className="space-y-3 text-sm text-secondary-400">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary-500 shrink-0 mt-1" />
                <span>{COMPANY_INFO.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-primary-500 shrink-0" />
                <a href={`tel:${COMPANY_INFO.phone.replace(/\s+/g, '')}`} className="hover:text-white transition">
                  {COMPANY_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-primary-500 shrink-0" />
                <a href={OFFICIAL_SOCIAL_LINKS.email} className="hover:text-white transition">
                  {COMPANY_INFO.email}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-2.5 mt-6">
              {OFFICIAL_SOCIAL_LINKS.instagram && (
                <a
                  href={OFFICIAL_SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 rounded-full bg-[#22252A] border border-[#32363E] flex items-center justify-center text-secondary-300 hover:text-primary-400 hover:border-primary-500/50 transition"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {OFFICIAL_SOCIAL_LINKS.facebook && (
                <a
                  href={OFFICIAL_SOCIAL_LINKS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 rounded-full bg-[#22252A] border border-[#32363E] flex items-center justify-center text-secondary-300 hover:text-primary-400 hover:border-primary-500/50 transition"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {OFFICIAL_SOCIAL_LINKS.youtube && (
                <a
                  href={OFFICIAL_SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-9 h-9 rounded-full bg-[#22252A] border border-[#32363E] flex items-center justify-center text-secondary-300 hover:text-primary-400 hover:border-primary-500/50 transition"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              <a
                href={OFFICIAL_SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center gap-2 px-3.5 h-9 rounded-full bg-[#22252A] border border-[#32363E] text-xs font-semibold text-secondary-300 hover:text-emerald-400 hover:border-emerald-500/50 transition"
              >
                <FaWhatsapp className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp Support</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-[#2C2F35] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-secondary-500">
          <p>&copy; {new Date().getFullYear()} Mount Bromo Trip. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/terms" className="hover:text-secondary-300 transition">Travel Terms</Link>
            <Link href="/privacy" className="hover:text-secondary-300 transition">Privacy Policy</Link>
            <Link href="/admin/login" className="hover:text-secondary-300 transition">Staff Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
