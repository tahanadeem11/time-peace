import { Link } from 'react-router-dom';
import { Instagram, Facebook, Twitter, Youtube, Linkedin, Mail, MapPin, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  instagram: Instagram,
  facebook: Facebook,
  twitter: Twitter,
  youtube: Youtube,
  linkedin: Linkedin,
};

export const Footer = () => {
  const { data: siteSettings, isLoading } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => settingsService.getSiteSettings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  if (isLoading) {
    return (
      <footer className="bg-obsidian border-t border-gold/10">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center text-cream/60">Loading...</div>
        </div>
      </footer>
    );
  }

  const storeName = siteSettings?.store_name || 'CHRONOS';
  const footerDescription = siteSettings?.footer_description || '';
  const quickLinks = (siteSettings?.footer_quick_links as Array<{ name: string; href: string }>) || [];
  const socialMedia = siteSettings?.social_media || {};
  const address = siteSettings?.address || '';
  const phone = siteSettings?.phone || '';
  const email = siteSettings?.email || '';
  const copyright = siteSettings?.footer_copyright || `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`;

  return (
    <footer className="bg-obsidian border-t border-gold/10">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-2xl font-display font-bold text-gold">{storeName}</h3>
            {footerDescription && (
              <p className="text-cream/60 text-sm leading-relaxed">{footerDescription}</p>
            )}
            <div className="flex space-x-4">
              {Object.entries(socialMedia).map(([platform, url]) => {
                if (!url || url === '#') return null;
                const Icon = socialIcons[platform.toLowerCase()];
                if (!Icon) return null;
                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cream/60 hover:text-gold transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          {quickLinks.length > 0 && (
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-cream uppercase tracking-wider">Quick Links</h4>
              <ul className="space-y-2">
                {quickLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.href}
                      className="text-cream/60 hover:text-gold text-sm transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Customer Service */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-cream uppercase tracking-wider">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/contact" className="text-cream/60 hover:text-gold text-sm transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-cream/60 hover:text-gold text-sm transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link
                  to="/shipping-returns"
                  className="text-cream/60 hover:text-gold text-sm transition-colors"
                >
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link to="/warranty" className="text-cream/60 hover:text-gold text-sm transition-colors">
                  Warranty
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-cream uppercase tracking-wider">Newsletter</h4>
            <p className="text-cream/60 text-sm">Subscribe for exclusive offers and updates.</p>
            <div className="flex space-x-2">
              <Input
                type="email"
                placeholder="Enter your email"
                className="bg-charcoal border-gold/20 text-cream placeholder:text-cream/40"
              />
              <Button variant="gold" size="sm">
                Subscribe
              </Button>
            </div>
          </div>
        </div>

        {/* Contact Info */}
        {(address || phone || email) && (
          <div className="mt-12 pt-8 border-t border-gold/10">
            <div className="flex flex-wrap justify-center gap-8 text-sm text-cream/60">
              {address && (
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gold" />
                  <span>{address}</span>
                </div>
              )}
              {phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-gold" />
                  <span>{phone}</span>
                </div>
              )}
              {email && (
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gold" />
                  <span>{email}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Copyright */}
        <div className="mt-8 text-center text-sm text-cream/40">
          <p>{copyright}</p>
        </div>
      </div>
    </footer>
  );
};
