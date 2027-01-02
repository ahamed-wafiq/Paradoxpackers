import Link from 'next/link';
import { MapPin, ArrowRight, Compass } from 'lucide-react';
import {
  BUSINESS_CONFIG,
  isConfiguredValue,
  getGoogleMapsEmbedUrl,
} from '../../config/business';

export const metadata = {
  title: 'Service Areas | Bhayander, Mira Road, Dahisar, Borivali & Mumbai to All Over India',
  description:
    'Paradox Packers and Movers serves Bhayander, Mira Road, Dahisar, Borivali, and Mumbai to all over India for home and office shifting.',
  keywords: [
    'Packers and Movers Bhayander',
    'Packers and Movers Mira Road',
    'Packers and Movers Dahisar',
    'Packers and Movers Borivali',
    'Packers and Movers Mumbai to All India',
  ],
  alternates: {
    canonical: '/locations',
  },
};

export default function LocationsPage() {
  const mapsEmbedUrl = getGoogleMapsEmbedUrl();
  const hasAddress = isConfiguredValue(BUSINESS_CONFIG.contact.address);

  return (
    <>
      <section className="bg-navy-900 py-10 sm:py-12 text-white">
        <div className="container-shell">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-amber-500/20 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-400 mb-2.5">
              Service Areas
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-3">
              Bhayander, Mira Road, Dahisar, Borivali &amp; Mumbai to All Over India
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Local shifting, home relocation, and office moving across our primary zones.
              We serve Mumbai to all over India.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-white">
        <div className="container-shell">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {BUSINESS_CONFIG.primaryLocations.map((loc) => (
              <article
                key={loc.name}
                className="rounded-xl border border-slate-200 bg-surface/60 p-4 flex flex-col justify-between transition-all hover:bg-white hover:shadow-sm hover:border-navy-200"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                        <MapPin className="h-4 w-4" />
                      </span>
                      <h2 className="font-display text-sm sm:text-base font-bold text-navy-800">
                        {loc.name}
                      </h2>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-snug mb-3">
                    {loc.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    {loc.zone}
                  </span>
                  <Link
                    href="/#booking-section"
                    className="inline-flex items-center gap-1 text-xs font-bold text-navy-800 hover:text-amber-600 transition-colors"
                  >
                    <span>Book</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-navy-200 bg-navy-50 p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <Compass className="h-6 w-6 text-navy-800 shrink-0 mt-1" />
              <div>
                <h3 className="font-display text-lg sm:text-2xl font-bold text-navy-800 mb-1">
                  We Serve Mumbai to All Over India
                </h3>
                <p className="text-sm sm:text-base text-slate-700">
                  Household and office shifting across Mumbai and nationwide relocation
                  from Mumbai to any city in India—share your pickup and drop points to book.
                </p>
              </div>
            </div>
            <Link href="/#booking-section" className="btn-primary text-sm sm:text-base px-6 py-3 shrink-0">
              <span>Book Your Move</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {mapsEmbedUrl && hasAddress && (
        <section className="py-10 bg-surface border-t border-slate-200/80">
          <div className="container-shell">
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-navy-800">
                    Office Location Map
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    {BUSINESS_CONFIG.contact.address}
                  </p>
                </div>
                {BUSINESS_CONFIG.contact.googleMapsDirectionsUrl && (
                  <a
                    href={BUSINESS_CONFIG.contact.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-navy text-xs sm:text-sm"
                  >
                    <span>Open in Google Maps</span>
                  </a>
                )}
              </div>
              <div className="aspect-[16/9] max-h-[400px] w-full">
                <iframe
                  title="Paradox Packers and Movers Location Map"
                  src={mapsEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
