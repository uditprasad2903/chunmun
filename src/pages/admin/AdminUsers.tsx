import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Edit2, Trash2, Search, UserCheck, UserX, Shield, Mail, Phone,
  Eye, EyeOff, CheckCircle, XCircle, Crown, Lock, ChevronDown, ChevronUp,
  LayoutDashboard, Package, ShoppingCart, Tag, Image, Star, Users, Settings
} from 'lucide-react';
import { useAdminUserStore, getFullPermissions, getEmptyPermissions } from '@/stores/adminUserStore';
import type { AdminUser, AdminPermissions } from '@/stores/adminUserStore';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';

interface PermissionModule {
  key: keyof AdminPermissions;
  label: string;
  icon: typeof LayoutDashboard;
  actions: { key: string; label: string }[];
}

const permissionModules: PermissionModule[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, actions: [{ key: 'view', label: 'View' }] },
  { key: 'products', label: 'Products', icon: Package, actions: [{ key: 'view', label: 'View' }, { key: 'add', label: 'Add' }, { key: 'edit', label: 'Edit' }, { key: 'delete', label: 'Delete' }] },
  { key: 'orders', label: 'Orders', icon: ShoppingCart, actions: [{ key: 'view', label: 'View' }, { key: 'update', label: 'Update Status' }, { key: 'delete', label: 'Delete' }] },
  { key: 'categories', label: 'Categories', icon: Tag, actions: [{ key: 'view', label: 'View' }, { key: 'add', label: 'Add' }, { key: 'edit', label: 'Edit' }, { key: 'delete', label: 'Delete' }] },
  { key: 'coupons', label: 'Coupons', icon: Tag, actions: [{ key: 'view', label: 'View' }, { key: 'add', label: 'Add' }, { key: 'edit', label: 'Edit' }, { key: 'delete', label: 'Delete' }] },
  { key: 'banners', label: 'Banners', icon: Image, actions: [{ key: 'view', label: 'View' }, { key: 'add', label: 'Add' }, { key: 'edit', label: 'Edit' }, { key: 'delete', label: 'Delete' }] },
  { key: 'reviews', label: 'Reviews', icon: Star, actions: [{ key: 'view', label: 'View' }, { key: 'moderate', label: 'Moderate' }, { key: 'delete', label: 'Delete' }] },
  { key: 'customers', label: 'Customers', icon: Users, actions: [{ key: 'view', label: 'View' }] },
  { key: 'admins', label: 'Admin Users', icon: Shield, actions: [{ key: 'view', label: 'View' }, { key: 'add', label: 'Add' }, { key: 'edit', label: 'Edit' }, { key: 'delete', label: 'Delete' }] },
  { key: 'settings', label: 'Settings', icon: Settings, actions: [{ key: 'view', label: 'View' }, { key: 'modify', label: 'Modify' }] },
];

type PermValue = AdminPermissions[keyof AdminPermissions];

function isBoolPerm(v: PermValue): v is boolean { return typeof v === 'boolean'; }

export default function AdminUsers() {
  const adminUsers = useAdminUserStore((s) => s.adminUsers);
  const addAdminUser = useAdminUserStore((s) => s.addAdminUser);
  const updateAdminUser = useAdminUserStore((s) => s.updateAdminUser);
  const deleteAdminUser = useAdminUserStore((s) => s.deleteAdminUser);
  const toggleActive = useAdminUserStore((s) => s.toggleActive);

  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});

  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', password: '',
    role: 'admin' as 'admin' | 'superadmin', isActive: true,
    permissions: getFullPermissions() as AdminPermissions,
  });

  const resetForm = () => {
    setFormData({ name: '', email: '', phone: '', password: '', role: 'admin', isActive: true, permissions: getFullPermissions() });
    setErrors({}); setEditingId(''); setExpandedModules({});
  };

  const openAdd = () => { setModalMode('add'); resetForm(); setShowModal(true); };
  const openEdit = (user: AdminUser) => {
    setModalMode('edit'); setEditingId(user.id);
    setFormData({ name: user.name, email: user.email, phone: user.phone, password: '', role: user.role, isActive: user.isActive, permissions: user.permissions || getFullPermissions() });
    setShowModal(true);
  };

  const handleRoleChange = (role: 'admin' | 'superadmin') => {
    setFormData({ ...formData, role, permissions: role === 'superadmin' ? getFullPermissions() : formData.permissions });
  };

  function getPerm(k: keyof AdminPermissions): PermValue { return formData.permissions[k]; }

  const isViewOn = (k: keyof AdminPermissions): boolean => {
    const v = getPerm(k);
    if (isBoolPerm(v)) return v;
    return v.view;
  };

  const isActionOn = (k: keyof AdminPermissions, a: string): boolean => {
    const v = getPerm(k);
    if (isBoolPerm(v)) return a === 'view' && v;
    return !!(v as unknown as Record<string, boolean>)[a];
  };

  const toggleModuleView = (k: keyof AdminPermissions) => {
    setFormData((prev) => {
      const perms = structuredClone(prev.permissions);
      const cur = perms[k];
      if (isBoolPerm(cur)) {
        (perms as unknown as Record<string, unknown>)[k] = !cur;
      } else {
        const obj = cur as unknown as Record<string, boolean>;
        if (obj.view) {
          for (const key of Object.keys(obj)) (obj as unknown as Record<string, boolean>)[key] = false;
        } else {
          obj.view = true;
        }
        (perms as unknown as Record<string, unknown>)[k] = obj;
      }
      return { ...prev, permissions: perms };
    });
  };

  const toggleAction = (k: keyof AdminPermissions, a: string) => {
    setFormData((prev) => {
      const perms = structuredClone(prev.permissions);
      const cur = perms[k];
      if (!isBoolPerm(cur)) {
        const obj = cur as unknown as Record<string, boolean>;
        (obj as unknown as Record<string, boolean>)[a] = !(obj as unknown as Record<string, boolean>)[a];
        if ((obj as unknown as Record<string, boolean>)[a] && a !== 'view') obj.view = true;
        if (a === 'view' && !obj.view) {
          for (const key of Object.keys(obj)) (obj as unknown as Record<string, boolean>)[key] = false;
        }
        (perms as unknown as Record<string, unknown>)[k] = obj;
      }
      return { ...prev, permissions: perms };
    });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.name.trim()) e.name = 'Name is required';
    if (!formData.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = 'Invalid email';
    if (modalMode === 'add') {
      if (!formData.password) e.password = 'Password is required';
      else if (formData.password.length < 6) e.password = 'Min 6 characters';
    }
    if (adminUsers.find((u) => u.email.toLowerCase() === formData.email.toLowerCase() && u.id !== editingId)) e.email = 'Email already exists';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (modalMode === 'add') {
      addAdminUser({ name: formData.name, email: formData.email, phone: formData.phone, role: formData.role, isActive: formData.isActive, emailVerified: true, phoneVerified: true, permissions: formData.permissions });
      toast.success('Admin user created!');
    } else {
      updateAdminUser(editingId, { name: formData.name, email: formData.email, phone: formData.phone, role: formData.role, isActive: formData.isActive, permissions: formData.permissions });
      toast.success('Admin user updated!');
    }
    setShowModal(false); resetForm();
  };

  const handleDelete = (id: string, name: string) => { if (confirm(`Delete admin "${name}"?`)) { deleteAdminUser(id); toast.success('Admin deleted'); } };
  const handleToggle = (id: string, name: string, cur: boolean) => { toggleActive(id); toast.success(`Admin "${name}" ${cur ? 'deactivated' : 'activated'}`); };

  const filtered = adminUsers.filter((u) =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase()) || u.phone.includes(searchQuery)
  );

  const isSuperadminForm = formData.role === 'superadmin';

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-gray-900">Admin Users</h1><p className="text-sm text-gray-500">Manage admin accounts ({adminUsers.length} total)</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-xl hover:bg-pink-600"><Plus size={16} /> Add Admin</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Admins', value: adminUsers.length, icon: Shield, color: 'bg-blue-500' },
          { label: 'Super Admins', value: adminUsers.filter((u) => u.role === 'superadmin').length, icon: Crown, color: 'bg-purple-500' },
          { label: 'Active', value: adminUsers.filter((u) => u.isActive).length, icon: UserCheck, color: 'bg-green-500' },
          { label: 'Inactive', value: adminUsers.filter((u) => !u.isActive).length, icon: UserX, color: 'bg-red-500' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}><stat.icon size={18} className="text-white" /></div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p><p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
        <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search admins by name, email, or phone..."
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Admin</th><th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Email</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Phone</th><th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Role</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Permissions</th><th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Created</th><th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((user, i) => {
                const perms = user.permissions || getFullPermissions();
                const activeModuleCount = permissionModules.filter((m) => {
                  const p = perms[m.key];
                  if (isBoolPerm(p)) return p;
                  return p.view;
                }).length;
                return (
                  <motion.tr key={user.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center"><span className="text-white font-bold text-xs">{user.name[0]}</span></div>
                        <div><p className="text-sm font-medium text-gray-900">{user.name}</p>{user.id === 'u-admin' && <span className="text-[10px] bg-pink-100 text-pink-600 px-1.5 py-0.5 rounded font-medium">Default</span>}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{user.email}</td><td className="px-4 py-3 text-sm text-gray-600">{user.phone}</td>
                    <td className="px-4 py-3"><span className={`text-xs px-2 py-1 rounded-full font-medium ${user.role === 'superadmin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>{user.role === 'superadmin' ? 'Super Admin' : 'Admin'}</span></td>
                    <td className="px-4 py-3"><span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full font-medium">{user.role === 'superadmin' ? 'Full Access' : `${activeModuleCount}/${permissionModules.length} modules`}</span></td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggle(user.id, user.name, user.isActive)} className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium ${user.isActive ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                        {user.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}{user.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(user)} className="p-1.5 text-gray-400 hover:text-pink-500 rounded-lg hover:bg-pink-50" title="Edit"><Edit2 size={14} /></button>
                        <button onClick={() => handleDelete(user.id, user.name)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50" title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (<div className="text-center py-12"><Shield size={32} className="mx-auto text-gray-300 mb-2" /><p className="text-gray-500">No admin users found</p></div>)}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">{modalMode === 'add' ? 'Add New Admin' : 'Edit Admin'}</h3>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1 text-gray-400 hover:text-gray-600 text-2xl">&times;</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Full Name *</label>
                <input value={formData.name} onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setErrors({}); }} placeholder="John Doe"
                  className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.name ? 'border-red-300' : 'border-gray-200'}`} />
                {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input type="email" value={formData.email} onChange={(e) => { setFormData({ ...formData, email: e.target.value }); setErrors({}); }} placeholder="admin@example.com"
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.email ? 'border-red-300' : 'border-gray-200'}`} />
                  </div>
                  {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91-9876543210"
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500" />
                  </div>
                </div>
              </div>
              {modalMode === 'add' && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Password *</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={formData.password} onChange={(e) => { setFormData({ ...formData, password: e.target.value }); setErrors({}); }} placeholder="Min 6 characters"
                      className={`w-full pl-4 pr-12 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ${errors.password ? 'border-red-300' : 'border-gray-200'}`} />
                    <button onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                  </div>
                  {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1 block">Role</label>
                  <select value={formData.role} onChange={(e) => handleRoleChange(e.target.value as 'admin' | 'superadmin')} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 bg-white">
                    <option value="admin">Admin (Custom Permissions)</option><option value="superadmin">Super Admin (Full Access)</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} className="accent-pink-500 w-4 h-4" /> Active Account
                  </label>
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Lock size={14} className="text-gray-500" />
                    <span className="text-sm font-semibold text-gray-700">Access Permissions</span>
                    {isSuperadminForm && <span className="text-[10px] bg-purple-100 text-purple-600 px-2 py-0.5 rounded-full font-medium">Full Access (Auto)</span>}
                  </div>
                  {!isSuperadminForm && (
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setFormData({ ...formData, permissions: getFullPermissions() })} className="text-[10px] px-2 py-1 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 font-medium">Grant All</button>
                      <button type="button" onClick={() => setFormData({ ...formData, permissions: getEmptyPermissions() })} className="text-[10px] px-2 py-1 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 font-medium">Revoke All</button>
                    </div>
                  )}
                </div>
                <div className="p-3 space-y-2 max-h-[320px] overflow-y-auto">
                  {permissionModules.map((mod) => {
                    const viewOn = isViewOn(mod.key);
                    const expanded = expandedModules[mod.key] || false;
                    const hasSub = mod.actions.length > 1;
                    return (
                      <div key={mod.key} className={`border rounded-lg ${viewOn ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50/50'}`}>
                        <div className="flex items-center justify-between px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <mod.icon size={15} className={viewOn ? 'text-pink-500' : 'text-gray-300'} />
                            <span className={`text-sm font-medium ${viewOn ? 'text-gray-800' : 'text-gray-400'}`}>{mod.label}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button type="button" disabled={isSuperadminForm} onClick={() => toggleModuleView(mod.key)}
                              className={`relative w-9 h-5 rounded-full transition-colors ${isSuperadminForm ? 'bg-purple-300 cursor-not-allowed' : viewOn ? 'bg-pink-500' : 'bg-gray-300'}`}>
                              <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${viewOn ? 'translate-x-4' : 'translate-x-0.5'}`} />
                            </button>
                            {hasSub && viewOn && (
                              <button type="button" onClick={() => setExpandedModules((prev) => ({ ...prev, [mod.key]: !prev[mod.key] }))} className="p-0.5 text-gray-400 hover:text-gray-600">
                                {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                            )}
                          </div>
                        </div>
                        {hasSub && viewOn && expanded && (
                          <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                            <div className="flex flex-wrap gap-2 mt-2">
                              {mod.actions.map((action) => (
                                <label key={action.key} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs cursor-pointer ${isSuperadminForm ? 'bg-purple-50 text-purple-600 cursor-not-allowed' : isActionOn(mod.key, action.key) ? 'bg-pink-50 text-pink-600' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>
                                  <input type="checkbox" disabled={isSuperadminForm} checked={isActionOn(mod.key, action.key)} onChange={() => toggleAction(mod.key, action.key)} className="sr-only" />
                                  {isActionOn(mod.key, action.key) ? <CheckCircle size={12} /> : <XCircle size={12} />}{action.label}
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} className="flex-1 py-2.5 bg-pink-500 text-white font-medium rounded-xl hover:bg-pink-600">{modalMode === 'add' ? 'Create Admin' : 'Save Changes'}</button>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 py-2.5 border border-gray-200 font-medium rounded-xl hover:bg-gray-50">Cancel</button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
