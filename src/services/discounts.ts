import { supabase } from '@/lib/supabase';
import { Product } from './products';

export interface ActiveDiscount {
  id: string;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  is_mega_sale: boolean;
  applicable_to: Record<string, any>;
}

export interface CalculatedPrice {
  originalPrice: number;
  salePrice: number | null;
  megaSalePrice: number | null;
  finalPrice: number;
  discountApplied: ActiveDiscount | null;
  savings: number;
}

/**
 * Get active mega sale (store-wide sale)
 */
export const getActiveMegaSale = async (): Promise<ActiveDiscount | null> => {
  const now = new Date().toISOString();
  
  const { data, error } = await supabase
    .from('discounts')
    .select('*')
    .eq('is_mega_sale', true)
    .or(`start_date.is.null,start_date.lte.${now}`)
    .or(`end_date.is.null,end_date.gte.${now}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) return null;

  // Check if sale is actually active
  const startDate = data.start_date ? new Date(data.start_date) : null;
  const endDate = data.end_date ? new Date(data.end_date) : null;
  const nowDate = new Date();

  if (startDate && nowDate < startDate) return null;
  if (endDate && nowDate > endDate) return null;

  return {
    id: data.id,
    name: data.name,
    type: data.type,
    value: data.value,
    is_mega_sale: data.is_mega_sale || false,
    applicable_to: data.applicable_to || {},
  };
};

/**
 * Get applicable discounts for a product
 */
export const getApplicableDiscounts = async (product: Product): Promise<ActiveDiscount[]> => {
  const now = new Date().toISOString();
  const discounts: ActiveDiscount[] = [];

  // Get mega sale
  const megaSale = await getActiveMegaSale();
  if (megaSale) {
    // Check if mega sale applies to this product
    const applicableTo = megaSale.applicable_to || {};
    const appliesToAll = !applicableTo.products && !applicableTo.collections && !applicableTo.brands;
    const appliesToProduct = applicableTo.products?.includes(product.id);
    const appliesToCollection = product.collection_id && applicableTo.collections?.includes(product.collection_id);
    const appliesToBrand = product.brand_id && applicableTo.brands?.includes(product.brand_id);

    if (appliesToAll || appliesToProduct || appliesToCollection || appliesToBrand) {
      discounts.push(megaSale);
    }
  }

  // Get product-specific discounts
  const { data: productDiscounts } = await supabase
    .from('discounts')
    .select('*')
    .eq('is_mega_sale', false)
    .or(`start_date.is.null,start_date.lte.${now}`)
    .or(`end_date.is.null,end_date.gte.${now}`);

  if (productDiscounts) {
    for (const discount of productDiscounts) {
      const applicableTo = discount.applicable_to || {};
      const appliesToProduct = applicableTo.products?.includes(product.id);
      const appliesToCollection = product.collection_id && applicableTo.collections?.includes(product.collection_id);
      const appliesToBrand = product.brand_id && applicableTo.brands?.includes(product.brand_id);

      if (appliesToProduct || appliesToCollection || appliesToBrand) {
        const startDate = discount.start_date ? new Date(discount.start_date) : null;
        const endDate = discount.end_date ? new Date(discount.end_date) : null;
        const nowDate = new Date();

        if (startDate && nowDate < startDate) continue;
        if (endDate && nowDate > endDate) continue;

        discounts.push({
          id: discount.id,
          name: discount.name,
          type: discount.type,
          value: discount.value,
          is_mega_sale: false,
          applicable_to: applicableTo,
        });
      }
    }
  }

  return discounts;
};

/**
 * Calculate final price with all discounts applied
 */
export const calculateFinalPrice = async (product: Product): Promise<CalculatedPrice> => {
  const originalPrice = product.price;
  const salePrice = product.sale_price;
  const basePrice = salePrice || originalPrice;

  // Get applicable discounts
  const discounts = await getApplicableDiscounts(product);

  // Find the best discount (mega sale takes priority, then highest percentage)
  let bestDiscount: ActiveDiscount | null = null;
  let bestPrice = basePrice;

  for (const discount of discounts) {
    let discountedPrice = basePrice;

    if (discount.type === 'percentage') {
      discountedPrice = basePrice * (1 - discount.value / 100);
    } else if (discount.type === 'fixed') {
      discountedPrice = Math.max(0, basePrice - discount.value);
    }

    // Mega sale always wins, otherwise take the best discount
    if (!bestDiscount || discount.is_mega_sale || discountedPrice < bestPrice) {
      bestDiscount = discount;
      bestPrice = discountedPrice;
    }
  }

  const finalPrice = Math.round(bestPrice * 100) / 100; // Round to 2 decimal places
  const savings = originalPrice - finalPrice;

  return {
    originalPrice,
    salePrice,
    megaSalePrice: bestDiscount?.is_mega_sale ? bestPrice : null,
    finalPrice,
    discountApplied: bestDiscount,
    savings,
  };
};

/**
 * Get products with mega sale pricing
 */
export const getMegaSaleProducts = async (limit = 8): Promise<Product[]> => {
  const megaSale = await getActiveMegaSale();
  if (!megaSale) return [];

  const { data: products, error } = await supabase
    .from('products')
    .select(`
      *,
      brand:brands(*),
      collection:collections(*)
    `)
    .limit(limit);

  if (error || !products) return [];

  // Filter products that apply to mega sale
  const applicableTo = megaSale.applicable_to || {};
  const appliesToAll = Object.keys(applicableTo).length === 0 || 
    (!applicableTo.products && !applicableTo.collections && !applicableTo.brands);

  return products.filter((product) => {
    if (appliesToAll) return true;
    if (applicableTo.products?.includes(product.id)) return true;
    if (product.collection_id && applicableTo.collections?.includes(product.collection_id)) return true;
    if (product.brand_id && applicableTo.brands?.includes(product.brand_id)) return true;
    return false;
  }) as Product[];
};

