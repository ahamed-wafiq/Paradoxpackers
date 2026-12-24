'use client';

import { useRouter } from 'next/navigation';
import ServiceCard from './ServiceCard/ServiceCard';
import { SERVICES_LIST } from '../data/services';

export default function ServicesClient() {
  const router = useRouter();

  const handleGetQuote = (service) => {
    const query = encodeURIComponent(service.defaultQuoteServices.join(','));
    router.push(`/?services=${query}#booking-section`);
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {SERVICES_LIST.map((service, index) => (
        <ServiceCard
          key={service.id}
          service={service}
          index={index}
          onGetQuote={handleGetQuote}
        />
      ))}
    </div>
  );
}
