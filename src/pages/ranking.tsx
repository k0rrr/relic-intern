import { Link, useSearchParams } from 'react-router-dom';
import { AreaFilter, CategoryFilter } from '@/components/posts/filters';
import { WantRow } from '@/components/posts/want-row';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { CATEGORIES, getArea } from '@/lib/constants';

export default function RankingPage() {
  usePageTitle('「欲しい」ランキング');
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const area = getArea(params.get('area') ?? '');
  const category = CATEGORIES.find((c) => c.id === params.get('category'))?.id;
  const { data: wants = [], isPending } = useWants({ area_id: area?.id, category });
  const isBusiness = user?.role === 'business';
  const setParam = (key: string, value: string | undefined) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });

  return (
    <div className="container max-w-3xl pt-8">
      <h1 className="text-2xl font-black sm:text-3xl">{area ? `${area.name}の` : ''}「欲しい」ランキング</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isBusiness ? '「需要あり！」が多い順です。気になる投稿から、そのまま調査をつくれます。' : '「需要あり！」が多い順です。共感したら希望価格を付けて応援しましょう。'}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:max-w-md">
        <AreaFilter value={area?.id} onChange={(v) => setParam('area', v)} />
        <CategoryFilter value={category} onChange={(v) => setParam('category', v)} />
      </div>
      <div className="mt-4 overflow-hidden rounded-lg border bg-card">
        {isPending ? (
          <Skeleton className="h-96" />
        ) : wants.length === 0 ? (
          <p className="px-4 py-12 text-center text-sm">この条件の「欲しい」はまだありません。</p>
        ) : (
          <ol className="divide-y">
            {wants.map((want, i) => (
              <li key={want.id} className="sm:flex sm:items-center">
                <WantRow want={want} rank={i + 1} className="flex-1" />
                {isBusiness && want.status !== 'realized' && (
                  <div className="px-4 pb-3 sm:pb-0">
                    <Button asChild size="sm" variant="outline" className="w-full"><Link to={`/biz/surveys/new?want=${want.id}`}>調査をつくる</Link></Button>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
