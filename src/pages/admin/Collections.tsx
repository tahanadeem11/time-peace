import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { collectionService, Collection } from '@/services/collections';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const collectionSchema = z.object({
  name: z.string().min(1, 'Collection name is required'),
  slug: z.string().min(1, 'Slug is required'),
  description: z.string().optional(),
  image: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type CollectionFormValues = z.infer<typeof collectionSchema>;

const generateSlug = (name: string): string => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const Collections = () => {
  const { toast } = useToast();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);

  const form = useForm<CollectionFormValues>({
    resolver: zodResolver(collectionSchema),
    defaultValues: {
      name: '',
      slug: '',
      description: '',
      image: '',
    },
  });

  useEffect(() => {
    loadCollections();
  }, []);

  const loadCollections = async () => {
    try {
      setLoading(true);
      const data = await collectionService.getAll();
      setCollections(data);
    } catch (error) {
      console.error('Error loading collections:', error);
      toast({
        title: 'Error',
        description: 'Failed to load collections.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this collection?')) return;

    try {
      await collectionService.delete(id);
      toast({
        title: 'Success',
        description: 'Collection deleted successfully.',
      });
      loadCollections();
    } catch (error) {
      console.error('Error deleting collection:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete collection.',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDialog = (collection: Collection | null) => {
    setEditingCollection(collection);
    if (collection) {
      form.reset({
        name: collection.name,
        slug: collection.slug,
        description: collection.description || '',
        image: collection.image || '',
      });
    } else {
      form.reset({
        name: '',
        slug: '',
        description: '',
        image: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleNameChange = (name: string) => {
    form.setValue('name', name);
    if (!editingCollection) {
      form.setValue('slug', generateSlug(name));
    }
  };

  const onSubmit = async (data: CollectionFormValues) => {
    try {
      const collectionData = {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        image: data.image || null,
      };

      if (editingCollection) {
        await collectionService.update(editingCollection.id, collectionData);
        toast({
          title: 'Success',
          description: 'Collection updated successfully.',
        });
      } else {
        await collectionService.create(collectionData);
        toast({
          title: 'Success',
          description: 'Collection created successfully.',
        });
      }

      setIsDialogOpen(false);
      loadCollections();
      form.reset();
    } catch (error: any) {
      console.error('Error saving collection:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save collection.',
        variant: 'destructive',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-cream mb-2">Collections</h1>
            <p className="text-cream/60">Manage product collections</p>
          </div>
          <Button variant="gold" onClick={() => handleOpenDialog(null)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Collection
          </Button>
        </div>

        {loading ? (
          <p className="text-cream/60">Loading collections...</p>
        ) : (
          <div className="bg-charcoal rounded-lg border border-gold/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-gold/10">
                  <TableHead className="text-cream/60">Name</TableHead>
                  <TableHead className="text-cream/60">Slug</TableHead>
                  <TableHead className="text-cream/60">Description</TableHead>
                  <TableHead className="text-cream/60">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {collections.length > 0 ? (
                  collections.map((collection) => (
                    <TableRow key={collection.id} className="border-gold/10 hover:bg-charcoal/50 transition-colors duration-200">
                      <TableCell className="text-cream font-medium">{collection.name}</TableCell>
                      <TableCell className="text-cream/60 font-mono text-sm">{collection.slug}</TableCell>
                      <TableCell className="text-cream/60">
                        {collection.description || 'No description'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-3">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(collection)} className="hover:bg-gold/10">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(collection.id)}
                            className="text-red-400 hover:text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-cream/60 py-12">
                      No collections found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="bg-charcoal border-gold/10 text-cream max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-cream">
                {editingCollection ? 'Edit Collection' : 'Add New Collection'}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Collection Name *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          onChange={(e) => handleNameChange(e.target.value)}
                          className="bg-obsidian border-gold/20 text-cream"
                          placeholder="Enter collection name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="slug"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Slug *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-obsidian border-gold/20 text-cream font-mono"
                          placeholder="collection-slug"
                        />
                      </FormControl>
                      <FormDescription className="text-cream/60">
                        URL-friendly identifier (auto-generated from name)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Image URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-obsidian border-gold/20 text-cream"
                          placeholder="https://example.com/image.png"
                        />
                      </FormControl>
                      <FormDescription className="text-cream/60">
                        URL to the collection image
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Description</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          className="bg-obsidian border-gold/20 text-cream min-h-[100px]"
                          placeholder="Enter collection description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="gold">
                    {editingCollection ? 'Update Collection' : 'Create Collection'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default Collections;



