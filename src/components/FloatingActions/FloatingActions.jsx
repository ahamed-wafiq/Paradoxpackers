import { Phone, MessageCircle } from 'lucide-react';
import { getPhoneHref, getWhatsAppHref } from '../../config/business';

export default function FloatingActions() {
  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3.5 sm:bottom-6 sm:right-6"
      aria-label="Quick contact actions"
    >
      {/* Mobile-friendly Call Button */}
      <a
        href={getPhoneHref()}
        aria-label="Call Paradox Packers and Movers"
        title="Call Now"
        className="flex h-16 w-16 sm:h-[72px] sm:w-auto sm:px-6 items-center justify-center gap-3 rounded-full bg-navy-800 text-white shadow-elevated border border-white/15 transition-transform duration-200 hover:scale-105 hover:bg-navy-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
      >
        <Phone className="h-8 w-8 sm:h-9 sm:w-9 text-amber-400 shrink-0" />
        <span className="hidden sm:inline text-base sm:text-lg font-bold">Call Now</span>
      </a>

      {/* WhatsApp Floating Action Button */}
      <a
        href={getWhatsAppHref()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with Paradox Packers and Movers"
        title="WhatsApp Chat"
        className="flex h-16 w-16 sm:h-[72px] sm:w-auto sm:px-6 items-center justify-center gap-3 rounded-full bg-[#25D366] text-white shadow-elevated transition-transform duration-200 hover:scale-105 hover:bg-[#20BD5A] focus:outline-none focus:ring-2 focus:ring-emerald-400"
      >
        <MessageCircle className="h-9 w-9 sm:h-10 sm:w-10 fill-current shrink-0" />
        <span className="hidden sm:inline text-base sm:text-lg font-bold">WhatsApp</span>
      </a>
    </div>
  );
}
