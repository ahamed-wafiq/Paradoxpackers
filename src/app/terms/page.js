import Link from 'next/link';
import { BUSINESS_CONFIG } from '../../config/business';

export const metadata = {
  title: 'Terms and Conditions',
  description:
    'Terms and Conditions governing quote requests, bookings, and relocation services provided by Paradox Packers and Movers.',
  alternates: {
    canonical: '/terms',
  },
};

export default function TermsPage() {
  return (
    <section className="py-14 sm:py-20 bg-surface">
      <div className="container-shell">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-800 mb-3">
            Terms and Conditions
          </h1>
          <p className="text-sm text-slate-500 mb-8">
            Service Terms for {BUSINESS_CONFIG.brandName}
          </p>

          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                1. Quote Requests &amp; Booking Confirmation
              </h2>
              <p>
                Submitting the online quote form generates a booking enquiry reference
                and does not constitute a final confirmed price or slot until our team
                discusses your specific requirements, item volume, access conditions, and
                confirms the quotation and schedule with you directly.
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                2. Customer Responsibilities
              </h2>
              <ul className="list-disc pl-6 mt-2 space-y-1.5">
                <li>
                  Please provide accurate pickup/drop details, floor numbers, lift
                  availability, and society gate/parking rules in advance.
                </li>
                <li>
                  Personal valuables such as cash, jewellery, important identity
                  documents, and sensitive medications should be carried personally by the
                  customer.
                </li>
                <li>
                  Hazardous, flammable, or legally restricted materials cannot be
                  accepted for transport.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                3. Rescheduling &amp; Cancellations
              </h2>
              <p>
                If your moving date or service requirements change, please inform our
                team as early as possible by phone or WhatsApp so schedules can be
                adjusted smoothly.
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                4. Contact &amp; Clarification
              </h2>
              <p>
                For any clarification regarding these terms or an active booking enquiry,
                please reach us via our{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-navy-800 underline hover:text-amber-600"
                >
                  Contact Us
                </Link>{' '}
                page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
