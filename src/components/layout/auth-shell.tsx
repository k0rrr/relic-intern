import { useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { safeNextPath } from '@/lib/utils';
import type { UserRole } from '@/types';

/** ログイン・新規登録で共通の、送信後の移動とエラー表示 */
export function useAuthRedirect() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  return async (action: () => Promise<void>, fallback?: string) => {
    try {
      await action();
      navigate(safeNextPath(params.get('next'), fallback), { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '処理できませんでした。もう一度お試しください。');
    }
  };
}

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="container max-w-md pt-10 sm:pt-16">
      <h1 className="text-2xl font-black">{title}</h1>
      <div className="mt-6 space-y-6 rounded-lg border bg-card p-5 sm:p-7">{children}</div>
      <DemoLogin />
    </div>
  );
}

/** 画面確認用。Supabase 接続時に削除する */
function DemoLogin() {
  const { signInAsDemo } = useAuth();
  const submit = useAuthRedirect();
  const [busy, setBusy] = useState(false);
  const enter = async (role: UserRole) => {
    setBusy(true);
    await submit(() => signInAsDemo(role), role === 'business' ? '/dashboard' : '/map');
    setBusy(false);
  };
  return (
    <div className="mt-6 space-y-3 rounded-lg border border-dashed border-input p-5">
      <p className="text-sm font-bold">画面確認用：入力せずに試す</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" disabled={busy} onClick={() => enter('resident')}>一般ユーザーで入る</Button>
        <Button variant="outline" disabled={busy} onClick={() => enter('business')}>事業者で入る</Button>
      </div>
    </div>
  );
}
