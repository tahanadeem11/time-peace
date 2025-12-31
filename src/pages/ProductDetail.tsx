import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Share2, ChevronLeft, Minus, Plus, Shield, Truck, RotateCcw } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/shop/ProductCard';
import { productService } from '@/services/products';
import { productToWatch, formatPrice } from '@/lib/productAdapter';
import { calculateFinalPrice } from '@/services/discounts';
import { Watch } from '@/data/watches';
import { useCartStore } from '@/store/cartStore';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const [watch, setWatch] = useState<Watch | null>(null);
  const [relatedWatches, setRelatedWatches] = useState<Watch[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const { addToCart, toggleWishlist, isInWishlist } = useCartStore();

  useEffect(() => {
    const loadProduct = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const product = await productService.getById(id);
        
        // Calculate final price with discounts
        const pricing = await calculateFinalPrice(product);
        const watchData = productToWatch(product, {
          megaSalePrice: pricing.megaSalePrice || undefined,
          originalPrice: pricing.originalPrice || product.price,
        });
        setWatch(watchData);

        // Load related products
        if (product.brand_id) {
          const related = await productService.getByBrand(product.brand_id);
          const relatedWithPricing = await Promise.all(
            related
              .filter(p => p.id !== id)
              .slice(0, 4)
              .map(async (p) => {
                const pPricing = await calculateFinalPrice(p);
                return productToWatch(p, {
                  megaSalePrice: pPricing.megaSalePrice || undefined,
                  originalPrice: pPricing.originalPrice || p.price,
                });
              })
          );
          setRelatedWatches(relatedWithPricing);
        }
      } catch (error) {
        console.error('Error loading product:', error);
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <p className="text-cream/60">Loading product...</p>
        </div>
      </Layout>
    );
  }

  if (!watch) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <h1 className="text-2xl text-cream">Product not found</h1>
          <Link to="/shop">
            <Button variant="gold" className="mt-4">Back to Shop</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const inWishlist = isInWishlist(watch.id);

  const handleAddToCart = () => {
    addToCart(watch, quantity);
    toast({
      title: 'Added to cart',
      description: `${quantity}x ${watch.name} has been added to your cart.`,
    });
  };

  const handleToggleWishlist = () => {
    toggleWishlist(watch.id);
    toast({
      title: inWishlist ? 'Removed from wishlist' : 'Added to wishlist',
      description: `${watch.name} has been ${inWishlist ? 'removed from' : 'added to'} your wishlist.`,
    });
  };

  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-10">
            <Link to="/shop" className="inline-flex items-center text-cream/60 hover:text-gold transition-colors duration-200 group">
              <ChevronLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform duration-200" />
              Back to Shop
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            {/* Images */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="aspect-square rounded-lg overflow-hidden bg-charcoal shadow-xl">
                <img
                  src={watch.images[selectedImage]}
                  alt={watch.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {watch.images.length > 1 && (
                <div className="flex gap-4">
                  {watch.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`w-24 h-24 rounded-lg overflow-hidden border-2 transition-all duration-300 hover:scale-105 ${
                        selectedImage === index ? 'border-gold shadow-lg' : 'border-transparent hover:border-gold/50'
                      }`}
                    >
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Product Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="space-y-4">
                <p className="text-gold uppercase tracking-wider text-sm font-semibold">{watch.brand}</p>
                <h1 className="text-4xl md:text-5xl font-display font-bold text-cream leading-tight">
                  {watch.name}
                </h1>
                <div className="flex items-center gap-5 pt-2 flex-wrap">
                  {watch.megaSalePrice ? (
                    <>
                      <span className="text-4xl font-bold text-red-400">{formatPrice(watch.megaSalePrice)}</span>
                      {watch.salePrice && (
                        <span className="text-2xl text-cream/40 line-through">{formatPrice(watch.salePrice)}</span>
                      )}
                      <span className="text-2xl text-cream/40 line-through">{formatPrice(watch.price)}</span>
                      <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-md animate-pulse">
                        MEGA SALE
                      </span>
                      {watch.originalPrice && watch.originalPrice !== watch.price && (
                        <span className="text-xl text-cream/30 line-through">{formatPrice(watch.originalPrice)}</span>
                      )}
                    </>
                  ) : watch.salePrice ? (
                    <>
                      <span className="text-4xl font-bold text-gold">{formatPrice(watch.salePrice)}</span>
                      <span className="text-2xl text-cream/40 line-through">{formatPrice(watch.price)}</span>
                      <span className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-md">
                        {Math.round((1 - watch.salePrice / watch.price) * 100)}% OFF
                      </span>
                    </>
                  ) : (
                    <span className="text-4xl font-bold text-gold">{formatPrice(watch.price)}</span>
                  )}
                </div>
              </div>

              <p className="text-cream/70 leading-relaxed text-lg">{watch.description}</p>

              {/* Stock Status */}
              <div className="flex items-center gap-3 py-2">
                <span className={`w-3 h-3 rounded-full ${watch.stock > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-cream/70 font-medium">
                  {watch.stock > 0 ? `${watch.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <div className="flex items-center border-2 border-gold/20 rounded-lg bg-obsidian/50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-3 text-cream/60 hover:text-gold transition-colors duration-200 hover:bg-gold/10"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-16 text-center text-cream font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(watch.stock, quantity + 1))}
                    className="p-3 text-cream/60 hover:text-gold transition-colors duration-200 hover:bg-gold/10"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <Button
                  variant="gold"
                  size="lg"
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={watch.stock === 0}
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  Add to Cart
                </Button>

                <Button
                  variant="gold-outline"
                  size="lg"
                  onClick={handleToggleWishlist}
                  className="px-6"
                >
                  <Heart className={`w-5 h-5 ${inWishlist ? 'fill-gold' : ''}`} />
                </Button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gold/10">
                <div className="text-center p-4 rounded-lg bg-charcoal/50 hover:bg-charcoal transition-colors duration-200">
                  <Truck className="w-7 h-7 text-gold mx-auto mb-3" />
                  <p className="text-cream/70 text-sm font-medium">Free Shipping</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-charcoal/50 hover:bg-charcoal transition-colors duration-200">
                  <Shield className="w-7 h-7 text-gold mx-auto mb-3" />
                  <p className="text-cream/70 text-sm font-medium">2 Year Warranty</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-charcoal/50 hover:bg-charcoal transition-colors duration-200">
                  <RotateCcw className="w-7 h-7 text-gold mx-auto mb-3" />
                  <p className="text-cream/70 text-sm font-medium">30 Day Returns</p>
                </div>
              </div>

              {/* Specifications */}
              {Object.keys(watch.specifications).length > 0 && (
                <div className="pt-8 border-t border-gold/10">
                  <h3 className="text-xl font-semibold text-cream mb-6">Specifications</h3>
                  <dl className="grid grid-cols-2 gap-6">
                    {Object.entries(watch.specifications).map(([key, value]) => (
                      <div key={key} className="pb-4 border-b border-gold/5">
                        <dt className="text-cream/60 text-sm capitalize mb-1">{key.replace(/([A-Z])/g, ' $1')}</dt>
                        <dd className="text-cream font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </motion.div>
          </div>

          {/* Related Products */}
          {relatedWatches.length > 0 && (
            <div className="mt-32">
              <h2 className="text-3xl font-display font-bold text-cream mb-12">
                More from {watch.brand}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {relatedWatches.map((w) => (
                  <ProductCard key={w.id} watch={w} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
