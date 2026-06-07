import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, X, ChevronDown, Star, ShoppingBag, Heart, Grid3X3, LayoutList } from 'lucide-react';
import { useProducts, useCategories } from '@/hooks/useStoreData';
import { ageGroups } from '@/data/seed';
import { useCartStore, useWishlistStore, useFilterStore } from '@/stores';
import { formatPrice, calculateDiscountPercentage, truncate } from '@/lib/utils';
import { toast } from 'sonner';
import type { Product, FilterState } from '@/types';

function ProductCard({ product, viewMode }: { product: Product; viewMode: 'grid' | 'list' }) {
  const { addItem } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();
  const inWishlist = isInWishlist(product.id);
  const discount = product.salePrice ? calculateDiscountPercentage(product.price, product.salePrice) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({ productId: product.id, quantity: 1, size: product.sizes[0], color: product.colors[0].name });
    toast.success('Added to cart!');
  };

  if (viewMode === 'list') {
    return (
      <motion.div layout className="group bg-white rounded-2xl border border-gray-100 hover:shadow-lg transition-all overflow-hidden">
        <Link to={`/product/${product.slug}`} className="flex flex-col sm:flex-row">
          <div className="relative w-full sm:w-48 h-48 sm:h-auto flex-shrink-0 overflow-hidden bg-gray-100">
            <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
            {discount > 0 && <span className="absolute top-2 left-2 bg-pink-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>}
          </div>
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div>
              <p className="text-xs text-gray-400 mb-1">{product.brand}</p>
              <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-pink-600 transition-colors">{product.name}</h3>
              <p className="text-sm text-gray-500 mb-2 line-clamp-2">{truncate(product.description, 100)}</p>
              <div className="flex items-center gap-1 mb-2">
                <Star size={12} className="text-yellow-400 fill-yellow-400" />
                <span className="text-xs text-gray-600">{product.rating} ({product.reviewCount})</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-900">{formatPrice(product.salePrice || product.price)}</span>
                {product.salePrice && <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>}
              </div>
              <div className="flex gap-2">
                <button onClick={handleAddToCart} className="px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600 transition-colors flex items-center gap-2">
                  <ShoppingBag size={14} /> Add
                </button>
                <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleItem(product.id); toast.success(inWishlist ? 'Removed' : 'Added!'); }} className={`w-9 h-9 rounded-xl flex items-center justify-center border ${inWishlist ? 'bg-pink-500 text-white border-pink-500' : 'text-gray-400 border-gray-200 hover:text-pink-500'}`}>
                  <Heart size={14} fill={inWishlist ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div layout whileHover={{ y: -4 }} className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-xl transition-all">
      <Link to={`/product/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
          <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
          {discount > 0 && <span className="absolute top-3 left-3 bg-pink-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{discount}% OFF</span>}
          <div className="absolute bottom-4 left-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
            <button onClick={handleAddToCart} className="flex-1 flex items-center justify-center gap-2 bg-white text-gray-900 py-2.5 rounded-xl text-sm font-medium hover:bg-pink-500 hover:text-white transition-colors shadow-lg">
              <ShoppingBag size={16} /> Add to Cart
            </button>
          </div>
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleItem(product.id); toast.success(inWishlist ? 'Removed from wishlist' : 'Added to wishlist!'); }} className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-colors ${inWishlist ? 'bg-pink-500 text-white' : 'bg-white text-gray-600 hover:text-pink-500'}`}>
            <Heart size={16} fill={inWishlist ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="p-4">
          <p className="text-xs text-gray-400 mb-1">{product.brand}</p>
          <h3 className="text-sm font-semibold text-gray-900 mb-1 group-hover:text-pink-600 transition-colors">{truncate(product.name, 40)}</h3>
          <div className="flex items-center gap-1 mb-2">
            <Star size={12} className="text-yellow-400 fill-yellow-400" />
            <span className="text-xs text-gray-600">{product.rating}</span>
            <span className="text-xs text-gray-400">({product.reviewCount})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{formatPrice(product.salePrice || product.price)}</span>
            {product.salePrice && <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Shop() {
  const [searchParams] = useSearchParams();
  const { slug } = useParams();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { filters, setFilters, resetFilters } = useFilterStore();

  const products = useProducts();
  const categories = useCategories();

  const categorySlug = slug || searchParams.get('category') || '';
  const searchQuery = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort') as FilterState['sortBy'] || 'popularity';

  useEffect(() => {
    if (sortParam && sortParam !== filters.sortBy) {
      setFilters({ sortBy: sortParam });
    }
  }, [sortParam]);

  const category = categories.find((c) => c.slug === categorySlug);

  const allColors = useMemo(() => {
    const colorSet = new Set<string>();
    products.forEach((p) => p.colors.forEach((c) => colorSet.add(c.name)));
    return Array.from(colorSet);
  }, [products]);

  const allSizes = useMemo(() => {
    const sizeSet = new Set<string>();
    products.forEach((p) => p.sizes.forEach((s) => sizeSet.add(s)));
    return Array.from(sizeSet);
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category) {
      result = result.filter((p) => p.categoryId === category.id);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    if (filters.categories.length > 0) {
      const catIds = categories.filter((c) => filters.categories.includes(c.slug)).map((c) => c.id);
      result = result.filter((p) => catIds.includes(p.categoryId));
    }

    if (filters.ageGroups.length > 0) {
      result = result.filter((p) => filters.ageGroups.includes(p.ageGroup));
    }

    if (filters.colors.length > 0) {
      result = result.filter((p) => p.colors.some((c) => filters.colors.includes(c.name)));
    }

    if (filters.sizes.length > 0) {
      result = result.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));
    }

    result = result.filter((p) => {
      const price = p.salePrice || p.price;
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    switch (filters.sortBy) {
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'price-low':
        result.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
        break;
      case 'price-high':
        result.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
        break;
      case 'discount':
        result.sort((a, b) => {
          const da = a.salePrice ? calculateDiscountPercentage(a.price, a.salePrice) : 0;
          const db = b.salePrice ? calculateDiscountPercentage(b.price, b.salePrice) : 0;
          return db - da;
        });
        break;
      case 'best-selling':
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [category, searchQuery, filters, products, categories]);

  const toggleFilter = (type: 'categories' | 'ageGroups' | 'colors' | 'sizes', value: string) => {
    const current = filters[type];
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    setFilters({ [type]: updated } as Partial<FilterState>);
  };

  const FilterSection = ({ title, options, type }: { title: string; options: string[]; type: 'categories' | 'ageGroups' | 'colors' | 'sizes' }) => (
    <div className="mb-6">
      <h4 className="font-semibold text-gray-900 mb-3">{title}</h4>
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {options.map((opt) => {
          const selected = filters[type].includes(opt);
          return (
            <label key={opt} className="flex items-center gap-2 cursor-pointer group">
              <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${selected ? 'bg-pink-500 border-pink-500' : 'border-gray-300 group-hover:border-pink-400'}`}>
                {selected && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
              </div>
              <input type="checkbox" className="hidden" checked={selected} onChange={() => toggleFilter(type, opt)} />
              <span className={`text-sm ${selected ? 'text-pink-600 font-medium' : 'text-gray-600'}`}>{opt}</span>
            </label>
          );
        })}
      </div>
    </div>
  );

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-900">Filters</h3>
        <button onClick={resetFilters} className="text-sm text-pink-600 hover:text-pink-700">Reset</button>
      </div>
      <FilterSection title="Categories" options={categories.filter((c) => c.isActive).map((c) => c.slug)} type="categories" />
      <FilterSection title="Age Group" options={ageGroups} type="ageGroups" />
      <FilterSection title="Colors" options={allColors} type="colors" />
      <FilterSection title="Sizes" options={allSizes} type="sizes" />
      <div>
        <h4 className="font-semibold text-gray-900 mb-3">Price Range</h4>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="number"
            value={filters.priceRange[0]}
            onChange={(e) => setFilters({ priceRange: [Number(e.target.value), filters.priceRange[1]] })}
            className="w-20 px-2 py-1 border border-gray-200 rounded text-sm"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            value={filters.priceRange[1]}
            onChange={(e) => setFilters({ priceRange: [filters.priceRange[0], Number(e.target.value)] })}
            className="w-20 px-2 py-1 border border-gray-200 rounded text-sm"
          />
        </div>
        <input
          type="range"
          min="0"
          max="5000"
          value={filters.priceRange[1]}
          onChange={(e) => setFilters({ priceRange: [filters.priceRange[0], Number(e.target.value)] })}
          className="w-full accent-pink-500"
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb & Title */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
          <Link to="/" className="hover:text-pink-600">Home</Link>
          <span>/</span>
          <span className="text-gray-900">{category ? category.name : searchQuery ? `Search: "${searchQuery}"` : 'Shop'}</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">
          {category ? category.name : searchQuery ? `Search Results` : 'All Products'}
        </h1>
        <p className="text-gray-500 mt-1">{filteredProducts.length} products found</p>
      </div>

      <div className="flex gap-8">
        {/* Desktop Filters */}
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-28 bg-white rounded-2xl border border-gray-100 p-6">
            <FilterSidebar />
          </div>
        </aside>

        {/* Products */}
        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm font-medium"
            >
              <Filter size={16} /> Filters
            </button>
            <div className="flex items-center gap-4 ml-auto">
              <div className="relative">
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters({ sortBy: e.target.value as FilterState['sortBy'] })}
                  className="appearance-none bg-white border border-gray-200 rounded-xl px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                >
                  <option value="popularity">Popularity</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="discount">Discount</option>
                  <option value="best-selling">Best Selling</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              <div className="hidden sm:flex border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setViewMode('grid')} className={`p-2 ${viewMode === 'grid' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                  <Grid3X3 size={16} />
                </button>
                <button onClick={() => setViewMode('list')} className={`p-2 ${viewMode === 'list' ? 'bg-pink-500 text-white' : 'text-gray-400 hover:text-gray-600'}`}>
                  <LayoutList size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredProducts.length > 0 ? (
            <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6' : 'space-y-4'}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} viewMode={viewMode} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No products found</p>
              <button onClick={resetFilters} className="mt-4 text-pink-600 font-medium hover:underline">Clear all filters</button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileFilters(false)} />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            className="absolute left-0 top-0 bottom-0 w-80 bg-white overflow-y-auto p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-gray-900">Filters</h3>
              <button onClick={() => setShowMobileFilters(false)}><X size={20} /></button>
            </div>
            <FilterSidebar />
          </motion.div>
        </div>
      )}
    </div>
  );
}
