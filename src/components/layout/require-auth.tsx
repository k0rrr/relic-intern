import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import type { UserRole } from '@/types';

/** 画面の出し分け用。データの保護は Supabase の RLS で行う */
export function RequireRole({ role, children }: { role: UserRole; children: ReactNode }) {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  if (loading) return null;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  // 立場を切り替えたときに相手側の画面へ残らないよう、それぞれの入口へ戻す
  if (user.role !== role) return <Navigate to={user.role === 'business' ? '/biz' : '/'} replace />;
  return children;
}
