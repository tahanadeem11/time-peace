import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { Watch } from '@/data/watches';
import { formatPrice } from '@/lib/productAdapter';
import { useCartStore } from '@/store/cartStore';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface ProductCardProps {
  watch: Watch;
}

export const ProductCard = ({ watch }: ProductCardProps) => {
  const { addToCart, toggleWishlist, isInWishlist } = useCartStore();
  const inWishlist = isInWishlist(watch.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart(watch);
    toast({
      title: 'Added to cart',
      description: `${watch.name} has been added to your cart.`,
    });
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWishlist(watch.id);
    toast({
      title: inWishlist ? 'Removed from wishlist' : 'Added to wishlist',
      description: `${watch.name} has been ${inWishlist ? 'removed from' : 'added to'} your wishlist.`,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative"
    >
      <Link to={`/product/${watch.id}`}>
        <div className="relative overflow-hidden rounded-lg bg-charcoal aspect-square shadow-lg transition-shadow duration-500 group-hover:shadow-xl">
          {/* Badges */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
            {watch.isNew && (
              <span className="bg-gold text-obsidian text-xs font-bold px-3 py-1.5 rounded-md shadow-md">
                NEW
              </span>
            )}
            {watch.megaSalePrice && (
              <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-md shadow-md animate-pulse">
                MEGA SALE
              </span>
            )}
            {watch.isOnSale && !watch.megaSalePrice && (
              <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-md shadow-md">
                SALE
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <button
            onClick={handleToggleWishlist}
            className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-obsidian/60 backdrop-blur-sm transition-all duration-300 hover:bg-obsidian hover:scale-110"
          >
            <Heart
              className={`w-4 h-4 transition-colors duration-300 ${
                inWishlist ? 'fill-gold text-gold' : 'text-cream/80 hover:text-gold'
              }`}
            />
          </button>

          {/* Image */}
          <img
            src={watch.images[0]}
            alt={watch.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />

          {/* Hover Actions */}
          <div className="absolute inset-0 bg-obsidian/70 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4">
            <Button
              variant="gold"
              size="sm"
              onClick={handleAddToCart}
              className="translate-y-4 group-hover:translate-y-0 transition-all duration-500 ease-out hover:scale-105"
            >
              <ShoppingBag className="w-4 h-4 mr-2" />
              Add to Cart
            </Button>
            <Button
              variant="gold-outline"
              size="icon"
              className="translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-75 ease-out hover:scale-105"
            >
              <Eye className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="mt-5 px-2 space-y-2">
          <p className="text-xs text-gold uppercase tracking-wider font-semibold">{watch.brand}</p>
          <h3 className="text-cream font-medium text-lg group-hover:text-gold transition-colors duration-300 line-clamp-2">
            {watch.name}
          </h3>
          <div className="flex items-center gap-3 pt-1 flex-wrap">
            {watch.megaSalePrice ? (
              <>
                <span className="text-red-400 font-bold text-lg">{formatPrice(watch.megaSalePrice)}</span>
                {watch.salePrice ? (
                  <span className="text-cream/50 line-through text-sm">{formatPrice(watch.salePrice)}</span>
                ) : (
                  <span className="text-cream/50 line-through text-sm">{formatPrice(watch.price)}</span>
                )}
                {watch.originalPrice && watch.originalPrice !== watch.price && (
                  <span className="text-cream/30 line-through text-xs">{formatPrice(watch.originalPrice)}</span>
                )}
              </>
            ) : watch.salePrice ? (
              <>
                <span className="text-gold font-semibold text-lg">{formatPrice(watch.salePrice)}</span>
                <span className="text-cream/50 line-through text-sm">{formatPrice(watch.price)}</span>
              </>
            ) : (
              <span className="text-gold font-semibold text-lg">{formatPrice(watch.price)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};
