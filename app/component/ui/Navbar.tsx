'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Menu, X, Mountain, ArrowUpRight, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { MAIN_NAV_LINKS } from './navConfig';
import ThemeToggle from './themeToggle';
import { useBookingModal } from '@/lib/bookingModalStore';

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { openBookingModal } = useBookingModal();

  // Transparent over hero on homepage and top hero pages until scrolled
  const hasHeroHeader =
    pathname === '/' ||
    pathname === '/packages' ||
    pathname === '/destinations' ||
    pathname === '/gallery' ||
    pathname === '/blog' ||
    pathname === '/about' ||
    pathname === '/contact' ||
    pathname === '/custom-package' ||
    pathname === '/faq';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isTransparent = hasHeroHeader && !scrolled && !mobileMenuOpen;

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-[#17191C]/80 via-[#17191C]/40 to-transparent py-4'
          : 'bg-[#FCFAF6]/95 dark:bg-[#17191C]/95 backdrop-blur-md border-b border-secondary-200/80 dark:border-[#2C2F35] py-3 shadow-xs'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center text-white shadow-sm group-hover:bg-primary-600 transition-colors">
            <Mountain className="w-5 h-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span
              className={`font-heading text-base sm:text-lg font-extrabold tracking-tight transition-colors ${
                isTransparent ? 'text-white' : 'text-secondary-950 dark:text-white'
              }`}
            >
              Mount Bromo <span className="text-primary-500">Trip</span>
            </span>
            <span
              className={`text-[10px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                isTransparent ? 'text-white/75' : 'text-secondary-500 dark:text-secondary-400'
              }`}
            >
              East Java Expeditions
            </span>
          </div>
        </Link>

        {/* Center Navigation */}
        <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
          {MAIN_NAV_LINKS.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 text-sm font-medium rounded-full transition-colors ${
                  active
                    ? isTransparent
                      ? 'text-white bg-white/15 font-semibold'
                      : 'text-primary-600 dark:text-primary-400 bg-primary-500/10 font-semibold'
                    : isTransparent
                    ? 'text-white/85 hover:text-white hover:bg-white/10'
                    : 'text-secondary-700 dark:text-secondary-300 hover:text-secondary-950 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-[#22252A]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle transparent={isTransparent} />

          <Link
            href="/custom-package"
            className={`hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors ${
              isTransparent
                ? 'border-white/25 text-white hover:bg-white/10'
                : 'border-secondary-200 dark:border-[#32363E] text-secondary-800 dark:text-secondary-200 hover:border-primary-500 hover:text-primary-600'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-primary-500" />
            <span>Custom Trip</span>
          </Link>

          <button
            type="button"
            onClick={() => openBookingModal()}
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:shadow-md cursor-pointer"
          >
            <span>Book a Trip</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`xl:hidden p-2.5 rounded-full border transition-colors cursor-pointer ${
              isTransparent
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-secondary-950 dark:text-white'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="xl:hidden absolute top-full inset-x-0 bg-[#FCFAF6] dark:bg-[#17191C] border-b border-secondary-200 dark:border-[#2C2F35] shadow-xl px-4 py-6"
          >
            <nav className="flex flex-col gap-1.5 max-w-md mx-auto">
              {MAIN_NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-primary-500 text-white'
                        : 'text-secondary-800 dark:text-secondary-200 hover:bg-secondary-100 dark:hover:bg-[#22252A]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="w-2 h-2 rounded-full bg-white" />}
                  </Link>
                );
              })}

              <div className="pt-4 mt-2 border-t border-secondary-200 dark:border-[#2C2F35] grid grid-cols-2 gap-2.5">
                <Link
                  href="/custom-package"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-secondary-200 dark:border-[#32363E] text-secondary-900 dark:text-white text-xs font-bold"
                >
                  <Sparkles className="w-3.5 h-3.5 text-primary-500" />
                  Custom Trip
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openBookingModal();
                  }}
                  className="flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-xs font-bold cursor-pointer"
                >
                  Book a Trip
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
