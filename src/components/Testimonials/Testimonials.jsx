import Link from 'next/link';
import { MessageSquarePlus, MessageCircle, Quote } from 'lucide-react';
import { BUSINESS_CONFIG, getWhatsAppHref } from '../../config/business';

export default function Testimonials() {
  const verifiedReviews = Array.isArray(BUSINESS_CONFIG.testimonials)
    ? BUSINESS_CONFIG.testimonials
    : [];

  return (
    <section className="py-12 lg:py-16 bg-surface border-t border-slate-200/80">
      <div className="container-shell">
        {verifiedReviews.length > 0 ? (
          <>
            <div className="max-w-xl mx-auto text-center mb-10">
              <span className="inline-block rounded-full bg-navy-800/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-navy-800 mb-3">
                Customer Feedback
              </span>
              <h2 className="font-display text-3xl font-bold text-navy-800">
                Verified Relocation Experiences
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {verifiedReviews.map((review, idx) => (
                <article
                  key={`${review.name}-${idx}`}
                  className="rounded-2xl bg-white p-6 border border-slate-200 shadow-card flex flex-col justify-between"
                >
                  <div>
                    <Quote className="h-6 w-6 text-amber-500 mb-3" />
                    <p className="text-sm text-slateink leading-relaxed mb-5">
                      {review.feedback}
                    </p>
                  </div>
                  <div className="border-t border-slate-100 pt-3">
                    <p className="font-display font-bold text-navy-800">{review.name}</p>
                    {review.route && (
                      <p className="text-xs text-slate-500 mt-0.5">{review.route}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4 text-center md:text-left">
              <div className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-800 text-amber-400">
                <MessageSquarePlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800 mb-1">
                  Moved With Us Recently?
                </h2>
                <p className="text-sm text-slate-600">
                  We share only verified feedback from completed moves. Send us your
                  review anytime.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
              <Link href="/contact" className="btn-navy w-full sm:w-auto py-3 px-5">
                <span>Share Feedback</span>
              </Link>
              <a
                href={getWhatsAppHref(
                  'Hello Paradox Packers and Movers, I would like to share feedback about my relocation.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-emerald-600 px-5 py-3 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
