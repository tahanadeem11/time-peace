import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export const NewsletterSection = () => {
  return (
    <section className="py-24 bg-charcoal">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <span className="text-gold text-sm uppercase tracking-[0.3em] mb-4 block">
            Stay Updated
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
            Join Our Newsletter
          </h2>
          <p className="text-cream/60 mb-8">
            Be the first to know about new arrivals, exclusive releases, and special events.
          </p>

          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email"
              className="flex-1 bg-obsidian border-gold/20 text-cream placeholder:text-cream/40 focus:border-gold"
            />
            <Button variant="gold" size="lg">
              Subscribe
            </Button>
          </form>

          <p className="text-cream/40 text-sm mt-4">
            By subscribing, you agree to our Privacy Policy and consent to receive updates.
          </p>
        </motion.div>
      </div>
    </section>
  );
};
