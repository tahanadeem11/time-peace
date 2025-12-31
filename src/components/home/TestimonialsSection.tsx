import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const testimonials = [
  {
    id: 1,
    name: 'James Morrison',
    role: 'Watch Collector',
    content: 'CHRONOS provided an exceptional experience. Their expertise in luxury timepieces is unmatched, and the service was impeccable from start to finish.',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
  },
  {
    id: 2,
    name: 'Sarah Chen',
    role: 'Business Executive',
    content: 'I found my perfect Patek Philippe through CHRONOS. Their curated selection and attention to detail made the purchase seamless and enjoyable.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  },
  {
    id: 3,
    name: 'Michael Thompson',
    role: 'Entrepreneur',
    content: 'The team at CHRONOS truly understands luxury. They helped me build a remarkable collection over the years. Highly recommended.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
];

export const TestimonialsSection = () => {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((prev) => (prev + 1) % testimonials.length);
  const prev = () => setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <section className="py-24 bg-obsidian relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gold rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
            Testimonials
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-cream">
            What Our Clients Say
          </h2>
        </motion.div>

        <div className="max-w-4xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
              className="text-center"
            >
              <Quote className="w-12 h-12 text-gold/30 mx-auto mb-8" />
              <p className="text-xl md:text-2xl text-cream/80 mb-8 leading-relaxed italic">
                "{testimonials[current].content}"
              </p>
              <div className="flex items-center justify-center gap-4">
                <img
                  src={testimonials[current].image}
                  alt={testimonials[current].name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-gold"
                />
                <div className="text-left">
                  <h4 className="text-cream font-semibold">{testimonials[current].name}</h4>
                  <p className="text-gold text-sm">{testimonials[current].role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-center gap-4 mt-12">
            <button
              onClick={prev}
              className="p-3 rounded-full border border-gold/30 text-gold hover:bg-gold/10 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={next}
              className="p-3 rounded-full border border-gold/30 text-gold hover:bg-gold/10 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
