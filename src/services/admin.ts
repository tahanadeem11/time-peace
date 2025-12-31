import { supabase, supabaseAdmin } from '@/lib/supabase';

export interface AdminUser {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

export interface HomepageSection {
  id: string;
  type: string;
  title: string | null;
  enabled: boolean;
  order_index: number;
  config: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface Discount {
  id: string;
  name: string;
  type: 'percentage' | 'fixed';
  value: number;
  start_date: string | null;
  end_date: string | null;
  applicable_to: Record<string, any>;
  is_mega_sale?: boolean;
  created_at: string;
  updated_at: string;
}

export const adminService = {
  // Dashboard stats
  async getDashboardStats() {
    const [productsResult, ordersResult, brandsResult, collectionsResult] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('brands').select('id', { count: 'exact', head: true }),
      supabase.from('collections').select('id', { count: 'exact', head: true }),
    ]);

    const { data: revenueData } = await supabase
      .from('orders')
      .select('total')
      .eq('status', 'delivered');

    const totalRevenue = revenueData?.reduce((sum, order) => sum + (order.total || 0), 0) || 0;

    return {
      totalProducts: productsResult.count || 0,
      totalOrders: ordersResult.count || 0,
      totalBrands: brandsResult.count || 0,
      totalCollections: collectionsResult.count || 0,
      totalRevenue,
    };
  },

  // Homepage sections
  async getHomepageSections() {
    const { data, error } = await supabase
      .from('homepage_sections')
      .select('*')
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data as HomepageSection[];
  },

  async updateHomepageSection(id: string, updates: Partial<HomepageSection>) {
    const { data, error } = await supabase
      .from('homepage_sections')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as HomepageSection;
  },

  // Discounts
  async getDiscounts() {
    const { data, error } = await supabase
      .from('discounts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Discount[];
  },

  async createDiscount(discount: Omit<Discount, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('discounts')
      .insert(discount)
      .select()
      .single();

    if (error) throw error;
    return data as Discount;
  },

  async updateDiscount(id: string, updates: Partial<Discount>) {
    const { data, error } = await supabase
      .from('discounts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Discount;
  },

  async deleteDiscount(id: string) {
    const { error } = await supabase
      .from('discounts')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};








