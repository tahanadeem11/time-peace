import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { collectionService, Collection } from '@/services/collections';

export const CollectionsSection = () => {
  const [collections, setCollections] = useState<Collection[]>([]);

  useEffect(() => {
    const loadCollections = async () => {
      try {
        const data = await collectionService.getAll();
        setCollections(data.slice(0, 3));
      } catch (error) {
        console.error('Error loading collections:', error);
      }
    };
    loadCollections();
  }, []);
  return (
    <section className="py-24 bg-obsidian">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
            Explore
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
            Our Collections
          </h2>
          <p className="text-cream/60 max-w-2xl mx-auto">
            From elegant dress watches to rugged sports timepieces, find the perfect watch for every occasion.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.slice(0, 3).map((collection, index) => (
            <motion.div
              key={collection.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-lg group ${
                index === 0 ? 'md:col-span-2 md:row-span-2' : ''
              }`}
            >
              <Link to={`/collections/${collection.slug}`}>
                <div className={`relative ${index === 0 ? 'aspect-square md:aspect-auto md:h-full min-h-[400px]' : 'aspect-square'}`}>
                  <img
                    src={collection.image}
                    alt={collection.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <h3 className="text-2xl font-display font-bold text-cream mb-2 group-hover:text-gold transition-colors">
                      {collection.name}
                    </h3>
                    <p className="text-cream/60 text-sm mb-4">{collection.description}</p>
                    <span className="inline-flex items-center text-gold text-sm font-medium">
                      Explore Collection
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
