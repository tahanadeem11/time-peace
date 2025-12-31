import { Product } from '@/services/products';
import { Watch } from '@/data/watches';

export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('en-PK', {
    style: 'currency',
    currency: 'PKR',
    minimumFractionDigits: 0,
  }).format(price);
};

export const productToWatch = (product: Product, pricing?: { megaSalePrice?: number; originalPrice?: number }): Watch => {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand?.name || 'Unknown',
    collection: product.collection?.slug || '',
    price: product.price,
    salePrice: product.sale_price || undefined,
    megaSalePrice: pricing?.megaSalePrice,
    originalPrice: pricing?.originalPrice,
    images: product.images || [],
    description: product.description,
    specifications: product.specifications || {},
    stock: product.stock,
    sku: product.sku,
    isFeatured: product.is_featured,
    isNew: product.is_new,
    isOnSale: product.is_on_sale,
    gender: product.gender,
    createdAt: product.created_at,
  };
};








