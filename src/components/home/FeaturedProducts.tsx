import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { productService } from '@/services/products';
import { productToWatch } from '@/lib/productAdapter';
import { calculateFinalPrice } from '@/services/discounts';
import { ProductCard } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { Watch } from '@/data/watches';
import { useRefresh } from '@/hooks/useRefresh';

export const FeaturedProducts = () => {
  const [featuredWatches, setFeaturedWatches] = useState<Watch[]>([]);

  const loadFeatured = async () => {
    try {
      const products = await productService.getFeatured(4);
      // Calculate pricing with discounts
      const productsWithPricing = await Promise.all(
        products.map(async (product) => {
          const pricing = await calculateFinalPrice(product);
          return productToWatch(product, {
            megaSalePrice: pricing.megaSalePrice || undefined,
            originalPrice: pricing.originalPrice || product.price,
          });
        })
      );
      setFeaturedWatches(productsWithPricing);
    } catch (error) {
      console.error('Error loading featured products:', error);
    }
  };

  useEffect(() => {
    loadFeatured();
  }, []);

  // Auto-refresh every 30 seconds to sync with admin changes
  useRefresh(loadFeatured, { interval: 30000, enabled: true });

  return (
    <section className="py-24 bg-obsidian">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
            Curated Selection
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
            Featured Timepieces
          </h2>
          <p className="text-cream/60 max-w-2xl mx-auto">
            Discover our handpicked selection of exceptional watches, chosen for their craftsmanship, heritage, and timeless appeal.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredWatches.map((watch) => (
            <ProductCard key={watch.id} watch={watch} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link to="/shop">
            <Button variant="gold-outline" size="lg">
              View All Watches
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
