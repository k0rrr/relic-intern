import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { Post } from '@/types';
import { KindTag, placeName, SupportCount } from './post-bits';
import { Storefront } from './storefront';

interface PostRowProps {
  post: Post;
  rank?: number;
  active?: boolean;
  /** 横幅に余裕がある一覧で、本文の冒頭も見せる（PCのみ） */
  showDescription?: boolean;
  className?: string;
}

export function PostRow({ post, rank, active, showDescription, className }: PostRowProps) {
  return (
    <Link
      to={`/posts/${post.id}`}
      className={cn(
        'flex items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/60 focus-visible:ring-inset sm:gap-4',
        active && 'bg-accent hover:bg-accent',
        className,
      )}
    >
      {rank && <span className="w-7 shrink-0 text-center font-sign text-xl">{rank}</span>}
      <Storefront
        kind={post.kind}
        category={post.category}
        supportCount={post.support_count}
        className="w-14 shrink-0 sm:w-16"
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs text-muted-foreground">{placeName(post)}</span>
        <span className="line-clamp-2 font-bold leading-snug">{post.title}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3">
          <KindTag kind={post.kind} />
          <SupportCount post={post} />
        </span>
      </span>
      {showDescription && (
        <span className="hidden min-w-0 flex-[1.4] text-sm leading-6 text-muted-foreground md:block">
          <span className="line-clamp-2">{post.description}</span>
        </span>
      )}
    </Link>
  );
}
