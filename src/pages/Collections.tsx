import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { collectionService } from '@/services/collections';
import { productService } from '@/services/products';

const Collections = () => {
  const [collections, setCollections] = useState<Array<{ id: string; name: string; slug: string; description: string | null; image: string | null }>>([]);
  const [collectionCounts, setCollectionCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const loadCollections = async () => {
      try {
        const data = await collectionService.getAll();
        setCollections(data);

        // Get product counts for each collection
        const counts: Record<string, number> = {};
        for (const collection of data) {
          const products = await productService.getByCollection(collection.id);
          counts[collection.id] = products.length;
        }
        setCollectionCounts(counts);
      } catch (error) {
        console.error('Error loading collections:', error);
      }
    };
    loadCollections();
  }, []);
  return (
    <Layout>
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
              Our Collections
            </h1>
            <p className="text-cream/60 max-w-2xl mx-auto">
              Discover our curated collections, each representing a unique facet of horological excellence.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {collections.map((collection, index) => (
              <motion.div
                key={collection.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/collections/${collection.slug}`}
                  className="group block relative h-80 rounded-lg overflow-hidden"
                >
                  <img
                    src={collection.image || '/placeholder.svg'}
                    alt={collection.name}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/50 to-transparent" />
                  <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    <h3 className="text-2xl font-display font-bold text-cream mb-2 group-hover:text-gold transition-colors">
                      {collection.name}
                    </h3>
                    <p className="text-cream/70 text-sm mb-4 line-clamp-2">
                      {collection.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-gold text-sm">
                        {collectionCounts[collection.id] || 0} timepieces
                      </span>
                      <span className="flex items-center text-cream/60 text-sm group-hover:text-gold transition-colors">
                        Explore <ArrowRight className="w-4 h-4 ml-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Collections;
