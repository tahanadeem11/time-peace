import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { productService, Product } from '@/services/products';
import { getActiveMegaSale, getMegaSaleProducts, calculateFinalPrice } from '@/services/discounts';
import { productToWatch } from '@/lib/productAdapter';
import { ProductCard } from '@/components/shop/ProductCard';
import { Button } from '@/components/ui/button';
import { Watch } from '@/data/watches';

export const MegaSaleSection = () => {
  const [products, setProducts] = useState<Watch[]>([]);
  const [megaSale, setMegaSale] = useState<{ name: string; end_date: string | null; value: number; type: string } | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const loadMegaSale = async () => {
    try {
      setLoading(true);
      const activeMegaSale = await getActiveMegaSale();
      
      if (!activeMegaSale) {
        setLoading(false);
        return;
      }

      // Get full discount data including end_date
      const { data: discountData } = await supabase
        .from('discounts')
        .select('*')
        .eq('id', activeMegaSale.id)
        .single();

      if (!discountData) {
        setLoading(false);
        return;
      }

      setMegaSale({
        name: activeMegaSale.name,
        end_date: discountData.end_date || null,
        value: activeMegaSale.value,
        type: activeMegaSale.type,
      });

      const megaSaleProducts = await getMegaSaleProducts(8);
      const watchesWithPricing = await Promise.all(
        megaSaleProducts.map(async (product) => {
          const pricing = await calculateFinalPrice(product);
          return productToWatch(product, {
            megaSalePrice: pricing.megaSalePrice || undefined,
            originalPrice: pricing.originalPrice || product.price,
          });
        })
      );
      setProducts(watchesWithPricing);
    } catch (error) {
      console.error('Error loading mega sale:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMegaSale();

    // Update countdown every second
    const interval = setInterval(() => {
      if (megaSale?.end_date) {
        const now = new Date().getTime();
        const end = new Date(megaSale.end_date).getTime();
        const distance = end - now;

        if (distance > 0) {
          const days = Math.floor(distance / (1000 * 60 * 60 * 24));
          const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((distance % (1000 * 60)) / 1000);

          setTimeRemaining(`${days}d ${hours}h ${minutes}m ${seconds}s`);
        } else {
          setTimeRemaining('Sale Ended');
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [megaSale?.end_date]);

  // Auto-refresh every 30 seconds to sync with admin changes
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      loadMegaSale();
    }, 30000);
    return () => clearInterval(refreshInterval);
  }, []);

  if (loading) {
    return null;
  }

  if (!megaSale || products.length === 0) {
    return null;
  }

  const discountText = megaSale.type === 'percentage' 
    ? `${megaSale.value}% OFF` 
    : `₨${megaSale.value} OFF`;

  return (
    <section className="py-24 bg-gradient-to-b from-red-950/20 via-obsidian to-obsidian relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-red-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-block mb-4">
            <span className="bg-red-500 text-white text-sm font-bold px-4 py-2 rounded-full uppercase tracking-wider animate-pulse">
              MEGA SALE
            </span>
          </div>
          <h2 className="text-4xl md:text-6xl font-display font-bold text-cream mb-4">
            {megaSale.name}
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-gold mb-4">
            {discountText} Store Wide!
          </p>
          {megaSale.end_date && timeRemaining && (
            <div className="flex items-center justify-center gap-2 text-cream/80">
              <Clock className="w-5 h-5 text-gold" />
              <span className="text-lg font-semibold">
                Ends in: <span className="text-gold">{timeRemaining}</span>
              </span>
            </div>
          )}
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {products.map((product) => (
            <div key={product.id} className="relative">
              <ProductCard watch={product} />
              {product.megaSalePrice && (
                <div className="absolute -top-2 -right-2 z-20 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                  MEGA SALE
                </div>
              )}
            </div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Link to="/shop?filter=mega_sale">
            <Button variant="gold" size="lg" className="text-lg px-8 py-6">
              Shop All Mega Sale Items
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
