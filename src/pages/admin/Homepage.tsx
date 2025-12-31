import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { adminService, HomepageSection } from '@/services/admin';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const Homepage = () => {
  const { toast } = useToast();
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    try {
      setLoading(true);
      const data = await adminService.getHomepageSections();
      setSections(data);
    } catch (error) {
      console.error('Error loading homepage sections:', error);
      toast({
        title: 'Error',
        description: 'Failed to load homepage sections.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: string, enabled: boolean) => {
    try {
      await adminService.updateHomepageSection(id, { enabled });
      toast({
        title: 'Success',
        description: 'Section updated successfully.',
      });
      loadSections();
    } catch (error) {
      console.error('Error updating section:', error);
      toast({
        title: 'Error',
        description: 'Failed to update section.',
        variant: 'destructive',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-cream mb-2">Homepage Customization</h1>
          <p className="text-cream/60">Enable or disable homepage sections</p>
        </div>

        {loading ? (
          <p className="text-cream/60">Loading sections...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sections.map((section) => (
              <motion.div
                key={section.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-charcoal border-gold/10">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-cream">{section.title || section.type}</CardTitle>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={section.enabled}
                          onCheckedChange={(checked) => handleToggle(section.id, checked)}
                        />
                        <Label className="text-cream/60 text-sm">
                          {section.enabled ? 'Enabled' : 'Disabled'}
                        </Label>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-cream/60 text-sm">
                      Type: <span className="text-cream">{section.type}</span>
                    </p>
                    <p className="text-cream/60 text-sm mt-2">
                      Order: <span className="text-cream">{section.order_index}</span>
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        <div className="bg-charcoal/50 rounded-lg border border-gold/10 p-6">
          <p className="text-cream/60 text-sm mb-4">
            <strong className="text-cream">Note:</strong> Sections are automatically rendered on the homepage based on their enabled status and order_index.
          </p>
          <div className="space-y-2 text-cream/60 text-sm">
            <p><strong className="text-cream">Available Sections:</strong></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Hero - Hero banner carousel</li>
              <li>Featured - Featured products section</li>
              <li>Collections - Collections showcase</li>
              <li>Brands - Brands showcase</li>
              <li>New Arrivals - New products section</li>
              <li>Mega Sale - Mega sale section (appears when active mega sale exists)</li>
              <li>Testimonials - Customer testimonials</li>
              <li>Newsletter - Newsletter signup</li>
            </ul>
            <p className="mt-4 text-cream/50 text-xs">
              To reorder sections, update the order_index values. Lower numbers appear first.
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Homepage;








