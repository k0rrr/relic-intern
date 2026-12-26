import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Award, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { CouponCard, isExpired } from '@/components/coupons/coupon-card';
import { WantRow } from '@/components/posts/want-row';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/auth-context';
import { useMyCoupons, useRedeemCoupon, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import type { Coupon } from '@/types';

const isUsable = (c: Coupon) => !c.used_at && !isExpired(c);

export default function MyPage() {
  usePageTitle('マイページ');
  const { user } = useAuth();
  const { data: coupons = [] } = useMyCoupons();
  const { data: wants = [] } = useWants({ author_id: user?.id, sort: 'new' }, !!user);
  const [using, setUsing] = useState<Coupon | null>(null);
  if (!user) return null;
  const sorted = [...coupons].sort((a, b) => Number(isUsable(b)) - Number(isUsable(a)));
  const founded = wants.filter((w) => w.status === 'realized').length;

  return (
    <div className="container max-w-4xl space-y-10 pt-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-2xl font-black">{user.display_name}さん</h1>
        {founded > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 text-sm font-bold text-background">
            <Award className="size-4 text-primary" />
            発案者　{founded}店
          </span>
        )}
      </div>

      <section className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg bg-primary p-5 text-primary-foreground">
        <Ticket className="size-10" />
        <div className="flex-1">
          <h2 className="text-sm font-bold">回答チケット</h2>
          <p className="font-sign text-4xl leading-tight">{user.ticket_count}<span className="ml-1 text-lg">枚</span></p>
        </div>
        <div className="flex w-full items-center gap-4 sm:w-auto">
          <p className="text-xs leading-relaxed">投稿で3枚<br />「需要あり！」で1枚</p>
          <Button asChild variant="dark" className="flex-1"><Link to="/posts/new">投稿して増やす</Link></Button>
        </div>
      </section>

      <Coupons title="すぐ使えるクーポン" coupons={sorted.filter((c) => c.kind === 'instant')} onUse={setUsing}>
        調査に答えると、協力店の50円引きクーポンがもらえます。
      </Coupons>
      <Coupons title="実現クーポン" coupons={sorted.filter((c) => c.kind !== 'instant')} onUse={setUsing}>
        投稿や「需要あり！」を付けた「欲しい」がお店になると、開店日に届きます。
      </Coupons>

      <section>
        <h2 className="text-lg font-black">自分の投稿</h2>
        {wants.length === 0 ? (
          <Empty>まだ投稿がありません。街に足りないと思うお店を選んでみましょう。</Empty>
        ) : (
          <ul className="mt-3 divide-y overflow-hidden rounded-lg border bg-card">
            {wants.map((w) => <li key={w.id}><WantRow want={w} /></li>)}
          </ul>
        )}
      </section>
      <UseDialog coupon={using} onClose={() => setUsing(null)} />
    </div>
  );
}

const Empty = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 rounded-lg border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground">{children}</p>
);

function Coupons({ title, coupons, onUse, children }: { title: string; coupons: Coupon[]; onUse: (coupon: Coupon) => void; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-black">{title}</h2>
      {coupons.length === 0 ? (
        <Empty>{children}</Empty>
      ) : (
        <ul className="mt-3 grid gap-4 sm:grid-cols-2">
          {coupons.map((c) => (
            <li key={c.id}>
              {isUsable(c) ? (
                <button type="button" onClick={() => onUse(c)} className="block w-full rounded-sm">
                  <CouponCard coupon={c} />
                  <span className="mt-1.5 block text-right text-xs font-bold underline underline-offset-4">お店で使う</span>
                </button>
              ) : (
                <CouponCard coupon={c} />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function UseDialog({ coupon, onClose }: { coupon: Coupon | null; onClose: () => void }) {
  const redeem = useRedeemCoupon();
  return (
    <Dialog open={!!coupon} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>この画面をお店の人に見せてください</DialogTitle>
          <DialogDescription>使用済みにすると元に戻せません。会計のときに、お店の人の前で押してください。</DialogDescription>
        </DialogHeader>
        {coupon && <CouponCard coupon={coupon} />}
        <Button
          size="lg"
          variant="dark"
          disabled={redeem.isPending}
          onClick={() =>
            coupon &&
            redeem.mutate(coupon.id, {
              onSuccess: () => {
                toast('クーポンを使いました');
                onClose();
              },
              onError: (e) => toast.error(e.message),
            })
          }
        >
          使用済みにする
        </Button>
      </DialogContent>
    </Dialog>
  );
}
