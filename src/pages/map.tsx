import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, X } from 'lucide-react';
import { DemandMap } from '@/components/map/demand-map';
import type { LatLng } from '@/components/map/pins';
import { AreaSelect } from '@/components/posts/filters';
import { WantRow } from '@/components/posts/want-row';
import { SurveyCard } from '@/components/surveys/survey-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAuth } from '@/contexts/auth-context';
import { useMyAnswers, useSurveys, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { AREAS, getArea } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Survey, Want } from '@/types';

type View = 'all' | 'wants' | 'surveys';

export default function MapPage() {
  usePageTitle('地図で探す');
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const area = getArea(params.get('area') ?? '') ?? AREAS[0];
  const [view, setView] = useState<View>('all');
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<LatLng | null>(null);

  const wantsQuery = useWants({ area_id: area.id });
  const surveysQuery = useSurveys({ area_id: area.id, active_only: true });
  const { data: answers = [] } = useMyAnswers();
  const wants = view === 'surveys' ? [] : (wantsQuery.data ?? []);
  const answeredIds = new Set(answers.map((a) => a.survey_id));
  // 未回答の調査を先に並べる
  const surveys = [...(view === 'wants' ? [] : (surveysQuery.data ?? []))].sort(
    (a, b) => Number(answeredIds.has(a.id)) - Number(answeredIds.has(b.id)),
  );
  const isBusiness = user?.role === 'business';
  const card = (survey: Survey, className?: string) => (
    <SurveyCard survey={survey} answered={answeredIds.has(survey.id)} isFree={answers.length === 0} className={className} />
  );
  const selectedWant = wants.find((w) => w.id === selectedId);
  const selectedSurvey = surveys.find((s) => s.id === selectedId);

  return (
    <div className="flex h-[calc(100dvh-var(--header-h)-var(--tabbar-h))] flex-col md:flex-row">
      <h1 className="sr-only">{area.name}の「欲しい」と調査の地図</h1>
      <div className={cn('flex min-h-0 flex-col bg-card md:w-[400px] md:shrink-0 md:border-r', mobileView === 'list' && 'flex-1')}>
        <div className="flex gap-2 border-b p-2.5 md:p-3">
          <AreaSelect
            value={area.id}
            className="h-10 w-32 shrink-0"
            onChange={(id) => {
              setSelectedId(null);
              setParams({ area: id }, { replace: true });
            }}
          />
          <ToggleGroup type="single" aria-label="地図に出すもの" className="flex-1 flex-nowrap gap-1.5" value={view} onValueChange={(v) => v && setView(v as View)}>
            <ToggleGroupItem value="all" className="flex-1 px-1">両方</ToggleGroupItem>
            <ToggleGroupItem value="wants" className="flex-1 px-1">
              <span className="size-2.5 rounded-[2px] bg-want ring-1 ring-white" />欲しい
            </ToggleGroupItem>
            <ToggleGroupItem value="surveys" className="flex-1 px-1">
              <span className="size-2.5 rounded-full bg-survey ring-1 ring-white" />調査
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <div className={cn('min-h-0 flex-1 overflow-y-auto max-md:pb-20 md:block', mobileView === 'map' && 'hidden')}>
          {wantsQuery.isPending || surveysQuery.isPending ? (
            <div className="space-y-3 p-4" aria-busy="true"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
          ) : (
            <ListPane wants={wants} surveys={surveys} card={card} />
          )}
        </div>
      </div>

      <div className={cn('relative min-h-0 flex-1', mobileView === 'list' && 'max-md:hidden')}>
        {/* 非表示から戻したときに地図サイズを取り直すため、表示を切り替えるたびに作り直す */}
        <DemandMap
          key={mobileView}
          area={area}
          wants={wants}
          surveys={surveys}
          selectedId={selectedId}
          onSelect={setSelectedId}
          draft={draft}
          onDraft={setDraft}
          createPath={isBusiness ? '/biz/surveys/new' : '/posts/new'}
          createLabel={isBusiness ? 'この場所で調査する' : 'ここに欲しいを投稿'}
        />
        {!draft && (
          <p className="pointer-events-none absolute left-3 top-3 z-10 rounded-md bg-foreground px-3 py-2 text-xs font-bold text-background">
            {isBusiness ? '地図を押すと、その場所で調査できます' : '地図を押すと「欲しい」を投稿できます'}
          </p>
        )}
        {(selectedWant || selectedSurvey) && !draft && (
          <div className="absolute inset-x-3 bottom-[4.25rem] z-10 mx-auto max-w-md overflow-hidden rounded-lg border bg-card shadow-lg md:bottom-8">
            {selectedWant ? <WantRow want={selectedWant} className="pr-12" /> : selectedSurvey && card(selectedSurvey, 'pr-12')}
            <button type="button" aria-label="選択を解除" className="absolute right-1 top-1 grid size-10 place-items-center rounded-md hover:bg-secondary" onClick={() => setSelectedId(null)}>
              <X className="size-4" />
            </button>
          </div>
        )}
        {!selectedWant && !selectedSurvey && !draft && surveys.length > 0 && !isBusiness && (
          <ul aria-label="答えられる調査" className="no-scrollbar absolute inset-x-0 bottom-[4.25rem] z-10 flex snap-x gap-3 overflow-x-auto px-3 pb-1 md:hidden">
            {surveys.map((s) => (
              <li key={s.id} className="w-[19rem] max-w-[86vw] shrink-0 snap-center overflow-hidden rounded-lg border shadow-lg">
                {card(s, 'h-full justify-between')}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Button
        variant="dark"
        className="fixed bottom-[calc(var(--tabbar-h)+0.75rem)] left-1/2 z-30 -translate-x-1/2 shadow-lg md:hidden"
        onClick={() => setMobileView(mobileView === 'map' ? 'list' : 'map')}
      >
        {mobileView === 'map' ? <List /> : <MapIcon />}
        {mobileView === 'map' ? `一覧で見る（${wants.length + surveys.length}件）` : '地図で見る'}
      </Button>
    </div>
  );
}

function ListPane({ wants, surveys, card }: { wants: Want[]; surveys: Survey[]; card: (survey: Survey) => React.ReactNode }) {
  if (wants.length + surveys.length === 0) return <p className="px-4 py-10 text-center text-sm">このエリアにはまだ何もありません。</p>;
  return (
    <>
      {surveys.length > 0 && (
        <section>
          <h2 className="px-4 pb-1 pt-4 text-sm font-black">お店からの調査</h2>
          <ul className="divide-y">{surveys.map((s) => <li key={s.id}>{card(s)}</li>)}</ul>
        </section>
      )}
      {wants.length > 0 && (
        <section className="border-t">
          <h2 className="px-4 pb-1 pt-4 text-sm font-black">みんなの「欲しい」</h2>
          <ul className="divide-y">{wants.map((w) => <li key={w.id}><WantRow want={w} /></li>)}</ul>
        </section>
      )}
    </>
  );
}
