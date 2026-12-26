import { Link } from 'react-router-dom';
import { AreaSelect, CategorySelect } from '@/components/posts/filters';
import { PostList } from '@/components/posts/post-list';
import { Button } from '@/components/ui/button';
import { useFilterParams } from '@/hooks/use-filter-params';
import { usePageTitle } from '@/hooks/use-page-title';
import { usePosts } from '@/hooks/use-posts';
import { getArea } from '@/lib/constants';

export default function RankingPage() {
  usePageTitle('需要ランキング');
  const { filter, setParam } = useFilterParams();
  const query = usePosts({ area_id: filter.area_id, category: filter.category, sort: 'popular' });
  const area = getArea(filter.area_id ?? '');

  return (
    <div className="container max-w-3xl pt-8 sm:pt-12">
      <h1 className="text-2xl font-black sm:text-3xl">{area ? `${area.name}の` : ''}需要ランキング</h1>
      <p className="mt-2 text-sm text-muted-foreground">賛同した人の数が多い順に並んでいます。</p>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:max-w-md">
        <AreaSelect value={filter.area_id} onChange={(v) => setParam('area', v)} />
        <CategorySelect value={filter.category} onChange={(v) => setParam('category', v)} />
      </div>
      <div className="mt-4 overflow-hidden rounded-lg border bg-card">
        <PostList
          query={query}
          ranked
          skeletonRows={8}
          empty={
            <div className="space-y-3">
              <p>この条件の投稿はまだありません。最初の1件を投稿してみませんか？</p>
              <Button asChild>
                <Link to="/posts/new">欲しいお店を投稿する</Link>
              </Button>
            </div>
          }
        />
      </div>
    </div>
  );
}
