/**
 * CENTRALIZED BUSINESS CONFIGURATION
 * ----------------------------------
 * Update phone number, email, WhatsApp, business hours, office address,
 * Google Maps integration, social links, service areas, and verified reviews
 * in this single file without modifying UI components.
 */

export const BUSINESS_CONFIG = {
  brandName: 'Paradox Packers and Movers',
  shortName: 'PARADOX PACKERS & MOVERS',
  category: 'Packers and Movers / Home and Office Relocation',
  tagline: 'Moving Made Easy. Every Step of the Way.',
  regionSummary: 'Mira-Bhayander, Dahisar, Thane & Nearby MMR Areas',

  contact: {
    // Replace placeholders below with your actual business details
    phone: '[INSERT CLIENT PHONE NUMBER]',
    email: '[INSERT CLIENT EMAIL]',
    whatsapp: '[INSERT WHATSAPP NUMBER]', // Recommended format when configured: 9198XXXXXXXX

    // Optional fields — displayed automatically only when non-empty
    businessHours: '', // e.g., 'Mon – Sun: 8:00 AM – 9:00 PM'
    address: '', // e.g., 'Shop No. 4, Ground Floor, Mira Road East, Thane - 401107'
    googleMapsEmbedUrl: '', // Paste Google Maps Embed iframe src URL once address is finalized
    googleMapsDirectionsUrl: '',
  },

  whatsappDefaultMessage:
    'Hello Paradox Packers and Movers, I am interested in your relocation services. Please share the details.',

  // Optional social media URLs — only rendered in footer when non-empty
  socialLinks: {
    facebook: '',
    instagram: '',
    linkedin: '',
  },

  // Optional EmailJS client-side fallback (only used if backend SMTP is not configured)
  emailJs: {
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '',
    templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '',
  },

  primaryLocations: [
    {
      name: 'Mira Road',
      zone: 'Mira-Bhayander',
      description: 'Home shifting and office moves across Mira Road East & West.',
      keywords: 'Packers and Movers Mira Road',
    },
    {
      name: 'Bhayander East',
      zone: 'Mira-Bhayander',
      description: 'Household packing, loading, and local shifting in Bhayander East.',
      keywords: 'Packers and Movers Bhayander East',
    },
    {
      name: 'Bhayander West',
      zone: 'Mira-Bhayander',
      description: 'Careful furniture packing and home moves in Bhayander West.',
      keywords: 'Packers and Movers Bhayander West',
    },
    {
      name: 'Dahisar East',
      zone: 'Western Suburbs',
      description: 'Local shifting and furniture transport across Dahisar East.',
      keywords: 'Packers and Movers Dahisar East',
    },
    {
      name: 'Dahisar West',
      zone: 'Western Suburbs',
      description: 'Organized home and office relocation in Dahisar West.',
      keywords: 'Packers and Movers Dahisar West',
    },
    {
      name: 'Thane',
      zone: 'Thane & MMR',
      description: 'Home and office moves across Thane and nearby MMR areas.',
      keywords: 'Packers and Movers Thane',
    },
  ],

  additionalCoverageNote:
    'Nearby Mumbai Metropolitan Region (MMR) routes available upon request.',

  // Add genuine, verified customer reviews here as they are received.
  // Keep empty ([]) when no verified reviews are available yet.
  testimonials: [],

  // Canonical base URL for SEO tags (update to your production domain)
  siteUrl: 'https://paradoxpackers.example.com',
};

export const isConfiguredValue = (value) => {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  return Boolean(trimmed) && !trimmed.startsWith('[INSERT');
};

export const getPhoneHref = () => {
  const { phone } = BUSINESS_CONFIG.contact;
  if (!isConfiguredValue(phone)) return 'tel:';
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
};

export const getEmailHref = () => {
  const { email } = BUSINESS_CONFIG.contact;
  if (!isConfiguredValue(email)) return 'mailto:';
  return `mailto:${email.trim()}`;
};

export const getWhatsAppHref = (customMessage) => {
  const { whatsapp } = BUSINESS_CONFIG.contact;
  const message = encodeURIComponent(
    customMessage || BUSINESS_CONFIG.whatsappDefaultMessage
  );

  if (!isConfiguredValue(whatsapp)) {
    return `https://wa.me/?text=${message}`;
  }

  const digits = whatsapp.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${message}`;
};

export const getGoogleMapsEmbedUrl = () => {
  const { address, googleMapsEmbedUrl } = BUSINESS_CONFIG.contact;
  if (googleMapsEmbedUrl && googleMapsEmbedUrl.trim()) {
    return googleMapsEmbedUrl.trim();
  }
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  if (apiKey && address && address.trim()) {
    return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(
      apiKey
    )}&q=${encodeURIComponent(address.trim())}`;
  }
  return '';
};
