/**
 * ドメイン型。プロパティ名は Supabase のカラム名（snake_case）と揃えてあるので、
 * 接続後もコンポーネント側の書き換えは不要です。対応表は docs/supabase.md を参照。
 */
export type UserRole = 'resident' | 'business';

export type CategoryId = 'food' | 'cafe' | 'grocery' | 'study' | 'sports' | 'beauty' | 'leisure' | 'service';
export type TimeSlot = 'morning' | 'noon' | 'evening' | 'night' | 'midnight';
export type NoReason = 'price' | 'place' | 'time' | 'not_interested' | 'have_other';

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
  ticket_count: number;
}

interface Place {
  area_id: string;
  place_label: string;
  lat: number;
  lng: number;
}

/** 募集中 → 調査中 → 出店決定 → 実現！ */
export type WantStatus = 'open' | 'surveying' | 'decided' | 'realized';

/** 住民の「欲しい」 */
export interface Want extends Place {
  id: string;
  category: CategoryId;
  item: string;
  /** 希望価格（円）。null はこだわらない */
  desired_price: number | null;
  note: string;
  status: WantStatus;
  author_id: string;
  author_name: string;
  support_count: number;
  created_at: string;
}
export type NewWant = Pick<Want, keyof Place | 'category' | 'item' | 'desired_price' | 'note'>;

/** 「需要あり！」。同じ投稿に1人1回まで */
export interface Support {
  id: string;
  want_id: string;
  user_id: string;
  desired_price: number;
  created_at: string;
}

export type SurveyStatus = 'active' | 'decided' | 'opened';

/** 事業者の「この場所に〇〇があったら利用しますか？」 */
export interface Survey extends Place {
  id: string;
  category: CategoryId;
  item: string;
  price: number;
  /** 営業時間。翌日にまたぐ場合は close_hour が 25 以上（25 = 翌1時） */
  open_hour: number;
  close_hour: number;
  note: string;
  /** 元になった「欲しい」 */
  source_want_id: string | null;
  status: SurveyStatus;
  author_id: string;
  author_name: string;
  answer_count: number;
  created_at: string;
}
export type NewSurvey = Pick<
  Survey,
  keyof Place | 'category' | 'item' | 'price' | 'open_hour' | 'close_hour' | 'note' | 'source_want_id'
>;

/** 「利用する」なら価格・頻度・時間帯、「利用しない」なら理由だけが入る */
export type AnswerInput =
  | { will_use: true; max_price: number; monthly_visits: number; time_slot: TimeSlot; no_reason: null }
  | { will_use: false; max_price: null; monthly_visits: null; time_slot: null; no_reason: NoReason };

/** 調査への回答。同じ調査に1人1回まで */
export type SurveyAnswer = AnswerInput & {
  id: string;
  survey_id: string;
  user_id: string;
  created_at: string;
};
/** 事業者に見せる回答。だれの回答かは含めない */
export type AnonymousAnswer = AnswerInput & { id: string; created_at: string };

/** instant: すぐ使える / founder: 発案者 / supporter: 共感者 */
export type CouponKind = 'instant' | 'founder' | 'supporter';

export interface Coupon {
  id: string;
  user_id: string;
  kind: CouponKind;
  shop_name: string;
  benefit: string;
  place: string;
  /** どの行動でもらったか */
  survey_id: string;
  valid_from: string;
  expires_at: string;
  used_at: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  want_id: string;
  status: Exclude<WantStatus, 'open'>;
  shop_name: string | null;
  coupon_id: string | null;
  created_at: string;
  read_at: string | null;
}

/** 開店登録。クーポンの内容と上限は店舗がここで決める */
export interface Opening {
  survey_id: string;
  shop_name: string;
  opens_on: string;
  founder_benefit: string;
  supporter_benefit: string;
  coupon_limit: number;
  registered_at: string;
  /** 開店日を迎えてクーポンを届けた日時 */
  delivered_at: string | null;
}
export type NewOpening = Omit<Opening, 'registered_at' | 'delivered_at'>;

export type WantSort = 'popular' | 'new';
export interface WantFilter {
  area_id?: string;
  category?: CategoryId;
  author_id?: string;
  sort?: WantSort;
}
export interface SurveyFilter {
  area_id?: string;
  author_id?: string;
  source_want_id?: string;
  active_only?: boolean;
}
