import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit2, Trash2, Tag, Copy, Check } from 'lucide-react';
import { useAdminCouponStore } from '@/stores/adminStore';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminCoupons() {
  const coupons = useAdminCouponStore((s) => s.coupons);
  const addCoupon = useAdminCouponStore((s) => s.addCoupon);
  const updateCoupon = useAdminCouponStore((s) => s.updateCoupon);
  const deleteCoupon = useAdminCouponStore((s) => s.deleteCoupon);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  const [formData, setFormData] = useState({
    code: '', discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 0, minOrderAmount: 0, maxDiscount: 0,
    expiryDate: '', usageLimit: 0, isActive: true,
  });

  const resetForm = () => {
    setFormData({ code: '', discountType: 'percentage', discountValue: 0, minOrderAmount: 0, maxDiscount: 0, expiryDate: '', usageLimit: 0, isActive: true });
    setEditingId('');
  };

  const openAdd = () => { setModalMode('add'); resetForm(); setShowModal(true); };
  const openEdit = (c: typeof coupons[0]) => {
    setModalMode('edit');
    setEditingId(c.id);
    setFormData({
      code: c.code, discountType: c.discountType, discountValue: c.discountValue,
      minOrderAmount: c.minOrderAmount, maxDiscount: c.maxDiscount || 0,
      expiryDate: c.expiryDate.split('T')[0], usageLimit: c.usageLimit || 0, isActive: c.isActive,
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.code || !formData.discountValue || !formData.expiryDate) {
      toast.error('Please fill all required fields');
      return;
    }
    const data = {
      ...formData,
      maxDiscount: formData.maxDiscount || undefined,
      usageLimit: formData.usageLimit || undefined,
    };
    if (modalMode === 'add') {
      addCoupon(data);
      toast.success('Coupon added!');
    } else {
      updateCoupon(editingId, data);
      toast.success('Coupon updated!');
    }
    setShowModal(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this coupon?')) {
      deleteCoupon(id);
      toast.success('Coupon deleted!');
    }
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    toast.success('Coupon code copied!');
    setTimeout(() => setCopiedCode(''), 2000);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Coupons</h1>
          <p className="text-sm text-gray-500">Manage discount coupons and promotions ({coupons.length} total)</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600">
          <Plus size={16} /> Add Coupon
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((coupon, i) => (
          <motion.div
            key={coupon.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`bg-white rounded-2xl border-2 p-5 ${coupon.isActive ? 'border-gray-100' : 'border-gray-200 opacity-70'}`}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Tag size={16} className="text-pink-500" />
                <span className="text-lg font-bold text-pink-600 tracking-wider">{coupon.code}</span>
              </div>
              <button onClick={() => handleCopy(coupon.code)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50">
                {copiedCode === coupon.code ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              </button>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Discount</span>
                <span className="text-sm font-bold text-gray-900">
                  {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : formatPrice(coupon.discountValue)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Min Order</span>
                <span className="text-sm font-medium text-gray-900">{formatPrice(coupon.minOrderAmount)}</span>
              </div>
              {coupon.maxDiscount && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">Max Discount</span>
                  <span className="text-sm font-medium text-gray-900">{formatPrice(coupon.maxDiscount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Usage</span>
                <span className="text-sm font-medium text-gray-900">{coupon.usageCount} / {coupon.usageLimit || 'Unlimited'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Expires</span>
                <span className="text-sm font-medium text-gray-900">{formatDate(coupon.expiryDate)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${coupon.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                {coupon.isActive ? 'Active' : 'Inactive'}
              </span>
              <div className="flex gap-1">
                <button onClick={() => openEdit(coupon)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50"><Edit2 size={14} /></button>
                <button onClick={() => handleDelete(coupon.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50"><Trash2 size={14} /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold text-gray-900 mb-4">{modalMode === 'add' ? 'Add Coupon' : 'Edit Coupon'}</h3>
            <div className="space-y-3">
              <input value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} placeholder="Coupon Code *" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <div className="grid grid-cols-2 gap-3">
                <select value={formData.discountType} onChange={(e) => setFormData({ ...formData, discountType: e.target.value as 'percentage' | 'fixed' })} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white">
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed Amount</option>
                </select>
                <input type="number" value={formData.discountValue || ''} onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })} placeholder="Value *" className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              </div>
              <input type="number" value={formData.minOrderAmount || ''} onChange={(e) => setFormData({ ...formData, minOrderAmount: Number(e.target.value) })} placeholder="Min Order Amount *" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <input type="number" value={formData.maxDiscount || ''} onChange={(e) => setFormData({ ...formData, maxDiscount: Number(e.target.value) })} placeholder="Max Discount (optional)" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <input type="date" value={formData.expiryDate} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <input type="number" value={formData.usageLimit || ''} onChange={(e) => setFormData({ ...formData, usageLimit: Number(e.target.value) })} placeholder="Usage Limit (0 = unlimited)" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} className="accent-pink-500" /> Active
              </label>
              <div className="flex gap-2 pt-2">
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
