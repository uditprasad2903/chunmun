import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Check, MapPin, Plus, AlertCircle } from 'lucide-react';
import { useProducts, useCoupons } from '@/hooks/useStoreData';
import { useCartStore, useAuthStore, useAddressStore, useOrderStore } from '@/stores';
import { useAdminCouponStore } from '@/stores/adminStore';
import { formatPrice, generateOrderNumber, generateId } from '@/lib/utils';
import { calculateCartTotals } from '@/lib/couponValidator';
import { toast } from 'sonner';
import type { Address, Order } from '@/types';

export default function Checkout() {
  const { items, couponCode, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { addresses, addAddress } = useAddressStore();
  const { addOrder } = useOrderStore();
  const navigate = useNavigate();
  const products = useProducts();
  const coupons = useCoupons();
  const updateCoupon = useAdminCouponStore((s) => s.updateCoupon);

  const [selectedAddressId, setSelectedAddressId] = useState(addresses.find((a) => a.isDefault)?.id || '');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi' | 'cod'>('cod');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({ fullName: '', mobile: '', email: '', address: '', city: '', state: '', pincode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const cartProducts = useMemo(() => {
    return items.map((item) => ({
      item,
      product: products.find((p) => p.id === item.productId),
    })).filter((cp): cp is { item: typeof cp.item; product: NonNullable<typeof cp.product> } => !!cp.product);
  }, [items, products]);

  const subtotal = useMemo(() => {
    return cartProducts.reduce((sum, { item, product }) => {
      const price = product.salePrice || product.price;
      return sum + price * item.quantity;
    }, 0);
  }, [cartProducts]);

  const activeCoupon = coupons.find((c) => c.code === couponCode);
  const { discount, shipping, tax, total } = calculateCartTotals(subtotal, activeCoupon);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId);

  const validateAddress = () => {
    const newErrors: Record<string, string> = {};
    if (!selectedAddress) newErrors.address = 'Please select a delivery address';
    return newErrors;
  };

  const handleAddAddress = () => {
    const newErrors: Record<string, string> = {};
    if (!newAddress.fullName) newErrors.fullName = 'Full name is required';
    if (!newAddress.mobile) newErrors.mobile = 'Mobile number is required';
    if (!newAddress.address) newErrors.addressLine = 'Address is required';
    if (!newAddress.city) newErrors.city = 'City is required';
    if (!newAddress.state) newErrors.state = 'State is required';
    if (!newAddress.pincode) newErrors.pincode = 'Pincode is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill all required fields');
      return;
    }

    const addr: Address = {
      id: generateId(),
      userId: user?.id || '',
      ...newAddress,
      isDefault: addresses.length === 0,
    };
    addAddress(addr);
    setSelectedAddressId(addr.id);
    setShowNewAddress(false);
    setNewAddress({ fullName: '', mobile: '', email: '', address: '', city: '', state: '', pincode: '' });
    setErrors({});
    toast.success('Address added');
  };

  const handlePlaceOrder = async () => {
    const validationErrors = validateAddress();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please select a delivery address');
      return;
    }

    if (!selectedAddress) {
      toast.error('Please select a delivery address');
      return;
    }

    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const order: Order = {
      id: generateId(),
      userId: user?.id || '',
      orderNumber: generateOrderNumber(),
      items: cartProducts.map(({ item, product }) => ({
        productId: item.productId,
        productName: product.name,
        productImage: product.images[0].url,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
        price: product.salePrice || product.price,
      })),
      subtotal,
      shippingCharge: shipping,
      discount,
      tax,
      total,
      couponCode: couponCode || undefined,
      status: 'confirmed',
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
      shippingAddress: selectedAddress,
      trackingNumber: `IND${Math.floor(Math.random() * 900000000 + 100000000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addOrder(order);

    // Increment coupon usage
    if (couponCode && activeCoupon) {
      updateCoupon(activeCoupon.id, { usageCount: activeCoupon.usageCount + 1 });
    }

    clearCart();
    setIsProcessing(false);
    toast.success('Order placed successfully!');
    navigate(`/order-success?order=${order.orderNumber}`);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h1>
        <p className="text-gray-500 mb-6">Add some items to your cart before checking out.</p>
        <button onClick={() => navigate('/shop')} className="px-6 py-3 bg-pink-500 text-white rounded-full font-medium hover:bg-pink-600">Continue Shopping</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <MapPin size={20} className="text-pink-500" />
              <h2 className="text-lg font-bold text-gray-900">Delivery Address</h2>
            </div>

            {errors.address && (
              <div className="flex items-center gap-2 text-sm text-red-500 mb-3 bg-red-50 p-3 rounded-xl">
                <AlertCircle size={16} /> {errors.address}
              </div>
            )}

            {addresses.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`relative p-4 rounded-xl border-2 cursor-pointer transition-colors ${selectedAddressId === addr.id ? 'border-pink-500 bg-pink-50' : 'border-gray-100 hover:border-gray-200'}`}
                  >
                    <input
                      type="radio"
                      name="address"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => { setSelectedAddressId(addr.id); setErrors({}); }}
                      className="hidden"
                    />
                    {addr.isDefault && <span className="absolute top-2 right-2 text-[10px] bg-pink-500 text-white px-2 py-0.5 rounded-full">Default</span>}
                    <p className="font-semibold text-gray-900 text-sm">{addr.fullName}</p>
                    <p className="text-sm text-gray-600 mt-1">{addr.address}</p>
                    <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="text-sm text-gray-500 mt-1">{addr.mobile}</p>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm mb-4">No saved addresses. Add one below.</p>
            )}

            {!showNewAddress ? (
              <button onClick={() => setShowNewAddress(true)} className="flex items-center gap-2 text-pink-600 text-sm font-medium hover:text-pink-700">
                <Plus size={16} /> Add New Address
              </button>
            ) : (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <input value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} placeholder="Full Name *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.fullName ? 'border-red-300' : 'border-gray-200'}`} />
                    {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
                  </div>
                  <div>
                    <input value={newAddress.mobile} onChange={(e) => setNewAddress({ ...newAddress, mobile: e.target.value })} placeholder="Mobile Number *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.mobile ? 'border-red-300' : 'border-gray-200'}`} />
                    {errors.mobile && <p className="text-xs text-red-500 mt-1">{errors.mobile}</p>}
                  </div>
                </div>
                <input value={newAddress.email} onChange={(e) => setNewAddress({ ...newAddress, email: e.target.value })} placeholder="Email" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                <div>
                  <textarea value={newAddress.address} onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })} placeholder="Address *" rows={2} className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.addressLine ? 'border-red-300' : 'border-gray-200'}`} />
                  {errors.addressLine && <p className="text-xs text-red-500 mt-1">{errors.addressLine}</p>}
                </div>
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <input value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} placeholder="City *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.city ? 'border-red-300' : 'border-gray-200'}`} />
                    {errors.city && <p className="text-xs text-red-500 mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <input value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })} placeholder="State *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.state ? 'border-red-300' : 'border-gray-200'}`} />
                    {errors.state && <p className="text-xs text-red-500 mt-1">{errors.state}</p>}
                  </div>
                  <div>
                    <input value={newAddress.pincode} onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })} placeholder="Pincode *" className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.pincode ? 'border-red-300' : 'border-gray-200'}`} />
                    {errors.pincode && <p className="text-xs text-red-500 mt-1">{errors.pincode}</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={handleAddAddress} className="px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">Save Address</button>
                  <button onClick={() => { setShowNewAddress(false); setErrors({}); }} className="px-6 py-2.5 border border-gray-200 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard size={20} className="text-pink-500" />
              <h2 className="text-lg font-bold text-gray-900">Payment Method</h2>
            </div>
            <div className="space-y-3">
              {[
                { id: 'cod' as const, label: 'Cash on Delivery', desc: 'Pay when you receive' },
                { id: 'upi' as const, label: 'UPI Payment', desc: 'Google Pay, PhonePe, Paytm' },
                { id: 'razorpay' as const, label: 'Card / Net Banking', desc: 'Credit/Debit card or net banking' },
              ].map((method) => (
                <label
                  key={method.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-colors ${paymentMethod === method.id ? 'border-pink-500 bg-pink-50' : 'border-gray-100 hover:border-gray-200'}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="w-4 h-4 accent-pink-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">{method.label}</p>
                    <p className="text-xs text-gray-500">{method.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
              {cartProducts.map(({ item, product }) => (
                <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                  <img src={product.images[0].url} alt={product.name} className="w-14 h-14 rounded-lg object-cover bg-gray-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                    <p className="text-xs text-gray-500">{item.size} / {item.color} x {item.quantity}</p>
                    <p className="text-sm font-semibold">{formatPrice((product.salePrice || product.price) * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            {couponCode && activeCoupon && (
              <div className={`mb-4 p-3 rounded-xl text-sm ${discount > 0 ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{couponCode}</span>
                  {discount > 0 ? (
                    <span className="text-green-600 font-medium">-{formatPrice(discount)}</span>
                  ) : (
                    <span className="text-yellow-600 text-xs">Not applicable</span>
                  )}
                </div>
              </div>
            )}

            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-sm"><span className="text-gray-500">Discount</span><span className="text-green-600">-{formatPrice(discount)}</span></div>}
              <div className="flex justify-between text-sm"><span className="text-gray-500">Shipping</span><span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">Tax</span><span>{formatPrice(tax)}</span></div>
              <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-xl">{formatPrice(total)}</span>
              </div>
            </div>
            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className="w-full mt-6 py-3.5 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isProcessing ? 'Processing...' : <><Check size={18} /> Place Order</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
