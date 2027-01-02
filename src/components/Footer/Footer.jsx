import Link from 'next/link';
import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  PackageCheck,
  Clock,
} from 'lucide-react';
import {
  BUSINESS_CONFIG,
  isConfiguredValue,
  getPhoneHref,
  getEmailHref,
  getWhatsAppHref,
} from '../../config/business';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Locations', to: '/locations' },
  { label: 'Contact Us', to: '/contact' },
];

const serviceLinks = [
  'Household Shifting',
  'Office Relocation',
  'Local Shifting',
  'Packing & Unpacking',
  'Loading & Unloading',
  'Furniture Transportation',
];

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const { phone, email, address, businessHours } = BUSINESS_CONFIG.contact;

  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-navy-800 pb-20 sm:pb-0">
      <div className="container-shell py-12 lg:py-14">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 mb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-navy-900 shrink-0">
                <PackageCheck className="h-5 w-5" />
              </span>
              <span className="font-display text-base font-bold text-white leading-tight">
                {BUSINESS_CONFIG.brandName}
              </span>
            </Link>
            <p className="text-xs sm:text-[16px] leading-relaxed text-slate-300 mb-4">
              Careful home and office relocation across Bhayander, Mira Road, Dahisar,
              Borivali &amp; Mumbai to all over India.
            </p>
            <a
              href={getWhatsAppHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs sm:text-[16px]">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    href={link.to}
                    className="text-slate-300 transition-colors hover:text-amber-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Services
            </h3>
            <ul className="space-y-2 text-xs sm:text-[16px]">
              {serviceLinks.map((service) => (
                <li key={service}>
                  <Link
                    href="/services"
                    className="text-slate-300 transition-colors hover:text-amber-400"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Areas &amp; Contact
            </h3>
            <div className="mb-3.5 flex flex-wrap gap-1.5">
              {BUSINESS_CONFIG.primaryLocations.map((loc) => (
                <Link
                  key={loc.name}
                  href="/locations"
                  className="rounded bg-navy-800 px-2 py-1 text-[14px] font-medium text-slate-200 border border-white/10 hover:border-amber-400/50 hover:text-amber-400 transition-colors"
                >
                  {loc.name}
                </Link>
              ))}
              <Link
                href="/locations"
                className="rounded bg-amber-500/20 px-2 py-1 text-[14px] font-semibold text-amber-300 border border-amber-400/30 hover:bg-amber-500/30 transition-colors"
              >
                Mumbai to All Over India
              </Link>
            </div>

            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={getPhoneHref()}
                  className="inline-flex items-start gap-2 text-slate-200 hover:text-amber-400 transition-colors"
                >
                  <Phone className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                  <span>{phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={getEmailHref()}
                  className="inline-flex items-start gap-2 text-slate-200 hover:text-amber-400 transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                  <span>{email}</span>
                </a>
              </li>
              {isConfiguredValue(businessHours) && (
                <li className="inline-flex items-start gap-2 text-slate-300">
                  <Clock className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                  <span>{businessHours}</span>
                </li>
              )}
              {isConfiguredValue(address) && (
                <li className="inline-flex items-start gap-2 text-slate-300">
                  <MapPin className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                  <span>{address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 bg-navy-900/80">
        <div className="container-shell flex flex-col sm:flex-row items-center justify-between gap-3 py-4 text-xs text-slate-400">
          <p>
            &copy; {currentYear} {BUSINESS_CONFIG.brandName}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms and Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
