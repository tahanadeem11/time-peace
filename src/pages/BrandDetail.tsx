import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/shop/ProductCard';
import { brandService } from '@/services/brands';
import { productService } from '@/services/products';
import { productToWatch } from '@/lib/productAdapter';
import { Watch } from '@/data/watches';
import { Button } from '@/components/ui/button';

const BrandDetail = () => {
  const { id } = useParams();
  const [brand, setBrand] = useState<{ id: string; name: string; logo: string | null; description: string | null } | null>(null);
  const [products, setProducts] = useState<Watch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBrand = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const brandData = await brandService.getById(id);
        setBrand(brandData);

        const productsData = await productService.getByBrand(id);
        setProducts(productsData.map(productToWatch));
      } catch (error) {
        console.error('Error loading brand:', error);
      } finally {
        setLoading(false);
      }
    };
    loadBrand();
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <p className="text-cream/60">Loading brand...</p>
        </div>
      </Layout>
    );
  }

  if (!brand) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <h1 className="text-2xl text-cream mb-4">Brand not found</h1>
          <Link to="/brands">
            <Button variant="gold">Back to Brands</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link
              to="/brands"
              className="inline-flex items-center text-cream/60 hover:text-gold transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to Brands
            </Link>
          </div>

          {/* Brand Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            {brand.logo ? (
              <div className="h-32 flex items-center justify-center mb-6">
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="max-h-full max-w-full object-contain filter brightness-0 invert opacity-80"
                />
              </div>
            ) : (
              <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-6">
                {brand.name}
              </h1>
            )}
            {brand.description && (
              <p className="text-cream/70 text-lg max-w-3xl mx-auto">
                {brand.description}
              </p>
            )}
          </motion.div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display font-bold text-cream">
                  {products.length} {products.length === 1 ? 'Timepiece' : 'Timepieces'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {products.map((product) => (
                  <ProductCard key={product.id} watch={product} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-cream/60 text-lg mb-4">No products found for this brand.</p>
              <Link to="/shop">
                <Button variant="gold-outline">
                  Browse All Watches
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default BrandDetail;








