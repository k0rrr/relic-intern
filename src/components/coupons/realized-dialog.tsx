import { useNavigate } from 'react-router-dom';
import { Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Storefront } from '@/components/posts/storefront';
import { useMarkRead, useMyCoupons, useWant } from '@/hooks/use-data';
import { wantSentence } from '@/lib/domain';
import type { Notification } from '@/types';
import { Confetti, CouponPrinter } from './celebration';

/** 「あなたの『欲しい』がお店になりました！」 */
export function RealizedDialog({ notification, onClose }: { notification: Notification; onClose?: () => void }) {
  const navigate = useNavigate();
  const markRead = useMarkRead();
  const { data: want } = useWant(notification.want_id);
  const { data: coupons } = useMyCoupons();
  const coupon = coupons?.find((c) => c.id === notification.coupon_id);
  // クーポンが届く前に「上限に達した」と誤って出さないよう、両方そろってから開く
  if (!want || !coupons) return null;
  const isFounder = want.author_id === notification.user_id;

  const close = () => {
    if (!notification.read_at) markRead.mutate([notification.id]);
    onClose?.();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent className="overflow-x-hidden bg-sky p-0 sm:p-0">
        <Confetti />
        <div className="relative flex flex-col items-center gap-5 px-5 pb-6 pt-12 text-center">
          <DialogTitle className="pop font-sign text-[1.7rem] font-normal leading-snug [word-break:auto-phrase]">
            {isFounder ? 'あなたの「欲しい」がお店になりました！' : '応援した「欲しい」がお店になりました！'}
          </DialogTitle>
          <div className="w-full">
            <Storefront category={want.category} supportCount={want.support_count} realized animate className="mx-auto w-36" />
            <div className="-mt-0.5 h-[3px] bg-foreground" />
          </div>
          <DialogDescription className="text-foreground">
            「{wantSentence(want)}」から、
            <strong className="block text-xl font-black">{notification.shop_name}</strong>
            が開店しました。
          </DialogDescription>
          {isFounder && (
            <p className="pop inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-bold text-background">
              <Award className="size-4 text-primary" />
              「発案者」バッジを獲得
            </p>
          )}
          {coupon ? <CouponPrinter coupon={coupon} /> : <p className="text-sm">クーポンは配布枚数の上限に達したため、届きませんでした。</p>}
          <div className="grid w-full max-w-sm gap-2">
            <Button
              size="lg"
              onClick={() => {
                close();
                navigate('/mypage');
              }}
            >
              マイページで{coupon ? 'クーポンを' : ''}見る
            </Button>
            <Button variant="ghost" onClick={close}>閉じる</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
