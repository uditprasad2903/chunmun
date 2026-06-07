import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package, ShoppingCart, DollarSign, UserCheck, ArrowUpRight,
  Star, Clock, AlertTriangle, TrendingUp
} from 'lucide-react';
import { useOrderStore } from '@/stores';
import { useAdminProductStore, useAdminReviewStore, useAdminCouponStore } from '@/stores/adminStore';
import { formatPrice, formatDate } from '@/lib/utils';
import type { Order } from '@/types';

const statusColors: Record<Order['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-sky-100 text-sky-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const allOrders = useOrderStore((s) => s.orders);
  const products = useAdminProductStore((s) => s.products);
  const reviews = useAdminReviewStore((s) => s.reviews);
  const coupons = useAdminCouponStore((s) => s.coupons);

  const totalRevenue = allOrders.filter((o) => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.total, 0);
  const totalCustomers = new Set(allOrders.map((o) => o.userId)).size;
  const pendingOrders = allOrders.filter((o) => o.status === 'pending').length;
  const lowStockProducts = products.filter((p) => p.stockQuantity < 20).length;
  const pendingReviews = reviews.filter((r) => !r.isApproved).length;
  const activeCoupons = coupons.filter((c) => c.isActive).length;

  const today = new Date();
  const todayOrders = allOrders.filter((o) => new Date(o.createdAt).toDateString() === today.toDateString()).length;
  const todayRevenue = allOrders.filter((o) => new Date(o.createdAt).toDateString() === today.toDateString() && o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);

  const stats = [
    { label: 'Total Products', value: products.length, icon: Package, color: 'bg-blue-500', link: '/admin/products' },
    { label: 'Total Orders', value: allOrders.length, icon: ShoppingCart, color: 'bg-green-500', link: '/admin/orders' },
    { label: 'Revenue', value: formatPrice(totalRevenue), icon: DollarSign, color: 'bg-pink-500', link: '/admin/orders' },
    { label: 'Customers', value: totalCustomers, icon: UserCheck, color: 'bg-purple-500', link: '/admin/customers' },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome back! Here&apos;s what&apos;s happening with your store.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/admin/orders" className="px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600 transition-colors">View Orders</Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2"><TrendingUp size={16} className="text-green-500" /><span className="text-xs text-gray-400">Today</span></div>
          <p className="text-2xl font-bold text-gray-900">{todayOrders}</p>
          <p className="text-sm text-gray-500">New Orders</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2"><DollarSign size={16} className="text-green-500" /><span className="text-xs text-gray-400">Today</span></div>
          <p className="text-2xl font-bold text-gray-900">{formatPrice(todayRevenue)}</p>
          <p className="text-sm text-gray-500">Revenue</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2"><Clock size={16} className="text-yellow-500" /><span className="text-xs text-gray-400">Pending</span></div>
          <p className="text-2xl font-bold text-gray-900">{pendingOrders}</p>
          <p className="text-sm text-gray-500">To Process</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-2"><AlertTriangle size={16} className="text-red-500" /><span className="text-xs text-gray-400">Alerts</span></div>
          <p className="text-2xl font-bold text-gray-900">{lowStockProducts + pendingReviews}</p>
          <p className="text-sm text-gray-500">{lowStockProducts} low stock, {pendingReviews} reviews</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Link to={stat.link} className="block bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center`}><stat.icon size={18} className="text-white" /></div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Pending Orders</p>
          <p className="text-3xl font-bold text-gray-900">{pendingOrders}</p>
          <Link to="/admin/orders" className="text-xs text-pink-600 font-medium mt-2 inline-flex items-center gap-1">View all <ArrowUpRight size={10} /></Link>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Low Stock Items</p>
          <p className="text-3xl font-bold text-gray-900">{lowStockProducts}</p>
          <Link to="/admin/products" className="text-xs text-pink-600 font-medium mt-2 inline-flex items-center gap-1">Manage <ArrowUpRight size={10} /></Link>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <p className="text-sm text-gray-500">Active Coupons</p>
          <p className="text-3xl font-bold text-gray-900">{activeCoupons}</p>
          <Link to="/admin/coupons" className="text-xs text-pink-600 font-medium mt-2 inline-flex items-center gap-1">Manage <ArrowUpRight size={10} /></Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs text-pink-600 font-medium">View All</Link>
          </div>
          <div className="space-y-3">
            {allOrders.slice(0, 6).map((order) => (
              <div key={order.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                  <p className="text-xs text-gray-500">{order.shippingAddress.fullName} &middot; {formatDate(order.createdAt)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColors[order.status]}`}>{order.status}</span>
                </div>
              </div>
            ))}
            {allOrders.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No orders yet</p>}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Top Products</h3>
            <Link to="/admin/products" className="text-xs text-pink-600 font-medium">View All</Link>
          </div>
          <div className="space-y-3">
            {products.slice(0, 6).map((product, i) => (
              <div key={product.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                <span className="w-5 text-xs text-gray-400 font-medium text-center">#{i + 1}</span>
                <img src={product.images[0].url} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.reviewCount} reviews &middot; {product.stockQuantity} in stock</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(product.salePrice || product.price)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-900">Recent Reviews</h3>
          <Link to="/admin/reviews" className="text-xs text-pink-600 font-medium">View All</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reviews.slice(0, 3).map((review) => (
            <div key={review.id} className="border border-gray-100 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <img src={review.userAvatar} alt={review.userName} className="w-8 h-8 rounded-full object-cover" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{review.userName}</p>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={12} className={i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{review.comment}</p>
              <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full font-medium ${review.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                {review.isApproved ? 'Approved' : 'Pending'}
              </span>
            </div>
          ))}
          {reviews.length === 0 && <p className="text-sm text-gray-400 py-4">No reviews yet</p>}
        </div>
      </div>
    </div>
  );
}
