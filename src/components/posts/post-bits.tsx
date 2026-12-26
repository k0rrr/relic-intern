import { getArea, KIND_LABEL } from '@/lib/constants';
import { cn, formatNumber } from '@/lib/utils';
import type { Post, PostKind } from '@/types';

export function KindTag({ kind, className }: { kind: PostKind; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-bold', className)}>
      <span className={cn('size-2.5 rounded-full', kind === 'want' ? 'bg-want' : 'bg-survey')} />
      {KIND_LABEL[kind]}
    </span>
  );
}

export function SupportCount({ post, className }: { post: Pick<Post, 'support_count' | 'kind'>; className?: string }) {
  return (
    <span className={cn('whitespace-nowrap text-xs text-muted-foreground', className)}>
      {post.kind === 'want' ? '需要あり' : '利用したい'}
      <strong className="mx-1 text-base font-black text-foreground">{formatNumber(post.support_count)}</strong>人
    </span>
  );
}

export const placeName = (post: Pick<Post, 'area_id' | 'place_label'>) =>
  `${getArea(post.area_id)?.name ?? ''} ${post.place_label}`.trim();

/** 「どこに・何が」を1文にする。画面全体でこの言い方に統一する */
export const postSentence = (post: Pick<Post, 'kind' | 'area_id' | 'place_label' | 'title'>) =>
  post.kind === 'want'
    ? `${placeName(post)}に「${post.title}」が欲しい`
    : `${placeName(post)}に「${post.title}」を出したら、利用しますか？`;
