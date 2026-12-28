/**
 * CENTRALIZED BUSINESS CONFIGURATION
 * ----------------------------------
 * Update phone number, email, WhatsApp, business hours, office address,
 * Google Business Profile link, Google Maps integration, service areas,
 * and verified reviews in this single file without modifying UI components.
 */

export const BUSINESS_CONFIG = {
  brandName: 'Paradox Packers and Movers',
  shortName: 'PARADOX PACKERS & MOVERS',
  category: 'Packers and Movers / Home and Office Relocation',
  tagline: 'Moving Made Easy. Every Step of the Way.',
  regionSummary: 'Bhayander, Mira Road, Dahisar, Borivali & All Over Mumbai',

  contact: {
    phone: '+91 83698 76686',
    email: 'paradoxpackersandmovers@gmail.com',
    whatsapp: '[INSERT WHATSAPP NUMBER]', // Recommended format when configured: 918369876686

    // Paste your Google Business Profile / Google Review URL below
    googleBusinessProfileUrl: '',

    // Optional fields — displayed automatically only when non-empty
    businessHours: '',
    address: '',
    googleMapsEmbedUrl: '',
    googleMapsDirectionsUrl: '',
  },

  whatsappDefaultMessage:
    'Hello Paradox Packers and Movers, I am interested in your relocation services. Please share the details.',

  socialLinks: {
    facebook: '',
    instagram: '',
    linkedin: '',
  },

  emailJs: {
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '',
    templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '',
  },

  primaryLocations: [
    {
      name: 'Bhayander',
      zone: 'Mira-Bhayander',
      description: 'Home shifting, packing, and office relocation across Bhayander.',
      keywords: 'Packers and Movers Bhayander',
    },
    {
      name: 'Mira Road',
      zone: 'Mira-Bhayander',
      description: 'Household and office moving services across Mira Road.',
      keywords: 'Packers and Movers Mira Road',
    },
    {
      name: 'Dahisar',
      zone: 'Western Suburbs',
      description: 'Local shifting and furniture transport across Dahisar.',
      keywords: 'Packers and Movers Dahisar',
    },
    {
      name: 'Borivali',
      zone: 'Western Suburbs',
      description: 'Organized home and office relocation across Borivali.',
      keywords: 'Packers and Movers Borivali',
    },
  ],

  additionalCoverageNote: 'We serve all over Mumbai.',

  // Add genuine, verified customer reviews here as they are received.
  testimonials: [],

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

export const getGoogleBusinessReviewHref = () => {
  const { googleBusinessProfileUrl } = BUSINESS_CONFIG.contact;
  if (isConfiguredValue(googleBusinessProfileUrl)) {
    return googleBusinessProfileUrl.trim();
  }
  return `https://www.google.com/search?q=${encodeURIComponent(
    BUSINESS_CONFIG.brandName
  )}`;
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
