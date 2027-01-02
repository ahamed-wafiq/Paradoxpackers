import { Phone, Mail, MessageCircle, MapPin, Clock } from 'lucide-react';
import {
  BUSINESS_CONFIG,
  isConfiguredValue,
  getPhoneHref,
  getEmailHref,
  getWhatsAppHref,
  getGoogleMapsEmbedUrl,
} from '../../config/business';
import ContactForm from '../../components/ContactForm/ContactForm';

export const metadata = {
  title: 'Contact Us',
  description:
    'Contact Paradox Packers and Movers for household shifting, office relocation, or packing enquiries across Bhayander, Mira Road, Dahisar, Borivali, and Mumbai to all over India.',
  alternates: {
    canonical: '/contact',
  },
};

export default function ContactPage() {
  const { phone, email, address, businessHours } = BUSINESS_CONFIG.contact;
  const hasAddress = isConfiguredValue(address);
  const hasHours = isConfiguredValue(businessHours);
  const mapsEmbedUrl = getGoogleMapsEmbedUrl();

  return (
    <>
      <section className="bg-navy-900 py-10 sm:py-12 text-white">
        <div className="container-shell">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-amber-500/20 px-3 py-0.5 text-[14px] font-bold uppercase tracking-wider text-amber-400 mb-2.5">
              Contact Us
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-3">
              Get in Touch
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Reach out by phone, WhatsApp, or send us a message below.
            </p>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14 bg-surface">
        <div className="container-shell">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h2 className="font-display text-lg font-bold text-navy-800">
                  Contact Details
                </h2>

                <div className="space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold uppercase tracking-wider text-slate-500">
                        Phone
                      </p>
                      <a
                        href={getPhoneHref()}
                        className="text-xs sm:text-sm font-bold text-navy-800 hover:text-amber-600 transition-colors"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold uppercase tracking-wider text-slate-500">
                        Email
                      </p>
                      <a
                        href={getEmailHref()}
                        className="text-xs sm:text-sm font-bold text-navy-800 hover:text-amber-600 transition-colors break-all"
                      >
                        {email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-white">
                      <MessageCircle className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold uppercase tracking-wider text-slate-500">
                        WhatsApp
                      </p>
                      <a
                        href={getWhatsAppHref()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-600 transition-colors"
                      >
                        Chat on WhatsApp
                      </a>
                    </div>
                  </div>

                  {hasHours && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold uppercase tracking-wider text-slate-500">
                          Hours
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-navy-800">
                          {businessHours}
                        </p>
                      </div>
                    </div>
                  )}

                  {hasAddress && (
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[14px] font-semibold uppercase tracking-wider text-slate-500">
                          Address
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-navy-800">
                          {address}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-display text-sm sm:text-base font-bold text-navy-800 mb-2.5">
                  Service Areas
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {BUSINESS_CONFIG.primaryLocations.map((loc) => (
                    <span
                      key={loc.name}
                      className="rounded-md bg-surface border border-slate-200 px-2.5 py-1 text-xs font-semibold text-navy-800"
                    >
                      {loc.name}
                    </span>
                  ))}
                  <span className="rounded-md bg-navy-50 border border-navy-200 px-2.5 py-1 text-xs font-semibold text-navy-800">
                    Mumbai to All Over India
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>

          {hasAddress && mapsEmbedUrl && (
            <div className="mt-8 rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm">
              <div className="p-4 border-b border-slate-200">
                <h2 className="font-display text-base font-bold text-navy-800">
                  Location Map
                </h2>
                <p className="text-xs text-slate-600">{address}</p>
              </div>
              <div className="aspect-[16/9] max-h-[380px] w-full">
                <iframe
                  title="Paradox Packers and Movers Office Map"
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
          )}
        </div>
      </section>
    </>
  );
}
