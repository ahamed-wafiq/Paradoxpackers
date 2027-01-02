import { MessageSquarePlus, MessageCircle, Quote } from 'lucide-react';
import {
  BUSINESS_CONFIG,
  getWhatsAppHref,
  getGoogleBusinessReviewHref,
} from '../../config/business';

export default function Testimonials() {
  const verifiedReviews = Array.isArray(BUSINESS_CONFIG.testimonials)
    ? BUSINESS_CONFIG.testimonials
    : [];

  return (
    <section className="py-10 lg:py-12 bg-surface border-t border-slate-200/80">
      <div className="container-shell">
        {verifiedReviews.length > 0 ? (
          <>
            <div className="max-w-xl mx-auto text-center mb-8">
              <span className="inline-block rounded-full bg-navy-800/10 px-3 py-1 text-[14px] font-bold uppercase tracking-wider text-navy-800 mb-2">
                Customer Reviews
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-navy-800">
                Verified Relocation Experiences
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {verifiedReviews.map((review, idx) => (
                <article
                  key={`${review.name}-${idx}`}
                  className="rounded-xl bg-white p-5 border border-slate-200 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <Quote className="h-5 w-5 text-amber-500 mb-2.5" />
                    <p className="text-xs sm:text-sm text-slateink leading-relaxed mb-4">
                      {review.feedback}
                    </p>
                  </div>
                  <div className="border-t border-slate-100 pt-2.5">
                    <p className="font-display text-sm font-bold text-navy-800">
                      {review.name}
                    </p>
                    {review.route && (
                      <p className="text-[14px] text-slate-500 mt-0.5">{review.route}</p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 text-center md:text-left">
              <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-amber-400">
                <MessageSquarePlus className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-navy-800 mb-0.5">
                  Moved With Us Recently?
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  We share only verified reviews from completed moves. Share your
                  review on Google anytime.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 shrink-0 w-full md:w-auto">
              <a
                href={getGoogleBusinessReviewHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-navy w-full sm:w-auto py-2.5 px-4 text-xs sm:text-sm"
              >
                <span>Share Review</span>
              </a>
              <a
                href={getWhatsAppHref(
                  'Hello Paradox Packers and Movers, I would like to share a review about my relocation.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50"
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
