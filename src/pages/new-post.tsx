import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import { LocationPicker } from '@/components/map/location-picker';
import { PostRow } from '@/components/posts/post-row';
import { Storefront } from '@/components/posts/storefront';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useAuth } from '@/contexts/auth-context';
import { usePageTitle } from '@/hooks/use-page-title';
import { useCreatePost, usePosts } from '@/hooks/use-posts';
import { AREAS, CATEGORIES, findAreaAt, getArea } from '@/lib/constants';
import type { CategoryId } from '@/types';

const schema = z.object({
  kind: z.enum(['want', 'survey']),
  category: z.custom<CategoryId>((v) => CATEGORIES.some((c) => c.id === v), 'カテゴリを選んでください'),
  place_label: z.string().trim().min(1, '場所の目印を入力してください（例：駅前）').max(20, '20文字以内で入力してください'),
  title: z.string().trim().min(2, '2文字以上で入力してください').max(24, '24文字以内で入力してください'),
  description: z.string().trim().min(10, '10文字以上で、理由や使いたい場面を書いてください').max(400, '400文字以内で入力してください'),
  desired_price: z.string().trim().regex(/^\d{0,6}$/, '6桁までの半角数字で入力してください（例：500）'),
  location: z
    .object({ lat: z.number(), lng: z.number() })
    .refine((v) => findAreaAt(v.lat, v.lng), '対象エリアの外です。エリアを選び直してください'),
});
type FormValues = z.infer<typeof schema>;

function initialLocation(params: URLSearchParams) {
  const lat = Number(params.get('lat'));
  const lng = Number(params.get('lng'));
  if (lat && lng && findAreaAt(lat, lng)) return { lat, lng };
  return { lat: AREAS[0].lat, lng: AREAS[0].lng };
}

export default function NewPostPage() {
  usePageTitle('投稿する');
  const { user } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const createPost = useCreatePost();
  const [startLocation] = useState(() => initialLocation(params));
  const isBusiness = user?.role === 'business';

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: isBusiness && params.get('kind') === 'survey' ? 'survey' : 'want',
      category: 'food',
      place_label: '',
      title: '',
      description: '',
      desired_price: '',
      location: startLocation,
    },
  });
  const { errors, isSubmitting } = form.formState;
  const { kind, category, title, place_label, location } = form.watch();
  const area = findAreaAt(location.lat, location.lng);
  const isWant = kind === 'want';

  const onSubmit = async ({ location: { lat, lng }, desired_price, ...values }: FormValues) => {
    const target = findAreaAt(lat, lng);
    if (!target) return;
    try {
      const post = await createPost.mutateAsync({
        ...values,
        desired_price: desired_price ? Number(desired_price) : null,
        lat,
        lng,
        area_id: target.id,
      });
      toast('投稿しました');
      navigate(`/posts/${post.id}`, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '投稿できませんでした。もう一度お試しください。');
    }
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="container grid gap-10 pt-8 sm:pt-12 lg:grid-cols-[1fr_340px] lg:gap-14">
      <div className="min-w-0 space-y-9">
        <h1 className="text-2xl font-black sm:text-3xl">{isWant ? '欲しいお店・サービスを投稿' : '出店調査を投稿'}</h1>

        {isBusiness && (
          <Controller
            control={form.control}
            name="kind"
            render={({ field }) => (
              <ToggleGroup type="single" aria-label="投稿の種類" value={field.value} onValueChange={(v) => v && field.onChange(v)}>
                <ToggleGroupItem value="want" className="h-11">欲しいものを投稿</ToggleGroupItem>
                <ToggleGroupItem value="survey" className="h-11">出店前に需要を聞く</ToggleGroupItem>
              </ToggleGroup>
            )}
          />
        )}

        <section className="space-y-3">
          <h2 className="text-lg font-black">場所</h2>
          <Select
            value={area?.id ?? ''}
            onValueChange={(id) => {
              const next = getArea(id);
              if (next) form.setValue('location', { lat: next.lat, lng: next.lng }, { shouldValidate: true });
            }}
          >
            <SelectTrigger aria-label="エリア" className="sm:w-64">
              <SelectValue placeholder="エリアを選ぶ" />
            </SelectTrigger>
            <SelectContent>
              {AREAS.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="h-64 overflow-hidden rounded-lg border sm:h-80">
            <LocationPicker
              value={location}
              kind={kind}
              category={category}
              onChange={(v) => form.setValue('location', v, { shouldValidate: true })}
            />
          </div>
          {errors.location ? (
            <p role="alert" className="text-sm font-medium text-destructive">{errors.location.message}</p>
          ) : (
            <p className="text-xs text-muted-foreground">地図を押すか、お店を動かして場所を決めてください。</p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-black">{isWant ? '欲しいもの' : '出したいもの'}</h2>
          <Controller
            control={form.control}
            name="category"
            render={({ field }) => (
              <ToggleGroup type="single" aria-label="カテゴリ" value={field.value} onValueChange={(v) => v && field.onChange(v)}>
                {CATEGORIES.map(({ id, label, icon: Icon }) => (
                  <ToggleGroupItem key={id} value={id}>
                    <Icon />
                    {label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          />
          {/* 投稿は1つの文として書いてもらう */}
          <div className="grid gap-4 rounded-lg border bg-card p-4 sm:grid-cols-[2fr_3fr] sm:p-5">
            <Field id="place" label="どこに" error={errors.place_label?.message} hint="駅の出口や通りの名前など">
              <div className="flex items-center gap-2">
                <Input id="place" placeholder="駅前" aria-invalid={!!errors.place_label} aria-describedby="place-note" {...form.register('place_label')} />
                <span className="font-bold">に</span>
              </div>
            </Field>
            <Field id="title" label="何が" error={errors.title?.message} hint="24文字まで。看板に書くつもりで">
              <div className="flex items-center gap-2">
                <Input id="title" placeholder="500円で食べられるカレー屋" aria-invalid={!!errors.title} aria-describedby="title-note" {...form.register('title')} />
                <span className="shrink-0 font-bold">{isWant ? 'が欲しい' : 'を出したい'}</span>
              </div>
            </Field>
          </div>
          {isWant && area && <SimilarPosts areaId={area.id} category={category} className="pt-4 lg:hidden" />}
        </section>

        <Field
          id="description"
          label={isWant ? '欲しい理由・使いたい場面' : 'お店の内容と、聞きたいこと'}
          error={errors.description?.message}
          hint="困っていることや使いたい時間を書くと、賛同が集まりやすくなります"
        >
          <Textarea id="description" className="min-h-32" aria-invalid={!!errors.description} aria-describedby="description-note" {...form.register('description')} />
        </Field>

        <Field id="price" label={isWant ? '1回あたりの希望価格（任意）' : '1回あたりの予定価格（任意）'} error={errors.desired_price?.message}>
          <div className="flex items-center gap-2">
            <Input id="price" inputMode="numeric" placeholder="500" className="w-32 text-right" aria-invalid={!!errors.desired_price} aria-describedby={errors.desired_price ? 'price-note' : undefined} {...form.register('desired_price')} />
            <span>円くらい</span>
          </div>
        </Field>

        <Button type="submit" size="lg" className="w-full sm:w-auto sm:px-12" disabled={isSubmitting}>
          {isSubmitting ? '投稿しています…' : '投稿する'}
        </Button>
      </div>

      <aside className="space-y-8 lg:sticky lg:top-24 lg:h-fit">
        <div className="hidden overflow-hidden rounded-lg border-b-[3px] border-foreground bg-sky px-6 pt-6 text-center lg:block">
          <p className="text-sm">{[area?.name, place_label].filter(Boolean).join(' ')}</p>
          <p className="mt-1 min-h-14 break-words text-lg font-black leading-snug [word-break:auto-phrase]">{title || 'お店の名前がここに出ます'}</p>
          <Storefront kind={kind} category={category} supportCount={0} className="mx-auto mt-3 w-48" />
        </div>
        {isWant && area && <SimilarPosts areaId={area.id} category={category} className="hidden lg:block" />}
      </aside>
    </form>
  );
}

/** 同じ需要が別々の投稿に分かれないよう、近い投稿への賛同を先に案内する */
function SimilarPosts({ areaId, category, className }: { areaId: string; category: CategoryId; className?: string }) {
  const { data = [] } = usePosts({ area_id: areaId, category, limit: 3 });
  if (data.length === 0) return null;
  return (
    <section className={className}>
      <h2 className="text-sm font-black">似た投稿があります</h2>
      <p className="mt-1 text-xs text-muted-foreground">同じ内容なら、賛同すると需要がまとまって事業者に届きます。</p>
      <ul className="mt-3 divide-y overflow-hidden rounded-lg border bg-card">
        {data.map((p) => (
          <li key={p.id}>
            <PostRow post={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
