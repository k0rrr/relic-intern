import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { KindTag, placeName, postSentence } from '@/components/posts/post-bits';
import { PostRow } from '@/components/posts/post-row';
import { Storefront } from '@/components/posts/storefront';
import { SupportButton } from '@/components/posts/support-button';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { usePageTitle } from '@/hooks/use-page-title';
import { useComments, usePost, usePosts } from '@/hooks/use-posts';
import { DEMAND_THRESHOLDS, demandLevel, getCategory } from '@/lib/constants';
import { formatNumber, formatRelativeDate, formatYen } from '@/lib/utils';
import type { Post } from '@/types';
import NotFoundPage from './not-found';

export default function PostDetailPage() {
  const { id = '' } = useParams();
  const { data: post, isPending, isError, refetch } = usePost(id);
  usePageTitle(post?.title);

  if (isPending) {
    return (
      <div className="container grid gap-8 pt-10 md:grid-cols-[2fr_3fr]" aria-busy="true">
        <Skeleton className="h-72" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }
  if (isError) {
    return (
      <div className="container space-y-4 py-20 text-center">
        <p>投稿を読み込めませんでした。</p>
        <Button variant="outline" onClick={() => refetch()}>もう一度読み込む</Button>
      </div>
    );
  }
  if (!post) return <NotFoundPage />;

  return (
    <article>
      <div className="border-b-[3px] border-foreground bg-sky">
        <div className="container grid gap-6 pt-4 md:grid-cols-[1fr_300px] md:gap-12 md:pt-6">
          <div className="md:pb-10">
            <Link to={`/map?area=${post.area_id}`} className="inline-flex items-center gap-1 py-2 text-sm font-bold hover:underline">
              <ArrowLeft className="size-4" />
              地図に戻る
            </Link>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <KindTag kind={post.kind} />
              <span>{getCategory(post.category).label}</span>
            </div>
            <h1 className="mt-3 text-2xl font-black leading-snug sm:text-4xl sm:leading-snug">{postSentence(post)}</h1>
            <p className="mt-4 text-sm">
              {post.author_name}さん　{formatRelativeDate(post.created_at)}に投稿
            </p>
          </div>
          <Storefront
            key={post.id}
            kind={post.kind}
            category={post.category}
            supportCount={post.support_count}
            animate
            className="mx-auto w-44 self-end md:w-full"
          />
        </div>
      </div>

      <div className="container grid gap-10 pt-6 md:grid-cols-[1fr_300px] md:gap-12 md:pt-10">
        <SupportPanel post={post} />
        <div className="space-y-10 md:col-start-1 md:row-start-1">
          <section>
            <p className="whitespace-pre-wrap leading-8">{post.description}</p>
            {post.desired_price !== null && (
              <p className="mt-4 text-sm">
                {post.kind === 'want' ? '投稿者の希望価格' : '予定している価格'}
                <strong className="ml-2 text-lg font-black">1回 {formatYen(post.desired_price)}くらい</strong>
              </p>
            )}
          </section>
          <Comments postId={post.id} />
          <Nearby post={post} />
        </div>
      </div>
    </article>
  );
}

function SupportPanel({ post }: { post: Post }) {
  const next = DEMAND_THRESHOLDS[demandLevel(post.support_count)];
  const share = async () => {
    const data = { title: postSentence(post), url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        toast('リンクをコピーしました');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') toast.error('共有できませんでした。アドレスバーのURLをコピーしてください。');
    }
  };
  return (
    <aside className="h-fit space-y-4 md:sticky md:top-24 md:col-start-2 md:row-start-1">
      <div>
        <p className="text-sm font-bold">{post.kind === 'want' ? '需要ありと答えた人' : '利用したいと答えた人'}</p>
        <p className="font-sign text-5xl leading-tight">
          {formatNumber(post.support_count)}
          <span className="ml-1 text-xl">人</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {next ? `あと${formatNumber(next - post.support_count)}人で、軒先の布が1枚増えます` : '軒先の布が5枚そろいました'}
        </p>
      </div>
      <SupportButton post={post} className="w-full" />
      <Button variant="ghost" className="w-full" onClick={share}>
        <Share2 />
        友だちに知らせる
      </Button>
    </aside>
  );
}

function Comments({ postId }: { postId: string }) {
  const { data: comments = [], isPending } = useComments(postId);
  return (
    <section>
      <h2 className="text-xl font-black">賛同した人のひとこと</h2>
      {isPending ? (
        <Skeleton className="mt-4 h-20" />
      ) : comments.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">まだひとことはありません。賛同すると書き込めます。</p>
      ) : (
        <ul className="mt-3 divide-y border-y">
          {comments.map((c) => (
            <li key={c.id} className="py-4">
              <p className="break-words leading-7">{c.comment}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {c.author_name}さん　{formatRelativeDate(c.created_at)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Nearby({ post }: { post: Post }) {
  const { data = [] } = usePosts({ area_id: post.area_id, limit: 4 });
  const others = data.filter((p) => p.id !== post.id && p.area_id === post.area_id).slice(0, 3);
  if (others.length === 0) return null;
  return (
    <section>
      <h2 className="text-xl font-black">{placeName({ ...post, place_label: '' })}の、ほかの「欲しい」</h2>
      <ul className="mt-3 divide-y overflow-hidden rounded-lg border bg-card">
        {others.map((p) => (
          <li key={p.id}>
            <PostRow post={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
