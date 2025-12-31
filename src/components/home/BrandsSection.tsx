import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { brandService } from '@/services/brands';

export const BrandsSection = () => {
  const [brands, setBrands] = useState<Array<{ id: string; name: string; logo: string | null; description: string | null }>>([]);

  useEffect(() => {
    const loadBrands = async () => {
      try {
        const data = await brandService.getAll();
        setBrands(data);
      } catch (error) {
        console.error('Error loading brands:', error);
      }
    };
    loadBrands();
  }, []);
  return (
    <section className="py-24 bg-charcoal">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
            Our Partners
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
            Prestigious Brands
          </h2>
          <p className="text-cream/60 max-w-2xl mx-auto">
            We proudly partner with the world's most renowned watchmakers.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {brands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to={`/brands/${brand.id}`}
                className="block p-8 rounded-lg bg-obsidian/50 border border-gold/10 hover:border-gold/30 transition-all group text-center"
              >
                <h3 className="text-cream font-display text-xl group-hover:text-gold transition-colors">
                  {brand.name}
                </h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
