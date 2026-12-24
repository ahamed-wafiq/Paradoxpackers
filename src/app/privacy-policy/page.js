import Link from 'next/link';
import { BUSINESS_CONFIG, getEmailHref } from '../../config/business';

export const metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy for Paradox Packers and Movers describing how customer enquiry and booking information is collected and protected.',
  alternates: {
    canonical: '/privacy-policy',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <section className="py-14 sm:py-20 bg-surface">
      <div className="container-shell">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 shadow-card">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-navy-800 mb-3">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-500 mb-8">
            Applies to {BUSINESS_CONFIG.brandName}
          </p>

          <div className="space-y-6 text-sm sm:text-base text-slate-700 leading-relaxed">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                1. Information We Collect
              </h2>
              <p>
                When you submit a relocation quote request or contact enquiry through our
                website, we collect the information you voluntarily provide, including
                your name, mobile number, email address (when provided), pickup and
                destination areas, property type, preferred moving date, selected
                services, and any additional notes.
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                2. How We Use Your Information
              </h2>
              <p>We use your submitted details strictly to:</p>
              <ul className="list-disc pl-6 mt-2 space-y-1.5">
                <li>Prepare and share your relocation quotation.</li>
                <li>Communicate with you regarding scheduling and service details.</li>
                <li>Generate and track your booking reference ID.</li>
                <li>Respond to questions or feedback sent via our Contact Us page.</li>
              </ul>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                3. Data Sharing &amp; Storage
              </h2>
              <p>
                We do not sell, rent, or trade your personal contact information to
                third-party marketers. Enquiry records are stored securely in our
                database solely for customer service and operational coordination.
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-navy-800 mb-2">
                4. Updates &amp; Deletion Requests
              </h2>
              <p>
                If you wish to update or request removal of your enquiry details, please
                reach out to us via our{' '}
                <Link
                  href="/contact"
                  className="font-semibold text-navy-800 underline hover:text-amber-600"
                >
                  Contact Us
                </Link>{' '}
                page or email{' '}
                <a
                  href={getEmailHref()}
                  className="font-semibold text-navy-800 underline hover:text-amber-600"
                >
                  {BUSINESS_CONFIG.contact.email}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
