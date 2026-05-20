/**
 * AdminContext — Vibhinta Finery
 * Reads is_admin flag from the authenticated user's profile.
 */
import { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const { profile, loading: authLoading, isAuthenticated } = useAuth();

  const isAdmin = !authLoading && isAuthenticated && !!profile?.is_admin;
  const adminLoading = authLoading;

  return (
    <AdminContext.Provider value={{ isAdmin, adminLoading }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside <AdminProvider>');
  return ctx;
}
