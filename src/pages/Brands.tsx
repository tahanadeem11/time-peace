import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { brandService } from '@/services/brands';
import { productService } from '@/services/products';

const Brands = () => {
  const [brands, setBrands] = useState<Array<{ id: string; name: string; logo: string | null; description: string | null }>>([]);
  const [brandCounts, setBrandCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadBrands = async () => {
      try {
        const data = await brandService.getAll();
        setBrands(data);

        // Get product counts for each brand
        const counts: Record<string, number> = {};
        for (const brand of data) {
          const products = await productService.getByBrand(brand.id);
          counts[brand.id] = products.length;
        }
        setBrandCounts(counts);
      } catch (error) {
        console.error('Error loading brands:', error);
      }
    };
    loadBrands();
  }, []);
  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
              Our Brands
            </h1>
            <p className="text-cream/60 max-w-2xl mx-auto">
              We partner with the world's most prestigious watchmakers to bring you exceptional timepieces.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {brands.map((brand, index) => (
              <motion.div
                key={brand.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/brands/${brand.id}`}
                  className="group block bg-charcoal/50 rounded-lg p-8 border border-gold/10 hover:border-gold/30 transition-all duration-300"
                >
                  <div className="h-24 flex items-center justify-center mb-6">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="max-h-full max-w-full object-contain filter brightness-0 invert opacity-70 group-hover:opacity-100 transition-opacity"
                      />
                    ) : (
                      <h3 className="text-2xl font-display font-bold text-cream/70">{brand.name}</h3>
                    )}
                  </div>
                  <h3 className="text-xl font-display font-bold text-cream text-center mb-2 group-hover:text-gold transition-colors">
                    {brand.name}
                  </h3>
                  <p className="text-cream/60 text-sm text-center mb-4 line-clamp-2">
                    {brand.description}
                  </p>
                  <div className="flex items-center justify-center text-gold text-sm">
                    <span>{brandCounts[brand.id] || 0} timepieces</span>
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Brands;
