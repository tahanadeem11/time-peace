import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/shop/ProductCard';
import { useCartStore } from '@/store/cartStore';
import { productService } from '@/services/products';
import { productToWatch } from '@/lib/productAdapter';
import { Watch } from '@/data/watches';
import { Button } from '@/components/ui/button';

const Wishlist = () => {
  const { wishlist } = useCartStore();
  const [wishlistWatches, setWishlistWatches] = useState<Watch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadWishlist = async () => {
      try {
        setLoading(true);
        const products = await Promise.all(
          wishlist.map(id => productService.getById(id).catch(() => null))
        );
        setWishlistWatches(products.filter(Boolean).map(p => productToWatch(p!)));
      } catch (error) {
        console.error('Error loading wishlist:', error);
      } finally {
        setLoading(false);
      }
    };
    if (wishlist.length > 0) {
      loadWishlist();
    } else {
      setLoading(false);
    }
  }, [wishlist]);

  if (loading) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <p className="text-cream/60">Loading wishlist...</p>
        </div>
      </Layout>
    );
  }

  if (wishlistWatches.length === 0) {
    return (
      <Layout>
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-4 text-center">
            <Heart className="w-16 h-16 text-gold/30 mx-auto mb-6" />
            <h1 className="text-3xl font-display font-bold text-cream mb-4">Your Wishlist is Empty</h1>
            <p className="text-cream/60 mb-8">Save your favorite timepieces for later.</p>
            <Link to="/shop">
              <Button variant="gold" size="lg">
                Explore Collection
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl md:text-4xl font-display font-bold text-cream mb-2">
              My Wishlist
            </h1>
            <p className="text-cream/60">{wishlistWatches.length} items saved</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {wishlistWatches.map((watch) => watch && (
              <ProductCard key={watch.id} watch={watch} />
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Wishlist;
