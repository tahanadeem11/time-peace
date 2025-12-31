import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { SEO } from '@/components/SEO';
import { Truck, RotateCcw, Shield, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Truck,
  RotateCcw,
  Shield,
  Clock,
};

const ShippingReturns = () => {
  const { data: pageContent, isLoading } = useQuery({
    queryKey: ['pageContent', 'shipping-returns'],
    queryFn: () => settingsService.getPageContent('shipping-returns'),
  });

  if (isLoading) {
    return (
      <Layout>
        <SEO title="Shipping & Returns" />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <p className="text-cream/60">Loading...</p>
        </div>
      </Layout>
    );
  }

  const title = pageContent?.title || 'Shipping & Returns';
  const subtitle =
    pageContent?.subtitle || 'We make it easy to get your perfect timepiece and return it if needed.';
  const contentSections = pageContent?.content_sections || [];

  return (
    <Layout>
      <SEO
        title={pageContent?.meta_title || title}
        description={pageContent?.meta_description || subtitle}
        ogImage={pageContent?.og_image}
      />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
              {title}
            </h1>
            <p className="text-cream/60 max-w-2xl mx-auto">{subtitle}</p>
          </motion.div>

          <div className="max-w-4xl mx-auto space-y-12">
            {contentSections.length > 0 ? (
              contentSections.map((section: any, index: number) => {
                const Icon = section.icon ? iconMap[section.icon] : Truck;
                return (
                  <motion.section
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-charcoal rounded-lg border border-gold/10 p-8"
                  >
                    {section.title && (
                      <div className="flex items-center gap-4 mb-6">
                        {Icon && (
                          <div className="w-12 h-12 rounded-full bg-gold/10 flex items-center justify-center">
                            <Icon className="w-6 h-6 text-gold" />
                          </div>
                        )}
                        <h2 className="text-3xl font-display font-bold text-cream">
                          {section.title}
                        </h2>
                      </div>
                    )}

                    {section.content && (
                      <div className="space-y-6 text-cream/70">
                        {Array.isArray(section.content) ? (
                          section.content.map((item: any, idx: number) => (
                            <div key={idx}>
                              {item.subtitle && (
                                <h3 className="text-xl font-semibold text-cream mb-3">
                                  {item.subtitle}
                                </h3>
                              )}
                              {item.text && (
                                <p className="leading-relaxed">{item.text}</p>
                              )}
                              {item.list && (
                                <ul className="space-y-2 list-disc list-inside mt-3">
                                  {item.list.map((listItem: string, listIdx: number) => (
                                    <li key={listIdx}>{listItem}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="leading-relaxed">{section.content}</p>
                        )}
                      </div>
                    )}
                  </motion.section>
                );
              })
            ) : (
              <div className="text-center text-cream/60">
                <p>Shipping and returns information will be available soon.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ShippingReturns;
