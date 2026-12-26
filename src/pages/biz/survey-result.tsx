import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Store } from 'lucide-react';
import { toast } from 'sonner';
import { BarChart } from '@/components/biz/bar-chart';
import { PriceSimulator } from '@/components/biz/price-simulator';
import { WantRow } from '@/components/posts/want-row';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useDecideOpening, useOpening, useSurvey, useSurveyAnswers, useWant } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { NO_REASONS, SURVEY_STATUS_LABEL, TIME_SLOTS, VISIT_OPTIONS } from '@/lib/constants';
import { formatHours, placeName } from '@/lib/domain';
import { formatNumber, formatYen } from '@/lib/utils';
import type { AnonymousAnswer, Survey } from '@/types';
import NotFoundPage from '../not-found';

export default function SurveyResultPage() {
  const { id = '' } = useParams();
  const survey = useSurvey(id);
  const answers = useSurveyAnswers(id);
  usePageTitle(survey.data ? `${survey.data.item}の結果` : '調査の結果');

  if (survey.isPending || answers.isPending) return <div className="container space-y-4 pt-8" aria-busy="true"><Skeleton className="h-24" /><Skeleton className="h-80" /></div>;
  if (!survey.data) return <NotFoundPage />;
  if (answers.isError) return <p className="container py-20 text-center">{answers.error.message}</p>;
  const s = survey.data;
  const yes = answers.data.filter((a) => a.will_use);
  const no = answers.data.filter((a) => !a.will_use);

  return (
    <div className="container space-y-8 pt-4 sm:pt-6">
      <div>
        <Link to="/biz" className="inline-flex items-center gap-1 py-2 text-sm font-bold hover:underline"><ArrowLeft className="size-4" />自分の調査</Link>
        <p className="mt-2 text-sm">{placeName(s)}　{formatHours(s)}　{SURVEY_STATUS_LABEL[s.status]}</p>
        <h1 className="mt-1 text-2xl font-black leading-snug sm:text-3xl">{formatYen(s.price)}の{s.item}</h1>
      </div>

      <NextStep survey={s} />

      {answers.data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-input px-4 py-12 text-center text-sm text-muted-foreground">
          まだ回答がありません。住民の地図に調査のピンが出ています。回答が届くと、ここに結果が表示されます。
        </p>
      ) : (
        <>
          <Overview yes={yes.length} total={answers.data.length} latest={latestAnswer(answers.data, s)} />
          <PriceSimulator survey={s} answers={answers.data} />
          <section className="grid gap-10 rounded-lg border bg-card p-4 sm:p-6 lg:grid-cols-3 lg:gap-8">
            <BarChart title="行く頻度" bars={VISIT_OPTIONS.map((o) => ({ key: String(o.value), label: o.label, count: yes.filter((a) => a.monthly_visits === o.value).length }))} />
            <BarChart title="行きたい時間帯" bars={TIME_SLOTS.map((o) => ({ key: o.id, label: o.label, sub: o.range, count: yes.filter((a) => a.time_slot === o.id).length }))} />
            <BarChart title="利用しない理由" bars={NO_REASONS.map((o) => ({ key: o.id, label: o.label, count: no.filter((a) => a.no_reason === o.id).length }))} />
          </section>
        </>
      )}
    </div>
  );
}

function Overview({ yes, total, latest }: { yes: number; total: number; latest: AnonymousAnswer | null }) {
  const percent = Math.round((yes / total) * 100);
  return (
    <section className="rounded-lg border bg-card p-4 sm:p-6">
      <dl className="flex gap-10">
        <div>
          <dt className="text-sm font-bold">回答数</dt>
          <dd className="text-4xl font-black">{formatNumber(total)}<span className="ml-1 text-base">件</span></dd>
        </div>
        <div>
          <dt className="text-sm font-bold">利用したい人</dt>
          <dd className="text-4xl font-black">{percent}<span className="ml-0.5 text-base">%</span></dd>
        </div>
      </dl>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-survey/20" role="img" aria-label={`利用したい${yes}人、利用しない${total - yes}人`}>
        <div className="h-full rounded-full bg-survey transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">利用したい {formatNumber(yes)}人　／　利用しない {formatNumber(total - yes)}人</p>
      {latest && (
        <p className="mt-4 rounded-md bg-accent px-3 py-2.5 text-sm">
          <strong className="mr-2">新しい回答（{formatClock(latest.created_at)}）</strong>
          {describeAnswer(latest)}
        </p>
      )}
    </section>
  );
}

/** 調査開始後に届いた、いちばん新しい回答 */
function latestAnswer(answers: AnonymousAnswer[], survey: Survey) {
  const latest = answers.reduce((a, b) => (b.created_at > a.created_at ? b : a));
  return latest.created_at > survey.created_at ? latest : null;
}
const formatClock = (iso: string) =>
  new Date(iso).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function describeAnswer(a: AnonymousAnswer) {
  if (!a.will_use) return `利用しない・${NO_REASONS.find((r) => r.id === a.no_reason)?.label}`;
  const visits = VISIT_OPTIONS.find((o) => o.value === a.monthly_visits)?.label;
  const slot = TIME_SLOTS.find((o) => o.id === a.time_slot)?.label;
  return `利用する・${formatYen(a.max_price)}まで・${visits}・${slot}`;
}

/** 調査中 → 出店決定 → 開店登録 の、次にやることだけを出す */
function NextStep({ survey }: { survey: Survey }) {
  const { data: want } = useWant(survey.source_want_id);
  const { data: opening } = useOpening(survey.id);
  const decide = useDecideOpening(survey.id);
  const step = (): { text: string; action?: ReactNode } => {
    if (survey.status === 'active') {
      return {
        text: '手応えがあれば、出店を決めましょう。決めると回答の受け付けを終了します。',
        action: (
          <Button
            variant="dark"
            disabled={decide.isPending}
            onClick={() => decide.mutate(undefined, { onSuccess: () => toast(want ? '出店を決めました。投稿した人たちに知らせました' : '出店を決めました'), onError: (e) => toast.error(e.message) })}
          >
            出店を決める
          </Button>
        ),
      };
    }
    if (opening && !opening.delivered_at) return { text: `${opening.opens_on.split('-').join('/')}に「${opening.shop_name}」が開店予定です。クーポンは開店日に届きます。` };
    if (survey.status === 'opened') return { text: opening ? `「${opening.shop_name}」を開店しました。` : '開店しました。' };
    return {
      text: want ? '開店したら登録しましょう。「欲しい」と言ってくれた人にクーポンが届きます。' : '開店したら登録しましょう。',
      action: <Button asChild><Link to={`/biz/surveys/${survey.id}/open`}><Store />開店しました</Link></Button>,
    };
  };
  const { text, action } = step();
  return (
    <section className="overflow-hidden rounded-lg border-2 border-foreground bg-card">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold leading-relaxed">{text}</p>
        {action}
      </div>
      {want && (
        <div className="border-t">
          <p className="px-4 pt-3 text-xs text-muted-foreground">元になった「欲しい」</p>
          <WantRow want={want} />
        </div>
      )}
    </section>
  );
}
