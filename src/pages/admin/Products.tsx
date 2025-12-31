import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { productService, Product } from '@/services/products';
import { brandService, Brand } from '@/services/brands';
import { collectionService, Collection } from '@/services/collections';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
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
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { formatPrice } from '@/lib/productAdapter';

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().min(1, 'Description is required'),
  sku: z.string().min(1, 'SKU is required'),
  price: z.number().min(0, 'Price must be positive'),
  sale_price: z.number().min(0).nullable().optional(),
  brand_id: z.string().nullable().optional(),
  collection_id: z.string().nullable().optional(),
  images: z.array(z.string().url('Must be a valid URL')).min(1, 'At least one image is required'),
  stock: z.number().int().min(0, 'Stock must be non-negative'),
  gender: z.enum(['men', 'women', 'unisex']).optional(),
  is_featured: z.boolean().default(false),
  is_new: z.boolean().default(false),
  is_on_sale: z.boolean().default(false),
  specifications: z.record(z.string()).default({}),
});

type ProductFormValues = z.infer<typeof productSchema>;

const Products = () => {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      sku: '',
      price: 0,
      sale_price: null,
      brand_id: null,
      collection_id: null,
      images: [''],
      stock: 0,
      gender: 'unisex',
      is_featured: false,
      is_new: false,
      is_on_sale: false,
      specifications: {},
    },
  });

  useEffect(() => {
    loadProducts();
    loadBrandsAndCollections();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await productService.getAll();
      setProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
      toast({
        title: 'Error',
        description: 'Failed to load products.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const loadBrandsAndCollections = async () => {
    try {
      const [brandsData, collectionsData] = await Promise.all([
        brandService.getAll(),
        collectionService.getAll(),
      ]);
      setBrands(brandsData);
      setCollections(collectionsData);
    } catch (error) {
      console.error('Error loading brands/collections:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      await productService.delete(id);
      toast({
        title: 'Success',
        description: 'Product deleted successfully.',
      });
      loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete product.',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDialog = (product: Product | null) => {
    setEditingProduct(product);
    if (product) {
      form.reset({
        name: product.name,
        description: product.description,
        sku: product.sku,
        price: product.price,
        sale_price: product.sale_price,
        brand_id: product.brand_id || null,
        collection_id: product.collection_id || null,
        images: product.images.length > 0 ? product.images : [''],
        stock: product.stock,
        gender: product.gender || 'unisex',
        is_featured: product.is_featured,
        is_new: product.is_new,
        is_on_sale: product.is_on_sale,
        specifications: product.specifications || {},
      });
    } else {
      form.reset({
        name: '',
        description: '',
        sku: '',
        price: 0,
        sale_price: null,
        brand_id: null,
        collection_id: null,
        images: [''],
        stock: 0,
        gender: 'unisex',
        is_featured: false,
        is_new: false,
        is_on_sale: false,
        specifications: {},
      });
    }
    setIsDialogOpen(true);
  };

  const onSubmit = async (data: ProductFormValues) => {
    try {
      const productData = {
        ...data,
        sale_price: data.sale_price || null,
        images: data.images.filter((img) => img.trim() !== ''),
        updated_at: new Date().toISOString(),
      };

      if (editingProduct) {
        await productService.update(editingProduct.id, productData);
        toast({
          title: 'Success',
          description: 'Product updated successfully.',
        });
      } else {
        await productService.create(productData);
        toast({
          title: 'Success',
          description: 'Product created successfully.',
        });
      }

      setIsDialogOpen(false);
      loadProducts();
      form.reset();
    } catch (error: any) {
      console.error('Error saving product:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save product.',
        variant: 'destructive',
      });
    }
  };

  const addImageField = () => {
    const currentImages = form.getValues('images');
    form.setValue('images', [...currentImages, '']);
  };

  const removeImageField = (index: number) => {
    const currentImages = form.getValues('images');
    form.setValue('images', currentImages.filter((_, i) => i !== index));
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-cream mb-2">Products</h1>
            <p className="text-cream/60">Manage your product catalog</p>
          </div>
          <Button variant="gold" onClick={() => handleOpenDialog(null)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </div>

        <div className="bg-charcoal rounded-lg border border-gold/10 p-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cream/40" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-obsidian border-gold/20 text-cream pl-12"
            />
          </div>
        </div>

        {loading ? (
          <p className="text-cream/60">Loading products...</p>
        ) : (
          <div className="bg-charcoal rounded-lg border border-gold/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-gold/10">
                  <TableHead className="text-cream/60">Name</TableHead>
                  <TableHead className="text-cream/60">SKU</TableHead>
                  <TableHead className="text-cream/60">Price</TableHead>
                  <TableHead className="text-cream/60">Stock</TableHead>
                  <TableHead className="text-cream/60">Status</TableHead>
                  <TableHead className="text-cream/60">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((product) => (
                    <TableRow key={product.id} className="border-gold/10 hover:bg-charcoal/50 transition-colors duration-200">
                      <TableCell className="text-cream font-medium">{product.name}</TableCell>
                      <TableCell className="text-cream/60 font-mono text-sm">{product.sku}</TableCell>
                      <TableCell className="text-gold font-semibold">
                        {product.sale_price ? (
                          <>
                            {formatPrice(product.sale_price)}{' '}
                            <span className="text-cream/40 line-through text-sm">
                              {formatPrice(product.price)}
                            </span>
                          </>
                        ) : (
                          formatPrice(product.price)
                        )}
                      </TableCell>
                      <TableCell className="text-cream">{product.stock}</TableCell>
                      <TableCell>
                        <div className="flex gap-2 flex-wrap">
                          {product.is_featured && (
                            <span className="px-2.5 py-1 bg-gold/20 text-gold text-xs rounded-md font-semibold">Featured</span>
                          )}
                          {product.is_new && (
                            <span className="px-2.5 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-md font-semibold">New</span>
                          )}
                          {product.is_on_sale && (
                            <span className="px-2.5 py-1 bg-red-500/20 text-red-400 text-xs rounded-md font-semibold">Sale</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-3">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenDialog(product)}
                            className="hover:bg-gold/10"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(product.id)}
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
                    <TableCell colSpan={6} className="text-center text-cream/60 py-12">
                      No products found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="bg-charcoal border-gold/10 text-cream max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-cream">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">Product Name *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="bg-obsidian border-gold/20 text-cream"
                            placeholder="Enter product name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sku"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">SKU *</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className="bg-obsidian border-gold/20 text-cream"
                            placeholder="Enter SKU"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Description *</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          className="bg-obsidian border-gold/20 text-cream min-h-[100px]"
                          placeholder="Enter product description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">Price *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                            className="bg-obsidian border-gold/20 text-cream"
                            placeholder="0.00"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="sale_price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">Sale Price</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                            value={field.value || ''}
                            className="bg-obsidian border-gold/20 text-cream"
                            placeholder="Optional"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="stock"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">Stock *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            className="bg-obsidian border-gold/20 text-cream"
                            placeholder="0"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="brand_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">Brand</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(value || null)}
                          value={field.value || undefined}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-obsidian border-gold/20 text-cream">
                              <SelectValue placeholder="Select a brand" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-charcoal border-gold/20">
                            <SelectItem value="">None</SelectItem>
                            {brands.map((brand) => (
                              <SelectItem key={brand.id} value={brand.id}>
                                {brand.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="collection_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-cream">Collection</FormLabel>
                        <Select
                          onValueChange={(value) => field.onChange(value || null)}
                          value={field.value || undefined}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-obsidian border-gold/20 text-cream">
                              <SelectValue placeholder="Select a collection" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-charcoal border-gold/20">
                            <SelectItem value="">None</SelectItem>
                            {collections.map((collection) => (
                              <SelectItem key={collection.id} value={collection.id}>
                                {collection.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Gender</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-obsidian border-gold/20 text-cream">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-charcoal border-gold/20">
                          <SelectItem value="men">Men</SelectItem>
                          <SelectItem value="women">Women</SelectItem>
                          <SelectItem value="unisex">Unisex</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="images"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-cream">Images *</FormLabel>
                      <div className="space-y-3">
                        {field.value.map((image, index) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              value={image}
                              onChange={(e) => {
                                const newImages = [...field.value];
                                newImages[index] = e.target.value;
                                field.onChange(newImages);
                              }}
                              className="bg-obsidian border-gold/20 text-cream"
                              placeholder="Image URL"
                            />
                            {field.value.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={() => removeImageField(index)}
                                className="text-red-400 hover:text-red-500"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                        <Button
                          type="button"
                          variant="gold-outline"
                          size="sm"
                          onClick={addImageField}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Add Image
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="is_featured"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gold/20 p-4 bg-obsidian">
                        <div className="space-y-0.5">
                          <FormLabel className="text-cream">Featured</FormLabel>
                          <FormDescription className="text-cream/60">
                            Show on homepage
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="is_new"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gold/20 p-4 bg-obsidian">
                        <div className="space-y-0.5">
                          <FormLabel className="text-cream">New Arrival</FormLabel>
                          <FormDescription className="text-cream/60">
                            Mark as new
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="is_on_sale"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border border-gold/20 p-4 bg-obsidian">
                        <div className="space-y-0.5">
                          <FormLabel className="text-cream">On Sale</FormLabel>
                          <FormDescription className="text-cream/60">
                            Show sale badge
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="gold">
                    {editingProduct ? 'Update Product' : 'Create Product'}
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

export default Products;



