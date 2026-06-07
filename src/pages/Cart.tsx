import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag, AlertCircle } from 'lucide-react';
import { useProducts, useCoupons } from '@/hooks/useStoreData';
import { useCartStore, useAuthStore } from '@/stores';
import { formatPrice, calculateDiscountPercentage } from '@/lib/utils';
import { calculateCartTotals, validateCoupon } from '@/lib/couponValidator';
import { toast } from 'sonner';
import { useState, useMemo } from 'react';

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, couponCode, applyCoupon } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const products = useProducts();
  const coupons = useCoupons();
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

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
  const { discount, shipping, tax, total, couponValid, couponMessage } = calculateCartTotals(subtotal, activeCoupon);

  const handleApplyCoupon = () => {
    setCouponError('');
    const input = couponInput.trim().toUpperCase();
    if (!input) {
      setCouponError('Please enter a coupon code');
      return;
    }

    const found = coupons.find((c) => c.code.toUpperCase() === input);
    const result = validateCoupon(found, subtotal);

    if (result.valid) {
      applyCoupon(found!.code);
      setCouponInput('');
      toast.success(result.message);
    } else {
      setCouponError(result.message);
      toast.error(result.message);
    }
  };

  const handleRemoveCoupon = () => {
    applyCoupon(null);
    setCouponInput('');
    setCouponError('');
    toast.success('Coupon removed');
  };

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag size={32} className="text-pink-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Your Cart is Empty</h1>
        <p className="text-gray-500 mb-6">Looks like you have not added anything to your cart yet.</p>
        <Link to="/shop" className="inline-flex items-center gap-2 px-8 py-3 bg-pink-500 text-white font-semibold rounded-full hover:bg-pink-600 transition-colors">
          Start Shopping <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)} items)</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {cartProducts.map(({ item, product }) => {
              const price = product.salePrice || product.price;
              const itemTotal = price * item.quantity;
              const discountPct = product.salePrice ? calculateDiscountPercentage(product.price, product.salePrice) : 0;

              return (
                <motion.div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="flex gap-4 bg-white rounded-2xl border border-gray-100 p-4"
                >
                  <Link to={`/product/${product.slug}`} className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 bg-gray-100 rounded-xl overflow-hidden">
                    <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link to={`/product/${product.slug}`} className="font-semibold text-gray-900 hover:text-pink-600 transition-colors text-sm sm:text-base line-clamp-2">
                          {product.name}
                        </Link>
                        <p className="text-xs text-gray-500 mt-1">Size: {item.size} | Color: {item.color}</p>
                      </div>
                      <button
                        onClick={() => { removeItem(item.productId, item.size, item.color); toast.success('Item removed'); }}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color, Math.max(1, item.quantity - 1))}
                          className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-pink-400 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center font-semibold text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.size, item.color, Math.min(product.stockQuantity, item.quantity + 1))}
                          className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-pink-400 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{formatPrice(itemTotal)}</p>
                        {discountPct > 0 && <p className="text-xs text-green-600">{discountPct}% off</p>}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          <button onClick={clearCart} className="text-sm text-red-500 hover:text-red-600 font-medium">
            Clear Cart
          </button>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            {/* Coupon */}
            <div className="mb-6">
              {couponCode && activeCoupon ? (
                <div className={`rounded-xl px-4 py-3 border ${couponValid ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Tag size={16} className={couponValid ? 'text-green-600' : 'text-yellow-600'} />
                      <div>
                        <span className="text-sm font-medium text-gray-900">{couponCode}</span>
                        {!couponValid && <p className="text-xs text-yellow-600">{couponMessage}</p>}
                        {couponValid && <p className="text-xs text-green-600">{couponMessage}</p>}
                      </div>
                    </div>
                    <button onClick={handleRemoveCoupon} className="text-xs text-red-500 hover:text-red-600 font-medium">Remove</button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => { setCouponInput(e.target.value); setCouponError(''); }}
                      placeholder="Enter coupon code (try WELCOME20)"
                      className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 uppercase"
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    />
                    <button onClick={handleApplyCoupon} className="px-4 py-2.5 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors">
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <div className="flex items-center gap-1.5 text-xs text-red-500">
                      <AlertCircle size={12} /> {couponError}
                    </div>
                  )}
                  <p className="text-xs text-gray-400">Try: WELCOME20, SUMMER50, FLAT100, KIDSLOVE</p>
                </div>
              )}
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Discount</span>
                  <span className="font-medium text-green-600">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Shipping</span>
                <span className="font-medium">{shipping === 0 ? <span className="text-green-600">Free</span> : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax (5%)</span>
                <span className="font-medium">{formatPrice(tax)}</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-bold text-xl text-gray-900">{formatPrice(total)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                if (!isAuthenticated) {
                  toast.info('Please login to continue');
                  navigate('/login?redirect=/checkout');
                } else {
                  navigate('/checkout');
                }
              }}
              className="w-full py-3.5 bg-pink-500 text-white font-semibold rounded-xl hover:bg-pink-600 transition-colors shadow-lg"
            >
              Proceed to Checkout
            </button>

            <p className="text-xs text-gray-400 text-center mt-3">Free shipping on orders above ₹999</p>
          </div>
        </div>
      </div>
    </div>
  );
}
