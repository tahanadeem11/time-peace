import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, ShoppingBag, Tag, DollarSign, TrendingUp } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { adminService } from '@/services/admin';
import { orderService } from '@/services/orders';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPrice } from '@/lib/productAdapter';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalBrands: 0,
    totalCollections: 0,
    totalRevenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsData, ordersData] = await Promise.all([
          adminService.getDashboardStats(),
          orderService.getAll(),
        ]);
        setStats(statsData);
        setRecentOrders(ordersData.slice(0, 5));
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-blue-400' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-green-400' },
    { label: 'Total Brands', value: stats.totalBrands, icon: Tag, color: 'text-purple-400' },
    { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: DollarSign, color: 'text-gold' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-display font-bold text-cream mb-2">Dashboard</h1>
          <p className="text-cream/60">Overview of your store's performance</p>
        </motion.div>

        {loading ? (
          <p className="text-cream/60">Loading...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statCards.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="bg-charcoal border-gold/10">
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-cream/60">{stat.label}</CardTitle>
                        <Icon className={`w-4 h-4 ${stat.color}`} />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold text-cream">{stat.value}</div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-charcoal border-gold/10">
                <CardHeader>
                  <CardTitle className="text-cream">Recent Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gold/10">
                        <TableHead className="text-cream/60">Order ID</TableHead>
                        <TableHead className="text-cream/60">Customer</TableHead>
                        <TableHead className="text-cream/60">Total</TableHead>
                        <TableHead className="text-cream/60">Status</TableHead>
                        <TableHead className="text-cream/60">Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentOrders.length > 0 ? (
                        recentOrders.map((order) => (
                          <TableRow key={order.id} className="border-gold/10">
                            <TableCell className="text-cream font-mono text-sm">
                              {order.id.slice(0, 8)}...
                            </TableCell>
                            <TableCell className="text-cream">{order.user_email}</TableCell>
                            <TableCell className="text-gold">{formatPrice(order.total)}</TableCell>
                            <TableCell>
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${
                                  order.status === 'delivered'
                                    ? 'bg-green-500/20 text-green-400'
                                    : order.status === 'processing'
                                    ? 'bg-blue-500/20 text-blue-400'
                                    : 'bg-yellow-500/20 text-yellow-400'
                                }`}
                              >
                                {order.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-cream/60">
                              {new Date(order.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-cream/60 py-8">
                            No orders yet
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;








