import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateId } from '@/lib/utils';

export interface CrudPermissions {
  view: boolean; add: boolean; edit: boolean; delete: boolean;
}

export interface AdminPermissions {
  dashboard: boolean;
  products: CrudPermissions;
  orders: { view: boolean; update: boolean; delete: boolean };
  categories: CrudPermissions;
  coupons: CrudPermissions;
  banners: CrudPermissions;
  reviews: { view: boolean; moderate: boolean; delete: boolean };
  customers: { view: boolean };
  admins: CrudPermissions;
  settings: { view: boolean; modify: boolean };
}

export function getFullPermissions(): AdminPermissions {
  return {
    dashboard: true,
    products: { view: true, add: true, edit: true, delete: true },
    orders: { view: true, update: true, delete: true },
    categories: { view: true, add: true, edit: true, delete: true },
    coupons: { view: true, add: true, edit: true, delete: true },
    banners: { view: true, add: true, edit: true, delete: true },
    reviews: { view: true, moderate: true, delete: true },
    customers: { view: true },
    admins: { view: true, add: true, edit: true, delete: true },
    settings: { view: true, modify: true },
  };
}

export function getEmptyPermissions(): AdminPermissions {
  return {
    dashboard: false,
    products: { view: false, add: false, edit: false, delete: false },
    orders: { view: false, update: false, delete: false },
    categories: { view: false, add: false, edit: false, delete: false },
    coupons: { view: false, add: false, edit: false, delete: false },
    banners: { view: false, add: false, edit: false, delete: false },
    reviews: { view: false, moderate: false, delete: false },
    customers: { view: false },
    admins: { view: false, add: false, edit: false, delete: false },
    settings: { view: false, modify: false },
  };
}

export interface AdminUser {
  id: string; name: string; email: string; phone: string; avatar?: string;
  role: 'admin' | 'superadmin'; emailVerified: boolean; phoneVerified: boolean;
  isActive: boolean; permissions: AdminPermissions; createdAt: string;
}

interface AdminUserState {
  adminUsers: AdminUser[];
  addAdminUser: (user: Omit<AdminUser, 'id' | 'createdAt'>) => AdminUser;
  updateAdminUser: (id: string, data: Partial<AdminUser>) => void;
  deleteAdminUser: (id: string) => void;
  toggleActive: (id: string) => void;
  updatePermissions: (id: string, permissions: AdminPermissions) => void;
  getById: (id: string) => AdminUser | undefined;
}

const defaultAdmins: AdminUser[] = [{
  id: 'u-admin', name: 'Admin User', email: 'admin@chunmun.com',
  phone: '+91-9876543211',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop',
  role: 'superadmin', emailVerified: true, phoneVerified: true, isActive: true,
  permissions: getFullPermissions(), createdAt: '2024-12-01T10:00:00Z',
}];

export const useAdminUserStore = create<AdminUserState>()(
  persist((set, get) => ({
    adminUsers: [...defaultAdmins],
    addAdminUser: (user) => {
      const newUser: AdminUser = { ...user, id: generateId(), createdAt: new Date().toISOString() };
      set((s) => ({ adminUsers: [...s.adminUsers, newUser] }));
      return newUser;
    },
    updateAdminUser: (id, data) => set((s) => ({
      adminUsers: s.adminUsers.map((u) => u.id === id ? { ...u, ...data } : u),
    })),
    deleteAdminUser: (id) => set((s) => ({
      adminUsers: s.adminUsers.filter((u) => u.id !== id),
    })),
    toggleActive: (id) => set((s) => ({
      adminUsers: s.adminUsers.map((u) => u.id === id ? { ...u, isActive: !u.isActive } : u),
    })),
    updatePermissions: (id, permissions) => set((s) => ({
      adminUsers: s.adminUsers.map((u) => u.id === id ? { ...u, permissions } : u),
    })),
    getById: (id) => get().adminUsers.find((u) => u.id === id),
  }), { name: 'chunmun-admin-users' })
);
