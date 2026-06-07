import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingBag, Heart, Share2, Truck, RotateCcw, ShieldCheck, Minus, Plus, X, Maximize2, Send } from 'lucide-react';
import { useProducts, useReviews, useCategories } from '@/hooks/useStoreData';
import { useCartStore, useWishlistStore, useRecentlyViewedStore, useAuthStore } from '@/stores';
import { useAdminReviewStore } from '@/stores/adminStore';
import { formatPrice, calculateDiscountPercentage, truncate } from '@/lib/utils';
import Breadcrumb from '@/components/Breadcrumb';
import { toast } from 'sonner';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const products = useProducts();
  const allReviews = useReviews();
  const categories = useCategories();
  const addReview = useAdminReviewStore((s) => s.addReview);
  const product = products.find((p) => p.slug === slug);
  const { addItem } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();
  const { addProduct, productIds: recentlyViewed } = useRecentlyViewedStore();
  const { isAuthenticated, user } = useAuthStore();

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');
  const [showZoom, setShowZoom] = useState(false);

  // Review form
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    if (product) {
      addProduct(product.id);
      setSelectedSize(product.sizes[0]);
      setSelectedColor(product.colors[0].name);
      setSelectedImage(0);
      setQuantity(1);
      window.scrollTo(0, 0);
    }
  }, [product, slug]);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
        <p className="text-gray-500 mb-6">The product you are looking for does not exist.</p>
        <Link to="/shop" className="px-6 py-3 bg-pink-500 text-white rounded-full font-medium hover:bg-pink-600">Browse Products</Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === product.categoryId);
  const discount = product.salePrice ? calculateDiscountPercentage(product.price, product.salePrice) : 0;
  const productReviews = allReviews.filter((r) => r.productId === product.id && r.isApproved);
  const relatedProducts = products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4);
  const recentlyViewedProducts = recentlyViewed.filter((id) => id !== product.id).slice(0, 4).map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const isLowStock = product.stockQuantity > 0 && product.stockQuantity <= 10;

  const handleAddToCart = () => {
    addItem({ productId: product.id, quantity, size: selectedSize, color: selectedColor });
    toast.success('Added to cart!');
  };
  const handleBuyNow = () => {
    addItem({ productId: product.id, quantity, size: selectedSize, color: selectedColor });
    navigate('/checkout');
  };
  const inWishlist = isInWishlist(product.id);

  const handleSubmitReview = () => {
    if (!reviewComment.trim()) { toast.error('Please write a review'); return; }
    addReview({
      productId: product.id,
      userId: user?.id || 'anonymous',
      userName: user?.name || 'Anonymous',
      userAvatar: user?.avatar || '',
      rating: reviewRating,
      comment: reviewComment,
      isApproved: false,
      createdAt: new Date().toISOString(),
    });
    toast.success('Review submitted and pending approval!');
    setShowReviewForm(false);
    setReviewComment('');
    setReviewRating(5);
  };

  const breadcrumbItems = [
    { label: 'Shop', to: '/shop' },
    ...(category ? [{ label: category.name, to: `/category/${category.slug}` }] : []),
    { label: product.name },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Breadcrumb items={breadcrumbItems} />

      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
        <div>
          <div className="relative aspect-[4/5] bg-gray-100 rounded-2xl overflow-hidden mb-4 group cursor-zoom-in" onClick={() => setShowZoom(true)}>
            <img src={product.images[selectedImage]?.url || product.images[0].url} alt={product.name} className="w-full h-full object-cover" />
            {discount > 0 && <span className="absolute top-4 left-4 bg-pink-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">{discount}% OFF</span>}
            <button className="absolute top-4 right-4 w-10 h-10 bg-white/80 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Maximize2 size={18} className="text-gray-700" />
            </button>
            {product.stockQuantity === 0 && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <span className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm">Out of Stock</span>
              </div>
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button key={img.id} onClick={() => setSelectedImage(i)}
                className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-colors ${i === selectedImage ? 'border-pink-500' : 'border-transparent'}`}>
                <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm text-pink-600 font-medium mb-2">{product.brand}</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.name}</h1>
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={16} className={i < Math.floor(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
              ))}
            </div>
            <span className="text-sm text-gray-600">{product.rating} ({product.reviewCount} reviews)</span>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.salePrice || product.price)}</span>
            {product.salePrice && <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>}
            {discount > 0 && <span className="bg-green-100 text-green-700 text-sm font-bold px-2.5 py-1 rounded-full">{discount}% off</span>}
          </div>
          {isLowStock && <p className="text-sm text-orange-600 font-medium mb-2">Only {product.stockQuantity} left in stock — hurry!</p>}
          {product.stockQuantity === 0 && <p className="text-sm text-red-600 font-medium mb-2">Currently out of stock</p>}
          <p className="text-gray-600 mb-6 leading-relaxed">{product.description}</p>

          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Color: <span className="font-normal text-gray-600">{selectedColor}</span></h3>
            <div className="flex gap-2">
              {product.colors.map((color) => (
                <button key={color.name} onClick={() => setSelectedColor(color.name)}
                  className={`w-10 h-10 rounded-full border-2 transition-all ${selectedColor === color.name ? 'border-pink-500 scale-110 shadow-md' : 'border-gray-200'}`}
                  style={{ backgroundColor: color.code }} title={color.name} />
              ))}
            </div>
          </div>
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Size: <span className="font-normal text-gray-600">{selectedSize}</span></h3>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <button key={size} onClick={() => setSelectedSize(size)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium border transition-colors ${selectedSize === size ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200 hover:border-pink-400'}`}>{size}</button>
              ))}
            </div>
          </div>
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quantity</h3>
            <div className="flex items-center gap-3">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-pink-400"><Minus size={16} /></button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))} className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-pink-400"><Plus size={16} /></button>
              <span className="text-sm text-gray-500 ml-2">{product.stockQuantity} available</span>
            </div>
          </div>
          <div className="flex gap-3 mb-8">
            <button onClick={handleAddToCart} disabled={product.stockQuantity === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-pink-500 text-white py-3.5 rounded-xl font-semibold hover:bg-pink-600 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
              <ShoppingBag size={18} /> Add to Cart
            </button>
            <button onClick={handleBuyNow} disabled={product.stockQuantity === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white py-3.5 rounded-xl font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Buy Now
            </button>
          </div>
          <div className="flex gap-3 mb-8">
            <button onClick={() => { toggleItem(product.id); toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist!'); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${inWishlist ? 'bg-pink-50 border-pink-200 text-pink-600' : 'border-gray-200 text-gray-600 hover:border-pink-400'}`}>
              <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} /> {inWishlist ? 'Saved' : 'Wishlist'}
            </button>
            <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-pink-400 transition-colors">
              <Share2 size={16} /> Share
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-xl">
            {[{ icon: Truck, text: 'Free Shipping' }, { icon: RotateCcw, text: '30 Days Return' }, { icon: ShieldCheck, text: 'Secure Payment' }].map((badge) => (
              <div key={badge.text} className="text-center">
                <badge.icon size={20} className="mx-auto text-pink-500 mb-1" />
                <p className="text-xs text-gray-600">{badge.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Image Zoom Modal */}
      {showZoom && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setShowZoom(false)}>
          <button onClick={() => setShowZoom(false)} className="absolute top-4 right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 text-white"><X size={24} /></button>
          <img src={product.images[selectedImage]?.url || product.images[0].url} alt={product.name} className="max-w-full max-h-[90vh] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {product.images.map((img, i) => (
              <button key={img.id} onClick={(e) => { e.stopPropagation(); setSelectedImage(i); }}
                className={`w-12 h-12 rounded-lg overflow-hidden border-2 ${i === selectedImage ? 'border-pink-500' : 'border-white/30'}`}>
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-16">
        <div className="flex border-b border-gray-200 mb-6">
          {(['description', 'specifications', 'reviews'] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize border-b-2 transition-colors ${activeTab === tab ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab} {tab === 'reviews' && `(${productReviews.length})`}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <div className="prose max-w-none">
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
            <div className="mt-4">
              <h4 className="font-semibold text-gray-900 mb-2">Key Features</h4>
              <ul className="list-disc list-inside text-gray-600 space-y-1">
                <li>Premium quality fabric for all-day comfort</li>
                <li>Designed specifically for {product.ageGroup.toLowerCase()}</li>
                <li>Easy to wash and maintain</li>
                <li>Safe and skin-friendly materials</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="bg-gray-50 rounded-xl overflow-hidden">
            <table className="w-full">
              <tbody>
                {Object.entries(product.specifications).map(([key, value]) => (
                  <tr key={key} className="border-b border-gray-100 last:border-0">
                    <td className="px-6 py-3 text-sm font-medium text-gray-700 w-1/3">{key}</td>
                    <td className="px-6 py-3 text-sm text-gray-600">{value}</td>
                  </tr>
                ))}
                <tr className="border-b border-gray-100"><td className="px-6 py-3 text-sm font-medium text-gray-700">Age Group</td><td className="px-6 py-3 text-sm text-gray-600">{product.ageGroup}</td></tr>
                <tr className="border-b border-gray-100"><td className="px-6 py-3 text-sm font-medium text-gray-700">Weight</td><td className="px-6 py-3 text-sm text-gray-600">{product.weight}</td></tr>
                <tr><td className="px-6 py-3 text-sm font-medium text-gray-700">SKU</td><td className="px-6 py-3 text-sm text-gray-600">{product.sku}</td></tr>
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            {productReviews.length > 0 ? (
              <div className="space-y-4">
                {productReviews.map((review) => (
                  <div key={review.id} className="bg-gray-50 rounded-xl p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <img src={review.userAvatar} alt={review.userName} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <h4 className="font-semibold text-gray-900 text-sm">{review.userName}</h4>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={12} className={i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm">{review.comment}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No reviews yet. Be the first to review!</p>
            )}

            {/* Write a Review */}
            {isAuthenticated ? (
              showReviewForm ? (
                <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Write a Review</h4>
                  <div className="flex items-center gap-1 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button key={star} onClick={() => setReviewRating(star)}>
                        <Star size={24} className={star <= reviewRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'} />
                      </button>
                    ))}
                    <span className="text-sm text-gray-500 ml-2">{reviewRating} / 5</span>
                  </div>
                  <textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)}
                    rows={3} placeholder="Share your experience with this product..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 mb-3" />
                  <div className="flex gap-2">
                    <button onClick={handleSubmitReview} className="flex items-center gap-2 px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">
                      <Send size={14} /> Submit Review
                    </button>
                    <button onClick={() => setShowReviewForm(false)} className="px-6 py-2.5 border border-gray-200 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setShowReviewForm(true)} className="mt-4 px-6 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600 transition-colors">
                  Write a Review
                </button>
              )
            ) : (
              <p className="mt-4 text-sm text-gray-500">
                <Link to="/login" className="text-pink-600 hover:underline">Login</Link> to write a review
              </p>
            )}
          </div>
        )}
      </div>

      {relatedProducts.length > 0 && (
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <Link key={p.id} to={`/product/${p.slug}`} className="group">
                <div className="aspect-[3/4] bg-gray-100 rounded-2xl overflow-hidden mb-3">
                  <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-pink-600 transition-colors">{truncate(p.name, 35)}</h3>
                <p className="text-sm font-bold text-gray-900 mt-1">{formatPrice(p.salePrice || p.price)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {recentlyViewedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recently Viewed</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewedProducts.map((p) => p && (
              <Link key={p.id} to={`/product/${p.slug}`} className="group">
                <div className="aspect-[3/4] bg-gray-100 rounded-2xl overflow-hidden mb-3">
                  <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 group-hover:text-pink-600 transition-colors">{truncate(p.name, 35)}</h3>
                <p className="text-sm font-bold text-gray-900 mt-1">{formatPrice(p.salePrice || p.price)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
