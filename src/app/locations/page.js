import Link from 'next/link';
import { MapPin, ArrowRight, Compass, CheckCircle2, Info } from 'lucide-react';
import {
  BUSINESS_CONFIG,
  isConfiguredValue,
  getGoogleMapsEmbedUrl,
} from '../../config/business';

export const metadata = {
  title: 'Service Areas | Mira Road, Bhayander, Dahisar & Thane',
  description:
    'Paradox Packers and Movers serves Mira Road, Bhayander East, Bhayander West, Dahisar East, Dahisar West, Thane, and nearby MMR areas for home and office shifting.',
  keywords: [
    'Packers and Movers Mira Road',
    'Packers and Movers Bhayander',
    'Packers and Movers Dahisar',
    'Packers and Movers Thane',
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
      <section className="bg-navy-900 py-12 sm:py-16 text-white">
        <div className="container-shell">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-amber-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-400 mb-3">
              Service Areas
            </span>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-4">
              Mira-Bhayander, Dahisar &amp; Thane Coverage
            </h1>
            <p className="text-base text-slate-200 leading-relaxed">
              Local shifting, home relocation, and office moving across our primary zones
              and nearby Mumbai Metropolitan Region areas.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20 bg-white">
        <div className="container-shell">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                      <h2 className="font-display text-base sm:text-lg font-bold text-navy-800">
                        {loc.name}
                      </h2>
                    </div>
                    <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                      {loc.zone}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-snug mb-3">
                    {loc.description}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-200/80 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-slate-500">
                    {loc.keywords}
                  </span>
                  <Link
                    href="/#booking-section"
                    className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-navy-800 hover:text-amber-600 transition-colors"
                  >
                    <span>Book</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-navy-200 bg-navy-50 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <Compass className="h-5 w-5 text-navy-800 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-navy-800">
                  Nearby MMR Locations
                </h3>
                <p className="text-sm text-slate-700">
                  {BUSINESS_CONFIG.additionalCoverageNote}
                </p>
              </div>
            </div>
            <Link href="/#booking-section" className="btn-primary shrink-0">
              <span>Check Availability</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 bg-surface border-t border-slate-200/80">
        <div className="container-shell">
          {mapsEmbedUrl && hasAddress ? (
            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-card">
              <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-navy-800">
                    Office Location Map
                  </h2>
                  <p className="text-sm text-slate-600 mt-0.5">
                    {BUSINESS_CONFIG.contact.address}
                  </p>
                </div>
                {BUSINESS_CONFIG.contact.googleMapsDirectionsUrl && (
                  <a
                    href={BUSINESS_CONFIG.contact.googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-navy text-sm"
                  >
                    <span>Open in Google Maps</span>
                  </a>
                )}
              </div>
              <div className="aspect-[16/9] max-h-[420px] w-full">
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
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-sm text-slate-600">
                  Interactive Google Map activates once an office address and map URL are
                  added in{' '}
                  <code className="rounded bg-surface px-1.5 py-0.5 text-xs font-semibold text-navy-800">
                    src/config/business.js
                  </code>
                  .
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg shrink-0">
                <CheckCircle2 className="h-4 w-4" />
                <span>6 Primary Zones Active</span>
              </span>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
