import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const { user, isAuthenticated, isLoading, login, logout, refreshProfile } = useAuthStore();

  const canManage = user?.role === 'admin' || user?.role === 'manager';
  const isAdmin = user?.role === 'admin';

  return { user, isAuthenticated, isLoading, login, logout, refreshProfile, canManage, isAdmin };
}
