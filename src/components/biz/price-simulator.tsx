import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { priceOptions, simulatePrice } from '@/lib/domain';
import { formatNumber, formatYen } from '@/lib/utils';
import type { AnonymousAnswer, Survey } from '@/types';
import { BarChart } from './bar-chart';

/** 価格を動かすと「その価格でも行く人数」と、残る人の棒の色が変わる */
export function PriceSimulator({ survey, answers }: { survey: Survey; answers: AnonymousAnswer[] }) {
  const [price, setPrice] = useState(survey.price);
  const options = priceOptions(survey.price);
  const result = simulatePrice(answers, price);
  const difference = result.people - simulatePrice(answers, survey.price).people;

  return (
    <section className="rounded-lg border bg-card p-4 sm:p-6">
      <h2 className="text-lg font-black">価格を変えたら、何人来る？</h2>
      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <Label htmlFor="price">価格</Label>
              <p className="text-3xl font-black">{formatYen(price)}</p>
            </div>
            <div className="text-right" aria-live="polite">
              <p className="text-sm font-bold">その価格でも行く人</p>
              <p className="text-5xl font-black leading-tight">{formatNumber(result.people)}<span className="ml-1 text-lg">人</span></p>
            </div>
          </div>
          <input
            id="price"
            type="range"
            className="mt-4 h-11 w-full cursor-pointer accent-[hsl(var(--survey))]"
            min={options[0]}
            max={options[options.length - 1]}
            step={survey.price < 1000 ? 50 : 100}
            value={price}
            aria-valuetext={`${formatYen(price)}、${result.people}人`}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{formatYen(options[0])}</span>
            <span>{formatYen(options[options.length - 1])}</span>
          </div>
          <p className="mt-4 rounded-md bg-secondary px-3 py-2.5 text-sm">
            {price === survey.price
              ? `予定の価格です。月にのべ${formatNumber(result.visits)}回の利用が見込めます。`
              : `予定の${formatYen(survey.price)}より${difference === 0 ? '人数は変わりません' : `${formatNumber(Math.abs(difference))}人${difference > 0 ? '増えます' : '減ります'}`}。月の利用はのべ${formatNumber(result.visits)}回。`}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">回答した人の中での人数です。実際の来店数を保証するものではありません。</p>
        </div>
        <BarChart
          title="いくらまで払うか"
          note={`青い棒が、${formatYen(price)}でも行く人`}
          bars={options.map((p) => ({
            key: String(p),
            label: formatYen(p),
            sub: p === survey.price ? '予定の価格' : undefined,
            count: answers.filter((a) => a.max_price === p).length,
            dimmed: p < price,
          }))}
        />
      </div>
    </section>
  );
}
