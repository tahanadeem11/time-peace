export interface Watch {
  id: string;
  name: string;
  brand: string;
  collection: string;
  price: number;
  salePrice?: number;
  megaSalePrice?: number;
  originalPrice?: number;
  images: string[];
  description: string;
  specifications: {
    movement: string;
    caseSize: string;
    caseMaterial: string;
    dialColor: string;
    strapMaterial: string;
    waterResistance: string;
    crystal: string;
    powerReserve?: string;
  };
  stock: number;
  sku: string;
  isFeatured: boolean;
  isNew: boolean;
  isOnSale: boolean;
  gender: 'men' | 'women' | 'unisex';
  createdAt: string;
}

export interface Brand {
  id: string;
  name: string;
  logo: string;
  description: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
}

export const brands: Brand[] = [
  { id: '1', name: 'Rolex', logo: '/placeholder.svg', description: 'Swiss luxury watchmaker known for precision and prestige.' },
  { id: '2', name: 'Omega', logo: '/placeholder.svg', description: 'Iconic Swiss brand with heritage in space exploration.' },
  { id: '3', name: 'TAG Heuer', logo: '/placeholder.svg', description: 'Swiss luxury brand synonymous with motorsport.' },
  { id: '4', name: 'Patek Philippe', logo: '/placeholder.svg', description: 'The pinnacle of haute horlogerie.' },
  { id: '5', name: 'Audemars Piguet', logo: '/placeholder.svg', description: 'Masters of complicated timepieces.' },
  { id: '6', name: 'Seiko', logo: '/placeholder.svg', description: 'Japanese precision and innovation.' },
];

export const collections: Collection[] = [
  { id: '1', name: 'Luxury Collection', slug: 'luxury', description: 'The finest timepieces for the discerning collector.', image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800' },
  { id: '2', name: 'Sports Collection', slug: 'sports', description: 'Built for performance and adventure.', image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800' },
  { id: '3', name: 'Dive Watches', slug: 'dive', description: 'Engineered for the depths.', image: 'https://images.unsplash.com/photo-1548171916-c8fd5b4d1bee?w=800' },
  { id: '4', name: 'Dress Watches', slug: 'dress', description: 'Elegant companions for formal occasions.', image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800' },
  { id: '5', name: 'Limited Editions', slug: 'limited', description: 'Exclusive pieces for collectors.', image: 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800' },
];

export const watches: Watch[] = [
  {
    id: '1',
    name: 'Submariner Date',
    brand: 'Rolex',
    collection: 'dive',
    price: 14500,
    images: ['https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800'],
    description: 'The reference among divers watches, the Oyster Perpetual Submariner Date is a symbol of the historic ties between Rolex and the underwater world.',
    specifications: {
      movement: 'Automatic',
      caseSize: '41mm',
      caseMaterial: 'Oystersteel',
      dialColor: 'Black',
      strapMaterial: 'Oystersteel Bracelet',
      waterResistance: '300m',
      crystal: 'Sapphire',
      powerReserve: '70 hours',
    },
    stock: 3,
    sku: 'ROL-SUB-001',
    isFeatured: true,
    isNew: false,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Speedmaster Moonwatch',
    brand: 'Omega',
    collection: 'sports',
    price: 7200,
    salePrice: 6480,
    images: ['https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800'],
    description: 'The legendary chronograph that has been part of all six lunar missions. A true icon of space exploration.',
    specifications: {
      movement: 'Manual-winding',
      caseSize: '42mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Black',
      strapMaterial: 'Leather',
      waterResistance: '50m',
      crystal: 'Hesalite',
      powerReserve: '48 hours',
    },
    stock: 5,
    sku: 'OME-SPD-001',
    isFeatured: true,
    isNew: false,
    isOnSale: true,
    gender: 'men',
    createdAt: '2024-02-10',
  },
  {
    id: '3',
    name: 'Carrera Chronograph',
    brand: 'TAG Heuer',
    collection: 'sports',
    price: 5950,
    images: ['https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800'],
    description: 'Inspired by the legendary Carrera Panamericana road race, this chronograph embodies the spirit of motorsport.',
    specifications: {
      movement: 'Automatic',
      caseSize: '44mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Blue',
      strapMaterial: 'Leather',
      waterResistance: '100m',
      crystal: 'Sapphire',
      powerReserve: '80 hours',
    },
    stock: 8,
    sku: 'TAG-CAR-001',
    isFeatured: false,
    isNew: true,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-11-01',
  },
  {
    id: '4',
    name: 'Nautilus',
    brand: 'Patek Philippe',
    collection: 'luxury',
    price: 35000,
    images: ['https://images.unsplash.com/photo-1548171916-c8fd5b4d1bee?w=800'],
    description: 'An icon of elegant sports watches, the Nautilus is one of the most coveted timepieces in the world.',
    specifications: {
      movement: 'Automatic',
      caseSize: '40mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Blue',
      strapMaterial: 'Stainless Steel Bracelet',
      waterResistance: '120m',
      crystal: 'Sapphire',
      powerReserve: '45 hours',
    },
    stock: 1,
    sku: 'PP-NAU-001',
    isFeatured: true,
    isNew: false,
    isOnSale: false,
    gender: 'unisex',
    createdAt: '2024-03-20',
  },
  {
    id: '5',
    name: 'Royal Oak',
    brand: 'Audemars Piguet',
    collection: 'luxury',
    price: 42000,
    images: ['https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800'],
    description: 'The watch that revolutionized luxury sports watches. An enduring symbol of breaking the rules.',
    specifications: {
      movement: 'Automatic',
      caseSize: '41mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Blue',
      strapMaterial: 'Stainless Steel Bracelet',
      waterResistance: '50m',
      crystal: 'Sapphire',
      powerReserve: '70 hours',
    },
    stock: 2,
    sku: 'AP-RO-001',
    isFeatured: true,
    isNew: false,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-01-05',
  },
  {
    id: '6',
    name: 'Presage Cocktail Time',
    brand: 'Seiko',
    collection: 'dress',
    price: 450,
    salePrice: 380,
    images: ['https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=800'],
    description: 'Inspired by elegant cocktails, featuring a stunning textured dial and exceptional craftsmanship.',
    specifications: {
      movement: 'Automatic',
      caseSize: '40.5mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Ice Blue',
      strapMaterial: 'Leather',
      waterResistance: '50m',
      crystal: 'Hardlex',
      powerReserve: '40 hours',
    },
    stock: 15,
    sku: 'SEI-PRE-001',
    isFeatured: false,
    isNew: true,
    isOnSale: true,
    gender: 'unisex',
    createdAt: '2024-10-15',
  },
  {
    id: '7',
    name: 'Datejust 36',
    brand: 'Rolex',
    collection: 'dress',
    price: 9800,
    images: ['https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=800'],
    description: 'The archetype of the classic watch, the Datejust is one of the most recognizable and timeless watches ever made.',
    specifications: {
      movement: 'Automatic',
      caseSize: '36mm',
      caseMaterial: 'Oystersteel & Yellow Gold',
      dialColor: 'Champagne',
      strapMaterial: 'Jubilee Bracelet',
      waterResistance: '100m',
      crystal: 'Sapphire',
      powerReserve: '70 hours',
    },
    stock: 4,
    sku: 'ROL-DJ-001',
    isFeatured: false,
    isNew: false,
    isOnSale: false,
    gender: 'women',
    createdAt: '2024-02-28',
  },
  {
    id: '8',
    name: 'Seamaster Aqua Terra',
    brand: 'Omega',
    collection: 'luxury',
    price: 6500,
    images: ['https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800'],
    description: 'A versatile timepiece that bridges the gap between the elegance of dress watches and the performance of sports watches.',
    specifications: {
      movement: 'Automatic',
      caseSize: '41mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Green',
      strapMaterial: 'Stainless Steel Bracelet',
      waterResistance: '150m',
      crystal: 'Sapphire',
      powerReserve: '60 hours',
    },
    stock: 6,
    sku: 'OME-AT-001',
    isFeatured: true,
    isNew: true,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-11-10',
  },
  {
    id: '9',
    name: 'Monaco Chronograph',
    brand: 'TAG Heuer',
    collection: 'limited',
    price: 7500,
    images: ['https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?w=800'],
    description: 'The iconic square-cased chronograph made famous by Steve McQueen in the film Le Mans.',
    specifications: {
      movement: 'Automatic',
      caseSize: '39mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Blue',
      strapMaterial: 'Leather',
      waterResistance: '100m',
      crystal: 'Sapphire',
      powerReserve: '80 hours',
    },
    stock: 3,
    sku: 'TAG-MON-001',
    isFeatured: false,
    isNew: false,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-04-12',
  },
  {
    id: '10',
    name: 'Prospex Diver',
    brand: 'Seiko',
    collection: 'dive',
    price: 1200,
    salePrice: 999,
    images: ['https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=800'],
    description: 'A professional-grade dive watch that combines durability with Japanese precision.',
    specifications: {
      movement: 'Automatic',
      caseSize: '45mm',
      caseMaterial: 'Stainless Steel',
      dialColor: 'Black',
      strapMaterial: 'Silicone',
      waterResistance: '200m',
      crystal: 'Hardlex',
      powerReserve: '41 hours',
    },
    stock: 12,
    sku: 'SEI-PRO-001',
    isFeatured: false,
    isNew: false,
    isOnSale: true,
    gender: 'men',
    createdAt: '2024-05-20',
  },
  {
    id: '11',
    name: 'Calatrava',
    brand: 'Patek Philippe',
    collection: 'dress',
    price: 28000,
    images: ['https://images.unsplash.com/photo-1639037687665-a728f5b63a27?w=800'],
    description: 'The epitome of the dress watch, representing pure elegance and timeless design.',
    specifications: {
      movement: 'Automatic',
      caseSize: '39mm',
      caseMaterial: '18K White Gold',
      dialColor: 'Silver',
      strapMaterial: 'Alligator Leather',
      waterResistance: '30m',
      crystal: 'Sapphire',
      powerReserve: '45 hours',
    },
    stock: 2,
    sku: 'PP-CAL-001',
    isFeatured: true,
    isNew: false,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-01-25',
  },
  {
    id: '12',
    name: 'Royal Oak Offshore',
    brand: 'Audemars Piguet',
    collection: 'sports',
    price: 38000,
    images: ['https://images.unsplash.com/photo-1629276301820-0f3eedc29571?w=800'],
    description: 'The bold and robust evolution of the Royal Oak, designed for extreme sports and adventure.',
    specifications: {
      movement: 'Automatic',
      caseSize: '44mm',
      caseMaterial: 'Stainless Steel & Ceramic',
      dialColor: 'Black',
      strapMaterial: 'Rubber',
      waterResistance: '100m',
      crystal: 'Sapphire',
      powerReserve: '60 hours',
    },
    stock: 1,
    sku: 'AP-ROO-001',
    isFeatured: false,
    isNew: true,
    isOnSale: false,
    gender: 'men',
    createdAt: '2024-11-05',
  },
];

export const getWatchById = (id: string): Watch | undefined => watches.find(w => w.id === id);
export const getWatchesByBrand = (brand: string): Watch[] => watches.filter(w => w.brand === brand);
export const getWatchesByCollection = (collection: string): Watch[] => watches.filter(w => w.collection === collection);
export const getFeaturedWatches = (): Watch[] => watches.filter(w => w.isFeatured);
export const getNewArrivals = (): Watch[] => watches.filter(w => w.isNew);
export const getOnSaleWatches = (): Watch[] => watches.filter(w => w.isOnSale);
export const formatPrice = (price: number): string => new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', minimumFractionDigits: 0 }).format(price);
