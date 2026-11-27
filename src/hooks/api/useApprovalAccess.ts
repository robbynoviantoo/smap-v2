'use client';

import { useAuth } from './useAuth';

export function useApprovalAccess(kind: 'asset' | 'pengadaan' | 'borrow') {
  const { user } = useAuth();
  const requiredRole = kind === 'pengadaan' ? 'superadmin' : 'admin-approve';
  return Boolean(user?.roles?.some(({ name }) => name === requiredRole));
}
