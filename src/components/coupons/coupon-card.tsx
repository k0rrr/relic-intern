import { cn, formatDate } from '@/lib/utils';
import type { Coupon } from '@/types';

export const isExpired = (coupon: Coupon) => new Date(coupon.expires_at) < new Date();

const KIND_NOTE: Record<Coupon['kind'], string> = {
  instant: '回答のお礼',
  founder: '発案者',
  supporter: '「需要あり！」のお礼',
};

export function CouponCard({ coupon, className }: { coupon: Coupon; className?: string }) {
  const inactive = !!coupon.used_at || isExpired(coupon);
  const isRealized = coupon.kind !== 'instant';
  return (
    <div
      className={cn(
        'coupon-shape grid min-h-28 grid-cols-[7.5rem_1fr] text-left',
        isRealized ? 'bg-want text-white' : 'bg-primary text-primary-foreground',
        inactive && 'bg-secondary text-muted-foreground',
        className,
      )}
    >
      <div className="grid place-items-center border-r-2 border-dashed border-current/40 px-3 text-center">
        <p className="font-sign text-xl leading-snug [word-break:auto-phrase]">{coupon.benefit}</p>
      </div>
      <div className="flex min-w-0 flex-col justify-center gap-0.5 px-4 py-3">
        <p className="text-xs font-bold">{KIND_NOTE[coupon.kind]}</p>
        <p className="break-words text-lg font-black leading-snug">{coupon.shop_name}</p>
        <p className="truncate text-xs">{coupon.place}</p>
        <p className="mt-1 text-xs">{coupon.used_at ? '使用済み' : isExpired(coupon) ? '期限切れ' : `${formatDate(coupon.expires_at)}まで`}</p>
      </div>
    </div>
  );
}
