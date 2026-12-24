'use client';

import { motion } from 'framer-motion';
import { ClipboardList, PhoneCall, FileText, Truck } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: ClipboardList,
    title: 'Submit Your Enquiry',
    description: 'Share your locations, property size, and moving date.',
  },
  {
    number: '02',
    icon: PhoneCall,
    title: 'Discuss Your Moving Requirements',
    description: 'Confirm item volume, access, and packing needs.',
  },
  {
    number: '03',
    icon: FileText,
    title: 'Receive Your Quotation',
    description: 'Get a clear quote tailored to your move.',
  },
  {
    number: '04',
    icon: Truck,
    title: 'Confirm Your Booking and Schedule Your Move',
    description: 'Lock in your date for punctual pickup and delivery.',
  },
];

export default function ProcessSteps() {
  return (
    <section className="py-14 lg:py-20 bg-navy-900 text-white">
      <div className="container-shell">
        <div className="max-w-xl mx-auto text-center mb-10 lg:mb-12">
          <span className="inline-block rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
            How It Works
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Four Simple Steps
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="rounded-2xl border border-white/10 bg-navy-800/80 p-6 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-2xl font-extrabold text-amber-400">
                    {step.number}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-amber-400">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="font-display text-base font-bold text-white mb-2 leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
