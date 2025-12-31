import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const slides = [
  {
    id: 1,
    title: 'Timeless Elegance',
    subtitle: 'New Collection 2024',
    description: 'Discover our curated selection of the world\'s finest luxury timepieces.',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=1920',
    cta: 'Explore Collection',
    link: '/collections/luxury',
  },
  {
    id: 2,
    title: 'Precision Engineering',
    subtitle: 'Swiss Craftsmanship',
    description: 'Experience the pinnacle of horological excellence.',
    image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=1920',
    cta: 'Shop Now',
    link: '/shop',
  },
  {
    id: 3,
    title: 'Limited Editions',
    subtitle: 'Exclusive Releases',
    description: 'Own a piece of history with our limited edition timepieces.',
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=1920',
    cta: 'View Collection',
    link: '/collections/limited',
  },
];

export const HeroSection = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const next = () => setCurrent((prev) => (prev + 1) % slides.length);
  const prev = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slides[current].image})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/90 via-obsidian/50 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative h-full container mx-auto px-4 flex items-center">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
                {slides[current].subtitle}
              </span>
              <h1 className="text-5xl md:text-7xl font-display font-bold text-cream mb-6 leading-tight">
                {slides[current].title}
              </h1>
              <p className="text-cream/70 text-lg md:text-xl mb-8 max-w-lg">
                {slides[current].description}
              </p>
              <Link to={slides[current].link}>
                <Button variant="gold" size="lg" className="text-base">
                  {slides[current].cta}
                </Button>
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
        <button
          onClick={prev}
          className="p-2 rounded-full border border-gold/30 text-gold hover:bg-gold/10 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrent(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === current ? 'w-8 bg-gold' : 'bg-cream/30'
              }`}
            />
          ))}
        </div>
        <button
          onClick={next}
          className="p-2 rounded-full border border-gold/30 text-gold hover:bg-gold/10 transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </section>
  );
};
