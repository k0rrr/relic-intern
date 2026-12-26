import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ticket } from 'lucide-react';
import { toast } from 'sonner';
import { CouponPrinter, RewardScreen, TicketFan } from '@/components/coupons/celebration';
import { AnswerForm } from '@/components/surveys/answer-form';
import { SurveyMark } from '@/components/surveys/survey-mark';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useAnswerSurvey, useMyAnswers, useSurvey, useSurveys } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { TICKETS } from '@/lib/constants';
import { formatHours, placeName, surveyQuestion } from '@/lib/domain';
import type { Coupon, Survey } from '@/types';
import NotFoundPage from './not-found';

export default function SurveyPage() {
  const { id = '' } = useParams();
  // 別の調査へ移ったら、獲得画面や途中の回答を持ち越さない
  return <SurveyScreen key={id} id={id} />;
}

function SurveyScreen({ id }: { id: string }) {
  usePageTitle('調査に答える');
  const { user, loading } = useAuth();
  const survey = useSurvey(id);
  const answers = useMyAnswers();
  const answer = useAnswerSurvey(id);

  if (loading || survey.isPending || (user && answers.isPending)) {
    return <div className="container max-w-lg space-y-4 pt-8" aria-busy="true"><Skeleton className="h-24" /><Skeleton className="h-56" /></div>;
  }
  if (!survey.data) return <NotFoundPage />;
  if (answer.data) return <CouponReward coupon={answer.data} survey={survey.data} />;

  const mine = answers.data ?? [];
  const isFree = mine.length === 0;
  const body = () => {
    if (!user) {
      return (
        <Notice title={surveyQuestion(survey.data!)} text="はじめての回答はチケットなしで、すぐクーポンがもらえます。">
          <Button asChild size="lg"><Link to={`/signup?next=${encodeURIComponent(`/surveys/${id}`)}`}>無料で登録して答える</Link></Button>
          <Button asChild variant="ghost"><Link to={`/login?next=${encodeURIComponent(`/surveys/${id}`)}`}>ログイン</Link></Button>
        </Notice>
      );
    }
    if (user.role === 'business') {
      return <Notice title={surveyQuestion(survey.data!)} text="調査に答えられるのは住民アカウントだけです。"><Button asChild variant="outline"><Link to="/map">地図に戻る</Link></Button></Notice>;
    }
    // 送信中は回答数やチケットが先に変わるので、フォームのまま待つ
    if (!answer.isPending && mine.some((a) => a.survey_id === id)) {
      return (
        <Notice title="この調査には回答済みです" text={surveyQuestion(survey.data!)}>
          <Button asChild><Link to="/mypage">もらったクーポンを見る</Link></Button>
          <Button asChild variant="ghost"><Link to="/map">ほかの調査を探す</Link></Button>
        </Notice>
      );
    }
    if (survey.data!.status !== 'active') {
      return <Notice title="この調査は受け付けを終了しました" text={surveyQuestion(survey.data!)}><Button asChild><Link to="/map">ほかの調査を探す</Link></Button></Notice>;
    }
    if (!answer.isPending && !isFree && user.ticket_count < TICKETS.answer) return <NeedTicket surveyId={id} areaId={survey.data!.area_id} />;
    return (
      <>
        <p className="mb-3 flex items-center gap-1.5 text-sm font-bold">
          <Ticket className="size-4" />
          {isFree ? 'はじめての回答なので、チケットは要りません' : `チケットを1枚使います（いま${user.ticket_count}枚）`}
        </p>
        <AnswerForm
          survey={survey.data!}
          submitting={answer.isPending}
          onSubmit={(input) =>
            answer.mutate(input, { onError: (e) => toast.error(e.message) })
          }
        />
      </>
    );
  };

  return (
    <div className="container max-w-lg pt-3 sm:pt-8">
      <Link to={`/map?area=${survey.data.area_id}`} className="inline-flex items-center gap-1 py-2 text-sm font-bold hover:underline">
        <ArrowLeft className="size-4" />
        地図に戻る
      </Link>
      <div className="mb-5 mt-2 flex items-center gap-3 rounded-lg border bg-card p-3">
        <SurveyMark category={survey.data.category} className="h-14 shrink-0" />
        <div className="min-w-0 text-sm">
          <p className="font-bold">{survey.data.item}</p>
          <p className="text-xs text-muted-foreground">{placeName(survey.data)}　{formatHours(survey.data)}</p>
          {survey.data.note && <p className="mt-1 leading-snug">{survey.data.note}</p>}
        </div>
      </div>
      {body()}
    </div>
  );
}

function Notice({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="space-y-4 py-4 text-center">
      <h1 className="text-2xl font-black leading-snug">{title}</h1>
      <p className="text-sm text-muted-foreground">{text}</p>
      <div className="grid gap-2 pt-2">{children}</div>
    </div>
  );
}

function NeedTicket({ surveyId, areaId }: { surveyId: string; areaId: string }) {
  return (
    <div className="space-y-5 py-2 text-center">
      <h1 className="text-2xl font-black leading-snug">答えるには、チケットが1枚必要です</h1>
      <TicketFan count={3} />
      <p className="text-lg font-bold">「欲しい」を投稿すると、チケットが3枚もらえます</p>
      <p className="text-sm text-muted-foreground">街にあったらいいなと思うお店を選ぶだけ。投稿したら、この調査に戻れます。</p>
      <div className="grid gap-2">
        <Button asChild size="lg">
          <Link to={`/posts/new?area=${areaId}&next=${encodeURIComponent(`/surveys/${surveyId}`)}`}>投稿して3枚もらう</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to={`/ranking?area=${areaId}`}>「需要あり！」を付けて1枚もらう</Link>
        </Button>
      </div>
    </div>
  );
}

function CouponReward({ coupon, survey }: { coupon: Coupon; survey: Survey }) {
  const { data: surveys = [] } = useSurveys({ area_id: survey.area_id, active_only: true });
  const { data: answers = [] } = useMyAnswers();
  const next = surveys.find((s) => s.id !== survey.id && !answers.some((a) => a.survey_id === s.id));
  return (
    <RewardScreen title="クーポン、もらった！" visual={<CouponPrinter coupon={coupon} />}>
      <p>回答ありがとうございます。{coupon.place}の「{coupon.shop_name}」で、今日から使えます。</p>
      <div className="grid w-full max-w-sm gap-2">
        {next && <Button asChild size="lg"><Link to={`/surveys/${next.id}`}>次の調査に答える</Link></Button>}
        <Button asChild size="lg" variant="outline"><Link to="/mypage">マイページで見る</Link></Button>
      </div>
    </RewardScreen>
  );
}
