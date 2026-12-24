import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import ServicesClient from '../../components/ServicesClient';

export const metadata = {
  title: 'Relocation Services | Home Shifting, Office Moving & Packing',
  description:
    'Explore Paradox Packers and Movers services: Home Relocation, Office Relocation, Local Shifting, Packing Services, Loading and Unloading, and Furniture Transportation.',
  keywords: [
    'Home Shifting Services',
    'Office Relocation Services',
    'Local Shifting Mira Road',
    'Packing Services Thane',
    'Furniture Transportation Dahisar',
  ],
  alternates: {
    canonical: '/services',
  },
};

const flexibleAddons = [
  'Packing',
  'Loading',
  'Transportation',
  'Unloading',
  'Unpacking',
];

export default function ServicesPage() {
  return (
    <>
      <section className="bg-navy-900 py-12 sm:py-16 text-white">
        <div className="container-shell">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
              Services
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
              Packing, Moving &amp; Shifting Services
            </h1>
            <p className="text-base text-slate-200 leading-relaxed">
              Full door-to-door relocation or individual packing, loading, and transport
              services across Mira-Bhayander, Dahisar, and Thane.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container-shell">
          <ServicesClient />
        </div>
      </section>

      <section className="py-12 bg-surface border-t border-slate-200/80">
        <div className="container-shell">
          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-800 mb-3">
                Select Only the Services You Need
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {flexibleAddons.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-2 rounded-lg bg-surface border border-slate-200 px-3.5 py-2 text-sm font-semibold text-navy-800"
                  >
                    <CheckCircle2 className="h-4 w-4 text-amber-500" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <Link href="/#booking-section" className="btn-primary shrink-0">
              <span>Request a Free Quote</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
