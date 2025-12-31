import { motion } from 'framer-motion';
import { Award, Shield, Clock, Users } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { SEO } from '@/components/SEO';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Award,
  Shield,
  Clock,
  Users,
};

const About = () => {
  const { data: pageContent, isLoading } = useQuery({
    queryKey: ['pageContent', 'about'],
    queryFn: () => settingsService.getPageContent('about'),
  });

  const { data: siteSettings } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => settingsService.getSiteSettings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <Layout>
        <SEO title="About" />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <p className="text-cream/60">Loading...</p>
        </div>
      </Layout>
    );
  }

  const title = pageContent?.title || 'About';
  const subtitle = pageContent?.subtitle || '';
  const heroImage = pageContent?.hero_image || 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=1920';
  const contentSections = pageContent?.content_sections || [];
  const storeName = siteSettings?.store_name || 'CHRONOS';

  // Find sections
  const storySection = contentSections.find((s: any) => s.type === 'story');
  const valuesSection = contentSections.find((s: any) => s.type === 'values');
  const statsSection = contentSections.find((s: any) => s.type === 'stats');

  return (
    <Layout>
      <SEO
        title={pageContent?.meta_title || title}
        description={pageContent?.meta_description || subtitle}
        ogImage={pageContent?.og_image}
      />
      <div className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: heroImage ? `url(${heroImage})` : undefined,
            }}
          />
          <div className="absolute inset-0 bg-obsidian/70" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 text-center px-4"
          >
            <h1 className="text-4xl md:text-6xl font-display font-bold text-cream mb-4">
              {title.includes(storeName) ? (
                title
              ) : (
                <>
                  {title} <span className="text-gold">{storeName}</span>
                </>
              )}
            </h1>
            {subtitle && (
              <p className="text-cream/70 text-lg max-w-2xl mx-auto">{subtitle}</p>
            )}
          </motion.div>
        </div>

        <div className="container mx-auto px-4 py-16">
          {/* Story Section */}
          {storySection && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto text-center mb-20"
            >
              {storySection.title && (
                <h2 className="text-3xl font-display font-bold text-cream mb-6">
                  {storySection.title}
                </h2>
              )}
              {storySection.content && (
                <div className="text-cream/70 leading-relaxed space-y-4">
                  {typeof storySection.content === 'string' ? (
                    <p>{storySection.content}</p>
                  ) : (
                    storySection.content.split('\n\n').map((para: string, idx: number) => (
                      <p key={idx}>{para}</p>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Values Section */}
          {valuesSection && valuesSection.items && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
              {valuesSection.items.map((value: any, index: number) => {
                const Icon = iconMap[value.icon] || Award;
                return (
                  <motion.div
                    key={value.title || index}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center p-6 bg-charcoal/30 rounded-lg border border-gold/10"
                  >
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gold/10 flex items-center justify-center">
                      <Icon className="w-8 h-8 text-gold" />
                    </div>
                    <h3 className="text-xl font-display font-bold text-cream mb-2">
                      {value.title}
                    </h3>
                    <p className="text-cream/60 text-sm">{value.description}</p>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Stats Section */}
          {statsSection && statsSection.items && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 border-y border-gold/10"
            >
              {statsSection.items.map((stat: any) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl md:text-4xl font-display font-bold text-gold mb-2">
                    {stat.value}
                  </div>
                  <div className="text-cream/60 text-sm">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default About;
