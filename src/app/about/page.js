import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldCheck, Layers, ClipboardCheck, Users } from 'lucide-react';
import WhyChooseUs from '../../components/WhyChooseUs/WhyChooseUs';
import aboutTeamImg from '../../assets/about-packers-team.jpg';

export const metadata = {
  title: 'About Us',
  description:
    'Learn about Paradox Packers and Movers — a home and office relocation service provider serving Bhayander, Mira Road, Dahisar, Borivali and Mumbai to all over India.',
  alternates: {
    canonical: '/about',
  },
};

const approachPillars = [
  {
    icon: ClipboardCheck,
    title: 'Clear Assessment',
    description: 'We confirm property size, item volume, and schedule upfront.',
  },
  {
    icon: Layers,
    title: 'Systematic Packing',
    description: 'Room-by-room wrapping using sturdy cartons and cushioning.',
  },
  {
    icon: ShieldCheck,
    title: 'Careful Handling',
    description: 'Methodical loading and placement inside enclosed vehicles.',
  },
  {
    icon: Users,
    title: 'Direct Support',
    description: 'Single point of coordination from booking to unloading.',
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="bg-navy-900 py-10 sm:py-12 text-white">
        <div className="container-shell">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-amber-500/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2.5">
              About Us
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-3">
              Your Trusted Partner for a Smooth Relocation
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Home and office relocation services across Bhayander, Mira Road, Dahisar,
              Borivali, and Mumbai to all over India.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container-shell">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-slate-200 shadow-card">
                <Image
                  src={aboutTeamImg}
                  alt="Paradox Packers and Movers relocation crew wrapping a wooden sofa with bubble wrap and corrugated sheet"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="w-full h-auto aspect-[4/3] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800">
                Organized Moving &amp; Careful Handling
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Paradox Packers and Movers helps families and businesses relocate
                smoothly across Bhayander, Mira Road, Dahisar, Borivali, and all over
                Mumbai—with disciplined packing, safe loading, and reliable
                transportation.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {approachPillars.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.title}
                      className="rounded-lg bg-surface p-3.5 border border-slate-200/80"
                    >
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-800 text-amber-400">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <h3 className="font-display text-xs sm:text-sm font-bold text-navy-800">
                          {pillar.title}
                        </h3>
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-600 leading-snug">
                        {pillar.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link href="/#booking-section" className="btn-primary">
                  <span>Request a Free Quote</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/services" className="btn-navy">
                  <span>View Services</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WhyChooseUs />

      <section className="py-10 bg-navy-900 text-white">
        <div className="container-shell flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white mb-1">
              Ready to Schedule Your Move?
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm">
              Get a tailored quote for Bhayander, Mira Road, Dahisar, Borivali &amp; all
              Mumbai.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/#booking-section" className="btn-primary">
              <span>Book Your Move</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/contact" className="btn-outline-light">
              <span>Contact Us</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
