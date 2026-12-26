import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { Post } from '@/types';
import { PostRow } from './post-row';

interface PostListProps {
  query: UseQueryResult<Post[]>;
  empty: ReactNode;
  ranked?: boolean;
  showDescription?: boolean;
  activeId?: string | null;
  skeletonRows?: number;
}

/** 読み込み中・失敗・0件を含めた投稿一覧 */
export function PostList({ query, empty, ranked, showDescription, activeId, skeletonRows = 4 }: PostListProps) {
  if (query.isPending) {
    return (
      <div className="divide-y" aria-busy="true" aria-label="読み込み中">
        {Array.from({ length: skeletonRows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3">
            <Skeleton className="h-14 w-16" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  if (query.isError) {
    return (
      <div className="space-y-3 px-4 py-10 text-center text-sm">
        <p>投稿を読み込めませんでした。通信状況を確認して、もう一度お試しください。</p>
        <Button variant="outline" size="sm" onClick={() => query.refetch()}>
          もう一度読み込む
        </Button>
      </div>
    );
  }
  if (query.data.length === 0) return <div className="px-4 py-10 text-center text-sm">{empty}</div>;

  return (
    <ul className="divide-y">
      {query.data.map((post, i) => (
        <li key={post.id}>
          <PostRow post={post} rank={ranked ? i + 1 : undefined} active={post.id === activeId} showDescription={showDescription} />
        </li>
      ))}
    </ul>
  );
}
