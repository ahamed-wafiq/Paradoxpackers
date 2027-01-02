import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import ServicesClient from '../../components/ServicesClient';

export const metadata = {
  title: 'Relocation Services | Home Shifting, Office Moving & Packing',
  description:
    'Explore Paradox Packers and Movers services: Home Relocation, Office Relocation, Local Shifting, Packing Services, Loading and Unloading, and Furniture Transportation across Mumbai.',
  keywords: [
    'Home Shifting Services',
    'Office Relocation Services',
    'Local Shifting Mira Road',
    'Packing Services Bhayander',
    'Furniture Transportation Borivali',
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
      <section className="bg-navy-900 py-10 sm:py-12 text-white">
        <div className="container-shell">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-amber-500/20 px-3 py-0.5 text-[14px] font-bold uppercase tracking-wider text-amber-400 mb-2.5">
              Services
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-3">
              Packing, Moving &amp; Shifting Services
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Full door-to-door relocation or individual packing, loading, and transport
              services across Bhayander, Mira Road, Dahisar, Borivali, and Mumbai to all
              over India.
            </p>
          </div>
        </div>
      </section>

      <section className="py-9 lg:py-12 bg-white">
        <div className="container-shell">
          <ServicesClient />
        </div>
      </section>

      <section className="py-10 bg-surface border-t border-slate-200/80">
        <div className="container-shell">
          <div className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-navy-800 mb-2.5">
                Select Only the Services You Need
              </h2>
              <div className="flex flex-wrap gap-2">
                {flexibleAddons.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-md bg-surface border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-500" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>

            <Link href="/#booking-section" className="btn-primary shrink-0">
              <span>Request a Free Quote</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
