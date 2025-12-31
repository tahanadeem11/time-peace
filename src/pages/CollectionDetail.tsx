import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProductCard } from '@/components/shop/ProductCard';
import { collectionService } from '@/services/collections';
import { productService } from '@/services/products';
import { productToWatch } from '@/lib/productAdapter';
import { Watch } from '@/data/watches';
import { Button } from '@/components/ui/button';

const CollectionDetail = () => {
  const { slug } = useParams();
  const [collection, setCollection] = useState<{ id: string; name: string; slug: string; description: string | null; image: string | null } | null>(null);
  const [products, setProducts] = useState<Watch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCollection = async () => {
      if (!slug) return;
      try {
        setLoading(true);
        const collectionData = await collectionService.getBySlug(slug);
        setCollection(collectionData);

        const productsData = await productService.getByCollection(collectionData.id);
        setProducts(productsData.map(productToWatch));
      } catch (error) {
        console.error('Error loading collection:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCollection();
  }, [slug]);

  if (loading) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <p className="text-cream/60">Loading collection...</p>
        </div>
      </Layout>
    );
  }

  if (!collection) {
    return (
      <Layout>
        <div className="pt-32 pb-16 text-center">
          <h1 className="text-2xl text-cream mb-4">Collection not found</h1>
          <Link to="/collections">
            <Button variant="gold">Back to Collections</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="relative h-[60vh] min-h-[400px] flex items-center justify-center overflow-hidden mb-16">
          {collection.image && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${collection.image})` }}
            />
          )}
          <div className="absolute inset-0 bg-obsidian/70" />
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative z-10 text-center px-4"
          >
            <h1 className="text-4xl md:text-6xl font-display font-bold text-cream mb-4">
              {collection.name}
            </h1>
            {collection.description && (
              <p className="text-cream/70 text-lg max-w-2xl mx-auto">
                {collection.description}
              </p>
            )}
          </motion.div>
        </div>

        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-8">
            <Link
              to="/collections"
              className="inline-flex items-center text-cream/60 hover:text-gold transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back to Collections
            </Link>
          </div>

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
              <p className="text-cream/60 text-lg mb-4">No products found in this collection.</p>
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

export default CollectionDetail;








