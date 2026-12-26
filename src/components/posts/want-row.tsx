import { Link } from 'react-router-dom';
import { placeName, wantSentence } from '@/lib/domain';
import { cn, formatNumber } from '@/lib/utils';
import type { Want } from '@/types';
import { StatusTag } from './status-meter';
import { Storefront } from './storefront';

export function WantRow({ want, rank, className }: { want: Want; rank?: number; className?: string }) {
  return (
    <Link
      to={`/posts/${want.id}`}
      className={cn('flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/60 focus-visible:ring-inset', className)}
    >
      {rank && <span className="w-7 shrink-0 text-center font-sign text-xl">{rank}</span>}
      <Storefront category={want.category} supportCount={want.support_count} realized={want.status === 'realized'} className="w-14 shrink-0" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs text-muted-foreground">{placeName(want)}</span>
        <span className="line-clamp-2 font-bold leading-snug">{wantSentence(want)}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
          <StatusTag status={want.status} />
          <span>
            需要あり<strong className="mx-1 text-base font-black text-foreground">{formatNumber(want.support_count)}</strong>人
          </span>
        </span>
      </span>
    </Link>
  );
}
