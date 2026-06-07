import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Eye, Package, X, MapPin, Phone, Mail } from 'lucide-react';
import { useOrderStore } from '@/stores';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { Order } from '@/types';

const statusColors: Record<Order['status'], string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-sky-100 text-sky-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

const statusOptions: Order['status'][] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const { orders: allOrders, updateOrderStatus } = useOrderStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = allOrders.filter((o) => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.shippingAddress.fullName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = (orderId: string, newStatus: Order['status']) => {
    updateOrderStatus(orderId, newStatus);
    toast.success(`Order status updated to ${newStatus}`);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-sm text-gray-500">Manage and track all customer orders ({allOrders.length} total)</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'All', value: allOrders.length, color: 'bg-gray-500' },
          { label: 'Pending', value: allOrders.filter((o) => o.status === 'pending').length, color: 'bg-yellow-500' },
          { label: 'Processing', value: allOrders.filter((o) => ['confirmed', 'processing'].includes(o.status)).length, color: 'bg-purple-500' },
          { label: 'Shipped', value: allOrders.filter((o) => o.status === 'shipped').length, color: 'bg-sky-500' },
          { label: 'Delivered', value: allOrders.filter((o) => o.status === 'delivered').length, color: 'bg-green-500' },
        ].map((stat) => (
          <button
            key={stat.label}
            onClick={() => setStatusFilter(stat.label.toLowerCase() === 'all' ? 'all' : stat.label.toLowerCase())}
            className={`bg-white rounded-xl border p-4 text-left hover:shadow-sm transition-shadow ${statusFilter === (stat.label.toLowerCase() === 'all' ? 'all' : stat.label.toLowerCase()) ? 'border-pink-500 ring-1 ring-pink-500' : 'border-gray-100'}`}
          >
            <div className={`w-2 h-2 rounded-full ${stat.color} mb-2`} />
            <p className="text-xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-xs text-gray-500">{stat.label}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order number or customer..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
        >
          <option value="all">All Statuses</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Order</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Customer</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Items</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Total</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Payment</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((order, i) => (
                <motion.tr
                  key={order.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-gray-50"
                >
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.orderNumber}</p>
                      <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                      {order.trackingNumber && <p className="text-xs text-gray-400">Track: {order.trackingNumber}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.shippingAddress.fullName}</p>
                      <p className="text-xs text-gray-500">{order.shippingAddress.mobile}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{order.items.length} items</td>
                  <td className="px-4 py-3 text-sm font-semibold">{formatPrice(order.total)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as Order['status'])}
                      className={`text-xs px-2 py-1 rounded-full font-medium border-0 cursor-pointer ${statusColors[order.status]}`}
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : order.paymentStatus === 'failed' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {order.paymentStatus}
                      </span>
                      <p className="text-xs text-gray-500 mt-0.5 capitalize">{order.paymentMethod}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setSelectedOrder(order)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50 transition-colors">
                      <Eye size={14} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Package size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500">No orders found</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900">Order Details</h3>
                <button onClick={() => setSelectedOrder(null)} className="p-1 text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm text-gray-500">Order</span>
                  <span className="text-sm font-bold">{selectedOrder.orderNumber}</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl space-y-2">
                  <p className="text-sm font-medium text-gray-900 flex items-center gap-2"><MapPin size={14} /> Shipping Address</p>
                  <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.fullName}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.address}</p>
                  <p className="text-sm text-gray-600">{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pincode}</p>
                  <p className="text-sm text-gray-600 flex items-center gap-1"><Phone size={12} /> {selectedOrder.shippingAddress.mobile}</p>
                  {selectedOrder.shippingAddress.email && <p className="text-sm text-gray-600 flex items-center gap-1"><Mail size={12} /> {selectedOrder.shippingAddress.email}</p>}
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-900">Items</p>
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-2 border border-gray-100 rounded-lg">
                      <img src={item.productImage} alt={item.productName} className="w-12 h-12 rounded-lg object-cover bg-gray-100" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.productName}</p>
                        <p className="text-xs text-gray-500">{item.size} / {item.color} x {item.quantity}</p>
                      </div>
                      <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-100 pt-3 space-y-1">
                  <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                  {selectedOrder.discount > 0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Discount</span><span className="text-green-600">-{formatPrice(selectedOrder.discount)}</span></div>}
                  <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span>{selectedOrder.shippingCharge === 0 ? 'Free' : formatPrice(selectedOrder.shippingCharge)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-gray-500">Tax</span><span>{formatPrice(selectedOrder.tax)}</span></div>
                  <div className="flex justify-between font-bold text-gray-900 pt-1"><span>Total</span><span>{formatPrice(selectedOrder.total)}</span></div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
