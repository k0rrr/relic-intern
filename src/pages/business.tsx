import { Link } from 'react-router-dom';
import { Check, Minus } from 'lucide-react';
import { BarChart } from '@/components/dashboard/bar-chart';
import { Storefront } from '@/components/posts/storefront';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth-context';
import { usePageTitle } from '@/hooks/use-page-title';

const FEATURES: [name: string, free: boolean, pro: boolean][] = [
  ['エリア別の需要ランキング', true, true],
  ['投稿ごとの賛同者数とひとこと', true, true],
  ['出店調査の投稿', true, true],
  ['希望価格の分布', false, true],
  ['利用頻度と月の利用回数の目安', false, true],
  ['使いたい時間帯の分布', false, true],
];

export default function BusinessPage() {
  usePageTitle('事業者の方へ');
  const { user } = useAuth();
  const isBusiness = user?.role === 'business';
  const start = isBusiness
    ? { to: '/dashboard', label: 'ダッシュボードを開く' }
    : { to: '/signup?role=business&next=%2Fdashboard', label: '事業者として無料で登録' };

  return (
    <>
      <section className="border-b-[3px] border-foreground bg-sky">
        <div className="container grid gap-8 pt-10 md:grid-cols-[1fr_300px] md:gap-12 md:pt-16">
          <div className="md:pb-16">
            <h1 className="font-sign text-3xl leading-snug sm:text-5xl sm:leading-tight">店を出す前に、街の声を聞く。</h1>
            <p className="mt-5 max-w-xl leading-relaxed sm:text-lg">
              どの街で、何が、いくらなら求められているのか。住民の投稿と回答から、出店や新サービスの計画に使える材料を集められます。
            </p>
            <Button asChild size="lg" className="mt-7 w-full sm:w-auto"><Link to={start.to}>{start.label}</Link></Button>
          </div>
          <Storefront kind="survey" category="cafe" supportCount={151} animate className="mx-auto w-48 self-end md:w-full" />
        </div>
      </section>

      <section className="container mt-14 grid items-center gap-8 md:grid-cols-2 md:gap-16 sm:mt-20">
        <div>
          <h2 className="text-2xl font-black sm:text-3xl">需要を見つける</h2>
          <p className="mt-4 leading-8">
            エリアとカテゴリを選ぶと、賛同が多い順に投稿が並びます。気になる投稿を選べば、払ってもよい価格、使う頻度、使いたい時間帯まで確認できます。
          </p>
        </div>
        <div className="rounded-lg border bg-card p-5">
          <BarChart
            title="払ってもよい価格"
            note="表示例（架空の数字）"
            bars={[
              { key: 'a', label: '500円まで', count: 118 },
              { key: 'b', label: '501〜800円', count: 74 },
              { key: 'c', label: '801〜1,200円', count: 21 },
            ]}
          />
        </div>
      </section>

      <section className="container mt-14 grid items-center gap-8 md:grid-cols-2 md:gap-16 sm:mt-20">
        <div className="md:order-2">
          <h2 className="text-2xl font-black sm:text-3xl">開業前に聞いてみる</h2>
          <p className="mt-4 leading-8">
            出店したい場所を地図で選び、計画を書いて投稿します。近くの住民が「利用したい！」と答え、希望の価格や時間帯も教えてくれます。
          </p>
        </div>
        <blockquote className="rounded-lg border-l-[12px] border-survey bg-card p-6 text-xl font-black leading-relaxed">
          下北沢 一番街に「ボードゲームが遊べるバー」を出したら、利用しますか？
        </blockquote>
      </section>

      <section className="container mt-16 max-w-3xl sm:mt-24">
        <h2 className="text-2xl font-black sm:text-3xl">無料でできること、有料でできること</h2>
        <table className="mt-6 w-full overflow-hidden rounded-lg border bg-card text-sm">
          <thead>
            <tr className="border-b">
              <th scope="col" className="px-4 py-3 text-left font-bold">機能</th>
              <th scope="col" className="w-20 py-3 font-black sm:w-32">無料</th>
              <th scope="col" className="w-20 bg-accent py-3 font-black sm:w-32">有料</th>
            </tr>
          </thead>
          <tbody>
            {FEATURES.map(([name, free, pro]) => (
              <tr key={name} className="border-b last:border-0">
                <th scope="row" className="px-4 py-3.5 text-left font-medium">{name}</th>
                <td className="text-center"><Mark on={free} /></td>
                <td className="bg-accent text-center"><Mark on={pro} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-sm text-muted-foreground">有料プランの料金は準備中です。決まりしだい、このページでお知らせします。</p>
        <Button asChild size="lg" className="mt-6 w-full sm:w-auto"><Link to={start.to}>{start.label}</Link></Button>
      </section>
    </>
  );
}

function Mark({ on }: { on: boolean }) {
  return on ? (
    <Check className="mx-auto size-5" role="img" aria-label="利用できます" />
  ) : (
    <Minus className="mx-auto size-5 text-muted-foreground" role="img" aria-label="利用できません" />
  );
}
