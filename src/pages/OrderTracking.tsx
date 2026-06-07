import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Package, CheckCircle, Clock, Truck, MapPin } from 'lucide-react';
import { useOrderStore } from '@/stores';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import type { Order } from '@/types';

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'] as const;

const statusConfig = {
  pending: { label: 'Order Placed', icon: Clock, color: 'bg-yellow-500' },
  confirmed: { label: 'Confirmed', icon: CheckCircle, color: 'bg-blue-500' },
  processing: { label: 'Processing', icon: Package, color: 'bg-purple-500' },
  shipped: { label: 'Shipped', icon: Truck, color: 'bg-sky-500' },
  delivered: { label: 'Delivered', icon: CheckCircle, color: 'bg-green-500' },
  cancelled: { label: 'Cancelled', icon: Clock, color: 'bg-red-500' },
};

export default function OrderTracking() {
  const [searchParams] = useSearchParams();
  const allOrders = useOrderStore((s) => s.orders);
  const [trackingNumber, setTrackingNumber] = useState(searchParams.get('track') || '');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = () => {
    if (!trackingNumber.trim()) {
      toast.error('Please enter an order number');
      return;
    }
    const order = allOrders.find((o) =>
      o.orderNumber.toLowerCase() === trackingNumber.toLowerCase() ||
      o.trackingNumber?.toLowerCase() === trackingNumber.toLowerCase()
    );
    setSearchedOrder(order || null);
    setHasSearched(true);
    if (!order) toast.error('Order not found');
  };

  const getStepIndex = (status: string) => {
    if (status === 'cancelled') return -1;
    return statusSteps.indexOf(status as typeof statusSteps[number]);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">Track Your Order</h1>
        <p className="text-gray-500">Enter your order number to check the status</p>
      </div>

      <div className="flex gap-3 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Enter order number (e.g., CMF-2025-0001)"
            className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-8 py-3.5 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors"
        >
          Track
        </button>
      </div>

      {searchedOrder && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-500">Order Number</p>
                <p className="text-xl font-bold text-gray-900">{searchedOrder.orderNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Order Date</p>
                <p className="font-medium">{formatDate(searchedOrder.createdAt)}</p>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-pink-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">{searchedOrder.shippingAddress.fullName}</p>
                  <p className="text-sm text-gray-600">{searchedOrder.shippingAddress.address}</p>
                  <p className="text-sm text-gray-600">{searchedOrder.shippingAddress.city}, {searchedOrder.shippingAddress.state} - {searchedOrder.shippingAddress.pincode}</p>
                </div>
              </div>
            </div>
          </div>

          {searchedOrder.status !== 'cancelled' ? (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-6">Order Status</h3>
              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-100" />
                {statusSteps.map((step, index) => {
                  const config = statusConfig[step];
                  const Icon = config.icon;
                  const isActive = index <= getStepIndex(searchedOrder.status);
                  const isCurrent = index === getStepIndex(searchedOrder.status);

                  return (
                    <div key={step} className="relative flex items-start gap-4 mb-6 last:mb-0">
                      <div className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center ${isActive ? config.color : 'bg-gray-100'}`}>
                        <Icon size={20} className={isActive ? 'text-white' : 'text-gray-400'} />
                      </div>
                      <div className="pt-2">
                        <p className={`font-semibold ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                          {config.label}
                          {isCurrent && <span className="ml-2 text-xs bg-pink-100 text-pink-600 px-2 py-0.5 rounded-full">Current</span>}
                        </p>
                        {isActive && (
                          <p className="text-sm text-gray-500 mt-0.5">
                            {formatDate(searchedOrder.updatedAt || searchedOrder.createdAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-red-50 rounded-2xl border border-red-100 p-6 text-center">
              <p className="text-red-600 font-semibold">This order has been cancelled</p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <h3 className="font-bold text-gray-900 mb-4">Order Items</h3>
            <div className="space-y-3">
              {searchedOrder.items.map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <img src={item.productImage} alt={item.productName} className="w-14 h-14 rounded-lg object-cover bg-gray-100" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                    <p className="text-xs text-gray-500">{item.size} / {item.color} x {item.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatPrice(searchedOrder.subtotal)}</span></div>
              {searchedOrder.discount > 0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Discount</span><span className="text-green-600">-{formatPrice(searchedOrder.discount)}</span></div>}
              <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span>{searchedOrder.shippingCharge === 0 ? 'Free' : formatPrice(searchedOrder.shippingCharge)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Tax</span><span>{formatPrice(searchedOrder.tax)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span>{formatPrice(searchedOrder.total)}</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {hasSearched && !searchedOrder && (
        <div className="text-center py-12">
          <Package size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-bold text-gray-900 mb-2">Order Not Found</h3>
          <p className="text-gray-500 mb-4">We could not find an order with that number.</p>
          <Link to="/contact" className="text-pink-600 font-medium hover:underline">Contact Support</Link>
        </div>
      )}
    </div>
  );
}
