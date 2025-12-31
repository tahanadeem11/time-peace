import { supabase } from '@/lib/supabase';

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  created_at: string;
  updated_at: string;
}

export const collectionService = {
  async getAll() {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data as Collection[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Collection;
  },

  async getBySlug(slug: string) {
    const { data, error } = await supabase
      .from('collections')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) throw error;
    return data as Collection;
  },

  async create(collection: Omit<Collection, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('collections')
      .insert(collection)
      .select()
      .single();

    if (error) throw error;
    return data as Collection;
  },

  async update(id: string, updates: Partial<Collection>) {
    const { data, error } = await supabase
      .from('collections')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Collection;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('collections')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};








