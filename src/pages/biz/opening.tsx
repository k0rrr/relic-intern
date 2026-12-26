import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Confetti } from '@/components/coupons/celebration';
import { Storefront } from '@/components/posts/storefront';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useOpening, useRegisterOpening, useSurvey, useWant } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { couponRecipients, placeName, wantSentence } from '@/lib/domain';
import { formatNumber, toDateInput } from '@/lib/utils';
import type { Survey, Want } from '@/types';
import NotFoundPage from '../not-found';

export default function OpeningPage() {
  const { id = '' } = useParams();
  usePageTitle('開店を登録');
  const { user } = useAuth();
  const { data: survey, isPending } = useSurvey(id);
  const want = useWant(survey?.source_want_id);
  const opening = useOpening(id);
  const [done, setDone] = useState<{ shopName: string; people: number; today: boolean } | null>(null);
  // 登録した直後は調査が「開店済み」に変わるため、いちど出したフォームは完了画面まで保つ
  const formShown = useRef(false);

  if (isPending || opening.isPending || (survey?.source_want_id && want.isPending)) return <div className="container pt-8"><Skeleton className="h-96" /></div>;
  if (!survey || survey.author_id !== user?.id) return <NotFoundPage />;
  if (done) return <Done {...done} survey={survey} />;
  if (survey.status === 'decided' && !opening.data) formShown.current = true;
  if (!formShown.current) return <Navigate to={`/biz/surveys/${id}`} replace />;
  return <OpeningForm survey={survey} want={want.data ?? null} onDone={setDone} />;
}

const text = (message: string) => z.string().trim().min(1, message);
const schema = z.object({
  shop_name: text('店名を入力してください'),
  opens_on: text('開店日を選んでください').refine((v) => v >= toDateInput(new Date()), '今日以降の日付を選んでください'),
  founder_benefit: text('クーポンの内容を入力してください'),
  supporter_benefit: text('クーポンの内容を入力してください'),
  coupon_limit: z.string().trim().regex(/^[1-9]\d{0,4}$/, '1以上の半角数字で入力してください'),
});
type FormValues = z.infer<typeof schema>;

function OpeningForm({ survey, want, onDone }: { survey: Survey; want: Want | null; onDone: (result: { shopName: string; people: number; today: boolean }) => void }) {
  const register = useRegisterOpening();
  const today = toDateInput(new Date());
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      shop_name: '',
      opens_on: today,
      founder_benefit: '初回1品無料',
      supporter_benefit: '初回100円引き',
      coupon_limit: String((want?.support_count ?? 0) + 1),
    },
  });
  const { errors, isSubmitting } = form.formState;
  const values = form.watch();
  const reach = want ? couponRecipients(want.support_count, Number(values.coupon_limit) || 0) : null;
  const props = (name: keyof FormValues, hasHint = false) => ({
    id: name,
    'aria-invalid': !!errors[name],
    'aria-describedby': errors[name] || hasHint ? `${name}-note` : undefined,
    ...form.register(name),
  });

  const onSubmit = async (v: FormValues) => {
    try {
      const result = { shopName: v.shop_name, people: reach?.total ?? 0, today: v.opens_on === today };
      await register.mutateAsync({ ...v, survey_id: survey.id, coupon_limit: Number(v.coupon_limit) });
      onDone(result);
      window.scrollTo(0, 0);
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="container max-w-2xl space-y-8 pt-4 sm:pt-6">
      <div>
        <Link to={`/biz/surveys/${survey.id}`} className="inline-flex items-center gap-1 py-2 text-sm font-bold hover:underline"><ArrowLeft className="size-4" />調査の結果</Link>
        <h1 className="mt-2 text-2xl font-black sm:text-3xl">開店を登録</h1>
        <p className="mt-1 text-sm">{placeName(survey)}の{survey.item}</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="shop_name" label="店名" error={errors.shop_name?.message}><Input maxLength={24} placeholder="例：駅前カレー" {...props('shop_name')} /></Field>
        <Field id="opens_on" label="開店日" hint="クーポンはこの日に届き、30日間使えます" error={errors.opens_on?.message}><Input type="date" min={today} {...props('opens_on', true)} /></Field>
      </div>

      {want && reach ? (
        <section className="space-y-5 rounded-lg border bg-card p-4 sm:p-6">
          <div>
            <h2 className="text-lg font-black">実現クーポン</h2>
            <p className="mt-1 text-sm">「{wantSentence(want)}」と言ってくれた人に届きます。</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="founder_benefit" label="発案者へ" hint="投稿した人。「発案者」バッジも付きます" error={errors.founder_benefit?.message}><Input maxLength={14} {...props('founder_benefit', true)} /></Field>
            <Field id="supporter_benefit" label="共感者へ" hint="「需要あり！」を付けた人" error={errors.supporter_benefit?.message}><Input maxLength={14} {...props('supporter_benefit', true)} /></Field>
          </div>
          <Field id="coupon_limit" label="配布枚数の上限" hint="発案者を優先し、残りを「需要あり！」が早かった順に配ります" error={errors.coupon_limit?.message}>
            <div className="flex items-center gap-2"><Input inputMode="numeric" className="w-28 text-right" {...props('coupon_limit', true)} />枚</div>
          </Field>
          <div className="rounded-lg bg-accent p-4" aria-live="polite">
            <p className="text-sm font-bold">届く人数</p>
            <p className="text-4xl font-black">{formatNumber(reach.total)}<span className="ml-1 text-base">人</span></p>
            <p className="mt-1 text-sm">発案者 {reach.founder}人　共感者 {formatNumber(reach.supporters)}人</p>
            {reach.total < reach.eligible && <p className="mt-1 text-sm font-bold">対象の{formatNumber(reach.eligible)}人のうち、{formatNumber(reach.eligible - reach.total)}人には上限のため届きません。</p>}
          </div>
          <p className="text-xs text-muted-foreground">割引の費用は、お店の負担になります。登録したあとは内容を変更できません。</p>
        </section>
      ) : (
        <p className="rounded-lg bg-secondary px-4 py-3 text-sm">この調査は「欲しい」の投稿と紐づいていないため、実現クーポンは届きません。</p>
      )}
      <Button type="submit" size="lg" className="h-14 w-full text-lg" disabled={isSubmitting}>
        {isSubmitting ? '登録しています…' : values.opens_on > today ? '開店予定を登録' : '開店を登録'}{!isSubmitting && reach ? 'してクーポンを届ける' : ''}
      </Button>
    </form>
  );
}

function Done({ shopName, people, today, survey }: { shopName: string; people: number; today: boolean; survey: Survey }) {
  return (
    <div className="relative overflow-hidden">
      {today && <Confetti />}
      <div className="container flex max-w-lg flex-col items-center gap-5 py-14 text-center" role="status">
        <Storefront category={survey.category} supportCount={0} realized={today} animate className="w-44" />
        <h1 className="text-2xl font-black">{today ? `「${shopName}」の開店、おめでとうございます！` : `「${shopName}」の開店予定を登録しました`}</h1>
        {people > 0 && <p>{today ? `「欲しい」と言ってくれた${formatNumber(people)}人に、クーポンを届けました。` : `開店日に、${formatNumber(people)}人へクーポンが届きます。`}</p>}
        <Button asChild size="lg"><Link to="/biz">自分の調査に戻る</Link></Button>
      </div>
    </div>
  );
}
