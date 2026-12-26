import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { RewardScreen, TicketFan } from '@/components/coupons/celebration';
import { PlaceField } from '@/components/map/place-field';
import { ChipInput } from '@/components/posts/chip-input';
import { Storefront } from '@/components/posts/storefront';
import { WantRow } from '@/components/posts/want-row';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useCreateWant, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { CATEGORIES, findAreaAt, ITEM_SUGGESTIONS, PLACE_LABELS, TICKETS, WANT_PRICES } from '@/lib/constants';
import { wantSentence } from '@/lib/domain';
import { initialLocation } from '@/lib/location';
import { formatYen, safeNextPath } from '@/lib/utils';
import type { CategoryId, Want } from '@/types';

const schema = z.object({
  category: z.custom<CategoryId>(),
  location: z.object({ lat: z.number(), lng: z.number() }).refine((v) => findAreaAt(v.lat, v.lng)),
  place_label: z.string().trim().min(1, '場所を選ぶか、書いてください'),
  item: z.string().trim().min(1, '欲しいものを選ぶか、書いてください'),
  /** 未選択は undefined、こだわらないは null */
  desired_price: z.number({ required_error: '希望価格を選んでください' }).nullable(),
  note: z.string().trim().max(100),
});
type FormValues = z.infer<typeof schema>;

export default function NewWantPage() {
  usePageTitle('「欲しい」を投稿');
  const [params] = useSearchParams();
  const createWant = useCreateWant();
  const [posted, setPosted] = useState<Want | null>(null);
  const [startLocation] = useState(() => initialLocation(params));
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { category: 'food', location: startLocation, place_label: '', item: '', note: '' },
  });
  const { errors, isSubmitting, isSubmitted } = form.formState;
  const { category, location, place_label, item, desired_price, note } = form.watch();
  const area = findAreaAt(location.lat, location.lng);
  const set = <K extends 'location' | 'place_label' | 'item' | 'desired_price' | 'note'>(key: K, value: FormValues[K]) =>
    form.setValue(key, value as never, { shouldValidate: isSubmitted });

  if (posted) return <Posted want={posted} next={params.get('next')} />;

  const onSubmit = async ({ location: { lat, lng }, ...values }: FormValues) => {
    try {
      setPosted(await createWant.mutateAsync({ ...values, lat, lng, area_id: findAreaAt(lat, lng)!.id }));
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      {/* 選ぶたびに文が完成していく。スクロールしても見えるように上に固定する */}
      <div className="sticky top-[var(--header-h)] z-20 border-b-[3px] border-foreground bg-sky">
        <div className="container flex max-w-3xl items-end gap-4 pt-4">
          <div className="min-w-0 flex-1 pb-4">
            <p className="text-xs font-bold">{area?.name ?? 'エリア外'}</p>
            <h1 className="mt-1 text-xl font-black leading-relaxed sm:text-3xl sm:leading-relaxed" aria-live="polite">
              <Blank value={place_label} placeholder="どこ" />に
              {desired_price !== null && <><Blank value={desired_price === undefined ? '' : formatYen(desired_price)} placeholder="いくら" />の</>}
              <Blank value={item} placeholder="なに" />が欲しい
            </h1>
          </div>
          <Storefront category={category} supportCount={0} className="-mb-px w-20 shrink-0 sm:w-28" />
        </div>
      </div>

      <div className="container max-w-3xl space-y-10 pt-7">
        <Section title="どこに？">
          <PlaceField value={location} kind="want" category={category} onChange={(v) => set('location', v)} />
          <ChipInput id="place" label="場所" suggestions={PLACE_LABELS} value={place_label} maxLength={20} placeholder="例：駅の南口、温泉街" error={errors.place_label?.message} onChange={(v) => set('place_label', v)} />
        </Section>

        <Section title="なにが？">
          <ToggleGroup
            type="single"
            aria-label="カテゴリ"
            className="no-scrollbar -mx-4 flex-nowrap overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0"
            value={category}
            onValueChange={(v) => {
              if (!v) return;
              // 別カテゴリの候補を選んだままにしない（自分で書いた言葉は残す）
              if (ITEM_SUGGESTIONS[category].includes(item)) set('item', '');
              form.setValue('category', v as CategoryId);
            }}
          >
            {CATEGORIES.map(({ id, label, icon: Icon }) => <ToggleGroupItem key={id} value={id}><Icon />{label}</ToggleGroupItem>)}
          </ToggleGroup>
          <div className="rounded-lg border bg-card p-4">
            <ChipInput id="item" label="欲しいもの" suggestions={ITEM_SUGGESTIONS[category]} value={item} maxLength={24} placeholder="例：朝までやってる銭湯" error={errors.item?.message} onChange={(v) => set('item', v)} />
          </div>
          {area && <SimilarWants areaId={area.id} category={category} />}
        </Section>

        <Section title="いくらなら？">
          <ToggleGroup type="single" aria-label="希望価格" value={desired_price === undefined ? '' : String(desired_price)} onValueChange={(v) => v && set('desired_price', v === 'null' ? null : Number(v))}>
            {WANT_PRICES.map((p) => <ToggleGroupItem key={p} value={String(p)}>{formatYen(p)}</ToggleGroupItem>)}
            <ToggleGroupItem value="null">こだわらない</ToggleGroupItem>
          </ToggleGroup>
          {errors.desired_price && <p role="alert" className="text-sm font-medium text-destructive">{errors.desired_price.message}</p>}
        </Section>

        <div className="space-y-2.5">
          <Label htmlFor="note">ひとこと（任意）</Label>
          <Textarea id="note" className="min-h-20" maxLength={100} placeholder="例：電車を待つあいだに、さっと食べたいです" value={note} onChange={(e) => set('note', e.target.value)} />
        </div>

        <Button type="submit" size="lg" className="h-14 w-full text-lg" disabled={isSubmitting}>
          {isSubmitting ? '投稿しています…' : `投稿してチケットを${TICKETS.post}枚もらう`}
        </Button>
      </div>
    </form>
  );
}

function Blank({ value, placeholder }: { value: string; placeholder: string }) {
  return value.trim() ? (
    <span key={value} className="border-b-[3px] border-want">{value.trim()}</span>
  ) : (
    <span className="mx-0.5 rounded-sm border-2 border-dashed border-foreground/50 px-2 text-[0.8em] text-foreground/60">{placeholder}</span>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-black">{title}</h2>
      {children}
    </section>
  );
}

/** 同じ需要が別々の投稿に分かれないよう、近い投稿への「需要あり！」も案内する */
function SimilarWants({ areaId, category }: { areaId: string; category: CategoryId }) {
  const { data = [] } = useWants({ area_id: areaId, category });
  const wants = data.filter((w) => w.status !== 'realized').slice(0, 2);
  if (wants.length === 0) return null;
  return (
    <div>
      <p className="text-sm font-bold">近くの似た「欲しい」</p>
      <p className="mt-0.5 text-xs text-muted-foreground">同じ内容なら「需要あり！」を付けると、チケットが1枚もらえます。</p>
      <ul className="mt-2 divide-y overflow-hidden rounded-lg border bg-card">
        {wants.map((w) => <li key={w.id}><WantRow want={w} /></li>)}
      </ul>
    </div>
  );
}

function Posted({ want, next }: { want: Want; next: string | null }) {
  return (
    <RewardScreen title={`チケットを${TICKETS.post}枚もらった！`} visual={<TicketFan count={TICKETS.post} />}>
      <p>
        「{wantSentence(want)}」を投稿しました。
        <br />
        お店になったら、発案者のあなたにクーポンが届きます。
      </p>
      <div className="grid w-full max-w-sm gap-2">
        {next ? (
          <Button asChild size="lg"><Link to={safeNextPath(next)} replace>調査に戻って答える</Link></Button>
        ) : (
          <Button asChild size="lg"><Link to={`/map?area=${want.area_id}`}>調査を探して使う</Link></Button>
        )}
        <Button asChild size="lg" variant="outline"><Link to={`/posts/${want.id}`}>投稿を見る</Link></Button>
      </div>
    </RewardScreen>
  );
}
