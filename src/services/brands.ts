import { supabase } from '@/lib/supabase';

export interface Brand {
  id: string;
  name: string;
  logo: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export const brandService = {
  async getAll() {
    const { data, error } = await supabase
      .from('brands')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data as Brand[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('brands')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Brand;
  },

  async create(brand: Omit<Brand, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('brands')
      .insert(brand)
      .select()
      .single();

    if (error) throw error;
    return data as Brand;
  },

  async update(id: string, updates: Partial<Brand>) {
    const { data, error } = await supabase
      .from('brands')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Brand;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('brands')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};








