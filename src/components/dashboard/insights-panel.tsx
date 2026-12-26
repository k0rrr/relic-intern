import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { useInsights } from '@/hooks/use-posts';
import { FREQUENCIES, PRICE_BANDS, TIME_SLOTS } from '@/lib/constants';
import { formatNumber } from '@/lib/utils';
import type { InsightFilter } from '@/services/insights';
import { BarChart, type Bar } from './bar-chart';

function toBars<K extends string>(options: { id: K; label: string; range?: string }[], dist: { key: K; count: number }[]): Bar[] {
  return options.map((o) => ({ key: o.id, label: o.label, sub: o.range, count: dist.find((d) => d.key === o.id)?.count ?? 0 }));
}

export function InsightsPanel({ filter }: { filter: InsightFilter }) {
  const { user } = useAuth();
  const { data, isError, refetch } = useInsights(filter);

  if (user?.plan !== 'pro') return <Locked />;
  if (isError) {
    return (
      <div className="space-y-3 py-10 text-center text-sm">
        <p>分析データを読み込めませんでした。</p>
        <Button variant="outline" size="sm" onClick={() => refetch()}>もう一度読み込む</Button>
      </div>
    );
  }
  if (!data) return <Skeleton className="h-96" />;
  if (data.response_count === 0) {
    return <p className="py-16 text-center text-sm">価格や頻度の回答がまだありません。回答が届くとここに表示されます。</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-bold">月の利用回数の目安</p>
        <p className="text-5xl font-black leading-tight">
          {formatNumber(data.monthly_visits)}
          <span className="ml-1 text-lg">回</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {formatNumber(data.response_count)}人の回答頻度を足し合わせた単純計算です。実際の来店数を保証するものではありません。
        </p>
      </div>
      <BarChart title="払ってもよい価格" note="1回あたり" bars={toBars(PRICE_BANDS, data.price)} />
      <BarChart title="利用する頻度" bars={toBars(FREQUENCIES, data.frequency)} />
      <BarChart title="使いたい時間帯" note="複数回答" bars={toBars(TIME_SLOTS, data.time_slots)} />
    </div>
  );
}

function Locked() {
  const { switchPlanForDemo } = useAuth();
  return (
    <div className="flex flex-col items-center gap-4 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-secondary"><Lock className="size-5" /></span>
      <h3 className="text-lg font-black">価格・頻度・時間帯は有料プランで見られます</h3>
      <p className="max-w-sm text-sm text-muted-foreground">
        いくらなら払うか、月に何回使うか、いつ使いたいか。賛同した人の回答を、エリアや投稿ごとに集計して確認できます。
      </p>
      <Button onClick={() => switchPlanForDemo('pro').catch(() => toast.error('切り替えられませんでした。'))}>
        有料プランの表示を試す
      </Button>
      <p className="text-xs text-muted-foreground">画面確認用の切り替えです。料金はかかりません。</p>
    </div>
  );
}
