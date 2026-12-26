import { getCategory } from '@/lib/constants';
import type { CategoryId } from '@/types';

/** 調査の目印。「欲しい」の店構えと形でも見分けられるよう、丸い吹き出しにしている */
export function SurveyMark({ category, className }: { category: CategoryId; className?: string }) {
  const Icon = getCategory(category).icon;
  return (
    <svg viewBox="0 0 100 112" aria-hidden="true" className={className}>
      <path d="M50 4a45 45 0 0 1 16 87L50 108 34 91A45 45 0 0 1 50 4Z" fill="hsl(var(--survey))" stroke="#fff" strokeWidth="5" />
      <Icon x={27} y={25} width={46} height={46} color="#fff" strokeWidth={2} />
      <circle cx="82" cy="20" r="16" fill="hsl(var(--primary))" stroke="#fff" strokeWidth="4" />
      <text x="82" y="27" textAnchor="middle" fontSize="20" fontWeight="900" fill="hsl(var(--foreground))">？</text>
    </svg>
  );
}
