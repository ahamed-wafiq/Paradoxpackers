'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MapPin, ArrowRight, Phone, MessageCircle, CheckCircle2 } from 'lucide-react';
import Hero from './Hero/Hero';
import ServiceCard from './ServiceCard/ServiceCard';
import BookingForm, { SERVICE_OPTIONS } from './BookingForm/BookingForm';
import WhyChooseUs from './WhyChooseUs/WhyChooseUs';
import Testimonials from './Testimonials/Testimonials';
import { SERVICES_LIST } from '../data/services';
import {
  BUSINESS_CONFIG,
  getPhoneHref,
  getWhatsAppHref,
} from '../config/business';

function ServiceQuerySync({ onSelect }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const param = searchParams.get('services');
    if (param) {
      const valid = param
        .split(',')
        .map((s) => s.trim())
        .filter((s) => SERVICE_OPTIONS.includes(s));
      if (valid.length > 0) {
        onSelect(valid);
        const el = document.getElementById('booking-section');
        if (el) {
          setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
        }
      }
    }
  }, [searchParams, onSelect]);

  return null;
}

export default function HomeClient() {
  const [preselectedServices, setPreselectedServices] = useState(null);

  const scrollToBooking = () => {
    const el = document.getElementById('booking-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleGetServiceQuote = (service) => {
    setPreselectedServices([...service.defaultQuoteServices]);
    scrollToBooking();
  };

  return (
    <>
      <Suspense fallback={null}>
        <ServiceQuerySync onSelect={setPreselectedServices} />
      </Suspense>
      <Hero onScrollToBooking={scrollToBooking} />

      {/* Services Overview */}
      <section className="py-9 lg:py-11 bg-white">
        <div className="container-shell">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[14px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                Our Services
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800">
                Packing &amp; Moving Solutions
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-navy-800 hover:text-amber-600 transition-colors shrink-0"
            >
              <span>All Services</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES_LIST.map((service, idx) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={idx}
                onGetQuote={handleGetServiceQuote}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Quick Booking Section */}
      <section
        id="booking-section"
        className="py-10 lg:py-14 bg-surface border-y border-slate-200/80 scroll-mt-24"
      >
        <div className="container-shell">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
              <div>
                <span className="inline-block rounded-full bg-navy-800/10 px-2.5 py-0.5 text-[14px] font-bold uppercase tracking-wider text-navy-800 mb-1.5">
                  Quick Booking
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800 mb-1.5">
                  Request Your Free Quote
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Share your moving details to receive a booking reference ID and custom
                  quotation.
                </p>
              </div>

              <ul className="rounded-xl bg-white p-4 border border-slate-200 shadow-sm space-y-2 text-xs sm:text-[16px] text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>Instant booking reference generated</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>Customized quote for home or office moves</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-500 shrink-0" />
                  <span>Direct callback &amp; WhatsApp support</span>
                </li>
              </ul>

              <div className="rounded-2xl bg-navy-900 p-6 sm:p-7 text-white space-y-4 shadow-card">
                <p className="font-display text-lg sm:text-xl font-bold">Need Quick Help?</p>
                <div className="flex flex-col gap-3">
                  <a
                    href={getPhoneHref()}
                    className="inline-flex items-center justify-center gap-3 rounded-xl bg-white/10 border border-white/25 px-5 py-3.5 text-base sm:text-lg font-bold text-white hover:bg-white/20 transition-colors"
                  >
                    <Phone className="h-6 w-6 text-amber-400 shrink-0" />
                    <span>{BUSINESS_CONFIG.contact.phone}</span>
                  </a>
                  <a
                    href={getWhatsAppHref()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-3 rounded-xl bg-[#25D366] px-5 py-3.5 text-base sm:text-lg font-bold text-white hover:bg-[#20BD5A] transition-colors"
                  >
                    <MessageCircle className="h-6 w-6 fill-current shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <BookingForm preselectedServices={preselectedServices} />
            </div>
          </div>
        </div>
      </section>

      <WhyChooseUs />

      {/* Compact Service Areas Strip */}
      <section className="py-9 lg:py-11 bg-white">
        <div className="container-shell">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[14px] font-bold uppercase tracking-wider text-amber-600 mb-1">
                Service Areas
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800">
                Primary Locations &amp; Mumbai to All Over India
              </h2>
            </div>
            <Link
              href="/locations"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-navy-800 hover:text-amber-600 transition-colors shrink-0"
            >
              <span>View Coverage</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BUSINESS_CONFIG.primaryLocations.map((area) => (
              <Link
                key={area.name}
                href="/locations"
                className="group rounded-lg border border-slate-200 bg-surface/60 p-3 transition-all hover:bg-white hover:shadow-sm hover:border-navy-200 flex flex-col gap-0.5"
              >
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <h3 className="font-display text-xs sm:text-sm font-bold text-navy-800 group-hover:text-amber-600 transition-colors truncate">
                    {area.name}
                  </h3>
                </div>
                <p className="text-[14px] text-slate-500 truncate">{area.zone}</p>
              </Link>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-navy-200 bg-navy-50 px-5 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="font-display text-lg sm:text-2xl font-bold text-navy-800">
              {BUSINESS_CONFIG.additionalCoverageNote}
            </span>
            <Link
              href="/#booking-section"
              className="btn-primary text-sm sm:text-base px-5 py-2.5 shrink-0"
            >
              <span>Book Mumbai to All India</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Testimonials />
    </>
  );
}
