import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Plus } from 'lucide-react';
import { InsightsPanel } from '@/components/dashboard/insights-panel';
import { AreaSelect, CategorySelect } from '@/components/posts/filters';
import { KindTag, placeName } from '@/components/posts/post-bits';
import { PostList } from '@/components/posts/post-list';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useFilterParams } from '@/hooks/use-filter-params';
import { usePageTitle } from '@/hooks/use-page-title';
import { usePosts } from '@/hooks/use-posts';
import { CATEGORIES } from '@/lib/constants';
import { cn, formatNumber } from '@/lib/utils';
import type { Post } from '@/types';

export default function DashboardPage({ tab }: { tab: 'demand' | 'surveys' }) {
  usePageTitle('事業者ダッシュボード');
  const { user, switchPlanForDemo } = useAuth();
  return (
    <div className="container pt-8 sm:pt-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black sm:text-3xl">事業者ダッシュボード</h1>
        <p className="flex items-center gap-2 text-sm">
          {user?.plan === 'pro' ? '有料プラン（確認用）' : '無料プラン'}
          {user?.plan === 'pro' && (
            <Button variant="link" size="sm" className="px-1" onClick={() => switchPlanForDemo('free')}>無料の表示に戻す</Button>
          )}
        </p>
      </div>
      <nav aria-label="ダッシュボード" className="mt-4 flex gap-5 border-b">
        {([
          ['demand', '/dashboard', '需要を調べる'],
          ['surveys', '/dashboard/surveys', '自分の出店調査'],
        ] as const).map(([key, to, label]) => (
          <Link
            key={key}
            to={to}
            aria-current={tab === key ? 'page' : undefined}
            className={cn('flex h-11 items-center border-b-[3px] text-sm font-bold', tab === key ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground')}
          >
            {label}
          </Link>
        ))}
      </nav>
      {tab === 'demand' ? <Demand /> : <Surveys />}
    </div>
  );
}

function Demand() {
  const { filter, setParam } = useFilterParams();
  const { data: posts = [] } = usePosts({ area_id: filter.area_id, category: filter.category });
  const [postId, setPostId] = useState<string>();
  const panelRef = useRef<HTMLElement>(null);
  const selected = posts.find((p) => p.id === postId);
  const supporters = posts.reduce((sum, p) => sum + p.support_count, 0);

  const toggle = (id: string) => {
    if (id === postId) return setPostId(undefined);
    setPostId(id);
    // 1列表示では分析が一覧の下に隠れるので、そこまで移動する
    if (window.matchMedia('(max-width: 1023px)').matches) panelRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-2 sm:max-w-md">
        <AreaSelect value={filter.area_id} onChange={(v) => setParam('area', v)} />
        <CategorySelect value={filter.category} onChange={(v) => setParam('category', v)} />
      </div>
      <dl className="mt-5 grid grid-cols-2 overflow-hidden rounded-lg border bg-card sm:grid-cols-3">
        <Stat label="投稿" value={formatNumber(posts.length)} unit="件" />
        <Stat label="のべ賛同" value={formatNumber(supporters)} unit="人" className="border-l" />
        <Stat label="いちばん需要が多いカテゴリ" value={topCategory(posts)} className="col-span-2 border-t sm:col-span-1 sm:border-l sm:border-t-0" />
      </dl>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section className="overflow-hidden rounded-lg border bg-card">
          <h2 className="border-b px-4 py-3 font-black">需要が多い順</h2>
          {posts.length === 0 && <p className="px-4 py-10 text-center text-sm">この条件の投稿はまだありません。</p>}
          <ul className="divide-y lg:max-h-[44rem] lg:overflow-y-auto">
            {posts.map((post, i) => (
              <li key={post.id}>
                <button
                  type="button"
                  aria-pressed={post.id === postId}
                  onClick={() => toggle(post.id)}
                  className={cn('flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-secondary/60 focus-visible:ring-inset', post.id === postId && 'bg-accent hover:bg-accent')}
                >
                  <span className="w-6 text-center font-sign">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-muted-foreground">{placeName(post)}</span>
                    <span className="block font-bold leading-snug">{post.title}</span>
                    <KindTag kind={post.kind} />
                  </span>
                  <span className="shrink-0 text-sm"><strong className="text-lg font-black tabular-nums">{formatNumber(post.support_count)}</strong>人</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section ref={panelRef} className="scroll-mt-20 rounded-lg border bg-card p-4 sm:p-6 lg:sticky lg:top-20" aria-live="polite">
          <div className="mb-6 flex items-start justify-between gap-3 border-b pb-4">
            <div>
              <h2 className="font-black">{selected ? selected.title : '表示中の投稿をまとめた分析'}</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {selected ? placeName(selected) : '投稿を選ぶと、その投稿だけの分析に切り替わります'}
              </p>
            </div>
            {selected && (
              <Button asChild variant="outline" size="sm">
                <Link to={`/posts/${selected.id}`}><ExternalLink />投稿を見る</Link>
              </Button>
            )}
          </div>
          <InsightsPanel filter={selected ? { post_id: selected.id } : { area_id: filter.area_id, category: filter.category }} />
        </section>
      </div>
    </>
  );
}

function topCategory(posts: Post[]) {
  const totals = CATEGORIES.map((c) => ({
    label: c.label,
    total: posts.filter((p) => p.category === c.id).reduce((sum, p) => sum + p.support_count, 0),
  })).sort((a, b) => b.total - a.total);
  return totals[0].total > 0 ? totals[0].label : 'なし';
}

function Stat({ label, value, unit, className }: { label: string; value: string; unit?: string; className?: string }) {
  return (
    <div className={cn('px-4 py-4 sm:px-6', className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-2xl font-black">
        {value}
        {unit && <span className="ml-0.5 text-sm">{unit}</span>}
      </dd>
    </div>
  );
}

function Surveys() {
  const { user } = useAuth();
  const query = usePosts({ author_id: user?.id, kind: 'survey', sort: 'new' }, !!user);
  return (
    <div className="mt-6 max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">出店前に「ここに出したら利用しますか？」と聞けます。</p>
        <Button asChild><Link to="/posts/new?kind=survey"><Plus />出店調査をつくる</Link></Button>
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <PostList query={query} empty="出店調査はまだありません。場所と計画を書いて、最初の調査を始めましょう。" />
      </div>
    </div>
  );
}
