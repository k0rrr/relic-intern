import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Map, Plus } from 'lucide-react';
import { Storefront } from '@/components/posts/storefront';
import { WantRow } from '@/components/posts/want-row';
import { SurveyCard } from '@/components/surveys/survey-card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { useMyAnswers, useSurveys, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { placeName } from '@/lib/domain';
import { formatNumber, formatYen } from '@/lib/utils';
import type { Survey, Want } from '@/types';

export default function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <OpenSurveys />
      <TopWants />
      <BothSides />
    </>
  );
}

function Hero() {
  const { data: wants = [] } = useWants({});
  const { data: surveys = [] } = useSurveys({ active_only: true });
  return (
    <section className="overflow-hidden bg-sky">
      <div className="container pt-10 sm:pt-16">
        <h1 className="font-sign text-[min(8vw,2.1rem)] leading-[1.35] sm:text-5xl sm:leading-[1.25] lg:text-6xl lg:leading-[1.2]">
          「あったらいいのに」を、
          <br />
          お店にしよう。
        </h1>
        <p className="mt-5 max-w-xl text-base font-medium leading-relaxed sm:text-lg">
          HOSHIIは、いわき市に欲しいお店やサービスを地図に集めて、出店を考える事業者に届けるサービスです。
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/posts/new"><Plus />欲しいお店を投稿する</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/map"><Map />地図で需要を見る</Link>
          </Button>
        </div>
      </div>
      <Street shops={pickStreet(wants, surveys)} />
    </section>
  );
}

type Shop = { type: 'want'; data: Want } | { type: 'survey'; data: Survey };

/** 需要の大小、調査中、実現した店が並んで見えるように選ぶ */
function pickStreet(wants: Want[], surveys: Survey[]): Shop[] {
  const wantIds = ['w14', 'w04', 'w09', 'w01', 'w07'];
  const picked = wantIds.flatMap((id) => wants.find((w) => w.id === id) ?? []);
  const shops: Shop[] = (picked.length === wantIds.length ? picked : wants.slice(0, 5)).map((data) => ({ type: 'want', data }));
  const survey = surveys.find((s) => s.id === 's05') ?? surveys[0];
  if (survey) shops.splice(3, 0, { type: 'survey', data: survey });
  return shops;
}

/** まだない店が並ぶ通り。どれも実際の投稿や調査で、押すと詳細へ移動する */
function Street({ shops }: { shops: Shop[] }) {
  return (
    <div className="mt-10 sm:mt-14">
      <p className="container text-xs font-bold">いわきの、まだない店　賛同が集まるほど色がつきます</p>
      <div className="border-b-[3px] border-foreground">
        <ul className="no-scrollbar mx-auto flex min-h-56 max-w-[1240px] snap-x items-end gap-4 overflow-x-auto px-4 pt-4 sm:min-h-64 sm:px-6 lg:justify-between">
          {shops.map((shop) => {
            const isWant = shop.type === 'want';
            const price = isWant ? shop.data.desired_price : shop.data.price;
            const count = isWant ? shop.data.support_count : shop.data.answer_count;
            const realized = isWant && shop.data.status === 'realized';
            return (
              <li key={shop.data.id} className="w-36 shrink-0 snap-center sm:w-44">
                <Link to={`/${isWant ? 'posts' : 'surveys'}/${shop.data.id}`} className="group block rounded-t-md text-center focus-visible:ring-inset">
                  <span className="block text-xs">{placeName(shop.data)}</span>
                  <span className="mt-0.5 block text-pretty text-sm font-black leading-snug [word-break:auto-phrase] group-hover:underline">
                    {price ? `${formatYen(price)}の` : ''}{shop.data.item}
                  </span>
                  <span className="mb-2 mt-1 block text-xs">
                    {realized ? <strong className="text-sm">実現しました！</strong> : <><strong className="text-sm">{formatNumber(count)}</strong>人が{isWant ? '賛同' : '調査に回答'}</>}
                  </span>
                  <Storefront category={shop.data.category} supportCount={count} realized={realized} tone={shop.type} animate className="-mb-0.5 w-full" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function OpenSurveys() {
  const { user } = useAuth();
  const { data: surveys = [] } = useSurveys({ active_only: true });
  const { data: answers = [] } = useMyAnswers();
  const answered = new Set(answers.map((a) => a.survey_id));
  const open = surveys.filter((s) => !answered.has(s.id)).slice(0, 3);
  if (user?.role === 'business' || open.length === 0) return null;
  return (
    <Section title="30秒答えて、50円引きクーポン" note={answers.length === 0 ? 'お店を出したい人からの質問です。はじめての1回は、チケットなしで答えられます。' : 'お店を出したい人からの質問です。1回答につきチケットを1枚使います。'} link={{ to: '/map', label: '地図で探す' }}>
      <ul className="grid gap-4 md:grid-cols-3">
        {open.map((s) => (
          <li key={s.id} className="overflow-hidden rounded-lg border">
            <SurveyCard survey={s} answered={false} isFree={answers.length === 0} className="h-full justify-between" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

function TopWants() {
  const { data: wants = [] } = useWants({});
  return (
    <Section title="いま、欲しがられているお店" link={{ to: '/ranking', label: 'ランキングを見る' }}>
      <ol className="divide-y overflow-hidden rounded-lg border bg-card">
        {wants.filter((w) => w.status !== 'realized').slice(0, 5).map((w, i) => <li key={w.id}><WantRow want={w} rank={i + 1} /></li>)}
      </ol>
    </Section>
  );
}

function BothSides() {
  const { user } = useAuth();
  return (
    <Section title="「欲しい」がお店になるまで">
      <div className="grid gap-5 md:grid-cols-2">
        <Side
          bar="bg-want"
          title="街に欲しいものがある人"
          steps={['欲しいお店を投稿すると、調査に答えるチケットが3枚もらえる', '調査に答えると、協力店の50円引きクーポンがもらえる', '投稿や「需要あり！」がお店になったら、開店日にクーポンが届く']}
          action={{ to: '/posts/new', label: '欲しいお店を投稿する' }}
        />
        <Side
          id="business"
          bar="bg-survey"
          title="お店を出したい事業者の方"
          steps={['「この場所に〇〇があったら利用しますか？」と街の人に聞く', '価格を変えると何人来るか、回答をもとに確かめる', '開店を登録して、「欲しい」と言ってくれた人にクーポンを届ける']}
          action={user?.role === 'business' ? { to: '/biz', label: '自分の調査を見る' } : { to: '/signup?role=business', label: '事業者として登録する' }}
        />
      </div>
    </Section>
  );
}

function Section({ title, note, link, children }: { title: string; note?: string; link?: { to: string; label: string }; children: ReactNode }) {
  return (
    <section className="container mt-14 sm:mt-20">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-2xl font-black sm:text-3xl">{title}</h2>
          {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
        </div>
        {link && (
          <Link to={link.to} className="flex shrink-0 items-center gap-1 py-2 text-sm font-bold hover:underline">
            {link.label} <ArrowRight className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Side({ id, bar, title, steps, action }: { id?: string; bar: string; title: string; steps: string[]; action: { to: string; label: string } }) {
  return (
    <div id={id} className="flex scroll-mt-32 flex-col overflow-hidden rounded-lg border bg-card">
      <div className={`h-3 ${bar}`} />
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <h3 className="text-xl font-black">{title}</h3>
        <ul className="mb-6 mt-4 divide-y border-y">
          {steps.map((step) => <li key={step} className="py-3 leading-7">{step}</li>)}
        </ul>
        <Button asChild variant="outline" className="mt-auto w-full sm:w-fit">
          <Link to={action.to}>{action.label}<ArrowRight /></Link>
        </Button>
      </div>
    </div>
  );
}
