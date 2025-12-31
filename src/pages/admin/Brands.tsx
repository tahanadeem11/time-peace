import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { brandService, Brand } from '@/services/brands';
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

const brandSchema = z.object({
  name: z.string().min(1, 'Brand name is required'),
  logo: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  description: z.string().optional(),
});

type BrandFormValues = z.infer<typeof brandSchema>;

const Brands = () => {
  const { toast } = useToast();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  const form = useForm<BrandFormValues>({
    resolver: zodResolver(brandSchema),
    defaultValues: {
      name: '',
      logo: '',
      description: '',
    },
  });

  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setLoading(true);
      const data = await brandService.getAll();
      setBrands(data);
    } catch (error) {
      console.error('Error loading brands:', error);
      toast({
        title: 'Error',
        description: 'Failed to load brands.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this brand?')) return;

    try {
      await brandService.delete(id);
      toast({
        title: 'Success',
        description: 'Brand deleted successfully.',
      });
      loadBrands();
    } catch (error) {
      console.error('Error deleting brand:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete brand.',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDialog = (brand: Brand | null) => {
    setEditingBrand(brand);
    if (brand) {
      form.reset({
        name: brand.name,
        logo: brand.logo || '',
        description: brand.description || '',
      });
    } else {
      form.reset({
        name: '',
        logo: '',
        description: '',
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = async (data: BrandFormValues) => {
    try {
      const brandData = {
        name: data.name,
        logo: data.logo || null,
        description: data.description || null,
      };

      if (editingBrand) {
        await brandService.update(editingBrand.id, brandData);
        toast({
          title: 'Success',
          description: 'Brand updated successfully.',
        });
      } else {
        await brandService.create(brandData);
        toast({
          title: 'Success',
          description: 'Brand created successfully.',
        });
      }

      setIsDialogOpen(false);
      loadBrands();
      form.reset();
    } catch (error: any) {
      console.error('Error saving brand:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save brand.',
        variant: 'destructive',
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-cream mb-2">Brands</h1>
            <p className="text-cream/60">Manage watch brands</p>
          </div>
          <Button variant="gold" onClick={() => handleOpenDialog(null)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Brand
          </Button>
        </div>

        {loading ? (
          <p className="text-cream/60">Loading brands...</p>
        ) : (
          <div className="bg-charcoal rounded-lg border border-gold/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-gold/10">
                  <TableHead className="text-cream/60">Name</TableHead>
                  <TableHead className="text-cream/60">Description</TableHead>
                  <TableHead className="text-cream/60">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {brands.length > 0 ? (
                  brands.map((brand) => (
                    <TableRow key={brand.id} className="border-gold/10 hover:bg-charcoal/50 transition-colors duration-200">
                      <TableCell className="text-cream font-medium">{brand.name}</TableCell>
                      <TableCell className="text-cream/60">
                        {brand.description || 'No description'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-3">
                          <Button variant="ghost" size="sm" onClick={() => handleOpenDialog(brand)} className="hover:bg-gold/10">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(brand.id)}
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
                    <TableCell colSpan={3} className="text-center text-cream/60 py-12">
                      No brands found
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
                {editingBrand ? 'Edit Brand' : 'Add New Brand'}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Brand Name *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-obsidian border-gold/20 text-cream"
                          placeholder="Enter brand name"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="logo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Logo URL</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className="bg-obsidian border-gold/20 text-cream"
                          placeholder="https://example.com/logo.png"
                        />
                      </FormControl>
                      <FormDescription className="text-cream/60">
                        URL to the brand logo image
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
                          placeholder="Enter brand description"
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
                    {editingBrand ? 'Update Brand' : 'Create Brand'}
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

export default Brands;



