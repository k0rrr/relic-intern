import { useEffect, type ReactNode } from 'react';
import { Ticket } from 'lucide-react';
import type { Coupon } from '@/types';
import { CouponCard } from './coupon-card';

const COLORS = ['hsl(var(--want))', 'hsl(var(--primary))', 'hsl(var(--survey))', '#fff'];

export function Confetti() {
  return (
    <div aria-hidden="true" className="confetti pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 36 }, (_, i) => (
        <span
          key={i}
          className="absolute -top-2 h-3.5 w-2 rounded-[1px]"
          style={
            {
              left: `${(i * 37) % 100}%`,
              background: COLORS[i % COLORS.length],
              '--d': `${(i % 9) * 70}ms`,
              '--x': `${((i * 53) % 90) - 45}px`,
              '--r': `${360 + ((i * 97) % 540)}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** 発券口からクーポンが出てくる */
export function CouponPrinter({ coupon }: { coupon: Coupon }) {
  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="relative z-10 h-3.5 rounded-full bg-foreground" />
      <div className="-mt-1.5 overflow-hidden px-3">
        <CouponCard coupon={coupon} className="coupon-print" />
      </div>
    </div>
  );
}

/** チケット・クーポンを獲得した画面の共通の枠 */
export function RewardScreen({ title, visual, children }: { title: string; visual: ReactNode; children: ReactNode }) {
  // フォームの下のほうで送信しても、獲得したものが最初に見えるようにする
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="relative min-h-[calc(100dvh-var(--header-h)-var(--tabbar-h))] overflow-hidden bg-sky">
      <Confetti />
      <div className="container relative flex max-w-lg flex-col items-center gap-7 py-12 text-center sm:py-20" role="status">
        <h1 className="pop font-sign text-3xl leading-snug sm:text-4xl">{title}</h1>
        {visual}
        {children}
      </div>
    </div>
  );
}

export function TicketFan({ count }: { count: number }) {
  return (
    <div className="flex justify-center" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="pop -mx-3 grid h-28 w-20 place-items-center rounded-md border-[3px] border-foreground bg-primary shadow-md"
          style={{ rotate: `${(i - (count - 1) / 2) * 12}deg`, animationDelay: `${200 + i * 140}ms` }}
        >
          <Ticket className="size-9" />
        </span>
      ))}
    </div>
  );
}
