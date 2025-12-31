import { motion } from 'framer-motion';
import { Layout } from '@/components/layout/Layout';
import { SEO } from '@/components/SEO';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';
import { Link } from 'react-router-dom';

const FAQ = () => {
  const { data: faqs, isLoading } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => settingsService.getFAQsByCategory(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <Layout>
        <SEO title="FAQ" />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <p className="text-cream/60">Loading...</p>
        </div>
      </Layout>
    );
  }

  const faqCategories = faqs ? Object.entries(faqs) : [];

  return (
    <Layout>
      <SEO
        title="Frequently Asked Questions"
        description="Find answers to common questions about our watches, services, and policies."
      />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-cream/60 max-w-2xl mx-auto">
              Find answers to common questions about our watches, services, and policies.
            </p>
          </motion.div>

          {faqCategories.length > 0 ? (
            <div className="max-w-4xl mx-auto space-y-8">
              {faqCategories.map(([category, items], categoryIndex) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: categoryIndex * 0.1 }}
                  className="bg-charcoal rounded-lg border border-gold/10 p-6"
                >
                  <h2 className="text-2xl font-display font-bold text-gold mb-6">{category}</h2>
                  <Accordion type="single" collapsible className="w-full">
                    {items.map((item, itemIndex) => (
                      <AccordionItem
                        key={item.id}
                        value={`item-${categoryIndex}-${itemIndex}`}
                        className="border-gold/10"
                      >
                        <AccordionTrigger className="text-cream hover:text-gold text-left">
                          {item.question}
                        </AccordionTrigger>
                        <AccordionContent className="text-cream/70 leading-relaxed pt-2">
                          {item.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-cream/60">No FAQs available at this time.</p>
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-12 text-center"
          >
            <p className="text-cream/60 mb-4">Still have questions?</p>
            <Link
              to="/contact"
              className="text-gold hover:text-gold-light transition-colors underline"
            >
              Contact our customer service team
            </Link>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default FAQ;
