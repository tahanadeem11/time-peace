import { supabase } from '@/lib/supabase';

export interface SiteSettings {
  id: string;
  store_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  business_hours: Record<string, any>;
  social_media: Record<string, string>;
  navigation_links: Array<{ name: string; href: string }>;
  footer_description: string | null;
  footer_quick_links: Array<{ name: string; href: string }>;
  footer_copyright: string | null;
  default_meta_title: string | null;
  default_meta_description: string | null;
  default_og_image: string | null;
  twitter_card_type: string;
  created_at: string;
  updated_at: string;
}

export interface PageContent {
  id: string;
  slug: string;
  title: string | null;
  subtitle: string | null;
  hero_image: string | null;
  content_sections: Array<Record<string, any>>;
  meta_title: string | null;
  meta_description: string | null;
  og_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export const settingsService = {
  // Site Settings (single row)
  async getSiteSettings(): Promise<SiteSettings | null> {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .single();

    if (error) {
      console.error('Error fetching site settings:', error);
      return null;
    }
    return data as SiteSettings;
  },

  async updateSiteSettings(updates: Partial<SiteSettings>): Promise<SiteSettings | null> {
    // Get existing settings or create if doesn't exist
    const existing = await this.getSiteSettings();
    
    if (existing) {
      const { data, error } = await supabase
        .from('site_settings')
        .update(updates)
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return data as SiteSettings;
    } else {
      // Create new settings
      const { data, error } = await supabase
        .from('site_settings')
        .insert(updates)
        .select()
        .single();

      if (error) throw error;
      return data as SiteSettings;
    }
  },

  // Page Content
  async getPageContent(slug: string): Promise<PageContent | null> {
    const { data, error } = await supabase
      .from('page_content')
      .select('*')
      .eq('slug', slug)
      .single();

    if (error) {
      console.error(`Error fetching page content for ${slug}:`, error);
      return null;
    }
    return data as PageContent;
  },

  async getAllPageContent(): Promise<PageContent[]> {
    const { data, error } = await supabase
      .from('page_content')
      .select('*')
      .order('slug', { ascending: true });

    if (error) throw error;
    return data as PageContent[];
  },

  async updatePageContent(slug: string, updates: Partial<PageContent>): Promise<PageContent | null> {
    const existing = await this.getPageContent(slug);

    if (existing) {
      const { data, error } = await supabase
        .from('page_content')
        .update(updates)
        .eq('slug', slug)
        .select()
        .single();

      if (error) throw error;
      return data as PageContent;
    } else {
      // Create new page content
      const { data, error } = await supabase
        .from('page_content')
        .insert({ slug, ...updates })
        .select()
        .single();

      if (error) throw error;
      return data as PageContent;
    }
  },

  // FAQ Items
  async getFAQs(): Promise<FAQItem[]> {
    const { data, error } = await supabase
      .from('faq_items')
      .select('*')
      .order('category', { ascending: true })
      .order('order_index', { ascending: true });

    if (error) throw error;
    return data as FAQItem[];
  },

  async getFAQsByCategory(): Promise<Record<string, FAQItem[]>> {
    const faqs = await this.getFAQs();
    const grouped: Record<string, FAQItem[]> = {};

    faqs.forEach((faq) => {
      if (!grouped[faq.category]) {
        grouped[faq.category] = [];
      }
      grouped[faq.category].push(faq);
    });

    return grouped;
  },

  async createFAQ(faq: Omit<FAQItem, 'id' | 'created_at' | 'updated_at'>): Promise<FAQItem> {
    const { data, error } = await supabase
      .from('faq_items')
      .insert(faq)
      .select()
      .single();

    if (error) throw error;
    return data as FAQItem;
  },

  async updateFAQ(id: string, updates: Partial<FAQItem>): Promise<FAQItem> {
    const { data, error } = await supabase
      .from('faq_items')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as FAQItem;
  },

  async deleteFAQ(id: string): Promise<void> {
    const { error } = await supabase
      .from('faq_items')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async reorderFAQs(faqs: { id: string; order_index: number }[]): Promise<void> {
    // Update multiple FAQs with new order
    const updates = faqs.map((faq) =>
      supabase
        .from('faq_items')
        .update({ order_index: faq.order_index })
        .eq('id', faq.id)
    );

    await Promise.all(updates);
  },
};


