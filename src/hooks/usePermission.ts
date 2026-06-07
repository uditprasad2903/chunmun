import { useAuthStore } from '@/stores';
import { useAdminUserStore, getFullPermissions, getEmptyPermissions } from '@/stores/adminUserStore';
import type { AdminPermissions } from '@/stores/adminUserStore';

export function usePermission(): AdminPermissions {
  const user = useAuthStore((s) => s.user);
  const adminUsers = useAdminUserStore((s) => s.adminUsers);
  if (!user || user.role !== 'admin') return getEmptyPermissions();
  const au = adminUsers.find((a) => a.id === user.id);
  if (!au || au.role === 'superadmin') return getFullPermissions();
  return au.permissions;
}

export function useCanAccess() {
  const user = useAuthStore((s) => s.user);
  const adminUsers = useAdminUserStore((s) => s.adminUsers);
  const isSuperAdmin = (): boolean => {
    if (!user || user.role !== 'admin') return false;
    const au = adminUsers.find((a) => a.id === user.id);
    return au?.role === 'superadmin';
  };
  const can = (module: keyof AdminPermissions, action = 'view'): boolean => {
    if (!user || user.role !== 'admin') return false;
    const au = adminUsers.find((a) => a.id === user.id);
    if (au?.role === 'superadmin') return true;
    if (!au) return false;
    const perm = au.permissions[module];
    if (typeof perm === 'boolean') return perm;
    return !!(perm as Record<string, boolean>)[action];
  };
  return { can, isSuperAdmin };
}
