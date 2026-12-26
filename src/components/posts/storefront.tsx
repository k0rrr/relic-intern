import type { LucideIcon } from 'lucide-react';
import { demandLevel, getCategory } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { CategoryId } from '@/types';

const STRIPES = [0, 1, 2, 3, 4];
const STRIPE_W = 22;

interface StorefrontProps {
  category: CategoryId;
  supportCount: number;
  /** 実現した店。点線が実線になり、窓に明かりがつく */
  realized?: boolean;
  /** 調査中のお店は、地図のピンと同じ青で見せる */
  tone?: 'want' | 'survey';
  animate?: boolean;
  className?: string;
}

/**
 * HOSHII の目印になる「まだない店」。
 * 最初は点線の店構えで、賛同が増えるほど軒先の布が埋まる。実際に開店すると実線の店になる。
 * 地図のピン・一覧・詳細で同じ絵を使い、需要の大きさと実現したかどうかを形で読めるようにしている。
 */
export function Storefront({ category, supportCount, realized, tone = 'want', animate, className }: StorefrontProps) {
  const level = realized ? 5 : demandLevel(supportCount);
  const Icon: LucideIcon = getCategory(category).icon;
  const ink = 'hsl(var(--foreground))';
  const dash = realized ? undefined : '6 5';

  return (
    <svg viewBox="0 0 120 112" aria-hidden="true" className={cn('block', animate && 'awning-animate', className)}>
      <rect x="12" y="24" width="96" height="86" rx="2" fill="#fff" stroke={ink} strokeWidth="3" strokeDasharray={dash} />
      <rect x="21" y="56" width="46" height="38" rx="1.5" fill={realized ? 'hsl(var(--primary))' : 'hsl(var(--sky))'} />
      <Icon x={32} y={63} width={24} height={24} color={ink} strokeWidth={2.25} />
      <path d="M77 110V56h22v54" fill="none" stroke={ink} strokeWidth="3" strokeDasharray={dash} />
      {STRIPES.map((i) => {
        const x = 5 + i * STRIPE_W;
        const filled = i < level;
        const d = `M${x} 4h${STRIPE_W}v32a11 11 0 0 1-22 0Z`;
        return (
          <g key={i}>
            <path d={d} fill="#fff" stroke={ink} strokeWidth="2" strokeDasharray={filled ? undefined : '4 4'} />
            {filled && (
              <path
                d={d}
                className="awning-stripe"
                style={{ '--i': i } as React.CSSProperties}
                fill={`hsl(var(--${tone}))`}
                stroke="#fff"
                strokeWidth="2"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
