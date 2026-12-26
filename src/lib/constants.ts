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
import type { Area, CategoryId, NoReason, SurveyStatus, TimeSlot, WantStatus } from '@/types';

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

/** 福島県いわき市の対象エリア。中心は各駅（小名浜は港に近い市街地） */
export const AREAS: Area[] = [
  { id: 'taira', name: '平', lat: 37.0582, lng: 140.8923 },
  { id: 'yumoto', name: '湯本', lat: 37.0069, lng: 140.8499 },
  { id: 'onahama', name: '小名浜', lat: 36.9475, lng: 140.903 },
  { id: 'izumi', name: '泉', lat: 36.9556, lng: 140.8541 },
  { id: 'ueda', name: '植田', lat: 36.9206, lng: 140.7965 },
];
export const getArea = (id: string) => AREAS.find((a) => a.id === id);

const AREA_RADIUS_KM = 3;

/** 地点が属する対象エリア。どのエリアからも離れていれば undefined */
export function findAreaAt(lat: number, lng: number): Area | undefined {
  const distance = (a: Area) =>
    Math.hypot((a.lat - lat) * 111, (a.lng - lng) * 111 * Math.cos((lat * Math.PI) / 180));
  const nearest = AREAS.reduce((best, a) => (distance(a) < distance(best) ? a : best));
  return distance(nearest) <= AREA_RADIUS_KM ? nearest : undefined;
}

export const TIME_SLOTS: { id: TimeSlot; label: string; range: string }[] = [
  { id: 'morning', label: '朝', range: '6〜11時' },
  { id: 'noon', label: '昼', range: '11〜15時' },
  { id: 'evening', label: '夕方', range: '15〜18時' },
  { id: 'night', label: '夜', range: '18〜23時' },
  { id: 'midnight', label: '深夜', range: '23〜6時' },
];

export const VISIT_OPTIONS = [
  { value: 1, label: '月1回' },
  { value: 2, label: '月2回' },
  { value: 4, label: '週1回' },
  { value: 8, label: '週2回' },
  { value: 12, label: '週3回以上' },
];

export const NO_REASONS: { id: NoReason; label: string }[] = [
  { id: 'price', label: '価格が高い' },
  { id: 'place', label: '場所が遠い・通らない' },
  { id: 'time', label: '営業時間が合わない' },
  { id: 'have_other', label: 'ほかの店で足りている' },
  { id: 'not_interested', label: '興味がない' },
];

/** 投稿画面で選べる場所と品目。どちらも自由入力もできる */
export const PLACE_LABELS = ['駅前', '大学の前', '商店街', '海の近く', '国道沿い'];
export const ITEM_SUGGESTIONS: Record<CategoryId, string[]> = {
  food: ['カレー屋', '定食屋', 'ラーメン屋', 'おにぎり屋', '弁当屋'],
  cafe: ['静かなカフェ', '朝カフェ', 'ベーカリー', '夜カフェ'],
  grocery: ['八百屋', '量り売りの惣菜屋', '24時間スーパー'],
  study: ['自習室', '個室ブース', 'コワーキング'],
  sports: ['ジム', 'ヨガ教室', 'ボルダリング'],
  beauty: ['前髪カット専門店', '銭湯', 'ネイルサロン'],
  leisure: ['ボードゲーム店', '楽器の練習室', 'ミニシアター'],
  service: ['コインランドリー', '自転車の修理屋', '荷物預かり所'],
};
export const WANT_PRICES = [300, 500, 700, 1000, 1500];

export const TICKETS = { post: 3, support: 1, answer: 1 } as const;

export const WANT_STATUSES: { id: WantStatus; label: string }[] = [
  { id: 'open', label: '募集中' },
  { id: 'surveying', label: '調査中' },
  { id: 'decided', label: '出店決定' },
  { id: 'realized', label: '実現！' },
];
export const statusIndex = (status: WantStatus) => WANT_STATUSES.findIndex((s) => s.id === status);

/** 軒先の布が1枚ずつ増える賛同者数 */
export const DEMAND_THRESHOLDS = [1, 30, 100, 200, 300] as const;
export const demandLevel = (count: number) => DEMAND_THRESHOLDS.filter((t) => count >= t).length;

export const SURVEY_STATUS_LABEL: Record<SurveyStatus, string> = { active: '調査中', decided: '出店決定', opened: '開店しました' };
