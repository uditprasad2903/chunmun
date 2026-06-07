import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Package, MapPin, Heart, LogOut, Edit2, Trash2, Plus,
  CheckCircle, Clock, Truck, XCircle, ChevronRight, Camera
} from 'lucide-react';
import { useAuthStore, useOrderStore, useAddressStore, useWishlistStore } from '@/stores';
import { useProducts } from '@/hooks/useStoreData';
import { formatPrice, formatDate, generateId } from '@/lib/utils';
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

const statusIcons: Record<Order['status'], React.ElementType> = {
  pending: Clock,
  confirmed: CheckCircle,
  processing: Clock,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
};

export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, updateProfile } = useAuthStore();
  const { orders, updateOrderStatus } = useOrderStore();
  const { addresses, addAddress, deleteAddress, setDefault } = useAddressStore();
  const { items: wishlistItems, toggleItem } = useWishlistStore();
  const products = useProducts();

  const tab = searchParams.get('tab') || 'profile';

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ fullName: '', mobile: '', email: '', address: '', city: '', state: '', pincode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const wishlistProducts = wishlistItems.map((w) => products.find((p) => p.id === w.productId)).filter(Boolean);

  const handleUpdateProfile = () => {
    if (!editName.trim()) {
      toast.error('Name is required');
      return;
    }
    updateProfile({ name: editName, phone: editPhone });
    setIsEditing(false);
    toast.success('Profile updated');
  };

  const handleAddAddress = () => {
    const newErrors: Record<string, string> = {};
    if (!newAddress.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!newAddress.mobile.trim()) newErrors.mobile = 'Mobile is required';
    if (!newAddress.address.trim()) newErrors.address = 'Address is required';
    if (!newAddress.city.trim()) newErrors.city = 'City is required';
    if (!newAddress.state.trim()) newErrors.state = 'State is required';
    if (!newAddress.pincode.trim()) newErrors.pincode = 'Pincode is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill all required fields');
      return;
    }

    addAddress({
      id: generateId(),
      userId: user?.id || '',
      ...newAddress,
      isDefault: addresses.length === 0,
    });
    setShowNewAddress(false);
    setNewAddress({ fullName: '', mobile: '', email: '', address: '', city: '', state: '', pincode: '' });
    setErrors({});
    toast.success('Address added');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
          <div className="sticky top-28 bg-white rounded-2xl border border-gray-100 p-4">
            <div className="text-center mb-6 p-4">
              <div className="relative w-20 h-20 mx-auto mb-3">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-pink-100 rounded-full flex items-center justify-center">
                    <User size={32} className="text-pink-600" />
                  </div>
                )}
                <button className="absolute bottom-0 right-0 w-7 h-7 bg-pink-500 rounded-full flex items-center justify-center text-white">
                  <Camera size={12} />
                </button>
              </div>
              <h3 className="font-bold text-gray-900">{user?.name}</h3>
              <p className="text-sm text-gray-500">{user?.email}</p>
            </div>
            <nav className="space-y-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSearchParams({ tab: t.id })}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${tab === t.id ? 'bg-pink-50 text-pink-600' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  <t.icon size={18} /> {t.label}
                </button>
              ))}
              <button
                onClick={() => { logout(); toast.success('Logged out'); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={18} /> Logout
              </button>
            </nav>
          </div>
        </aside>

        <div className="lg:col-span-3">
          <AnimatePresence mode="wait">
            {tab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h2>
                <div className="bg-white rounded-2xl border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-900">Personal Information</h3>
                    <button onClick={() => setIsEditing(!isEditing)} className="flex items-center gap-1 text-sm text-pink-600 hover:text-pink-700">
                      <Edit2 size={14} /> {isEditing ? 'Cancel' : 'Edit'}
                    </button>
                  </div>
                  {isEditing ? (
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Full Name</label>
                        <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500" />
                      </div>
                      <div>
                        <label className="text-sm text-gray-500 mb-1 block">Phone</label>
                        <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500" />
                      </div>
                      <button onClick={handleUpdateProfile} className="px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">Save Changes</button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div><p className="text-sm text-gray-500">Name</p><p className="font-medium text-gray-900">{user?.name}</p></div>
                        <div><p className="text-sm text-gray-500">Email</p><p className="font-medium text-gray-900">{user?.email}</p></div>
                        <div><p className="text-sm text-gray-500">Phone</p><p className="font-medium text-gray-900">{user?.phone || 'Not added'}</p></div>
                        <div><p className="text-sm text-gray-500">Member Since</p><p className="font-medium text-gray-900">{user?.createdAt ? formatDate(user.createdAt) : '-'}</p></div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {tab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Orders ({orders.length})</h2>
                {orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => {
                      const StatusIcon = statusIcons[order.status];
                      return (
                        <div key={order.id} className="bg-white rounded-2xl border border-gray-100 p-6">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{order.orderNumber}</p>
                              <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                            </div>
                            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
                              <StatusIcon size={12} /> {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </div>
                          <div className="space-y-3 mb-4">
                            {order.items.map((item, i) => (
                              <div key={i} className="flex gap-3">
                                <img src={item.productImage} alt={item.productName} className="w-14 h-14 rounded-lg object-cover bg-gray-100" />
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                                  <p className="text-xs text-gray-500">{item.size} / {item.color} x {item.quantity}</p>
                                </div>
                                <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                              </div>
                            ))}
                          </div>
                          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                            <div>
                              <p className="text-xs text-gray-500">Total</p>
                              <p className="text-lg font-bold text-gray-900">{formatPrice(order.total)}</p>
                            </div>
                            {order.status !== "cancelled" && order.status !== "delivered" && order.status !== "shipped" && (
                              <button onClick={() => { updateOrderStatus(order.id, "cancelled"); toast.success("Order cancelled"); }} className="text-xs text-red-500 hover:text-red-600 font-medium mr-4">Cancel</button>
                            )}
                            <Link to={`/track-order?track=${order.orderNumber}`} className="flex items-center gap-1 text-sm text-pink-600 hover:text-pink-700 font-medium">
                              Track Order <ChevronRight size={14} />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                    <Package size={40} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">No orders yet</p>
                    <Link to="/shop" className="inline-block mt-3 text-pink-600 font-medium hover:underline">Start Shopping</Link>
                  </div>
                )}
              </motion.div>
            )}

            {tab === 'addresses' && (
              <motion.div key="addresses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">My Addresses</h2>
                  <button onClick={() => setShowNewAddress(!showNewAddress)} className="flex items-center gap-1 px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">
                    <Plus size={16} /> Add New
                  </button>
                </div>
                {showNewAddress && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-white rounded-2xl border border-gray-100 p-6 mb-4">
                    <div className="grid sm:grid-cols-2 gap-3 mb-3">
                      <div>
                        <input value={newAddress.fullName} onChange={(e) => { setNewAddress({ ...newAddress, fullName: e.target.value }); setErrors({}); }} placeholder="Full Name *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.fullName ? 'border-red-300' : 'border-gray-200'}`} />
                        {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                      </div>
                      <div>
                        <input value={newAddress.mobile} onChange={(e) => { setNewAddress({ ...newAddress, mobile: e.target.value }); setErrors({}); }} placeholder="Mobile *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.mobile ? 'border-red-300' : 'border-gray-200'}`} />
                        {errors.mobile && <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>}
                      </div>
                    </div>
                    <input value={newAddress.email} onChange={(e) => setNewAddress({ ...newAddress, email: e.target.value })} placeholder="Email" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 mb-3" />
                    <div>
                      <textarea value={newAddress.address} onChange={(e) => { setNewAddress({ ...newAddress, address: e.target.value }); setErrors({}); }} placeholder="Address *" rows={2} className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 mb-3 ${errors.address ? 'border-red-300' : 'border-gray-200'}`} />
                      {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-3 mb-3">
                      <div>
                        <input value={newAddress.city} onChange={(e) => { setNewAddress({ ...newAddress, city: e.target.value }); setErrors({}); }} placeholder="City *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.city ? 'border-red-300' : 'border-gray-200'}`} />
                        {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                      </div>
                      <div>
                        <input value={newAddress.state} onChange={(e) => { setNewAddress({ ...newAddress, state: e.target.value }); setErrors({}); }} placeholder="State *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.state ? 'border-red-300' : 'border-gray-200'}`} />
                        {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                      </div>
                      <div>
                        <input value={newAddress.pincode} onChange={(e) => { setNewAddress({ ...newAddress, pincode: e.target.value }); setErrors({}); }} placeholder="Pincode *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.pincode ? 'border-red-300' : 'border-gray-200'}`} />
                        {errors.pincode && <p className="text-xs text-red-500 mt-1">{errors.pincode}</p>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleAddAddress} className="px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">Save</button>
                      <button onClick={() => { setShowNewAddress(false); setErrors({}); }} className="px-6 py-2.5 border border-gray-200 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
                    </div>
                  </motion.div>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <div key={addr.id} className={`bg-white rounded-2xl border-2 p-5 ${addr.isDefault ? 'border-pink-500' : 'border-gray-100'}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold text-gray-900">{addr.fullName}</p>
                          {addr.isDefault && <span className="text-[10px] bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full font-medium">Default</span>}
                        </div>
                        <button onClick={() => { deleteAddress(addr.id); toast.success('Address deleted'); }} className="p-1.5 text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                      <p className="text-sm text-gray-600">{addr.address}</p>
                      <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                      <p className="text-sm text-gray-500 mt-1">{addr.mobile}</p>
                      {!addr.isDefault && (
                        <button onClick={() => { setDefault(addr.id); toast.success('Default address updated'); }} className="mt-3 text-xs text-pink-600 hover:text-pink-700 font-medium">
                          Set as Default
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {tab === 'wishlist' && (
              <motion.div key="wishlist" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Wishlist</h2>
                {wishlistProducts.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlistProducts.map((product) => product && (
                      <div key={product.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden group">
                        <Link to={`/product/${product.slug}`} className="block">
                          <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                            <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          </div>
                        </Link>
                        <div className="p-4">
                          <Link to={`/product/${product.slug}`} className="font-semibold text-gray-900 text-sm hover:text-pink-600 transition-colors">{product.name}</Link>
                          <p className="text-lg font-bold text-gray-900 mt-1">{formatPrice(product.salePrice || product.price)}</p>
                          <button onClick={() => { toggleItem(product.id); toast.success('Removed from wishlist'); }} className="mt-2 text-xs text-red-500 hover:text-red-600 font-medium">
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                    <Heart size={40} className="mx-auto text-gray-300 mb-3" />
                    <p className="text-gray-500">Your wishlist is empty</p>
                    <Link to="/shop" className="inline-block mt-3 text-pink-600 font-medium hover:underline">Explore Products</Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
