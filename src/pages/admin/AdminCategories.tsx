import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import { useAdminCategoryStore } from '@/stores/adminStore';
import ImageUploader from '@/components/ImageUploader';
import { toast } from 'sonner';

export default function AdminCategories() {
  const categories = useAdminCategoryStore((s) => s.categories);
  const addCategory = useAdminCategoryStore((s) => s.addCategory);
  const updateCategory = useAdminCategoryStore((s) => s.updateCategory);
  const deleteCategory = useAdminCategoryStore((s) => s.deleteCategory);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState('');
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', sortOrder: 1, isActive: true });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const resetForm = () => {
    setFormData({ name: '', slug: '', description: '', sortOrder: 1, isActive: true });
    setUploadedImages([]);
    setEditingId('');
  };

  const openAdd = () => { setModalMode('add'); resetForm(); setShowModal(true); };
  const openEdit = (cat: typeof categories[0]) => {
    setModalMode('edit');
    setEditingId(cat.id);
    setFormData({ name: cat.name, slug: cat.slug, description: cat.description, sortOrder: cat.sortOrder, isActive: cat.isActive });
    setUploadedImages(cat.image ? [cat.image] : []);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.slug) {
      toast.error('Name and slug are required');
      return;
    }
    const image = uploadedImages[0] || 'https://images.unsplash.com/photo-1519238263496-6362d74c1123?w=400&h=400&fit=crop';
    if (modalMode === 'add') {
      addCategory({ ...formData, image, parentId: undefined });
      toast.success('Category added!');
    } else {
      updateCategory(editingId, { ...formData, image });
      toast.success('Category updated!');
    }
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      deleteCategory(id);
      toast.success('Category deleted!');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
          <p className="text-sm text-gray-500">Manage product categories ({categories.length} total)</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-gray-100 overflow-hidden group"
          >
            <div className="relative h-36 overflow-hidden">
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cat.isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                  {cat.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-900">{cat.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{cat.description}</p>
              <div className="flex items-center justify-between mt-3">
                <Link to={`/category/${cat.slug}`} target="_blank" className="text-xs text-pink-600 hover:text-pink-700 font-medium">
                  View on store
                </Link>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(cat)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(cat.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{modalMode === 'add' ? 'Add Category' : 'Edit Category'}</h3>
            <div className="space-y-4">
              <ImageUploader
                images={uploadedImages}
                onChange={setUploadedImages}
                maxImages={1}
                label="Category Image"
              />
              <input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Category Name *" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <input value={formData.slug} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="Slug *" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Description" rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} className="accent-pink-500" /> Active
              </label>
              <div className="flex gap-2">
                <button onClick={handleSave} className="flex-1 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">Save</button>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-gray-200 text-sm font-medium rounded-xl hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
