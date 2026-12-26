import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { PlaceField } from '@/components/map/place-field';
import { ChipInput } from '@/components/posts/chip-input';
import { SurveyMark } from '@/components/surveys/survey-mark';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useCreateSurvey, useWant, useWants } from '@/hooks/use-data';
import { usePageTitle } from '@/hooks/use-page-title';
import { CATEGORIES, findAreaAt, PLACE_LABELS } from '@/lib/constants';
import { formatHour, formatHours, wantSentence } from '@/lib/domain';
import { initialLocation } from '@/lib/location';
import { formatNumber, formatYen } from '@/lib/utils';
import type { CategoryId, Want } from '@/types';

const schema = z
  .object({
    source_want_id: z.string().nullable(),
    category: z.custom<CategoryId>(),
    location: z.object({ lat: z.number(), lng: z.number() }).refine((v) => findAreaAt(v.lat, v.lng)),
    place_label: z.string().trim().min(1, '場所を選ぶか、書いてください'),
    item: z.string().trim().min(1, 'どんなお店か書いてください'),
    price: z
      .string()
      .trim()
      .regex(/^\d{2,5}$/, '半角数字で入力してください（例：500）')
      .refine((v) => Number(v) >= 50, '50円以上で入力してください'),
    open_hour: z.number(),
    close_hour: z.number(),
    note: z.string().trim().max(100),
  })
  .refine((v) => v.close_hour > v.open_hour && v.close_hour - v.open_hour <= 24, {
    path: ['close_hour'],
    message: '閉店は、開店より後の時刻にしてください',
  });
type FormValues = z.infer<typeof schema>;

const OPEN_HOURS = Array.from({ length: 19 }, (_, i) => i + 5);
const CLOSE_HOURS = Array.from({ length: 24 }, (_, i) => i + 6);

export default function NewSurveyPage() {
  usePageTitle('調査をつくる');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const createSurvey = useCreateSurvey();
  const [startLocation] = useState(() => initialLocation(params));
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      source_want_id: null, category: 'food', location: startLocation, place_label: '', item: '', price: '',
      open_hour: 11, close_hour: 20, note: '',
    },
  });
  const { errors, isSubmitting, isSubmitted } = form.formState;
  const values = form.watch();
  const area = findAreaAt(values.location.lat, values.location.lng);

  const link = (want: Want | null) => {
    form.setValue('source_want_id', want?.id ?? null);
    if (!want) return;
    // 投稿の内容を下書きにする。ここから事業者が自分の計画に直せる
    form.setValue('category', want.category);
    form.setValue('item', want.item);
    form.setValue('place_label', want.place_label);
    form.setValue('location', { lat: want.lat, lng: want.lng });
    if (want.desired_price) form.setValue('price', String(want.desired_price));
    if (isSubmitted) void form.trigger();
  };

  // ランキングや詳細から来たときは、その投稿を紐づけた状態で始める
  const { data: preset } = useWant(params.get('want'));
  const presetApplied = useRef(false);
  useEffect(() => {
    if (!preset || presetApplied.current || preset.status === 'realized') return;
    presetApplied.current = true;
    link(preset);
  });

  const onSubmit = async ({ location: { lat, lng }, price, ...rest }: FormValues) => {
    try {
      const survey = await createSurvey.mutateAsync({ ...rest, price: Number(price), lat, lng, area_id: findAreaAt(lat, lng)!.id });
      toast('調査を始めました');
      navigate(`/biz/surveys/${survey.id}`, { replace: true });
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="container grid items-start gap-10 pt-8 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 space-y-10">
        <h1 className="text-2xl font-black sm:text-3xl">調査をつくる</h1>

        <Section title="元になった「欲しい」" note="紐づけると、投稿した人と「需要あり！」を付けた人に知らせが届きます。">
          <WantPicker areaId={area?.id} value={values.source_want_id} onChange={link} />
        </Section>

        <Section title="どんなお店？">
          <ToggleGroup type="single" aria-label="業態" value={values.category} onValueChange={(v) => v && form.setValue('category', v as CategoryId)}>
            {CATEGORIES.map(({ id, label, icon: Icon }) => <ToggleGroupItem key={id} value={id}><Icon />{label}</ToggleGroupItem>)}
          </ToggleGroup>
          <Field id="item" label="お店・サービス" error={errors.item?.message}>
            <Input id="item" maxLength={24} placeholder="例：カレーのキッチンカー" aria-invalid={!!errors.item} aria-describedby={errors.item && 'item-note'} {...form.register('item')} />
          </Field>
          <Field id="price" label="1回あたりの価格" error={errors.price?.message}>
            <div className="flex items-center gap-2">
              <Input id="price" inputMode="numeric" className="w-32 text-right" placeholder="500" aria-invalid={!!errors.price} aria-describedby={errors.price && 'price-note'} {...form.register('price')} />
              円
            </div>
          </Field>
        </Section>

        <Section title="どこに、いつ？">
          <PlaceField value={values.location} kind="survey" category={values.category} onChange={(v) => form.setValue('location', v, { shouldValidate: isSubmitted })} />
          <ChipInput id="place" label="場所" suggestions={PLACE_LABELS} value={values.place_label} maxLength={20} placeholder="例：駅の南口、港の近く" error={errors.place_label?.message} onChange={(v) => form.setValue('place_label', v, { shouldValidate: isSubmitted })} />
          <div className="space-y-2">
            <p className="text-sm font-bold">営業時間</p>
            <div className="flex items-center gap-2">
              <HourSelect label="開店" hours={OPEN_HOURS} value={values.open_hour} onChange={(v) => form.setValue('open_hour', v, { shouldValidate: isSubmitted })} />
              〜
              <HourSelect label="閉店" hours={CLOSE_HOURS} value={values.close_hour} onChange={(v) => form.setValue('close_hour', v, { shouldValidate: isSubmitted })} />
            </div>
            {errors.close_hour && <p role="alert" className="text-sm font-medium text-destructive">{errors.close_hour.message}</p>}
          </div>
        </Section>

        <Field id="note" label="補足（任意）" hint="回答画面に表示されます。100文字まで">
          <Textarea id="note" maxLength={100} placeholder="例：平日の昼だけ、日替わり2種類で始めます" aria-describedby="note-note" {...form.register('note')} />
        </Field>

        <Button type="submit" size="lg" className="h-14 w-full text-lg" disabled={isSubmitting}>{isSubmitting ? '始めています…' : 'この内容で調査を始める'}</Button>
      </div>

      <aside className="hidden rounded-lg border bg-card p-6 lg:sticky lg:top-32 lg:block">
        <p className="text-xs text-muted-foreground">住民にはこう表示されます</p>
        <SurveyMark category={values.category} className="mt-4 h-20" />
        <p className="mt-3 break-words text-xl font-black leading-relaxed">
          {values.place_label || '◯◯'}に{values.price && /^\d+$/.test(values.price) ? formatYen(Number(values.price)) : '◯円'}の{values.item || '◯◯'}があったら、利用しますか？
        </p>
        <p className="mt-2 text-sm">{area?.name}　{formatHours(values)}</p>
      </aside>
    </form>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-black">{title}</h2>
        {note && <p className="mt-0.5 text-sm text-muted-foreground">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function WantPicker({ areaId, value, onChange }: { areaId: string | undefined; value: string | null; onChange: (want: Want | null) => void }) {
  const { data = [] } = useWants({ sort: 'new' });
  const wants = data.filter((w) => w.status !== 'realized' && (w.area_id === areaId || w.id === value));
  const row = 'flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2.5 hover:bg-secondary/60 has-[:checked]:bg-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-ring';
  return (
    <div role="radiogroup" aria-label="元になった投稿" className="max-h-72 divide-y overflow-y-auto rounded-lg border bg-card">
      <label className={row}>
        <input type="radio" name="source" className="size-4 accent-[hsl(var(--foreground))]" checked={!value} onChange={() => onChange(null)} />
        <span className="font-bold">紐づけない</span>
      </label>
      {wants.map((w) => (
        <label key={w.id} className={row}>
          <input type="radio" name="source" className="size-4 shrink-0 accent-[hsl(var(--foreground))]" checked={value === w.id} onChange={() => onChange(w)} />
          <span className="min-w-0 flex-1 text-sm font-bold leading-snug">{wantSentence(w)}</span>
          <span className="shrink-0 text-xs">{formatNumber(w.support_count)}人</span>
        </label>
      ))}
    </div>
  );
}

function HourSelect({ label, hours, value, onChange }: { label: string; hours: number[]; value: number; onChange: (value: number) => void }) {
  return (
    <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
      <SelectTrigger aria-label={label} className="w-28"><SelectValue /></SelectTrigger>
      <SelectContent>{hours.map((h) => <SelectItem key={h} value={String(h)}>{formatHour(h)}</SelectItem>)}</SelectContent>
    </Select>
  );
}
