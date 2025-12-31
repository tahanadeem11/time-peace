import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, CreditCard, Truck, CheckCircle, Lock } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { useCartStore } from '@/store/cartStore';
import { formatPrice } from '@/lib/productAdapter';
import { orderService, ShippingAddress } from '@/services/orders';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

type Step = 'shipping' | 'payment' | 'review';

const Checkout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { items, getCartTotal, clearCart } = useCartStore();
  const [currentStep, setCurrentStep] = useState<Step>('shipping');
  const [loading, setLoading] = useState(false);

  const [shippingData, setShippingData] = useState<ShippingAddress>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  });

  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  if (items.length === 0) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <h1 className="text-2xl text-cream mb-4">Your cart is empty</h1>
          <Link to="/shop">
            <Button variant="gold">Continue Shopping</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const subtotal = getCartTotal();
  const shipping = 0; // Free shipping
  const tax = subtotal * 0.08; // 8% tax
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep('payment');
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep('review');
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderItems = items.map(item => ({
        product_id: item.watch.id,
        name: item.watch.name,
        price: item.watch.salePrice || item.watch.price,
        quantity: item.quantity,
        image: item.watch.images[0] || '',
      }));

      await orderService.create({
        user_email: shippingData.email,
        total,
        status: 'pending',
        shipping_address: shippingData,
        items: orderItems,
      });

      clearCart();
      toast({
        title: 'Order Placed!',
        description: 'Your order has been placed successfully. You will receive a confirmation email shortly.',
      });
      navigate('/');
    } catch (error) {
      console.error('Error placing order:', error);
      toast({
        title: 'Error',
        description: 'Failed to place order. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'review', label: 'Review', icon: CheckCircle },
  ];

  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Progress Steps */}
          <div className="mb-12">
            <div className="flex items-center justify-between max-w-2xl mx-auto">
              {steps.map((step, index) => {
                const StepIcon = step.icon;
                const isActive = steps.findIndex(s => s.id === currentStep) >= index;
                const isCurrent = step.id === currentStep;

                return (
                  <div key={step.id} className="flex items-center flex-1">
                    <div className="flex flex-col items-center flex-1">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                          isActive
                            ? 'bg-gold border-gold text-obsidian'
                            : 'bg-charcoal border-gold/30 text-cream/40'
                        }`}
                      >
                        <StepIcon className="w-6 h-6" />
                      </div>
                      <span
                        className={`mt-2 text-sm font-medium ${
                          isCurrent ? 'text-gold' : isActive ? 'text-cream' : 'text-cream/40'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <div
                        className={`h-0.5 flex-1 mx-4 ${
                          isActive ? 'bg-gold' : 'bg-gold/30'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <AnimatePresence mode="wait">
                {currentStep === 'shipping' && (
                  <motion.div
                    key="shipping"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-charcoal rounded-lg border border-gold/10 p-8"
                  >
                    <h2 className="text-2xl font-display font-bold text-cream mb-6">Shipping Information</h2>
                    <form onSubmit={handleShippingSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="firstName" className="text-cream/80">First Name</Label>
                          <Input
                            id="firstName"
                            required
                            value={shippingData.firstName}
                            onChange={(e) => setShippingData({ ...shippingData, firstName: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName" className="text-cream/80">Last Name</Label>
                          <Input
                            id="lastName"
                            required
                            value={shippingData.lastName}
                            onChange={(e) => setShippingData({ ...shippingData, lastName: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-cream/80">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={shippingData.email}
                          onChange={(e) => setShippingData({ ...shippingData, email: e.target.value })}
                          className="bg-obsidian border-gold/20 text-cream mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="phone" className="text-cream/80">Phone</Label>
                        <Input
                          id="phone"
                          type="tel"
                          required
                          value={shippingData.phone}
                          onChange={(e) => setShippingData({ ...shippingData, phone: e.target.value })}
                          className="bg-obsidian border-gold/20 text-cream mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="address" className="text-cream/80">Address</Label>
                        <Input
                          id="address"
                          required
                          value={shippingData.address}
                          onChange={(e) => setShippingData({ ...shippingData, address: e.target.value })}
                          className="bg-obsidian border-gold/20 text-cream mt-2"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div>
                          <Label htmlFor="city" className="text-cream/80">City</Label>
                          <Input
                            id="city"
                            required
                            value={shippingData.city}
                            onChange={(e) => setShippingData({ ...shippingData, city: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="state" className="text-cream/80">State</Label>
                          <Input
                            id="state"
                            required
                            value={shippingData.state}
                            onChange={(e) => setShippingData({ ...shippingData, state: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="zipCode" className="text-cream/80">ZIP Code</Label>
                          <Input
                            id="zipCode"
                            required
                            value={shippingData.zipCode}
                            onChange={(e) => setShippingData({ ...shippingData, zipCode: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="country" className="text-cream/80">Country</Label>
                        <Input
                          id="country"
                          required
                          value={shippingData.country}
                          onChange={(e) => setShippingData({ ...shippingData, country: e.target.value })}
                          className="bg-obsidian border-gold/20 text-cream mt-2"
                        />
                      </div>
                      <div className="flex justify-end">
                        <Button type="submit" variant="gold" size="lg">
                          Continue to Payment
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 'payment' && (
                  <motion.div
                    key="payment"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-charcoal rounded-lg border border-gold/10 p-8"
                  >
                    <h2 className="text-2xl font-display font-bold text-cream mb-6">Payment Information</h2>
                    <form onSubmit={handlePaymentSubmit} className="space-y-6">
                      <div>
                        <Label htmlFor="cardNumber" className="text-cream/80">Card Number</Label>
                        <Input
                          id="cardNumber"
                          required
                          placeholder="1234 5678 9012 3456"
                          value={paymentData.cardNumber}
                          onChange={(e) => setPaymentData({ ...paymentData, cardNumber: e.target.value })}
                          className="bg-obsidian border-gold/20 text-cream mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="cardName" className="text-cream/80">Cardholder Name</Label>
                        <Input
                          id="cardName"
                          required
                          placeholder="John Doe"
                          value={paymentData.cardName}
                          onChange={(e) => setPaymentData({ ...paymentData, cardName: e.target.value })}
                          className="bg-obsidian border-gold/20 text-cream mt-2"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="expiryDate" className="text-cream/80">Expiry Date</Label>
                          <Input
                            id="expiryDate"
                            required
                            placeholder="MM/YY"
                            value={paymentData.expiryDate}
                            onChange={(e) => setPaymentData({ ...paymentData, expiryDate: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                        <div>
                          <Label htmlFor="cvv" className="text-cream/80">CVV</Label>
                          <Input
                            id="cvv"
                            required
                            placeholder="123"
                            value={paymentData.cvv}
                            onChange={(e) => setPaymentData({ ...paymentData, cvv: e.target.value })}
                            className="bg-obsidian border-gold/20 text-cream mt-2"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-cream/60 text-sm">
                        <Lock className="w-4 h-4" />
                        <span>Your payment information is secure and encrypted</span>
                      </div>
                      <div className="flex justify-between">
                        <Button
                          type="button"
                          variant="gold-outline"
                          onClick={() => setCurrentStep('shipping')}
                        >
                          <ChevronLeft className="w-4 h-4 mr-2" />
                          Back
                        </Button>
                        <Button type="submit" variant="gold" size="lg">
                          Continue to Review
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </form>
                  </motion.div>
                )}

                {currentStep === 'review' && (
                  <motion.div
                    key="review"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-charcoal rounded-lg border border-gold/10 p-8"
                  >
                    <h2 className="text-2xl font-display font-bold text-cream mb-6">Review Your Order</h2>
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold text-cream mb-4">Shipping Address</h3>
                        <div className="text-cream/70 space-y-1">
                          <p>{shippingData.firstName} {shippingData.lastName}</p>
                          <p>{shippingData.address}</p>
                          <p>{shippingData.city}, {shippingData.state} {shippingData.zipCode}</p>
                          <p>{shippingData.country}</p>
                        </div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-cream mb-4">Order Items</h3>
                        <div className="space-y-4">
                          {items.map((item) => (
                            <div key={item.watch.id} className="flex gap-4">
                              <img
                                src={item.watch.images[0]}
                                alt={item.watch.name}
                                className="w-20 h-20 object-cover rounded-lg"
                              />
                              <div className="flex-1">
                                <p className="text-cream font-medium">{item.watch.name}</p>
                                <p className="text-cream/60 text-sm">Quantity: {item.quantity}</p>
                                <p className="text-gold font-semibold">
                                  {formatPrice((item.watch.salePrice || item.watch.price) * item.quantity)}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <Button
                          type="button"
                          variant="gold-outline"
                          onClick={() => setCurrentStep('payment')}
                        >
                          <ChevronLeft className="w-4 h-4 mr-2" />
                          Back
                        </Button>
                        <Button
                          variant="gold"
                          size="lg"
                          onClick={handlePlaceOrder}
                          disabled={loading}
                        >
                          {loading ? 'Placing Order...' : 'Place Order'}
                          <Lock className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-charcoal rounded-lg border border-gold/10 p-6 sticky top-28">
                <h2 className="text-xl font-semibold text-cream mb-6">Order Summary</h2>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-cream/70">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-cream/70">
                    <span>Shipping</span>
                    <span className="text-gold">Free</span>
                  </div>
                  <div className="flex justify-between text-cream/70">
                    <span>Tax</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-gold/10 mb-6">
                  <div className="flex justify-between text-lg font-semibold">
                    <span className="text-cream">Total</span>
                    <span className="text-gold">{formatPrice(total)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-cream/60 text-sm">
                  <Lock className="w-4 h-4" />
                  <span>Secure checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Checkout;








