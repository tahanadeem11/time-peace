import { supabase } from '@/lib/supabase';

export interface Product {
  id: string;
  name: string;
  brand_id: string | null;
  collection_id: string | null;
  price: number;
  sale_price: number | null;
  description: string;
  images: string[];
  specifications: Record<string, string>;
  stock: number;
  sku: string;
  is_featured: boolean;
  is_new: boolean;
  is_on_sale: boolean;
  gender: 'men' | 'women' | 'unisex';
  created_at: string;
  updated_at: string;
  brand?: { id: string; name: string; logo: string; description: string };
  collection?: { id: string; name: string; slug: string; description: string; image: string };
}

export interface ProductFilters {
  brand_id?: string;
  collection_id?: string;
  is_featured?: boolean;
  is_new?: boolean;
  is_on_sale?: boolean;
  gender?: 'men' | 'women' | 'unisex';
  min_price?: number;
  max_price?: number;
  search?: string;
}

export const productService = {
  async getAll(filters?: ProductFilters) {
    let query = supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `);

    if (filters?.brand_id) {
      query = query.eq('brand_id', filters.brand_id);
    }
    if (filters?.collection_id) {
      query = query.eq('collection_id', filters.collection_id);
    }
    if (filters?.is_featured !== undefined) {
      query = query.eq('is_featured', filters.is_featured);
    }
    if (filters?.is_new !== undefined) {
      query = query.eq('is_new', filters.is_new);
    }
    if (filters?.is_on_sale !== undefined) {
      query = query.eq('is_on_sale', filters.is_on_sale);
    }
    if (filters?.gender) {
      query = query.eq('gender', filters.gender);
    }
    if (filters?.min_price) {
      query = query.gte('price', filters.min_price);
    }
    if (filters?.max_price) {
      query = query.lte('price', filters.max_price);
    }
    if (filters?.search) {
      query = query.ilike('name', `%${filters.search}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data as Product[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Product;
  },

  async getFeatured(limit = 8) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .eq('is_featured', true)
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Product[];
  },

  async getNewArrivals(limit = 8) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .eq('is_new', true)
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Product[];
  },

  async getOnSale(limit = 8) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .eq('is_on_sale', true)
      .limit(limit)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Product[];
  },

  async getByBrand(brandId: string) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .eq('brand_id', brandId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Product[];
  },

  async getByCollection(collectionId: string) {
    const { data, error } = await supabase
      .from('products')
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .eq('collection_id', collectionId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Product[];
  },

  async create(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .single();

    if (error) throw error;
    return data as Product;
  },

  async update(id: string, updates: Partial<Product>) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        brand:brands(*),
        collection:collections(*)
      `)
      .single();

    if (error) throw error;
    return data as Product;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};








