import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService, SiteSettings } from '@/services/settings';
import { uploadService } from '@/services/upload';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, GripVertical, Upload, X } from 'lucide-react';
import { motion } from 'framer-motion';

interface NavigationLink {
  name: string;
  href: string;
}

interface QuickLink {
  name: string;
  href: string;
}

const Settings = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('general');

  const { data: siteSettings, isLoading } = useQuery({
    queryKey: ['siteSettings'],
    queryFn: () => settingsService.getSiteSettings(),
  });

  const updateMutation = useMutation({
    mutationFn: (updates: Partial<SiteSettings>) => settingsService.updateSiteSettings(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['siteSettings'] });
      toast({
        title: 'Success',
        description: 'Settings updated successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update settings.',
        variant: 'destructive',
      });
    },
  });

  const [formData, setFormData] = useState<Partial<SiteSettings>>({});
  const [navigationLinks, setNavigationLinks] = useState<NavigationLink[]>([]);
  const [footerQuickLinks, setFooterQuickLinks] = useState<QuickLink[]>([]);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);

  useEffect(() => {
    if (siteSettings) {
      setFormData(siteSettings);
      setNavigationLinks((siteSettings.navigation_links as NavigationLink[]) || []);
      setFooterQuickLinks((siteSettings.footer_quick_links as QuickLink[]) || []);
      setLogoPreview(siteSettings.logo_url || null);
      setFaviconPreview(siteSettings.favicon_url || null);
    }
  }, [siteSettings]);

  const handleInputChange = (field: keyof SiteSettings, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const updates = {
      ...formData,
      navigation_links: navigationLinks,
      footer_quick_links: footerQuickLinks,
    };
    updateMutation.mutate(updates);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadService.uploadImage(file, 'logo');
      handleInputChange('logo_url', url);
      setLogoPreview(URL.createObjectURL(file));
      toast({
        title: 'Success',
        description: 'Logo uploaded successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to upload logo.',
        variant: 'destructive',
      });
    }
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = await uploadService.uploadImage(file, 'favicon');
      handleInputChange('favicon_url', url);
      setFaviconPreview(URL.createObjectURL(file));
      toast({
        title: 'Success',
        description: 'Favicon uploaded successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to upload favicon.',
        variant: 'destructive',
      });
    }
  };

  const addNavigationLink = () => {
    setNavigationLinks([...navigationLinks, { name: '', href: '' }]);
  };

  const removeNavigationLink = (index: number) => {
    setNavigationLinks(navigationLinks.filter((_, i) => i !== index));
  };

  const updateNavigationLink = (index: number, field: 'name' | 'href', value: string) => {
    const updated = [...navigationLinks];
    updated[index] = { ...updated[index], [field]: value };
    setNavigationLinks(updated);
  };

  const addFooterQuickLink = () => {
    setFooterQuickLinks([...footerQuickLinks, { name: '', href: '' }]);
  };

  const removeFooterQuickLink = (index: number) => {
    setFooterQuickLinks(footerQuickLinks.filter((_, i) => i !== index));
  };

  const updateFooterQuickLink = (index: number, field: 'name' | 'href', value: string) => {
    const updated = [...footerQuickLinks];
    updated[index] = { ...updated[index], [field]: value };
    setFooterQuickLinks(updated);
  };

  const updateSocialMedia = (platform: string, value: string) => {
    const social = { ...(formData.social_media || {}) };
    social[platform] = value;
    handleInputChange('social_media', social);
  };

  const updateBusinessHours = (field: string, value: string) => {
    const hours = { ...(formData.business_hours || {}) };
    hours[field] = value;
    handleInputChange('business_hours', hours);
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-cream/60">Loading settings...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-cream mb-2">Settings</h1>
          <p className="text-cream/60">Manage store settings and preferences</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
            <TabsTrigger value="social">Social Media</TabsTrigger>
            <TabsTrigger value="navigation">Navigation</TabsTrigger>
            <TabsTrigger value="footer">Footer</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          {/* General Tab */}
          <TabsContent value="general" className="space-y-6">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">General Settings</CardTitle>
                <CardDescription className="text-cream/60">
                  Configure store name, logo, and favicon
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="store_name" className="text-cream">
                    Store Name
                  </Label>
                  <Input
                    id="store_name"
                    value={formData.store_name || ''}
                    onChange={(e) => handleInputChange('store_name', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                  />
                </div>

                <div>
                  <Label className="text-cream">Logo</Label>
                  <div className="mt-2 space-y-4">
                    {logoPreview && (
                      <div className="relative inline-block">
                        <img
                          src={logoPreview}
                          alt="Logo preview"
                          className="h-20 object-contain bg-obsidian p-2 rounded border border-gold/20"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-4">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="bg-obsidian border-gold/20 text-cream"
                      />
                    </div>
                    {formData.logo_url && (
                      <p className="text-cream/60 text-sm">Current: {formData.logo_url}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-cream">Favicon</Label>
                  <div className="mt-2 space-y-4">
                    {faviconPreview && (
                      <div className="relative inline-block">
                        <img
                          src={faviconPreview}
                          alt="Favicon preview"
                          className="h-16 w-16 object-contain bg-obsidian p-2 rounded border border-gold/20"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-4">
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handleFaviconUpload}
                        className="bg-obsidian border-gold/20 text-cream"
                      />
                    </div>
                    {formData.favicon_url && (
                      <p className="text-cream/60 text-sm">Current: {formData.favicon_url}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Tab */}
          <TabsContent value="contact" className="space-y-6">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">Contact Information</CardTitle>
                <CardDescription className="text-cream/60">
                  Update store contact details and business hours
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="address" className="text-cream">
                    Address
                  </Label>
                  <Textarea
                    id="address"
                    value={formData.address || ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className="text-cream">
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    value={formData.phone || ''}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="email" className="text-cream">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email || ''}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                  />
                </div>

                <div>
                  <Label className="text-cream">Business Hours</Label>
                  <div className="mt-2 space-y-4">
                    <div>
                      <Label htmlFor="weekdays" className="text-cream/80 text-sm">
                        Weekdays
                      </Label>
                      <Input
                        id="weekdays"
                        value={(formData.business_hours as any)?.weekdays || ''}
                        onChange={(e) => updateBusinessHours('weekdays', e.target.value)}
                        className="bg-obsidian border-gold/20 text-cream mt-1"
                        placeholder="Mon - Sat: 10AM - 7PM"
                      />
                    </div>
                    <div>
                      <Label htmlFor="sunday" className="text-cream/80 text-sm">
                        Sunday
                      </Label>
                      <Input
                        id="sunday"
                        value={(formData.business_hours as any)?.sunday || ''}
                        onChange={(e) => updateBusinessHours('sunday', e.target.value)}
                        className="bg-obsidian border-gold/20 text-cream mt-1"
                        placeholder="Sunday: 12PM - 5PM"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social" className="space-y-6">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">Social Media Links</CardTitle>
                <CardDescription className="text-cream/60">
                  Add your social media profile URLs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['instagram', 'facebook', 'twitter', 'youtube', 'linkedin'].map((platform) => (
                  <div key={platform}>
                    <Label htmlFor={platform} className="text-cream capitalize">
                      {platform}
                    </Label>
                    <Input
                      id={platform}
                      type="url"
                      value={(formData.social_media as any)?.[platform] || ''}
                      onChange={(e) => updateSocialMedia(platform, e.target.value)}
                      className="bg-obsidian border-gold/20 text-cream mt-2"
                      placeholder={`https://${platform}.com/yourprofile`}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Navigation Tab */}
          <TabsContent value="navigation" className="space-y-6">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">Navigation Links</CardTitle>
                <CardDescription className="text-cream/60">
                  Manage header navigation menu items
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {navigationLinks.map((link, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Link Name"
                        value={link.name}
                        onChange={(e) => updateNavigationLink(index, 'name', e.target.value)}
                        className="bg-obsidian border-gold/20 text-cream"
                      />
                      <Input
                        placeholder="/path"
                        value={link.href}
                        onChange={(e) => updateNavigationLink(index, 'href', e.target.value)}
                        className="bg-obsidian border-gold/20 text-cream"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeNavigationLink(index)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  onClick={addNavigationLink}
                  className="w-full border-gold/20 text-cream hover:bg-gold/10"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Navigation Link
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Footer Tab */}
          <TabsContent value="footer" className="space-y-6">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">Footer Settings</CardTitle>
                <CardDescription className="text-cream/60">
                  Configure footer content and links
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="footer_description" className="text-cream">
                    Footer Description
                  </Label>
                  <Textarea
                    id="footer_description"
                    value={formData.footer_description || ''}
                    onChange={(e) => handleInputChange('footer_description', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    rows={4}
                  />
                </div>

                <div>
                  <Label className="text-cream">Quick Links</Label>
                  <div className="mt-2 space-y-4">
                    {footerQuickLinks.map((link, index) => (
                      <div key={index} className="flex gap-2 items-start">
                        <div className="flex-1 grid grid-cols-2 gap-2">
                          <Input
                            placeholder="Link Name"
                            value={link.name}
                            onChange={(e) => updateFooterQuickLink(index, 'name', e.target.value)}
                            className="bg-obsidian border-gold/20 text-cream"
                          />
                          <Input
                            placeholder="/path"
                            value={link.href}
                            onChange={(e) => updateFooterQuickLink(index, 'href', e.target.value)}
                            className="bg-obsidian border-gold/20 text-cream"
                          />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFooterQuickLink(index)}
                          className="text-red-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      onClick={addFooterQuickLink}
                      className="w-full border-gold/20 text-cream hover:bg-gold/10"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Quick Link
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="footer_copyright" className="text-cream">
                    Copyright Text
                  </Label>
                  <Input
                    id="footer_copyright"
                    value={formData.footer_copyright || ''}
                    onChange={(e) => handleInputChange('footer_copyright', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    placeholder="© 2024 CHRONOS. All rights reserved."
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* SEO Tab */}
          <TabsContent value="seo" className="space-y-6">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">SEO Settings</CardTitle>
                <CardDescription className="text-cream/60">
                  Configure default meta tags and SEO settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="default_meta_title" className="text-cream">
                    Default Meta Title
                  </Label>
                  <Input
                    id="default_meta_title"
                    value={formData.default_meta_title || ''}
                    onChange={(e) => handleInputChange('default_meta_title', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    placeholder="Timepeace Platform - Luxury Watch Store"
                  />
                </div>

                <div>
                  <Label htmlFor="default_meta_description" className="text-cream">
                    Default Meta Description
                  </Label>
                  <Textarea
                    id="default_meta_description"
                    value={formData.default_meta_description || ''}
                    onChange={(e) => handleInputChange('default_meta_description', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    rows={3}
                    placeholder="Discover luxury and fashion watches from premium brands..."
                  />
                </div>

                <div>
                  <Label htmlFor="default_og_image" className="text-cream">
                    Default OG Image URL
                  </Label>
                  <Input
                    id="default_og_image"
                    type="url"
                    value={formData.default_og_image || ''}
                    onChange={(e) => handleInputChange('default_og_image', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    placeholder="https://example.com/og-image.jpg"
                  />
                </div>

                <div>
                  <Label htmlFor="twitter_card_type" className="text-cream">
                    Twitter Card Type
                  </Label>
                  <Input
                    id="twitter_card_type"
                    value={formData.twitter_card_type || ''}
                    onChange={(e) => handleInputChange('twitter_card_type', e.target.value)}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    placeholder="summary_large_image"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            variant="gold"
            size="lg"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save All Changes'}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Settings;
