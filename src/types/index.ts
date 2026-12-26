/**
 * ドメイン型。プロパティ名は Supabase のカラム名（snake_case）と揃えてあるので、
 * 接続後もコンポーネント側の書き換えは不要です。対応表は docs/supabase.md を参照。
 */
export type UserRole = 'resident' | 'business';
export type Plan = 'free' | 'pro';
/** want: 住民の「欲しい」 / survey: 事業者の「出店調査」 */
export type PostKind = 'want' | 'survey';

export type CategoryId = 'food' | 'cafe' | 'grocery' | 'study' | 'sports' | 'beauty' | 'leisure' | 'service';
export type PriceBand = 'under_500' | 'under_800' | 'under_1200' | 'under_2000' | 'over_2000';
export type Frequency = 'daily' | 'few_per_week' | 'weekly' | 'monthly' | 'rarely';
export type TimeSlot = 'morning' | 'noon' | 'evening' | 'night' | 'midnight';

export interface Area {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Profile {
  id: string;
  display_name: string;
  email: string;
  role: UserRole;
  plan: Plan;
}

export interface Post {
  id: string;
  kind: PostKind;
  title: string;
  description: string;
  category: CategoryId;
  area_id: string;
  place_label: string;
  lat: number;
  lng: number;
  /** 投稿者が希望（または予定）する1回あたりの価格。円 */
  desired_price: number | null;
  author_id: string;
  author_name: string;
  support_count: number;
  created_at: string;
}

export type NewPost = Pick<
  Post,
  'kind' | 'title' | 'description' | 'category' | 'area_id' | 'place_label' | 'lat' | 'lng' | 'desired_price'
>;

/** 「需要あり！」1件。同じ投稿に対して1ユーザー1件 */
export interface DemandResponse {
  id: string;
  post_id: string;
  user_id: string;
  price_band: PriceBand | null;
  frequency: Frequency | null;
  time_slots: TimeSlot[];
  comment: string;
  created_at: string;
}

export type ResponseInput = Pick<DemandResponse, 'price_band' | 'frequency' | 'time_slots' | 'comment'>;

export interface PostComment {
  id: string;
  author_name: string;
  comment: string;
  created_at: string;
}

export type PostSort = 'popular' | 'new';

export interface PostFilter {
  area_id?: string;
  category?: CategoryId;
  kind?: PostKind;
  query?: string;
  sort?: PostSort;
  author_id?: string;
  supported_by?: string;
  limit?: number;
}

export interface Distribution<K extends string> {
  key: K;
  count: number;
}

export interface DemandInsights {
  response_count: number;
  price: Distribution<PriceBand>[];
  frequency: Distribution<Frequency>[];
  time_slots: Distribution<TimeSlot>[];
  /** 利用頻度の回答から単純計算した、月あたりの延べ利用回数 */
  monthly_visits: number;
}
