import {
  BookOpen,
  Coffee,
  Dumbbell,
  Gamepad2,
  Scissors,
  ShoppingBasket,
  Utensils,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import type { Area, CategoryId, Frequency, PostKind, PriceBand, TimeSlot } from '@/types';

export const CATEGORIES: { id: CategoryId; label: string; icon: LucideIcon }[] = [
  { id: 'food', label: '飲食店', icon: Utensils },
  { id: 'cafe', label: 'カフェ', icon: Coffee },
  { id: 'grocery', label: '食料品・日用品', icon: ShoppingBasket },
  { id: 'study', label: '学習・作業', icon: BookOpen },
  { id: 'sports', label: '運動', icon: Dumbbell },
  { id: 'beauty', label: '美容・健康', icon: Scissors },
  { id: 'leisure', label: '遊び・文化', icon: Gamepad2 },
  { id: 'service', label: '暮らしのサービス', icon: Wrench },
];
export const getCategory = (id: CategoryId) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

export const AREAS: Area[] = [
  { id: 'takadanobaba', name: '高田馬場', lat: 35.7126, lng: 139.7038 },
  { id: 'shimokitazawa', name: '下北沢', lat: 35.6613, lng: 139.668 },
  { id: 'kichijoji', name: '吉祥寺', lat: 35.7031, lng: 139.5798 },
  { id: 'sangenjaya', name: '三軒茶屋', lat: 35.6437, lng: 139.6702 },
  { id: 'hiyoshi', name: '日吉', lat: 35.5533, lng: 139.647 },
];
export const getArea = (id: string) => AREAS.find((a) => a.id === id);

const AREA_RADIUS_KM = 2;

/** 地点が属する対象エリア。どのエリアからも離れていれば undefined */
export function findAreaAt(lat: number, lng: number): Area | undefined {
  const distance = (a: Area) =>
    Math.hypot((a.lat - lat) * 111, (a.lng - lng) * 111 * Math.cos((lat * Math.PI) / 180));
  const nearest = AREAS.reduce((best, a) => (distance(a) < distance(best) ? a : best));
  return distance(nearest) <= AREA_RADIUS_KM ? nearest : undefined;
}

export const PRICE_BANDS: { id: PriceBand; label: string }[] = [
  { id: 'under_500', label: '500円まで' },
  { id: 'under_800', label: '501〜800円' },
  { id: 'under_1200', label: '801〜1,200円' },
  { id: 'under_2000', label: '1,201〜2,000円' },
  { id: 'over_2000', label: '2,001円以上' },
];

/** monthly は月あたり利用回数の目安。分析の概算に使う */
export const FREQUENCIES: { id: Frequency; label: string; monthly: number }[] = [
  { id: 'daily', label: 'ほぼ毎日', monthly: 24 },
  { id: 'few_per_week', label: '週2〜3回', monthly: 10 },
  { id: 'weekly', label: '週1回', monthly: 4 },
  { id: 'monthly', label: '月1〜2回', monthly: 1.5 },
  { id: 'rarely', label: 'たまに', monthly: 0.5 },
];

export const TIME_SLOTS: { id: TimeSlot; label: string; range: string }[] = [
  { id: 'morning', label: '朝', range: '6〜11時' },
  { id: 'noon', label: '昼', range: '11〜15時' },
  { id: 'evening', label: '夕方', range: '15〜18時' },
  { id: 'night', label: '夜', range: '18〜23時' },
  { id: 'midnight', label: '深夜', range: '23〜6時' },
];

export const KIND_LABEL: Record<PostKind, string> = { want: '住民の声', survey: '出店調査' };
export const SUPPORT_LABEL: Record<PostKind, string> = { want: '需要あり！', survey: '利用したい！' };

/** のれんが1枚ずつ増える賛同者数。5枚そろうと「開店が見える需要」 */
export const DEMAND_THRESHOLDS = [10, 50, 100, 200, 300] as const;
export const demandLevel = (count: number) => DEMAND_THRESHOLDS.filter((t) => count >= t).length;
