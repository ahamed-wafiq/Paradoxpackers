'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Menu,
  X,
  PackageCheck,
  ArrowRight,
} from 'lucide-react';
import {
  BUSINESS_CONFIG,
  isConfiguredValue,
  getPhoneHref,
  getEmailHref,
  getWhatsAppHref,
} from '../../config/business';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Locations', to: '/locations' },
  { label: 'Contact Us', to: '/contact' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const { phone, email, businessHours } = BUSINESS_CONFIG.contact;
  const hasHours = isConfiguredValue(businessHours);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBookNow = () => {
    setMobileOpen(false);
    if (pathname === '/') {
      const el = document.getElementById('booking-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    router.push('/#booking-section');
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top Contact Bar */}
      <div className="bg-navy-900 text-slate-200 border-b border-white/10">
        <div className="container-shell flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-1.5 text-[11px] sm:text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <a
              href={getPhoneHref()}
              className="inline-flex items-center gap-2 font-medium text-white transition-colors hover:text-amber-400"
              aria-label="Call Paradox Packers and Movers"
            >
              <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400 shrink-0" />
              <span>{phone}</span>
            </a>

            <a
              href={getEmailHref()}
              className="inline-flex items-center gap-1.5 font-medium text-slate-200 transition-colors hover:text-amber-400"
              aria-label="Email Paradox Packers and Movers"
            >
              <Mail className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span className="truncate max-w-[200px] sm:max-w-none">{email}</span>
            </a>
          </div>

          <div className="flex items-center gap-4">
            {hasHours && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300">
                <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <span>{businessHours}</span>
              </span>
            )}
            <a
              href={getWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded bg-emerald-600/20 px-2.5 py-1 font-medium text-emerald-300 transition-colors hover:bg-emerald-600/30 hover:text-white"
            >
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav
        aria-label="Main Navigation"
        className={`bg-white/95 backdrop-blur-sm transition-shadow duration-200 ${
          scrolled ? 'shadow-md border-b border-slate-200/80' : 'border-b border-slate-200'
        }`}
      >
        <div className="container-shell flex h-14 lg:h-16 items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-md"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-amber-400 shadow-sm shrink-0">
              <PackageCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block font-display text-xs sm:text-sm font-bold tracking-tight text-navy-800">
                {BUSINESS_CONFIG.shortName}
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-500">
                Home &amp; Office Relocation
              </span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  href={item.to}
                  className={`px-3 py-1.5 rounded-md text-xs sm:text-[13px] font-semibold transition-colors ${
                    isActive
                      ? 'text-navy-800 bg-surface'
                      : 'text-slate-600 hover:text-navy-800 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleBookNow}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs sm:text-[13px] font-semibold text-navy-900 shadow-sm transition-all hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
            >
              <span>Book Now</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-navy-800 hover:bg-surface focus:outline-none focus:ring-2 focus:ring-navy-800"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white">
            <div className="container-shell py-4 space-y-1">
              {navLinks.map((item) => {
                const isActive = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    href={item.to}
                    className={`block rounded-lg px-4 py-3 text-base font-semibold transition-colors ${
                      isActive
                        ? 'bg-surface text-navy-800'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-navy-800'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleBookNow}
                  className="btn-primary w-full justify-center"
                >
                  <span>Book Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <a href={getPhoneHref()} className="btn-navy w-full justify-center">
                  <Phone className="h-4 w-4 text-amber-400" />
                  <span>Call {phone}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
