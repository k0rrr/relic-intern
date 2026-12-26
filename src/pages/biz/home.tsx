import { Link } from 'react-router-dom';
import { ChevronRight, Plus } from 'lucide-react';
import { WantRow } from '@/components/posts/want-row';
import { SurveyMark } from '@/components/surveys/survey-mark';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useSurveys, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { SURVEY_STATUS_LABEL } from '@/lib/constants';
import { placeName } from '@/lib/domain';
import { cn, formatNumber, formatYen } from '@/lib/utils';

export default function BizHomePage() {
  usePageTitle('自分の調査');
  const { user } = useAuth();
  const { data: surveys = [], isPending } = useSurveys({ author_id: user?.id }, !!user);
  const { data: wants = [] } = useWants({ sort: 'new' });

  return (
    <div className="container grid items-start gap-10 pt-8 lg:grid-cols-[3fr_2fr]">
      <section>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-black">自分の調査</h1>
          <Button asChild><Link to="/biz/surveys/new"><Plus />調査をつくる</Link></Button>
        </div>
        {isPending ? (
          <Skeleton className="mt-4 h-64" />
        ) : surveys.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-input px-4 py-10 text-center text-sm text-muted-foreground">
            まだ調査がありません。出したいお店と場所を決めて、街の人に聞いてみましょう。
          </p>
        ) : (
          <ul className="mt-4 divide-y overflow-hidden rounded-lg border bg-card">
            {surveys.map((s) => (
              <li key={s.id}>
                <Link to={`/biz/surveys/${s.id}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-secondary/60 focus-visible:ring-inset">
                  <SurveyMark category={s.category} className="h-11 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs text-muted-foreground">{placeName(s)}</span>
                    <span className="block font-bold leading-snug">{formatYen(s.price)}の{s.item}</span>
                    <span className={cn('mt-1 inline-block rounded-sm px-1.5 text-xs font-bold leading-5', s.status === 'active' ? 'bg-secondary' : 'bg-foreground text-background')}>
                      {SURVEY_STATUS_LABEL[s.status]}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-xs">回答<strong className="ml-1 text-xl font-black">{formatNumber(s.answer_count)}</strong>件</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <div className="flex h-11 items-center justify-between">
          <h2 className="text-lg font-black">新しく届いた「欲しい」</h2>
          <Link to="/ranking" className="py-2 text-sm font-bold underline underline-offset-4">ランキング</Link>
        </div>
        <ul className="mt-4 divide-y overflow-hidden rounded-lg border bg-card">
          {wants.filter((w) => w.status !== 'realized').slice(0, 5).map((w) => <li key={w.id}><WantRow want={w} /></li>)}
        </ul>
      </section>
    </div>
  );
}
