import type { ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { safeNextPath } from '@/lib/utils';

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
    </div>
  );
}
