'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Building2,
  Headset,
  MapPin,
} from 'lucide-react';
import heroTruckImg from '../../assets/hero-moving-truck.jpg';

const trustHighlights = [
  {
    icon: ShieldCheck,
    title: 'Safe Packing',
    subtitle: 'Protective multi-layer wrapping',
  },
  {
    icon: Truck,
    title: 'Reliable Transportation',
    subtitle: 'Clean enclosed moving vehicles',
  },
  {
    icon: Building2,
    title: 'Home & Office Shifting',
    subtitle: 'Tailored residential & office moves',
  },
  {
    icon: Headset,
    title: 'Customer Support',
    subtitle: 'Direct assistance at every step',
  },
];

export default function Hero({ onScrollToBooking }) {
  return (
    <section className="relative bg-navy-900 overflow-hidden">
      <div className="container-shell relative z-10 py-10 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="lg:col-span-6 text-white"
          >
            <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-500/15 px-3 py-1 text-[11px] sm:text-xs font-medium text-amber-300">
              <MapPin className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>Bhayander &bull; Mira Road &bull; Dahisar &bull; Borivali &bull; All Mumbai</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-[38px] font-bold leading-[1.15] text-white mb-4">
              Moving Made Easy.{' '}
              <span className="text-amber-400">Every Step of the Way.</span>
            </h1>

            <p className="text-sm sm:text-[15px] leading-relaxed text-slate-200 max-w-lg mb-6">
              Professional home and office relocation services you can trust. Safe
              packing, reliable transportation, and hassle-free shifting across
              Bhayander, Mira Road, Dahisar, Borivali and all over Mumbai.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={onScrollToBooking}
                className="btn-primary px-6 py-3"
              >
                <span>Book Your Move</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onScrollToBooking}
                className="btn-outline-light px-6 py-3"
              >
                <span>Get a Free Quote</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-xl overflow-hidden shadow-elevated border border-white/15 bg-navy-800">
              <Image
                src={heroTruckImg}
                alt="Paradox Packers and Movers commercial moving truck and uniformed crew loading wrapped household boxes outside a residential apartment building"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="w-full h-auto aspect-[16/10] object-cover object-center"
              />
            </div>
          </motion.div>
        </div>
      </div>

      <div className="bg-white border-b border-slate-200">
        <div className="container-shell py-3.5">
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {trustHighlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2 border border-slate-200/70"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-navy-800 text-amber-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xs sm:text-[13px] font-bold text-navy-800 truncate">
                      {item.title}
                    </h2>
                    <p className="text-[11px] text-slate-600 truncate">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
