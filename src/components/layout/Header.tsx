import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Heart, Menu, X, Search, User } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';

interface NavigationLink {
  name: string;
  href: string;
}

export const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { getCartCount, wishlist } = useCartStore();

  const { data: siteSettings } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => settingsService.getSiteSettings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const navLinks: NavigationLink[] =
    (siteSettings?.navigation_links as NavigationLink[]) || [
      { name: 'Home', href: '/' },
      { name: 'Shop', href: '/shop' },
      { name: 'Collections', href: '/collections' },
      { name: 'Brands', href: '/brands' },
      { name: 'About', href: '/about' },
    ];

  const storeName = siteSettings?.store_name || 'CHRONOS';
  const logoUrl = siteSettings?.logo_url;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-obsidian/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={storeName}
                className="h-10 object-contain"
              />
            ) : (
              <span className="text-2xl font-display font-bold text-gold">
                {storeName}
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={`text-sm font-medium tracking-wide transition-all duration-300 hover:text-gold relative ${
                  location.pathname === link.href
                    ? 'text-gold'
                    : 'text-cream/80'
                }`}
              >
                {link.name}
                {location.pathname === link.href && (
                  <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gold" />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-cream/80 hover:text-gold transition-all duration-300 hover:scale-110"
            >
              <Search className="w-5 h-5" />
            </Button>
            <Link to="/wishlist">
              <Button
                variant="ghost"
                size="icon"
                className="text-cream/80 hover:text-gold relative transition-all duration-300 hover:scale-110"
              >
                <Heart className="w-5 h-5" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-obsidian text-xs rounded-full flex items-center justify-center font-bold">
                    {wishlist.length}
                  </span>
                )}
              </Button>
            </Link>
            <Link to="/cart">
              <Button
                variant="ghost"
                size="icon"
                className="text-cream/80 hover:text-gold relative transition-all duration-300 hover:scale-110"
              >
                <ShoppingBag className="w-5 h-5" />
                {getCartCount() > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-obsidian text-xs rounded-full flex items-center justify-center font-bold">
                    {getCartCount()}
                  </span>
                )}
              </Button>
            </Link>
            <Link to="/admin" className="hidden lg:block">
              <Button
                variant="ghost"
                size="icon"
                className="text-cream/80 hover:text-gold transition-all duration-300 hover:scale-110"
              >
                <User className="w-5 h-5" />
              </Button>
            </Link>

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-cream/80 hover:text-gold transition-all duration-300"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-obsidian/95 backdrop-blur-md border-t border-gold/10"
          >
            <nav className="container mx-auto px-4 py-8 space-y-5">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`block text-lg font-medium transition-all duration-300 hover:text-gold py-2 ${
                    location.pathname === link.href ? 'text-gold' : 'text-cream/80'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/admin"
                className="block text-lg font-medium text-cream/80 hover:text-gold transition-all duration-300 py-2"
              >
                Admin
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
