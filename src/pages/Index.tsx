import { useEffect, useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { SEO } from '@/components/SEO';
import { HeroSection } from '@/components/home/HeroSection';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { BrandsSection } from '@/components/home/BrandsSection';
import { CollectionsSection } from '@/components/home/CollectionsSection';
import { NewArrivals } from '@/components/home/NewArrivals';
import { MegaSaleSection } from '@/components/home/MegaSaleSection';
import { TestimonialsSection } from '@/components/home/TestimonialsSection';
import { NewsletterSection } from '@/components/home/NewsletterSection';
import { adminService, HomepageSection } from '@/services/admin';
import { useRefresh } from '@/hooks/useRefresh';

const sectionComponents: Record<string, React.ComponentType> = {
  hero: HeroSection,
  featured: FeaturedProducts,
  collections: CollectionsSection,
  brands: BrandsSection,
  new_arrivals: NewArrivals,
  mega_sale: MegaSaleSection,
  testimonials: TestimonialsSection,
  newsletter: NewsletterSection,
};

const Index = () => {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSections = async () => {
    try {
      const data = await adminService.getHomepageSections();
      // Filter enabled sections and sort by order_index
      const enabledSections = data
        .filter(section => section.enabled)
        .sort((a, b) => a.order_index - b.order_index);
      setSections(enabledSections.length > 0 ? enabledSections : getDefaultSections());
    } catch (error) {
      console.error('Error loading homepage sections:', error);
      // Fallback to default sections if database fails
      setSections(getDefaultSections());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultSections = () => [
    { id: '1', type: 'hero', title: 'Hero', enabled: true, order_index: 0, config: {}, created_at: '', updated_at: '' },
    { id: '2', type: 'featured', title: 'Featured', enabled: true, order_index: 1, config: {}, created_at: '', updated_at: '' },
    { id: '3', type: 'collections', title: 'Collections', enabled: true, order_index: 2, config: {}, created_at: '', updated_at: '' },
    { id: '4', type: 'brands', title: 'Brands', enabled: true, order_index: 3, config: {}, created_at: '', updated_at: '' },
    { id: '5', type: 'new_arrivals', title: 'New Arrivals', enabled: true, order_index: 4, config: {}, created_at: '', updated_at: '' },
    { id: '6', type: 'testimonials', title: 'Testimonials', enabled: true, order_index: 5, config: {}, created_at: '', updated_at: '' },
    { id: '7', type: 'newsletter', title: 'Newsletter', enabled: true, order_index: 6, config: {}, created_at: '', updated_at: '' },
  ];

  useEffect(() => {
    loadSections();
  }, []);

  // Auto-refresh every 30 seconds to sync with admin changes
  useRefresh(loadSections, { interval: 30000, enabled: true });

  if (loading) {
    return (
      <Layout>
        <SEO />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-cream/60">Loading...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <SEO />
      {sections.map((section) => {
        const Component = sectionComponents[section.type];
        if (!Component) {
          console.warn(`Unknown section type: ${section.type}`);
          return null;
        }
        return <Component key={section.id} />;
      })}
    </Layout>
  );
};

export default Index;
