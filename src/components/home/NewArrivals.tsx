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

export const NewArrivals = () => {
  const [newWatches, setNewWatches] = useState<Watch[]>([]);

  const loadNewArrivals = async () => {
    try {
      const products = await productService.getNewArrivals(8);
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
      setNewWatches(productsWithPricing);
    } catch (error) {
      console.error('Error loading new arrivals:', error);
    }
  };

  useEffect(() => {
    loadNewArrivals();
  }, []);

  // Auto-refresh every 30 seconds to sync with admin changes
  useRefresh(loadNewArrivals, { interval: 30000, enabled: true });

  return (
    <section className="py-24 bg-charcoal">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end md:justify-between mb-16"
        >
          <div>
            <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
              Just Arrived
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-cream">
              New Arrivals
            </h2>
          </div>
          <Link to="/shop?filter=new" className="mt-6 md:mt-0">
            <Button variant="gold-outline">
              View All New
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {newWatches.map((watch) => (
            <ProductCard key={watch.id} watch={watch} />
          ))}
        </div>
      </div>
    </section>
  );
};
