'use client';

import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Package,
  CalendarCheck,
  MapPinned,
  Building2,
  Headset,
} from 'lucide-react';

const reasons = [
  {
    icon: ShieldCheck,
    title: 'Careful Handling',
    description: 'Methodical lifting and placement for furniture and fragile items.',
  },
  {
    icon: Package,
    title: 'Organized Packing',
    description: 'Room-by-room packing with quality boxes and bubble wrap.',
  },
  {
    icon: CalendarCheck,
    title: 'Convenient Booking',
    description: 'Quick online quote requests or direct WhatsApp scheduling.',
  },
  {
    icon: MapPinned,
    title: 'Local Area Coverage',
    description: 'Serving Bhayander, Mira Road, Dahisar, Borivali & Mumbai to all India.',
  },
  {
    icon: Building2,
    title: 'Home and Office Solutions',
    description: 'Tailored moves for apartments, houses, offices, and single items.',
  },
  {
    icon: Headset,
    title: 'Direct Customer Support',
    description: 'Clear coordination from quote enquiry through unloading.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-9 lg:py-12 bg-white">
      <div className="container-shell">
        <div className="max-w-xl mx-auto text-center mb-6">
          <span className="inline-block rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-600 mb-1.5">
            Why Choose Us
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800">
            Simple, Reliable Relocation
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.25, delay: idx * 0.03 }}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-surface/60 p-3.5 transition-all duration-200 hover:bg-white hover:shadow-card hover:border-navy-200"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-xs sm:text-sm font-bold text-navy-800 mb-0.5">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                    {item.description}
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
