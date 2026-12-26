import { cn, formatNumber } from '@/lib/utils';

export interface Bar {
  key: string;
  label: string;
  sub?: string;
  count: number;
  /** 条件から外れた棒を灰色にする */
  dimmed?: boolean;
}

/** 項目名・棒・人数を1行に並べる横棒グラフ。割合は棒にカーソルを合わせると出る */
export function BarChart({ title, note, bars }: { title: string; note?: string; bars: Bar[] }) {
  const max = Math.max(...bars.map((b) => b.count), 1);
  const total = bars.reduce((sum, b) => sum + b.count, 0);
  return (
    <figure>
      <figcaption>
        <h3 className="font-black">{title}</h3>
        {note && <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>}
      </figcaption>
      <ul className="mt-3 space-y-1">
        {bars.map((b) => {
          const detail = `${b.label}：${formatNumber(b.count)}人（${total ? Math.round((b.count / total) * 100) : 0}%）`;
          return (
            <li key={b.key} tabIndex={0} aria-label={detail} className="group relative grid grid-cols-[6.5rem_1fr] items-center gap-3 rounded-sm py-1.5 hover:bg-secondary/60">
              <span className="text-right text-xs leading-tight">
                {b.label}
                {b.sub && <span className="block text-muted-foreground">{b.sub}</span>}
              </span>
              <span className="flex items-center gap-2 pr-10">
                <span
                  className={cn('h-5 min-w-px rounded-r transition-all duration-300', b.dimmed ? 'bg-muted-foreground/40' : 'bg-survey')}
                  style={{ width: `${(b.count / max) * 100}%` }}
                />
                <span className="-mr-10 w-8 shrink-0 text-xs font-bold tabular-nums">{formatNumber(b.count)}</span>
              </span>
              <span role="tooltip" className="pointer-events-none absolute -top-6 right-0 z-10 hidden whitespace-nowrap rounded-sm bg-foreground px-2 py-1 text-xs text-background group-hover:block group-focus:block">
                {detail}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
