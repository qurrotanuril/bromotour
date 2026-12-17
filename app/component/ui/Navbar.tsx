'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Menu, X, Mountain, ArrowUpRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { MAIN_NAV_ITEMS, NavItem } from './navConfig';
import ThemeToggle from './themeToggle';
import { useBookingModal } from '@/lib/bookingModalStore';

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDesktopDropdown, setOpenDesktopDropdown] = useState<string | null>(null);
  const [openMobileAccordion, setOpenMobileAccordion] = useState<string | null>('Packages');
  const { openBookingModal } = useBookingModal();
  const navRef = useRef<HTMLDivElement>(null);

  const hasHeroHeader =
    pathname === '/' ||
    pathname === '/packages' ||
    pathname === '/destinations' ||
    pathname?.startsWith('/destinations/') ||
    pathname === '/gallery' ||
    pathname === '/blog' ||
    pathname === '/about' ||
    pathname === '/contact' ||
    pathname === '/custom-package' ||
    pathname === '/faq' ||
    pathname === '/booking' ||
    pathname === '/terms' ||
    pathname === '/privacy';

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
    setOpenDesktopDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDesktopDropdown(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDesktopDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isTransparent = hasHeroHeader && !scrolled && !mobileMenuOpen;

  const isItemActive = (item: NavItem): boolean => {
    if (item.href) {
      if (item.href === '/') return pathname === '/';
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
    }
    if (item.children) {
      return item.children.some((child) => {
        const basePath = child.href.split('?')[0];
        return pathname === basePath || pathname.startsWith(`${basePath}/`);
      });
    }
    return false;
  };

  return (
    <header
      ref={navRef}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-[#17191C]/85 via-[#17191C]/45 to-transparent py-4'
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

        {/* Desktop Navigation (5 Concise Items with Dropdowns) */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {MAIN_NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isDropdownOpen = openDesktopDropdown === item.label;

            if (!hasChildren && item.href) {
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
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
            }

            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => setOpenDesktopDropdown(item.label)}
                onMouseLeave={() => setOpenDesktopDropdown(null)}
              >
                <button
                  type="button"
                  aria-expanded={isDropdownOpen}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDesktopDropdown((prev) => (prev === item.label ? null : item.label))
                  }
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-full transition-colors cursor-pointer ${
                    active || isDropdownOpen
                      ? isTransparent
                        ? 'text-white bg-white/15 font-semibold'
                        : 'text-primary-600 dark:text-primary-400 bg-primary-500/10 font-semibold'
                      : isTransparent
                      ? 'text-white/85 hover:text-white hover:bg-white/10'
                      : 'text-secondary-700 dark:text-secondary-300 hover:text-secondary-950 dark:hover:text-white hover:bg-secondary-100 dark:hover:bg-[#22252A]'
                  }`}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {isDropdownOpen && item.children && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.16, ease: 'easeOut' }}
                      role="menu"
                      className="absolute left-0 top-full pt-2 w-76 z-50"
                    >
                      <div className="rounded-2xl bg-white dark:bg-[#22252A] border border-secondary-200 dark:border-[#32363E] shadow-2xl p-2 space-y-0.5">
                        {item.children.map((child) => {
                          const childBase = child.href.split('?')[0];
                          const isChildActive =
                            pathname === childBase && !child.href.includes('?');
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              role="menuitem"
                              onClick={() => setOpenDesktopDropdown(null)}
                              className={`block p-3 rounded-xl transition-colors ${
                                isChildActive
                                  ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400'
                                  : 'hover:bg-secondary-50 dark:hover:bg-[#17191C] text-secondary-950 dark:text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold">{child.title}</span>
                                {child.badge && (
                                  <span className="px-2 py-0.5 rounded-full bg-primary-500/15 text-primary-600 dark:text-primary-400 text-[10px] font-extrabold uppercase tracking-wider">
                                    {child.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-secondary-500 dark:text-secondary-400 mt-0.5 leading-snug">
                                {child.description}
                              </p>
                            </Link>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <ThemeToggle transparent={isTransparent} />

          <button
            type="button"
            onClick={() => openBookingModal()}
            className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-primary-500 hover:bg-primary-600 text-white text-xs sm:text-sm font-bold transition-all shadow-sm hover:shadow-md cursor-pointer"
          >
            <span>Plan Trip</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`lg:hidden p-2.5 rounded-full border transition-colors cursor-pointer ${
              isTransparent
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border-secondary-200 dark:border-[#32363E] bg-white dark:bg-[#22252A] text-secondary-950 dark:text-white'
            }`}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer with Accordion Dropdowns */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden absolute top-full inset-x-0 bg-[#FCFAF6] dark:bg-[#17191C] border-b border-secondary-200 dark:border-[#2C2F35] shadow-xl px-4 py-5 max-h-[calc(100dvh-72px)] overflow-y-auto"
          >
            <nav className="flex flex-col gap-1.5 max-w-md mx-auto">
              {MAIN_NAV_ITEMS.map((item) => {
                const active = isItemActive(item);
                const hasChildren = Boolean(item.children && item.children.length > 0);
                const isExpanded = openMobileAccordion === item.label;

                if (!hasChildren && item.href) {
                  return (
                    <Link
                      key={item.label}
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
                }

                return (
                  <div
                    key={item.label}
                    className="rounded-xl border border-secondary-200/80 dark:border-[#2C2F35] overflow-hidden bg-white/60 dark:bg-[#22252A]/60"
                  >
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setOpenMobileAccordion((prev) => (prev === item.label ? null : item.label))
                      }
                      className={`w-full flex items-center justify-between px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'text-primary-600 dark:text-primary-400'
                          : 'text-secondary-800 dark:text-secondary-200'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180 text-primary-500' : ''
                        }`}
                      />
                    </button>

                    {isExpanded && item.children && (
                      <div className="border-t border-secondary-200/70 dark:border-[#32363E] px-2 py-1.5 space-y-1 bg-secondary-50/70 dark:bg-[#17191C]/60">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold text-secondary-700 dark:text-secondary-300 hover:bg-primary-500/10 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          >
                            <span>{child.title}</span>
                            {child.badge && (
                              <span className="px-2 py-0.5 rounded-full bg-primary-500/15 text-primary-600 dark:text-primary-400 text-[9px] font-extrabold uppercase">
                                {child.badge}
                              </span>
                            )}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 mt-2 border-t border-secondary-200 dark:border-[#2C2F35]">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openBookingModal();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white text-sm font-bold cursor-pointer shadow-sm"
                >
                  <span>Plan Your Trip</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
