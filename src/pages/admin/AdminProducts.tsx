import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Star, ImageOff } from 'lucide-react';
import { useAdminProductStore } from '@/stores/adminStore';
import { useCategories } from '@/hooks/useStoreData';
import ImageUploader from '@/components/ImageUploader';
import { formatPrice, calculateDiscountPercentage, truncate, generateId } from '@/lib/utils';
import { toast } from 'sonner';
import type { ProductImage } from '@/types';

export default function AdminProducts() {
  const products = useAdminProductStore((s) => s.products);
  const addProduct = useAdminProductStore((s) => s.addProduct);
  const updateProduct = useAdminProductStore((s) => s.updateProduct);
  const deleteProduct = useAdminProductStore((s) => s.deleteProduct);
  const categories = useCategories();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: '', slug: '', sku: '', categoryId: '', brand: 'Chunmun',
    description: '', price: 0, salePrice: 0, stockQuantity: 0,
    sizes: '', colors: '', ageGroup: '', weight: '',
    isFeatured: false, isBestSeller: false, isNewArrival: false,
  });

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || p.categoryId === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const resetForm = () => {
    setFormData({
      name: '', slug: '', sku: '', categoryId: '', brand: 'Chunmun',
      description: '', price: 0, salePrice: 0, stockQuantity: 0,
      sizes: '', colors: '', ageGroup: '', weight: '',
      isFeatured: false, isBestSeller: false, isNewArrival: false,
    });
    setUploadedImages([]);
    setEditingId('');
  };

  const openAddModal = () => {
    setModalMode('add');
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (product: typeof products[0]) => {
    setModalMode('edit');
    setEditingId(product.id);
    setFormData({
      name: product.name, slug: product.slug, sku: product.sku,
      categoryId: product.categoryId, brand: product.brand,
      description: product.description, price: product.price,
      salePrice: product.salePrice || 0, stockQuantity: product.stockQuantity,
      sizes: product.sizes.join(','), colors: product.colors.map((c) => c.name).join(','),
      ageGroup: product.ageGroup, weight: product.weight,
      isFeatured: product.isFeatured, isBestSeller: product.isBestSeller, isNewArrival: product.isNewArrival,
    });
    setUploadedImages(product.images.map((img) => img.url));
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.sku || !formData.categoryId) {
      toast.error('Please fill required fields: Name, SKU, Category');
      return;
    }

    const images: ProductImage[] = uploadedImages.length > 0
      ? uploadedImages.map((url, i) => ({ id: `img-${generateId()}-${i}`, url, alt: formData.name, isFeatured: i === 0 }))
      : [{ id: `img-${generateId()}`, url: 'https://images.unsplash.com/photo-1519238263496-6362d74c1123?w=600&h=800&fit=crop', alt: formData.name, isFeatured: true }];

    const productData = {
      name: formData.name,
      slug: formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-'),
      sku: formData.sku,
      categoryId: formData.categoryId,
      brand: formData.brand,
      description: formData.description,
      specifications: { Material: 'Cotton', Fit: 'Regular', Care: 'Machine Wash' },
      images,
      price: Number(formData.price),
      salePrice: Number(formData.salePrice) || undefined,
      stockQuantity: Number(formData.stockQuantity),
      sizes: formData.sizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: formData.colors.split(',').map((c) => ({ name: c.trim(), code: '#ec4899' })).filter((c) => c.name),
      ageGroup: formData.ageGroup || '2-7 Years',
      weight: formData.weight || '200g',
      tags: [],
      isFeatured: formData.isFeatured,
      isBestSeller: formData.isBestSeller,
      isNewArrival: formData.isNewArrival,
      rating: 4.5,
      reviewCount: 0,
    };

    if (modalMode === 'add') {
      addProduct(productData as Parameters<typeof addProduct>[0]);
      toast.success('Product added successfully!');
    } else {
      updateProduct(editingId, productData);
      toast.success('Product updated successfully!');
    }
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      deleteProduct(id);
      toast.success('Product deleted!');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-500">Manage your product catalog ({products.length} total)</p>
        </div>
        <button onClick={openAddModal} className="flex items-center justify-center gap-2 px-5 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600 transition-colors">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or SKU..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Product</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">SKU</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Price</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Stock</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Rating</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((product, i) => {
                const discount = product.salePrice ? calculateDiscountPercentage(product.price, product.salePrice) : 0;
                return (
                  <motion.tr
                    key={product.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.images[0]?.url} alt={product.name} className="w-10 h-10 rounded-lg object-cover bg-gray-100" />
                        <div className="min-w-0">
                          <Link to={`/product/${product.slug}`} target="_blank" className="text-sm font-medium text-gray-900 hover:text-pink-600 transition-colors truncate block max-w-[200px]">
                            {truncate(product.name, 35)}
                          </Link>
                          <div className="flex gap-1 mt-0.5">
                            {product.isFeatured && <span className="text-[10px] bg-pink-100 text-pink-600 px-1.5 py-0.5 rounded font-medium">Featured</span>}
                            {product.isNewArrival && <span className="text-[10px] bg-sky-100 text-sky-600 px-1.5 py-0.5 rounded font-medium">New</span>}
                            {product.isBestSeller && <span className="text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded font-medium">Best</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 font-mono">{product.sku}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm">
                        <span className="font-semibold">{formatPrice(product.salePrice || product.price)}</span>
                        {product.salePrice && <span className="text-xs text-gray-400 line-through ml-1">{formatPrice(product.price)}</span>}
                        {discount > 0 && <span className="text-xs text-green-600 ml-1">-{discount}%</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-medium ${product.stockQuantity < 20 ? 'text-red-600' : 'text-gray-900'}`}>{product.stockQuantity}</span>
                        {product.stockQuantity < 20 && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">Low</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                        <span className="text-sm">{product.rating}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${product.stockQuantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {product.stockQuantity > 0 ? 'Active' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEditModal(product)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50 transition-colors" title="Edit">
                          <Edit2 size={14} />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <ImageOff size={32} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500">No products found</p>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">{modalMode === 'add' ? 'Add New Product' : 'Edit Product'}</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1 text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <div className="space-y-4">
              {/* Image Upload */}
              <ImageUploader
                images={uploadedImages}
                onChange={setUploadedImages}
                maxImages={5}
                label="Product Images"
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Product Name *</label>
                  <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Enter product name" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">SKU *</label>
                  <input value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} placeholder="CF-XXX-001" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Category *</label>
                  <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white">
                    <option value="">Select Category</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Slug</label>
                  <input value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="product-slug" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Price *</label>
                  <input type="number" value={formData.price || ''} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} placeholder="0" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Sale Price</label>
                  <input type="number" value={formData.salePrice || ''} onChange={(e) => setFormData({ ...formData, salePrice: Number(e.target.value) })} placeholder="0" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Stock Quantity *</label>
                  <input type="number" value={formData.stockQuantity || ''} onChange={(e) => setFormData({ ...formData, stockQuantity: Number(e.target.value) })} placeholder="0" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Age Group</label>
                  <input value={formData.ageGroup} onChange={(e) => setFormData({ ...formData, ageGroup: e.target.value })} placeholder="e.g. 2-7 Years" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Sizes (comma separated)</label>
                  <input value={formData.sizes} onChange={(e) => setFormData({ ...formData, sizes: e.target.value })} placeholder="2-3Y, 3-4Y, 4-5Y" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Colors (comma separated)</label>
                  <input value={formData.colors} onChange={(e) => setFormData({ ...formData, colors: e.target.value })} placeholder="Pink, Blue, Yellow" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} placeholder="Product description..." className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={formData.isFeatured} onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })} className="accent-pink-500" /> Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={formData.isNewArrival} onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })} className="accent-pink-500" /> New Arrival
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={formData.isBestSeller} onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })} className="accent-pink-500" /> Best Seller
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="flex-1 py-2.5 bg-pink-500 text-white font-medium rounded-xl hover:bg-pink-600">
                  {modalMode === 'add' ? 'Add Product' : 'Save Changes'}
                </button>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-gray-200 font-medium rounded-xl hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
