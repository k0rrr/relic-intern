import { Check } from 'lucide-react';
import { statusIndex, WANT_STATUSES } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { WantStatus } from '@/types';

/** 募集中 → 調査中 → 出店決定 → 実現！ の4段階メーター */
export function StatusMeter({ status }: { status: WantStatus }) {
  const current = statusIndex(status);
  return (
    <ol className="grid grid-cols-4" aria-label="実現までの進み具合">
      {WANT_STATUSES.map(({ id, label }, i) => (
        <li key={id} aria-current={i === current ? 'step' : undefined} className="relative flex flex-col items-center gap-2">
          {i > 0 && <span className={cn('absolute right-1/2 top-3.5 h-1 w-full', i <= current ? 'bg-want' : 'bg-border')} />}
          <span
            className={cn(
              'relative z-10 grid size-8 place-items-center rounded-full border-[3px] text-sm font-black',
              i < current && 'border-want bg-want text-white',
              i === current && 'border-want bg-card',
              i > current && 'border-border bg-card text-muted-foreground',
            )}
          >
            {i < current ? <Check className="size-4" strokeWidth={3} /> : i + 1}
          </span>
          <span className={cn('text-xs', i === current ? 'font-black' : 'text-muted-foreground')}>{label}</span>
        </li>
      ))}
    </ol>
  );
}

export function StatusTag({ status }: { status: WantStatus }) {
  return (
    <span className={cn('whitespace-nowrap rounded-sm px-1.5 text-xs font-bold leading-5', status === 'open' ? 'bg-secondary' : 'bg-foreground text-background')}>
      {WANT_STATUSES[statusIndex(status)].label}
    </span>
  );
}
