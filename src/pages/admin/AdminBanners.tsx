import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { useAdminBannerStore } from '@/stores/adminStore';
import ImageUploader from '@/components/ImageUploader';
import { toast } from 'sonner';

export default function AdminBanners() {
  const banners = useAdminBannerStore((s) => s.banners);
  const addBanner = useAdminBannerStore((s) => s.addBanner);
  const updateBanner = useAdminBannerStore((s) => s.updateBanner);
  const deleteBanner = useAdminBannerStore((s) => s.deleteBanner);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState('');
  const [formData, setFormData] = useState({ title: '', subtitle: '', link: '', position: 'hero' as 'hero' | 'promo' | 'category', sortOrder: 1, isActive: true });
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);

  const resetForm = () => {
    setFormData({ title: '', subtitle: '', link: '', position: 'hero', sortOrder: 1, isActive: true });
    setUploadedImages([]);
    setEditingId('');
  };

  const openAdd = () => { setModalMode('add'); resetForm(); setShowModal(true); };
  const openEdit = (b: typeof banners[0]) => {
    setModalMode('edit');
    setEditingId(b.id);
    setFormData({ title: b.title, subtitle: b.subtitle, link: b.link, position: b.position, sortOrder: b.sortOrder, isActive: b.isActive });
    setUploadedImages(b.image ? [b.image] : []);
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.title || !formData.link) {
      toast.error('Title and link are required');
      return;
    }
    const image = uploadedImages[0] || 'https://images.unsplash.com/photo-1519238263496-6362d74c1123?w=1400&h=600&fit=crop';
    if (modalMode === 'add') {
      addBanner({ ...formData, image });
      toast.success('Banner added!');
    } else {
      updateBanner(editingId, { ...formData, image });
      toast.success('Banner updated!');
    }
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this banner?')) {
      deleteBanner(id);
      toast.success('Banner deleted!');
    }
  };

  const heroBanners = banners.filter((b) => b.position === 'hero');
  const promoBanners = banners.filter((b) => b.position === 'promo');

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banners</h1>
          <p className="text-sm text-gray-500">Manage homepage banners and promotions ({banners.length} total)</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">
          <Plus size={16} /> Add Banner
        </button>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Hero Banners</h2>
        <div className="space-y-4">
          {heroBanners.map((banner, i) => (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
            >
              <div className="relative h-48 sm:h-56 overflow-hidden">
                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent flex items-center">
                  <div className="p-6 sm:p-8">
                    <h3 className="text-xl sm:text-2xl font-bold text-white">{banner.title}</h3>
                    <p className="text-white/90 text-sm mt-1">{banner.subtitle}</p>
                    <p className="text-white/70 text-xs mt-2">Link: {banner.link}</p>
                  </div>
                </div>
                <div className="absolute top-3 right-3 flex gap-1">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${banner.isActive ? 'bg-green-500 text-white' : 'bg-gray-500 text-white'}`}>
                    {banner.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span>Order: {banner.sortOrder}</span>
                  <span>Position: {banner.position}</span>
                </div>
                <div className="flex gap-1">
                  <Link to={banner.link} target="_blank" className="p-1.5 text-gray-400 hover:text-blue-500 rounded-lg hover:bg-blue-50"><Eye size={14} /></Link>
                  <button onClick={() => openEdit(banner)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(banner.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 size={14} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Promotional Banners</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {promoBanners.map((banner, i) => (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
            >
              <div className="relative h-36 overflow-hidden">
                <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 flex items-end">
                  <div className="p-4">
                    <h3 className="font-bold text-white">{banner.title}</h3>
                    <p className="text-white/80 text-xs">{banner.subtitle}</p>
                  </div>
                </div>
              </div>
              <div className="p-3 flex items-center justify-between">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${banner.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {banner.isActive ? 'Active' : 'Inactive'}
                </span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(banner)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(banner.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 size={14} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{modalMode === 'add' ? 'Add Banner' : 'Edit Banner'}</h3>
            <div className="space-y-4">
              <ImageUploader
                images={uploadedImages}
                onChange={setUploadedImages}
                maxImages={1}
                label="Banner Image"
              />
              <input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Banner Title *" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <input value={formData.subtitle} onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })} placeholder="Subtitle" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <input value={formData.link} onChange={(e) => setFormData({ ...formData, link: e.target.value })} placeholder="Link URL * (e.g. /shop)" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <select value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value as 'hero' | 'promo' | 'category' })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white">
                <option value="hero">Hero</option>
                <option value="promo">Promotional</option>
                <option value="category">Category</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} className="accent-pink-500" /> Active
              </label>
              <div className="flex gap-2">
                <button onClick={handleSave} className="flex-1 py-2.5 bg-pink-500 text-white font-medium rounded-xl hover:bg-pink-600">Save</button>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-gray-200 font-medium rounded-xl hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
