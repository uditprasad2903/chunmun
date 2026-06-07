import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Image, Star,
  LogOut, Menu, X, ChevronRight, Store, Bell, Search, Settings, Shield,
  Lock
} from 'lucide-react';
import { useAuthStore } from '@/stores';
import { useCanAccess } from '@/hooks/usePermission';
import { toast } from 'sonner';

const adminTabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/admin', module: 'dashboard' as const },
  { id: 'products', label: 'Products', icon: Package, path: '/admin/products', module: 'products' as const },
  { id: 'orders', label: 'Orders', icon: ShoppingCart, path: '/admin/orders', module: 'orders' as const },
  { id: 'categories', label: 'Categories', icon: Tag, path: '/admin/categories', module: 'categories' as const },
  { id: 'customers', label: 'Customers', icon: Users, path: '/admin/customers', module: 'customers' as const },
  { id: 'coupons', label: 'Coupons', icon: Tag, path: '/admin/coupons', module: 'coupons' as const },
  { id: 'banners', label: 'Banners', icon: Image, path: '/admin/banners', module: 'banners' as const },
  { id: 'reviews', label: 'Reviews', icon: Star, path: '/admin/reviews', module: 'reviews' as const },
  { id: 'users', label: 'Admin Users', icon: Shield, path: '/admin/users', module: 'admins' as const },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/admin/settings', module: 'settings' as const },
];

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const { can } = useCanAccess();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const visibleTabs = adminTabs.filter((tab) => can(tab.module, 'view'));
  const activeTabId = visibleTabs.find((t) => location.pathname === t.path)?.id || 'dashboard';
  const currentPathAllowed = visibleTabs.some((t) => location.pathname === t.path);
  const firstAllowedPath = visibleTabs[0]?.path || '/admin';

  useEffect(() => {
    if (!currentPathAllowed && location.pathname !== '/admin') {
      navigate(firstAllowedPath, { replace: true });
    }
  }, [currentPathAllowed, firstAllowedPath, location.pathname, navigate]);

  const sidebarContent = (
    <>
      <div className="h-16 flex items-center gap-3 px-5 border-b border-gray-100">
        <div className="w-9 h-9 bg-gradient-to-br from-pink-400 to-pink-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-sm">C</span>
        </div>
        <div>
          <h1 className="text-sm font-bold text-gray-900 leading-tight">Chunmun Admin</h1>
          <p className="text-[10px] text-pink-500 font-medium tracking-wider">MANAGEMENT</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {visibleTabs.map((tab) => {
          const isActive = activeTabId === tab.id;
          return (
            <Link key={tab.id} to={tab.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-pink-50 text-pink-600 shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              <tab.icon size={18} /><span className="flex-1">{tab.label}</span>
              {isActive && <ChevronRight size={14} />}
            </Link>
          );
        })}
        {adminTabs.filter((tab) => !can(tab.module, 'view')).map((tab) => (
          <div key={tab.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-300 cursor-not-allowed select-none" title="Access restricted">
            <Lock size={14} /><span className="flex-1">{tab.label}</span>
            <span className="text-[10px] text-gray-300 bg-gray-100 px-1.5 py-0.5 rounded">NO ACCESS</span>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100 space-y-1">
        <Link to="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <Store size={18} /> View Store
        </Link>
        <button onClick={() => { logout(); toast.success('Logged out'); navigate('/'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
          <LogOut size={18} /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 flex-shrink-0 hidden lg:flex flex-col fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setMobileMenuOpen(false)} />
            <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 z-50 flex flex-col lg:hidden">
              <div className="h-16 flex items-center justify-between px-5 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-pink-400 to-pink-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">C</span>
                  </div>
                  <span className="text-sm font-bold text-gray-900">Admin</span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-gray-500"><X size={20} /></button>
              </div>
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {visibleTabs.map((tab) => {
                  const isActive = activeTabId === tab.id;
                  return (
                    <Link key={tab.id} to={tab.path} onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-pink-50 text-pink-600' : 'text-gray-600 hover:bg-gray-50'}`}>
                      <tab.icon size={18} /> {tab.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-gray-100 space-y-1">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">
                  <Store size={18} /> View Store
                </Link>
                <button onClick={() => { logout(); toast.success('Logged out'); navigate('/'); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50">
                  <LogOut size={18} /> Logout
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 lg:ml-64 min-h-screen flex flex-col">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 -ml-2 text-gray-600 hover:text-gray-900"><Menu size={20} /></button>
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <span>Admin</span><ChevronRight size={14} />
              <span className="text-gray-900 font-medium capitalize">{activeTabId}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search..."
                className="pl-9 pr-4 py-2 bg-gray-100 border-0 rounded-xl text-sm w-56 focus:outline-none focus:ring-2 focus:ring-pink-500" />
            </div>
            <button className="relative p-2 text-gray-500 hover:text-gray-700">
              <Bell size={18} /><span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-500 rounded-full" />
            </button>
            <div className="flex items-center gap-2">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                  <span className="text-pink-600 font-bold text-xs">{user?.name?.[0] || 'A'}</span>
                </div>
              )}
              <span className="text-sm font-medium text-gray-700 hidden sm:block">{user?.name}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
