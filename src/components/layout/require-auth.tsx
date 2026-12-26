import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';

/** 画面の出し分け用。データの保護は Supabase の RLS で行う */
export function RequireAuth({ children, business }: { children: ReactNode; business?: boolean }) {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  if (loading) return null;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  if (business && user.role !== 'business') {
    return (
      <div className="container max-w-xl space-y-4 py-20 text-center">
        <h1 className="text-2xl font-black">事業者アカウント専用のページです</h1>
        <p className="text-sm text-muted-foreground">
          需要の分析や出店調査は、事業者アカウントで利用できます。いまは一般ユーザーとしてログインしています。
        </p>
        <Button asChild>
          <Link to="/business">事業者向け機能を見る</Link>
        </Button>
      </div>
    );
  }
  return children;
}
