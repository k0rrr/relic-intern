import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Map, Plus } from 'lucide-react';
import { placeName } from '@/components/posts/post-bits';
import { PostList } from '@/components/posts/post-list';
import { Storefront } from '@/components/posts/storefront';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePageTitle } from '@/hooks/use-page-title';
import { usePosts } from '@/hooks/use-posts';
import { AREAS } from '@/lib/constants';
import { formatNumber } from '@/lib/utils';
import type { Post } from '@/types';

export default function HomePage() {
  usePageTitle();
  return (
    <>
      <Hero />
      <AreaPicks />
      <BothSides />
    </>
  );
}

function Hero() {
  const { data: posts = [] } = usePosts({ sort: 'popular' });
  return (
    <section className="overflow-hidden bg-sky">
      <div className="container pt-10 sm:pt-16">
        <h1 className="font-sign text-[min(8vw,2.1rem)] leading-[1.35] sm:text-5xl sm:leading-[1.25] lg:text-6xl lg:leading-[1.2]">
          「あったらいいのに」を、
          <br />
          お店にしよう。
        </h1>
        <p className="mt-5 max-w-xl text-base font-medium leading-relaxed sm:text-lg">
          HOSHIIは、街に欲しいお店やサービスを地図に集めて、出店を考える事業者に届けるサービスです。
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link to="/posts/new">
              <Plus />
              欲しいお店を投稿する
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/map">
              <Map />
              地図で需要を見る
            </Link>
          </Button>
        </div>
      </div>
      <Street posts={pickStreet(posts)} />
    </section>
  );
}

/** 需要の大小が並んで見えるように、のれんの枚数が違う店を選ぶ */
function pickStreet(posts: Post[]) {
  const ids = ['p17', 'p04', 'p01', 'p07', 'p10', 'p08'];
  const picked = ids.flatMap((id) => posts.find((p) => p.id === id) ?? []);
  return picked.length >= 5 ? picked : posts.slice(0, 6);
}

/** まだない店が並ぶ通り。どれも実際の投稿で、押すと詳細へ移動する */
function Street({ posts }: { posts: Post[] }) {
  return (
    <div className="mt-10 sm:mt-14">
      <p className="container text-xs font-bold">まだない店の通り　賛同が集まるほど、軒先に色がつきます</p>
      <div className="border-b-[3px] border-foreground">
        <ul className="no-scrollbar mx-auto flex min-h-56 max-w-[1240px] snap-x items-end gap-4 overflow-x-auto px-4 pt-4 sm:min-h-64 sm:px-6 lg:justify-between">
          {posts.map((post) => (
            <li key={post.id} className="w-36 shrink-0 snap-center sm:w-44">
              <Link to={`/posts/${post.id}`} className="group block rounded-t-md text-center focus-visible:ring-inset">
                <span className="block text-xs">{placeName(post)}</span>
                <span className="mt-0.5 block text-pretty text-sm font-black leading-snug [word-break:auto-phrase] group-hover:underline">
                  {post.title}
                </span>
                <span className="mb-2 mt-1 block text-xs">
                  <strong className="text-sm">{formatNumber(post.support_count)}</strong>人が賛同
                </span>
                <Storefront
                  kind={post.kind}
                  category={post.category}
                  supportCount={post.support_count}
                  animate
                  className="-mb-0.5 w-full"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function AreaPicks() {
  const [area, setArea] = useState('all');
  const query = usePosts({ area_id: area === 'all' ? undefined : area, sort: 'popular', limit: 5 });
  return (
    <section className="container mt-14 sm:mt-20">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-2xl font-black sm:text-3xl">いま、欲しがられているお店</h2>
        <Link to="/ranking" className="hidden shrink-0 items-center gap-1 py-2 text-sm font-bold hover:underline sm:flex">
          ランキングを見る <ArrowRight className="size-4" />
        </Link>
      </div>
      <Tabs value={area} onValueChange={setArea}>
        <TabsList aria-label="エリア">
          <TabsTrigger value="all">すべて</TabsTrigger>
          {AREAS.map((a) => (
            <TabsTrigger key={a.id} value={a.id}>
              {a.name}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={area} className="rounded-b-lg border border-t-0 bg-card">
          <PostList query={query} ranked showDescription skeletonRows={5} empty="このエリアの投稿はまだありません。" />
        </TabsContent>
      </Tabs>
      <Button asChild variant="outline" className="mt-4 w-full sm:hidden">
        <Link to="/ranking">ランキングを見る</Link>
      </Button>
    </section>
  );
}

function BothSides() {
  return (
    <section className="container mt-16 sm:mt-24">
      <h2 className="text-2xl font-black sm:text-3xl">住民からも、事業者からも投稿できます</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Side
          bar="bg-want"
          title="街に欲しいものがある人"
          steps={['地図で場所を選び、欲しいお店を投稿する', '同じ気持ちの人が「需要あり！」で賛同する', '希望価格や使う頻度を答えて、需要を具体的にする']}
          action={{ to: '/posts/new', label: '欲しいお店を投稿する' }}
        />
        <Side
          bar="bg-survey"
          title="出店や新サービスを考えている人"
          steps={['エリアごとに集まった需要を確認する', '「ここに出したら利用しますか？」と開業前に聞く', '価格・頻度・時間帯の分析から計画を固める']}
          action={{ to: '/business', label: '事業者向け機能を見る' }}
        />
      </div>
    </section>
  );
}

function Side({ bar, title, steps, action }: { bar: string; title: string; steps: string[]; action: { to: string; label: string } }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <div className={`h-3 ${bar}`} />
      <div className="flex flex-1 flex-col p-5 sm:p-7">
        <h3 className="text-xl font-black">{title}</h3>
        <ol className="mb-6 mt-4 space-y-3">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3">
              <span className="w-5 shrink-0 font-sign text-lg leading-7">{i + 1}</span>
              <span className="leading-7">{step}</span>
            </li>
          ))}
        </ol>
        <Button asChild variant="outline" className="mt-auto w-full sm:w-fit">
          <Link to={action.to}>
            {action.label}
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </div>
  );
}
