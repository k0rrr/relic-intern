import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Award, Gift } from 'lucide-react';
import { StatusMeter } from '@/components/posts/status-meter';
import { Storefront } from '@/components/posts/storefront';
import { SupportButton } from '@/components/posts/support-button';
import { SurveyMark } from '@/components/surveys/survey-mark';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useSurveys, useWant } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { DEMAND_THRESHOLDS, demandLevel } from '@/lib/constants';
import { placeName, surveyQuestion, wantSentence } from '@/lib/domain';
import { formatNumber, formatRelativeDate } from '@/lib/utils';
import type { Want } from '@/types';
import NotFoundPage from './not-found';

export default function WantDetailPage() {
  const { id = '' } = useParams();
  const { data: want, isPending, isError, refetch } = useWant(id);
  usePageTitle(want ? wantSentence(want) : undefined);

  if (isPending) return <div className="container max-w-4xl space-y-4 pt-8" aria-busy="true"><Skeleton className="h-56" /><Skeleton className="h-32" /></div>;
  if (isError) {
    return (
      <div className="container space-y-4 py-20 text-center">
        <p>投稿を読み込めませんでした。</p>
        <Button variant="outline" onClick={() => refetch()}>もう一度読み込む</Button>
      </div>
    );
  }
  if (!want) return <NotFoundPage />;
  const realized = want.status === 'realized';
  const next = DEMAND_THRESHOLDS[demandLevel(want.support_count)];

  return (
    <article>
      <div className="border-b-[3px] border-foreground bg-sky">
        <div className="container grid max-w-4xl gap-5 pt-3 sm:grid-cols-[1fr_240px] sm:gap-10 sm:pt-6">
          <div className="sm:pb-10">
            <Link to={`/map?area=${want.area_id}`} className="inline-flex items-center gap-1 py-2 text-sm font-bold hover:underline">
              <ArrowLeft className="size-4" />
              地図に戻る
            </Link>
            <p className="mt-2 text-sm">{placeName(want)}</p>
            <h1 className="mt-1 text-2xl font-black leading-snug sm:text-4xl sm:leading-snug">{wantSentence(want)}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {want.author_name}さん　{formatRelativeDate(want.created_at)}に投稿
              {realized && (
                <span className="inline-flex items-center gap-1 rounded-full bg-foreground px-2.5 py-1 text-xs font-bold text-background">
                  <Award className="size-3.5 text-primary" />発案者
                </span>
              )}
            </p>
          </div>
          <Storefront key={want.id} category={want.category} supportCount={want.support_count} realized={realized} animate className="mx-auto w-40 self-end sm:w-full" />
        </div>
      </div>

      <div className="container grid max-w-4xl gap-8 pt-6 sm:grid-cols-[1fr_240px] sm:gap-10 sm:pt-10">
        <aside className="space-y-3 sm:order-2">
          <div>
            <p className="text-sm font-bold">需要ありと答えた人</p>
            <p className="font-sign text-5xl leading-tight">{formatNumber(want.support_count)}<span className="ml-1 text-xl">人</span></p>
            {!realized && <p className="mt-1 text-sm text-muted-foreground">{next ? `あと${next - want.support_count}人で、軒先の布が1枚増えます` : '軒先の布が5枚そろいました'}</p>}
          </div>
          <SupportButton want={want} />
        </aside>
        <div className="space-y-8">
          <section className="rounded-lg border bg-card p-4 sm:p-6">
            <h2 className="mb-5 font-black">いまの状態</h2>
            <StatusMeter status={want.status} />
            <p className="mt-5 flex items-start gap-2 border-t pt-4 text-sm font-bold">
              <Gift className="size-5 shrink-0 text-want" />
              {realized ? 'この「欲しい」はお店になりました。応援した人にクーポンが届いています。' : '実現したら、お店からクーポンが届きます'}
            </p>
          </section>
          {want.note && <p className="whitespace-pre-wrap leading-8">{want.note}</p>}
          <LinkedSurveys want={want} />
        </div>
      </div>
    </article>
  );
}

function LinkedSurveys({ want }: { want: Want }) {
  const { user } = useAuth();
  const { data = [] } = useSurveys({ source_want_id: want.id, active_only: true });
  if (user?.role === 'business') {
    return want.status === 'realized' ? null : <Button asChild variant="outline"><Link to={`/biz/surveys/new?want=${want.id}`}>この「欲しい」で調査をつくる</Link></Button>;
  }
  if (data.length === 0) return null;
  return (
    <section>
      <h2 className="font-black">この投稿から始まった調査</h2>
      <ul className="mt-3 divide-y rounded-lg border bg-card">
        {data.map((s) => (
          <li key={s.id}>
            <Link to={`/surveys/${s.id}`} className="flex items-center gap-3 p-4 hover:bg-secondary/60">
              <SurveyMark category={s.category} className="h-11 shrink-0" />
              <span className="font-bold leading-snug">{surveyQuestion(s)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
