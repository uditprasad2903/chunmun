import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useWishlistStore, useCartStore } from '@/stores';
import { useProducts } from '@/hooks/useStoreData';
import { formatPrice, truncate } from '@/lib/utils';
import { toast } from 'sonner';

export default function WishlistPage() {
  const { items, toggleItem } = useWishlistStore();
  const { addItem } = useCartStore();
  const products = useProducts();

  const wishlistProducts = items.map((w) => products.find((p) => p.id === w.productId)).filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">My Wishlist</h1>
      {wishlistProducts.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {wishlistProducts.map((product) => product && (
            <div key={product.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden group">
              <Link to={`/product/${product.slug}`} className="block">
                <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
                  <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              </Link>
              <div className="p-4">
                <Link to={`/product/${product.slug}`} className="font-semibold text-gray-900 text-sm hover:text-pink-600 transition-colors">{truncate(product.name, 40)}</Link>
                <p className="text-lg font-bold text-gray-900 mt-1">{formatPrice(product.salePrice || product.price)}</p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => { addItem({ productId: product.id, quantity: 1, size: product.sizes[0], color: product.colors[0].name }); toast.success('Added to cart!'); }}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600"
                  >
                    <ShoppingBag size={14} /> Add to Cart
                  </button>
                  <button
                    onClick={() => { toggleItem(product.id); toast.success('Removed from wishlist'); }}
                    className="w-10 h-10 flex items-center justify-center border border-gray-200 rounded-xl text-gray-400 hover:text-red-500"
                  >
                    <Heart size={14} fill="currentColor" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Heart size={48} className="mx-auto text-gray-300 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Your Wishlist is Empty</h2>
          <p className="text-gray-500 mb-6">Save items you love to your wishlist.</p>
          <Link to="/shop" className="inline-flex items-center gap-2 px-8 py-3 bg-pink-500 text-white font-semibold rounded-full hover:bg-pink-600">
            Explore Products
          </Link>
        </div>
      )}
    </div>
  );
}
