import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/data/watches';
import { Button } from '@/components/ui/button';

const Cart = () => {
  const { items, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCartStore();

  if (items.length === 0) {
    return (
      <Layout>
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-4 text-center">
            <ShoppingBag className="w-16 h-16 text-gold/30 mx-auto mb-6" />
            <h1 className="text-3xl font-display font-bold text-cream mb-4">Your Cart is Empty</h1>
            <p className="text-cream/60 mb-8">Discover our collection of luxury timepieces.</p>
            <Link to="/shop">
              <Button variant="gold" size="lg">
                Continue Shopping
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
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl md:text-4xl font-display font-bold text-cream mb-8"
          >
            Shopping Cart
          </motion.h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, index) => (
                <motion.div
                  key={item.watch.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-6 p-4 bg-charcoal rounded-lg border border-gold/10"
                >
                  <Link to={`/product/${item.watch.id}`} className="flex-shrink-0">
                    <img
                      src={item.watch.images[0]}
                      alt={item.watch.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <div>
                        <p className="text-gold text-sm">{item.watch.brand}</p>
                        <Link to={`/product/${item.watch.id}`}>
                          <h3 className="text-cream font-medium hover:text-gold transition-colors">
                            {item.watch.name}
                          </h3>
                        </Link>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.watch.id)}
                        className="text-cream/40 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center border border-gold/20 rounded-md">
                        <button
                          onClick={() => updateQuantity(item.watch.id, Math.max(1, item.quantity - 1))}
                          className="p-2 text-cream/60 hover:text-gold transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-10 text-center text-cream">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.watch.id, item.quantity + 1)}
                          className="p-2 text-cream/60 hover:text-gold transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <span className="text-gold font-semibold">
                        {formatPrice((item.watch.megaSalePrice || item.watch.salePrice || item.watch.price) * item.quantity)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}

              <Button
                variant="ghost"
                className="text-cream/60 hover:text-red-500"
                onClick={clearCart}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear Cart
              </Button>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-charcoal rounded-lg border border-gold/10 p-6 sticky top-28"
              >
                <h2 className="text-xl font-semibold text-cream mb-6">Order Summary</h2>

                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-cream/70">
                    <span>Subtotal</span>
                    <span>{formatPrice(getCartTotal())}</span>
                  </div>
                  <div className="flex justify-between text-cream/70">
                    <span>Shipping</span>
                    <span className="text-gold">Free</span>
                  </div>
                  <div className="flex justify-between text-cream/70">
                    <span>Tax</span>
                    <span>Calculated at checkout</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gold/10 mb-6">
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-cream">Total</span>
                    <span className="text-gold">{formatPrice(getCartTotal())}</span>
                  </div>
                </div>

                <Link to="/checkout">
                  <Button variant="gold" size="lg" className="w-full mb-4">
                    Proceed to Checkout
                  </Button>
                </Link>

                <Link to="/shop">
                  <Button variant="gold-outline" className="w-full">
                    Continue Shopping
                  </Button>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
