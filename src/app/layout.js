import './globals.css';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';
import FloatingActions from '../components/FloatingActions/FloatingActions';
import ToastProvider from '../components/ToastProvider';
import { BUSINESS_CONFIG, isConfiguredValue } from '../config/business';

export const metadata = {
  metadataBase: new URL(BUSINESS_CONFIG.siteUrl),
  title: {
    default: `${BUSINESS_CONFIG.brandName} | Home & Office Relocation in Mira-Bhayander, Dahisar & Thane`,
    template: `%s | ${BUSINESS_CONFIG.brandName}`,
  },
  description:
    'Paradox Packers and Movers provides reliable household shifting, office relocation, packing, loading, and furniture transportation across Mira-Bhayander, Dahisar, Thane, and nearby MMR areas.',
  keywords: [
    'Packers and Movers Mira Road',
    'Packers and Movers Bhayander',
    'Packers and Movers Dahisar',
    'Packers and Movers Thane',
    'Home Shifting Services',
    'Office Relocation Services',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: BUSINESS_CONFIG.brandName,
    title: `${BUSINESS_CONFIG.brandName} | ${BUSINESS_CONFIG.tagline}`,
    description:
      'Professional home and office relocation services across Mira-Bhayander, Dahisar, Thane and nearby Mumbai Metropolitan Region.',
  },
  icons: {
    icon: '/favicon.svg',
  },
};

function buildLocalBusinessStructuredData() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'MovingCompany',
    name: BUSINESS_CONFIG.brandName,
    url: BUSINESS_CONFIG.siteUrl,
    areaServed: [
      'Mira-Bhayander',
      'Mira Road',
      'Bhayander East',
      'Bhayander West',
      'Dahisar East',
      'Dahisar West',
      'Thane',
      'Mumbai Metropolitan Region',
    ],
  };

  if (isConfiguredValue(BUSINESS_CONFIG.contact.phone)) {
    data.telephone = BUSINESS_CONFIG.contact.phone;
  }
  if (isConfiguredValue(BUSINESS_CONFIG.contact.email)) {
    data.email = BUSINESS_CONFIG.contact.email;
  }
  if (BUSINESS_CONFIG.contact.address?.trim()) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS_CONFIG.contact.address.trim(),
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    };
  }

  return data;
}

export default function RootLayout({ children }) {
  const jsonLd = buildLocalBusinessStructuredData();

  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-white text-slateink antialiased selection:bg-amber-500/20 selection:text-navy-800">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ToastProvider />
        <div className="flex min-h-screen flex-col bg-white">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingActions />
        </div>
      </body>
    </html>
  );
}
