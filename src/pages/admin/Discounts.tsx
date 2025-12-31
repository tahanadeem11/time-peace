import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Sparkles } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { adminService, Discount } from '@/services/admin';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

const Discounts = () => {
  const { toast } = useToast();
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: 'percentage' as 'percentage' | 'fixed',
    value: '',
    start_date: '',
    end_date: '',
    is_mega_sale: false,
    applicable_to: {} as Record<string, any>,
  });

  useEffect(() => {
    loadDiscounts();
  }, []);

  const loadDiscounts = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDiscounts();
      setDiscounts(data);
    } catch (error) {
      console.error('Error loading discounts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load discounts.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this discount?')) return;

    try {
      await adminService.deleteDiscount(id);
      toast({
        title: 'Success',
        description: 'Discount deleted successfully.',
      });
      loadDiscounts();
    } catch (error) {
      console.error('Error deleting discount:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete discount.',
        variant: 'destructive',
      });
    }
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.createDiscount({
        name: formData.name,
        type: formData.type,
        value: parseFloat(formData.value),
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        is_mega_sale: formData.is_mega_sale,
        applicable_to: formData.applicable_to,
      });
      toast({
        title: 'Success',
        description: formData.is_mega_sale ? 'Mega sale created successfully!' : 'Discount created successfully!',
      });
      setIsDialogOpen(false);
      setFormData({
        name: '',
        type: 'percentage',
        value: '',
        start_date: '',
        end_date: '',
        is_mega_sale: false,
        applicable_to: {},
      });
      loadDiscounts();
    } catch (error) {
      console.error('Error creating discount:', error);
      toast({
        title: 'Error',
        description: 'Failed to create discount.',
        variant: 'destructive',
      });
    }
  };

  const formatDiscountValue = (discount: Discount) => {
    if (discount.type === 'percentage') {
      return `${discount.value}%`;
    }
    return `₨${discount.value}`;
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-bold text-cream mb-2">Discounts</h1>
            <p className="text-cream/60">Manage sales and discounts</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="gold">
                <Plus className="w-4 h-4 mr-2" />
                Create Discount
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-charcoal border-gold/10 text-cream max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-cream">Create New Discount</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateDiscount} className="space-y-6 mt-4">
                <div>
                  <Label htmlFor="name" className="text-cream/80">Discount Name</Label>
                  <Input
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="bg-obsidian border-gold/20 text-cream mt-2"
                    placeholder="Black Friday Sale"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Label htmlFor="type" className="text-cream/80">Discount Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value: 'percentage' | 'fixed') => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger className="bg-obsidian border-gold/20 text-cream mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-charcoal border-gold/20">
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex-1">
                    <Label htmlFor="value" className="text-cream/80">
                      {formData.type === 'percentage' ? 'Percentage (%)' : 'Amount (₨)'}
                    </Label>
                    <Input
                      id="value"
                      type="number"
                      required
                      min="0"
                      step={formData.type === 'percentage' ? '1' : '0.01'}
                      value={formData.value}
                      onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                      className="bg-obsidian border-gold/20 text-cream mt-2"
                      placeholder={formData.type === 'percentage' ? '25' : '100'}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-4 bg-obsidian/50 rounded-lg border border-gold/20">
                  <Switch
                    id="mega_sale"
                    checked={formData.is_mega_sale}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_mega_sale: checked })}
                  />
                  <Label htmlFor="mega_sale" className="flex items-center gap-2 cursor-pointer">
                    <Sparkles className="w-4 h-4 text-gold" />
                    <span className="text-cream font-semibold">Mega Sale (Store-Wide)</span>
                  </Label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="start_date" className="text-cream/80">Start Date (Optional)</Label>
                    <Input
                      id="start_date"
                      type="datetime-local"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="bg-obsidian border-gold/20 text-cream mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="end_date" className="text-cream/80">End Date (Optional)</Label>
                    <Input
                      id="end_date"
                      type="datetime-local"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="bg-obsidian border-gold/20 text-cream mt-2"
                    />
                  </div>
                </div>

                {formData.is_mega_sale && (
                  <div className="p-4 bg-gold/10 rounded-lg border border-gold/30">
                    <p className="text-cream/80 text-sm">
                      <strong className="text-gold">Mega Sale:</strong> This discount will apply store-wide to all products
                      (unless specific products/collections/brands are excluded in the applicable_to field).
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-4">
                  <Button
                    type="button"
                    variant="gold-outline"
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="gold">
                    Create {formData.is_mega_sale ? 'Mega Sale' : 'Discount'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <p className="text-cream/60">Loading discounts...</p>
        ) : (
          <div className="bg-charcoal rounded-lg border border-gold/10 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-gold/10">
                  <TableHead className="text-cream/60">Name</TableHead>
                  <TableHead className="text-cream/60">Type</TableHead>
                  <TableHead className="text-cream/60">Value</TableHead>
                  <TableHead className="text-cream/60">Mega Sale</TableHead>
                  <TableHead className="text-cream/60">Start Date</TableHead>
                  <TableHead className="text-cream/60">End Date</TableHead>
                  <TableHead className="text-cream/60">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {discounts.length > 0 ? (
                  discounts.map((discount) => (
                    <TableRow key={discount.id} className="border-gold/10">
                      <TableCell className="text-cream font-medium">{discount.name}</TableCell>
                      <TableCell className="text-cream/60 capitalize">{discount.type}</TableCell>
                      <TableCell className="text-gold font-semibold">
                        {formatDiscountValue(discount)}
                      </TableCell>
                      <TableCell>
                        {discount.is_mega_sale ? (
                          <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded flex items-center gap-1 w-fit">
                            <Sparkles className="w-3 h-3" />
                            MEGA SALE
                          </span>
                        ) : (
                          <span className="text-cream/40 text-xs">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-cream/60">
                        {discount.start_date
                          ? new Date(discount.start_date).toLocaleDateString()
                          : 'No start date'}
                      </TableCell>
                      <TableCell className="text-cream/60">
                        {discount.end_date
                          ? new Date(discount.end_date).toLocaleDateString()
                          : 'No end date'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(discount.id)}
                            className="text-red-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-cream/60 py-8">
                      No discounts found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Discounts;








