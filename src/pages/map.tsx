import { useState } from 'react';
import { List, Map as MapIcon, Search, X } from 'lucide-react';
import { DemandMap, type LatLng } from '@/components/map/demand-map';
import { AreaSelect, CategorySelect } from '@/components/posts/filters';
import { PostList } from '@/components/posts/post-list';
import { PostRow } from '@/components/posts/post-row';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useFilterParams } from '@/hooks/use-filter-params';
import { usePageTitle } from '@/hooks/use-page-title';
import { usePosts } from '@/hooks/use-posts';
import { getArea } from '@/lib/constants';
import { cn } from '@/lib/utils';

export default function MapPage() {
  usePageTitle('地図で探す');
  const { filter, setParam, reset } = useFilterParams();
  const query = usePosts(filter);
  const posts = query.data ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<LatLng | null>(null);
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');
  const selected = posts.find((p) => p.id === selectedId);

  const area = getArea(filter.area_id ?? '');

  return (
    <div className="flex h-[calc(100dvh-var(--header-h)-var(--tabbar-h))] flex-col md:flex-row">
      <h1 className="sr-only">地図で需要を探す</h1>
      <div className={cn('flex min-h-0 flex-col bg-card md:w-[400px] md:shrink-0 md:border-r', mobileView === 'list' && 'flex-1')}>
        <div className="space-y-2 border-b p-3">
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              aria-label="キーワード"
              placeholder="カレー、自習室、駅名など"
              className="pl-9"
              value={filter.query ?? ''}
              onChange={(e) => setParam('q', e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <AreaSelect value={filter.area_id} onChange={(v) => setParam('area', v)} />
            <CategorySelect value={filter.category} onChange={(v) => setParam('category', v)} />
          </div>
          <div className="flex items-center justify-between gap-2">
            <ToggleGroup
              type="single"
              aria-label="投稿の種類"
              className="flex-nowrap gap-1.5"
              value={filter.kind ?? 'all'}
              onValueChange={(v) => v && setParam('kind', v === 'all' ? undefined : v)}
            >
              <ToggleGroupItem value="all" className="px-2.5">すべて</ToggleGroupItem>
              <ToggleGroupItem value="want" className="px-2.5">
                <span className="size-2.5 rounded-full bg-want ring-1 ring-white" />住民の声
              </ToggleGroupItem>
              <ToggleGroupItem value="survey" className="px-2.5">
                <span className="size-2.5 rounded-full bg-survey ring-1 ring-white" />出店調査
              </ToggleGroupItem>
            </ToggleGroup>
            <div className={cn('w-28 md:block', mobileView === 'map' && 'hidden')}>
              <Select value={filter.sort} onValueChange={(v) => setParam('sort', v === 'popular' ? undefined : v)}>
                <SelectTrigger aria-label="並び順" className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">人気順</SelectItem>
                  <SelectItem value="new">新着順</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <div className={cn('min-h-0 flex-1 overflow-y-auto max-md:pb-16 md:block', mobileView === 'map' && 'hidden')}>
          <PostList
            query={query}
            activeId={selectedId}
            empty={
              <div className="space-y-3">
                <p>条件に合う投稿はありません。</p>
                <Button variant="outline" size="sm" onClick={reset}>
                  絞り込みを解除
                </Button>
              </div>
            }
          />
        </div>
      </div>

      <div className={cn('relative min-h-0 flex-1', mobileView === 'list' && 'max-md:hidden')}>
        {/* 非表示から戻したときに地図サイズを取り直すため、表示を切り替えるたびに作り直す */}
        <DemandMap
          key={mobileView}
          posts={posts}
          area={area}
          onAreaSelect={(id) => setParam('area', id)}
          selectedId={selectedId}
          onSelect={setSelectedId}
          draft={draft}
          onDraft={setDraft}
        />
        {!selected && !draft && (
          <p className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-foreground px-3 py-2 text-xs font-bold text-background">
            {area ? '地図を押すと、その場所に投稿できます' : '街を選ぶと、お店の需要が見られます'}
          </p>
        )}
        {selected && (
          <div className="absolute inset-x-3 bottom-16 z-10 mx-auto max-w-md overflow-hidden rounded-lg border bg-card shadow-lg md:bottom-8">
            <PostRow post={selected} className="pr-12" />
            <button
              type="button"
              aria-label="選択を解除"
              className="absolute right-1 top-1 grid size-10 place-items-center rounded-md hover:bg-secondary"
              onClick={() => setSelectedId(null)}
            >
              <X className="size-4" />
            </button>
          </div>
        )}
      </div>

      <Button
        variant="dark"
        className="fixed bottom-[calc(var(--tabbar-h)+0.75rem)] left-1/2 z-30 -translate-x-1/2 shadow-lg md:hidden"
        onClick={() => setMobileView(mobileView === 'map' ? 'list' : 'map')}
      >
        {mobileView === 'map' ? <List /> : <MapIcon />}
        {mobileView === 'map' ? `一覧で見る（${posts.length}件）` : '地図で見る'}
      </Button>
    </div>
  );
}
