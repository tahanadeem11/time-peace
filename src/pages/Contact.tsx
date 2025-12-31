import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { settingsService } from '@/services/settings';

const Contact = () => {
  const { toast } = useToast();
  const { data: siteSettings, isLoading } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => settingsService.getSiteSettings(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'Message Sent',
      description: 'Thank you for contacting us. We\'ll respond within 24 hours.',
    });
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  if (isLoading) {
    return (
      <Layout>
        <SEO title="Contact Us" />
        <div className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <p className="text-cream/60">Loading...</p>
        </div>
      </Layout>
    );
  }

  const address = siteSettings?.address || '';
  const phone = siteSettings?.phone || '';
  const email = siteSettings?.email || '';
  const businessHours = siteSettings?.business_hours || {};

  const contactInfo = [
    address && {
      icon: MapPin,
      title: 'Visit Us',
      details: address.split('\n').filter(Boolean),
    },
    phone && {
      icon: Phone,
      title: 'Call Us',
      details: [phone],
    },
    email && {
      icon: Mail,
      title: 'Email Us',
      details: [email],
    },
    (businessHours.weekdays || businessHours.sunday) && {
      icon: Clock,
      title: 'Hours',
      details: [
        businessHours.weekdays && businessHours.weekdays,
        businessHours.sunday && businessHours.sunday,
      ].filter(Boolean),
    },
  ].filter(Boolean);

  return (
    <Layout>
      <SEO
        title="Contact Us"
        description="Have a question about a timepiece? Our expert team is here to assist you."
      />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-cream mb-4">
              Contact Us
            </h1>
            <p className="text-cream/60 max-w-2xl mx-auto">
              Have a question about a timepiece? Our expert team is here to assist you.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            {contactInfo.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                  {contactInfo.map((info: any) => (
                    <div
                      key={info.title}
                      className="p-6 bg-charcoal/30 rounded-lg border border-gold/10"
                    >
                      <div className="w-12 h-12 mb-4 rounded-full bg-gold/10 flex items-center justify-center">
                        <info.icon className="w-6 h-6 text-gold" />
                      </div>
                      <h3 className="text-lg font-display font-bold text-cream mb-2">
                        {info.title}
                      </h3>
                      {info.details.map((detail: string, idx: number) => (
                        <p key={idx} className="text-cream/60 text-sm">
                          {detail}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>

                {/* Map Placeholder - Only show if address exists */}
                {address && (
                  <div className="h-64 rounded-lg overflow-hidden border border-gold/10">
                    <iframe
                      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3305.7152203584424!2d-118.40148768478495!3d34.07362798060142!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2bc04d6d147ab%3A0xd6c7c379fd081ed1!2sBeverly%20Hills%2C%20CA%2090210!5e0!3m2!1sen!2sus!4v1635959562000!5m2!1sen!2sus"
                      width="100%"
                      height="100%"
                      style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg)' }}
                      allowFullScreen
                      loading="lazy"
                      title="Store Location"
                    />
                  </div>
                )}
              </motion.div>
            )}

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm text-cream/80 mb-2">Your Name</label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      className="bg-charcoal border-gold/20 text-cream placeholder:text-cream/40"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-cream/80 mb-2">Email Address</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      className="bg-charcoal border-gold/20 text-cream placeholder:text-cream/40"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-cream/80 mb-2">Subject</label>
                  <Input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    required
                    className="bg-charcoal border-gold/20 text-cream placeholder:text-cream/40"
                    placeholder="Product Inquiry"
                  />
                </div>
                <div>
                  <label className="block text-sm text-cream/80 mb-2">Message</label>
                  <Textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    rows={6}
                    className="bg-charcoal border-gold/20 text-cream placeholder:text-cream/40 resize-none"
                    placeholder="How can we help you?"
                  />
                </div>
                <Button type="submit" variant="gold" size="lg" className="w-full">
                  <Send className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;
