import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Package, Mail, Phone, MapPin, UserCheck, UserX } from 'lucide-react';
import { useOrderStore } from '@/stores';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminCustomers() {
  const allOrders = useOrderStore((s) => s.orders);
  const [searchQuery, setSearchQuery] = useState('');
  const [blockedUsers, setBlockedUsers] = useState<Set<string>>(new Set());

  const customerMap = new Map<string, {
    userId: string; name: string; email: string; phone: string;
    address: { city: string }; orders: number; totalSpent: number;
    lastOrder: string;
  }>();
  allOrders.forEach((order) => {
    const existing = customerMap.get(order.userId);
    if (!existing) {
      customerMap.set(order.userId, {
        userId: order.userId,
        name: order.shippingAddress.fullName,
        email: order.shippingAddress.email || '',
        phone: order.shippingAddress.mobile,
        address: { city: order.shippingAddress.city },
        orders: 1, totalSpent: order.total, lastOrder: order.createdAt,
      });
    } else {
      existing.orders += 1;
      existing.totalSpent += order.total;
      if (new Date(order.createdAt) > new Date(existing.lastOrder)) existing.lastOrder = order.createdAt;
    }
  });

  const customers = Array.from(customerMap.values()).filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const handleToggleBlock = (userId: string) => {
    setBlockedUsers((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) { next.delete(userId); toast.success('Customer unblocked'); }
      else { next.add(userId); toast.success('Customer blocked'); }
      return next;
    });
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
        <p className="text-sm text-gray-500">Manage your customer base</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Customers', value: customers.length, icon: UserCheck, color: 'bg-blue-500' },
          { label: 'Active', value: customers.filter((c) => !blockedUsers.has(c.userId)).length, icon: UserCheck, color: 'bg-green-500' },
          { label: 'Blocked', value: blockedUsers.size, icon: UserX, color: 'bg-red-500' },
          { label: 'Total Revenue', value: formatPrice(customers.reduce((s, c) => s + c.totalSpent, 0)), icon: Package, color: 'bg-purple-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}><stat.icon size={18} className="text-white" /></div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search customers by name, email, or phone..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Customer</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Contact</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Orders</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Total Spent</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Last Order</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customers.map((customer, i) => {
                const isBlocked = blockedUsers.has(customer.userId);
                return (
                  <motion.tr key={customer.userId} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-pink-100 rounded-full flex items-center justify-center"><span className="text-pink-600 font-bold text-xs">{customer.name[0]}</span></div>
                        <div><p className="text-sm font-medium text-gray-900">{customer.name}</p><p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={10} /> {customer.address.city}</p></div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><div className="text-sm"><p className="flex items-center gap-1 text-gray-600"><Mail size={10} /> {customer.email}</p><p className="flex items-center gap-1 text-gray-500 mt-0.5"><Phone size={10} /> {customer.phone}</p></div></td>
                    <td className="px-4 py-3 text-sm font-medium">{customer.orders}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{formatPrice(customer.totalSpent)}</td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(customer.lastOrder)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${isBlocked ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {isBlocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => handleToggleBlock(customer.userId)}
                          className={`p-1.5 rounded-lg transition-colors ${isBlocked ? 'text-green-500 hover:bg-green-50' : 'text-red-400 hover:bg-red-50 hover:text-red-500'}`}
                          title={isBlocked ? 'Unblock' : 'Block'}>
                          {isBlocked ? <UserCheck size={14} /> : <UserX size={14} />}
                        </button>
                        <Link to="/admin/orders" className="p-1.5 text-gray-400 hover:text-blue-500 rounded-lg hover:bg-blue-50"><Package size={14} /></Link>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {customers.length === 0 && (
          <div className="text-center py-12"><UserCheck size={32} className="mx-auto text-gray-300 mb-2" /><p className="text-gray-500">No customers found</p></div>
        )}
      </div>
    </div>
  );
}
