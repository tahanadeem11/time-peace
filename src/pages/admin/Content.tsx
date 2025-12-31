import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsService, PageContent, FAQItem } from '@/services/settings';
import { uploadService } from '@/services/upload';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Save } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const Content = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('about');

  const { data: pageContents, isLoading: pagesLoading } = useQuery({
    queryKey: ['pageContents'],
    queryFn: () => settingsService.getAllPageContent(),
  });

  const { data: faqs, isLoading: faqsLoading } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => settingsService.getFAQs(),
  });

  const updatePageMutation = useMutation({
    mutationFn: ({ slug, updates }: { slug: string; updates: Partial<PageContent> }) =>
      settingsService.updatePageContent(slug, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pageContents'] });
      toast({
        title: 'Success',
        description: 'Page content updated successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update page content.',
        variant: 'destructive',
      });
    },
  });

  const createFAQMutation = useMutation({
    mutationFn: (faq: Omit<FAQItem, 'id' | 'created_at' | 'updated_at'>) =>
      settingsService.createFAQ(faq),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      toast({
        title: 'Success',
        description: 'FAQ item created successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create FAQ item.',
        variant: 'destructive',
      });
    },
  });

  const updateFAQMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<FAQItem> }) =>
      settingsService.updateFAQ(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      toast({
        title: 'Success',
        description: 'FAQ item updated successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update FAQ item.',
        variant: 'destructive',
      });
    },
  });

  const deleteFAQMutation = useMutation({
    mutationFn: (id: string) => settingsService.deleteFAQ(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
      toast({
        title: 'Success',
        description: 'FAQ item deleted successfully.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete FAQ item.',
        variant: 'destructive',
      });
    },
  });

  const getPageContent = (slug: string): PageContent | undefined => {
    return pageContents?.find((page) => page.slug === slug);
  };

  const handlePageSave = (slug: string, updates: Partial<PageContent>) => {
    updatePageMutation.mutate({ slug, updates });
  };

  const handleHeroImageUpload = async (slug: string, file: File) => {
    try {
      const url = await uploadService.uploadImage(file, 'hero');
      const current = getPageContent(slug);
      if (current) {
        handlePageSave(slug, { hero_image: url });
      }
      toast({
        title: 'Success',
        description: 'Hero image uploaded successfully.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to upload hero image.',
        variant: 'destructive',
      });
    }
  };

  const groupedFAQs = faqs?.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, FAQItem[]>) || {};

  if (pagesLoading || faqsLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-cream/60">Loading content...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-cream mb-2">Content Management</h1>
          <p className="text-cream/60">Manage page content and FAQs</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="faq">FAQ</TabsTrigger>
            <TabsTrigger value="warranty">Warranty</TabsTrigger>
            <TabsTrigger value="shipping-returns">Shipping & Returns</TabsTrigger>
            <TabsTrigger value="contact">Contact</TabsTrigger>
          </TabsList>

          {/* About Page */}
          <TabsContent value="about">
            <PageContentEditor
              slug="about"
              pageContent={getPageContent('about')}
              onSave={handlePageSave}
              onHeroImageUpload={handleHeroImageUpload}
            />
          </TabsContent>

          {/* FAQ Page */}
          <TabsContent value="faq">
            <FAQEditor
              faqs={groupedFAQs}
              onCreate={createFAQMutation.mutate}
              onUpdate={updateFAQMutation.mutate}
              onDelete={deleteFAQMutation.mutate}
            />
          </TabsContent>

          {/* Warranty Page */}
          <TabsContent value="warranty">
            <PageContentEditor
              slug="warranty"
              pageContent={getPageContent('warranty')}
              onSave={handlePageSave}
              onHeroImageUpload={handleHeroImageUpload}
            />
          </TabsContent>

          {/* Shipping & Returns Page */}
          <TabsContent value="shipping-returns">
            <PageContentEditor
              slug="shipping-returns"
              pageContent={getPageContent('shipping-returns')}
              onSave={handlePageSave}
              onHeroImageUpload={handleHeroImageUpload}
            />
          </TabsContent>

          {/* Contact Page - Note: Contact info is managed in Settings */}
          <TabsContent value="contact">
            <Card className="bg-charcoal border-gold/10">
              <CardHeader>
                <CardTitle className="text-cream">Contact Page</CardTitle>
                <CardDescription className="text-cream/60">
                  Contact information is managed in the Settings page under the Contact tab.
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};

// Page Content Editor Component
interface PageContentEditorProps {
  slug: string;
  pageContent?: PageContent;
  onSave: (slug: string, updates: Partial<PageContent>) => void;
  onHeroImageUpload: (slug: string, file: File) => void;
}

const PageContentEditor = ({
  slug,
  pageContent,
  onSave,
  onHeroImageUpload,
}: PageContentEditorProps) => {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [heroImage, setHeroImage] = useState<string | null>(null);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');

  useEffect(() => {
    if (pageContent) {
      setTitle(pageContent.title || '');
      setSubtitle(pageContent.subtitle || '');
      setHeroImage(pageContent.hero_image || null);
      setMetaTitle(pageContent.meta_title || '');
      setMetaDescription(pageContent.meta_description || '');
    }
  }, [pageContent]);

  const handleSave = () => {
    onSave(slug, {
      title,
      subtitle,
      hero_image: heroImage,
      meta_title: metaTitle,
      meta_description: metaDescription,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onHeroImageUpload(slug, file);
      setHeroImage(URL.createObjectURL(file));
    }
  };

  return (
    <Card className="bg-charcoal border-gold/10">
      <CardHeader>
        <CardTitle className="text-cream capitalize">{slug} Page</CardTitle>
        <CardDescription className="text-cream/60">
          Edit page content and SEO settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label htmlFor="title" className="text-cream">
            Page Title
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-obsidian border-gold/20 text-cream mt-2"
          />
        </div>

        <div>
          <Label htmlFor="subtitle" className="text-cream">
            Subtitle
          </Label>
          <Input
            id="subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="bg-obsidian border-gold/20 text-cream mt-2"
          />
        </div>

        <div>
          <Label className="text-cream">Hero Image</Label>
          <div className="mt-2 space-y-4">
            {heroImage && (
              <img
                src={heroImage}
                alt="Hero preview"
                className="h-48 w-full object-cover rounded border border-gold/20"
              />
            )}
            <Input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="bg-obsidian border-gold/20 text-cream"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="meta_title" className="text-cream">
            Meta Title (SEO)
          </Label>
          <Input
            id="meta_title"
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="bg-obsidian border-gold/20 text-cream mt-2"
          />
        </div>

        <div>
          <Label htmlFor="meta_description" className="text-cream">
            Meta Description (SEO)
          </Label>
          <Textarea
            id="meta_description"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className="bg-obsidian border-gold/20 text-cream mt-2"
            rows={3}
          />
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSave} variant="gold">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// FAQ Editor Component
interface FAQEditorProps {
  faqs: Record<string, FAQItem[]>;
  onCreate: (faq: Omit<FAQItem, 'id' | 'created_at' | 'updated_at'>) => void;
  onUpdate: (params: { id: string; updates: Partial<FAQItem> }) => void;
  onDelete: (id: string) => void;
}

const FAQEditor = ({ faqs, onCreate, onUpdate, onDelete }: FAQEditorProps) => {
  const [newFAQ, setNewFAQ] = useState({
    category: '',
    question: '',
    answer: '',
    order_index: 0,
  });
  const [editingFAQ, setEditingFAQ] = useState<FAQItem | null>(null);

  const handleCreate = () => {
    if (newFAQ.category && newFAQ.question && newFAQ.answer) {
      onCreate(newFAQ);
      setNewFAQ({ category: '', question: '', answer: '', order_index: 0 });
    }
  };

  const handleUpdate = (faq: FAQItem) => {
    onUpdate({ id: faq.id, updates: faq });
    setEditingFAQ(null);
  };

  return (
    <div className="space-y-6">
      {/* Create New FAQ */}
      <Card className="bg-charcoal border-gold/10">
        <CardHeader>
          <CardTitle className="text-cream">Add New FAQ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="category" className="text-cream">
              Category
            </Label>
            <Input
              id="category"
              value={newFAQ.category}
              onChange={(e) => setNewFAQ({ ...newFAQ, category: e.target.value })}
              className="bg-obsidian border-gold/20 text-cream mt-2"
              placeholder="General Questions"
            />
          </div>
          <div>
            <Label htmlFor="question" className="text-cream">
              Question
            </Label>
            <Input
              id="question"
              value={newFAQ.question}
              onChange={(e) => setNewFAQ({ ...newFAQ, question: e.target.value })}
              className="bg-obsidian border-gold/20 text-cream mt-2"
            />
          </div>
          <div>
            <Label htmlFor="answer" className="text-cream">
              Answer
            </Label>
            <Textarea
              id="answer"
              value={newFAQ.answer}
              onChange={(e) => setNewFAQ({ ...newFAQ, answer: e.target.value })}
              className="bg-obsidian border-gold/20 text-cream mt-2"
              rows={4}
            />
          </div>
          <Button onClick={handleCreate} variant="gold">
            <Plus className="w-4 h-4 mr-2" />
            Add FAQ
          </Button>
        </CardContent>
      </Card>

      {/* Existing FAQs */}
      {Object.entries(faqs).map(([category, items]) => (
        <Card key={category} className="bg-charcoal border-gold/10">
          <CardHeader>
            <CardTitle className="text-cream">{category}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((faq) => (
              <div key={faq.id} className="border border-gold/10 rounded p-4 space-y-2">
                {editingFAQ?.id === faq.id ? (
                  <div className="space-y-4">
                    <Input
                      value={editingFAQ.question}
                      onChange={(e) =>
                        setEditingFAQ({ ...editingFAQ, question: e.target.value })
                      }
                      className="bg-obsidian border-gold/20 text-cream"
                    />
                    <Textarea
                      value={editingFAQ.answer}
                      onChange={(e) =>
                        setEditingFAQ({ ...editingFAQ, answer: e.target.value })
                      }
                      className="bg-obsidian border-gold/20 text-cream"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleUpdate(editingFAQ)}
                        variant="gold"
                        size="sm"
                      >
                        Save
                      </Button>
                      <Button
                        onClick={() => setEditingFAQ(null)}
                        variant="outline"
                        size="sm"
                        className="border-gold/20 text-cream"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 className="text-cream font-semibold mb-2">{faq.question}</h4>
                    <p className="text-cream/70 text-sm mb-4">{faq.answer}</p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => setEditingFAQ(faq)}
                        variant="outline"
                        size="sm"
                        className="border-gold/20 text-cream"
                      >
                        Edit
                      </Button>
                      <Button
                        onClick={() => onDelete(faq.id)}
                        variant="outline"
                        size="sm"
                        className="border-red-500/20 text-red-500 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default Content;


