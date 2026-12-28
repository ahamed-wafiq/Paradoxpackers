import homeRelocationImg from '../assets/service-home-relocation.jpg';
import officeRelocationImg from '../assets/service-office-relocation.jpg';
import localShiftingImg from '../assets/service-local-shifting.jpg';
import packingImg from '../assets/service-packing.jpg';
import loadingUnloadingImg from '../assets/service-loading-unloading.jpg';
import furnitureTransportImg from '../assets/service-furniture-transport.jpg';

export const SERVICES_LIST = [
  {
    id: 'home-relocation',
    title: 'Home Relocation',
    categoryLabel: 'Household Shifting',
    shortDescription:
      'Safe and organized shifting of household furniture and belongings.',
    details: 'End-to-end shifting for 1 BHK to 4 BHK flats and independent homes.',
    highlights: [
      'Room-by-room packing & labeling',
      'Furniture & appliance protection',
      'Enclosed vehicle transport',
    ],
    defaultQuoteServices: ['Packing', 'Loading', 'Transportation', 'Unloading'],
    image: homeRelocationImg,
    imageAlt:
      'Organized modern living room with packed corrugated moving boxes and blanket-wrapped furniture ready for home relocation',
  },
  {
    id: 'office-relocation',
    title: 'Office Relocation',
    categoryLabel: 'Commercial Moves',
    shortDescription:
      'Moving office furniture, equipment and workplace belongings.',
    details: 'Structured shifting for offices, clinics, and commercial spaces.',
    highlights: [
      'Cushioned packing for monitors & IT gear',
      'Labeled archive cartons for files',
      'Planned move timing',
    ],
    defaultQuoteServices: ['Packing', 'Loading', 'Transportation', 'Unloading'],
    image: officeRelocationImg,
    imageAlt:
      'Movers loading labeled office archive boxes and wrapped computer monitors onto a rolling cart during an office relocation',
  },
  {
    id: 'local-shifting',
    title: 'Local Shifting',
    categoryLabel: 'Intra-City & MMR',
    shortDescription: 'Relocation services between nearby locations.',
    details: 'Quick local moves across Bhayander, Mira Road, Dahisar, Borivali & Mumbai.',
    highlights: [
      'Society-friendly closed moving trucks',
      'Same-day local shifting options',
      'Flexible service selection',
    ],
    defaultQuoteServices: ['Loading', 'Transportation', 'Unloading'],
    image: localShiftingImg,
    imageAlt:
      'Clean commercial enclosed moving truck parked outside residential apartments for local shifting',
  },
  {
    id: 'packing-services',
    title: 'Packing Services',
    categoryLabel: 'Packing & Unpacking',
    shortDescription: 'Organizing and packing household and office items.',
    details: 'Neat packing and optional unpacking using quality materials.',
    highlights: [
      'Bubble wrap & corrugated sheets',
      'Fragile item cushioning',
      'Optional unpacking support',
    ],
    defaultQuoteServices: ['Packing', 'Unpacking'],
    image: packingImg,
    imageAlt:
      'Uniformed moving specialists wrapping wooden furniture with bubble wrap and corrugated protective sheets',
  },
  {
    id: 'loading-unloading',
    title: 'Loading and Unloading',
    categoryLabel: 'Careful Handling',
    shortDescription:
      'Careful handling of belongings during loading and unloading.',
    details: 'Trained crew support for heavy appliances, cartons, and furniture.',
    highlights: [
      'Careful stair & lift maneuvering',
      'Balanced vehicle stacking',
      'Room-wise placement on arrival',
    ],
    defaultQuoteServices: ['Loading', 'Unloading'],
    image: loadingUnloadingImg,
    imageAlt:
      'Two uniformed movers carrying taped moving boxes carefully up a commercial truck ramp',
  },
  {
    id: 'furniture-transportation',
    title: 'Furniture Transportation',
    categoryLabel: 'Heavy & Single Items',
    shortDescription: 'Transportation of furniture and large household items.',
    details: 'Dedicated transport for sofas, wardrobes, beds, and appliances.',
    highlights: [
      'Blanket & stretch-wrap coverage',
      'Single-item or partial moves',
      'Door-to-door Mumbai delivery',
    ],
    defaultQuoteServices: ['Packing', 'Loading', 'Transportation', 'Unloading'],
    image: furnitureTransportImg,
    imageAlt:
      'Sofas, armchairs, and household lamps securely wrapped in protective moving blankets and paper',
  },
];
