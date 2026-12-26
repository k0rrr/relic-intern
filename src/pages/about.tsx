import { Link } from 'react-router-dom';
import { Storefront } from '@/components/posts/storefront';
import { SurveyMark } from '@/components/surveys/survey-mark';
import { Button } from '@/components/ui/button';
import { usePageTitle } from '@/hooks/use-page-title';
import type { CategoryId } from '@/types';

const STREET: [CategoryId, number, boolean][] = [
  ['service', 0, false], ['cafe', 57, false], ['food', 231, true], ['leisure', 143, false], ['study', 312, false], ['grocery', 103, false],
];
const RESIDENT = ['お店からの調査に30秒で答えて、協力店の50円引きクーポンをもらう', '街に欲しいお店を投稿して、次の調査に答えるチケットを3枚もらう', '「欲しい」が本当にお店になったら、開店日にクーポンが届く'];
const BUSINESS = ['「この場所に〇〇があったら利用しますか？」と街の人に聞く', '価格を変えると何人来るか、回答をもとに確かめる', '開店を登録して、「欲しい」と言ってくれた人にクーポンを届ける'];

export default function AboutPage() {
  usePageTitle('HOSHIIとは');
  return (
    <>
      <section className="overflow-hidden border-b-[3px] border-foreground bg-sky">
        <div className="container pt-10 sm:pt-16">
          <h1 className="font-sign text-[min(8vw,2.1rem)] leading-[1.35] sm:text-5xl sm:leading-[1.25]">出店前に、街の<br />「行く！」を確かめる。</h1>
          <p className="mt-5 max-w-xl font-medium leading-relaxed sm:text-lg">HOSHIIは、開業を考える人と、街に欲しいお店がある人をつなぐ需要調査サービスです。</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><Link to="/">地図で調査を探す</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/signup?role=business">事業者として登録</Link></Button>
          </div>
        </div>
        <div aria-hidden="true" className="mx-auto mt-10 flex max-w-6xl justify-center gap-4 px-4 sm:justify-between">
          {STREET.map(([category, count, realized]) => <Storefront key={category} category={category} supportCount={count} realized={realized} animate className="-mb-px w-28 shrink-0 sm:w-36" />)}
        </div>
      </section>
      <section className="container mt-14 grid gap-5 md:grid-cols-2">
        <Side title="住民の方" visual={<Storefront category="food" supportCount={312} className="h-16" />} steps={RESIDENT} />
        <Side title="お店を出したい方" visual={<SurveyMark category="food" className="h-16" />} steps={BUSINESS} />
      </section>
    </>
  );
}

function Side({ title, visual, steps }: { title: string; visual: React.ReactNode; steps: string[] }) {
  return (
    <div className="rounded-lg border bg-card p-5 sm:p-7">
      {visual}
      <h2 className="mt-4 text-xl font-black">{title}</h2>
      <ul className="mt-4 divide-y border-t">{steps.map((s) => <li key={s} className="py-3.5 leading-7">{s}</li>)}</ul>
    </div>
  );
}
