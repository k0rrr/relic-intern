import { NO_REASONS, TIME_SLOTS } from '@/lib/constants';
import { priceOptions } from '@/lib/domain';
import type { CategoryId, Profile, Survey, SurveyAnswer, Want, WantStatus } from '@/types';

// 表示確認用の架空データ
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

export const DEMO_RESIDENT: Profile = {
  id: 'demo-resident',
  display_name: 'デモ住民',
  email: 'resident@demo.example',
  role: 'resident',
  ticket_count: 0,
};
export const DEMO_BUSINESS: Profile = {
  id: 'demo-business',
  display_name: 'デモ商店',
  email: 'business@demo.example',
  role: 'business',
  ticket_count: 0,
};

type WantRow = [
  id: string, category: CategoryId, area_id: string, place_label: string, item: string, desired_price: number | null,
  note: string, status: WantStatus, support_count: number, lat: number, lng: number, author_name: string, days: number,
];
const wantRows: WantRow[] = [
  ['w01', 'food', 'takadanobaba', '早稲田口', '野菜が多い定食屋', 600, '学食が閉まったあとに、ちゃんとした夕飯を食べたいです。', 'open', 312, 35.7148, 139.7059, 'みそ汁', 12],
  ['w02', 'study', 'takadanobaba', '戸山口', '深夜まで開いてる自習室', 300, '図書館が閉まったあとに勉強できる場所がありません。', 'open', 218, 35.7092, 139.7046, 'レポート前夜', 20],
  ['w03', 'food', 'takadanobaba', '大学の前', 'スープのキッチンカー', 500, '2限と3限の間に、並ばず買えるとうれしい。', 'surveying', 143, 35.7101, 139.7098, '始発勢', 15],
  ['w04', 'service', 'takadanobaba', 'さかえ通り', '靴も洗えるランドリー', 700, '布団も一緒に洗えると最高です。', 'open', 57, 35.7146, 139.7012, 'なお', 9],
  ['w05', 'cafe', 'shimokitazawa', '東口', 'ひとりで長居できる喫茶店', 900, '本を1冊読み切れるくらい、ゆっくりしたいです。', 'decided', 264, 35.6622, 139.6692, 'しおり', 40],
  ['w06', 'leisure', 'shimokitazawa', '南西口', '学生でも借りられる展示室', null, '友人と写真展をやりたいのですが、どこも高いです。', 'open', 88, 35.6598, 139.6662, 'フィルム3本目', 7],
  ['w07', 'grocery', 'shimokitazawa', '茶沢通り', '夜10時まで開いてる八百屋', 400, '半玉や1本売りがあると使い切れます。', 'open', 103, 35.6592, 139.6702, 'にんじん', 25],
  ['w08', 'sports', 'kichijoji', '井の頭公園口', 'シャワーだけ使える施設', 500, '公園を走ったあと、汗を流して帰りたいです。', 'open', 197, 35.7006, 139.5802, 'ゆるラン', 14],
  ['w09', 'food', 'kichijoji', '中央口', 'ひとり鍋の店', 1200, '1人前の小鍋を出してくれるカウンターが欲しい。', 'realized', 231, 35.7047, 139.5795, '白菜', 70],
  ['w10', 'study', 'sangenjaya', '世田谷通り口', 'オンライン面接用の個室', 500, '30分から借りられる、壁が白い部屋がいいです。', 'open', 172, 35.6442, 139.6719, '就活中', 11],
  ['w11', 'beauty', 'sangenjaya', '茶沢通り側', '前髪カット専門店', 600, '10分くらいで、予約なしで行けるお店があったら毎月通います。', 'open', 46, 35.6461, 139.6695, 'ぱっつん', 6],
  ['w12', 'food', 'hiyoshi', '普通部通り', '22時以降も開いてる定食屋', 750, '部活が終わる時間に開いているお店がありません。', 'open', 308, 35.5541, 139.6443, '補欠GK', 22],
  ['w13', 'leisure', 'hiyoshi', '中央通り', '楽器の練習室', 800, '下宿だと音が出せません。1時間単位で借りたいです。', 'open', 94, 35.5554, 139.6459, 'ベース担当', 4],
  ['w14', 'service', 'hiyoshi', '東口', '自転車をすぐ直せる店', null, 'パンクしても、駅の近くに直してくれるところがありません。', 'open', 8, 35.5526, 139.6496, 'ちゃりつう', 1],
];
export const seedWants: Want[] = wantRows.map(
  ([id, category, area_id, place_label, item, desired_price, note, status, support_count, lat, lng, author_name, days]) => ({
    id, category, area_id, place_label, item, desired_price, note, status, support_count, lat, lng, author_name,
    author_id: `seed-${id}`,
    created_at: daysAgo(days),
  }),
);

type SurveyRow = [
  id: string, category: CategoryId, area_id: string, place_label: string, item: string, price: number,
  open_hour: number, close_hour: number, note: string, source_want_id: string | null, status: Survey['status'],
  answers: number, lat: number, lng: number, days: number,
];
// デモで住民の回答を必ず事業者側で確認できるよう、調査はすべてデモ商店のものにしている
const surveyRows: SurveyRow[] = [
  ['s01', 'food', 'takadanobaba', '駅前', '握りたておにぎり屋', 250, 7, 14, '注文を受けてから握る、持ち帰り中心のお店です。', null, 'active', 47, 35.7128, 139.7032, 3],
  ['s02', 'food', 'takadanobaba', '大学の前', 'スープのキッチンカー', 500, 11, 15, '日替わりスープとパンのセットです。', 'w03', 'active', 62, 35.7107, 139.7081, 5],
  ['s03', 'cafe', 'takadanobaba', '早稲田通り', '間借りの朝カフェ', 600, 7, 11, 'バーの空き時間を借りて、朝だけ営業します。', null, 'active', 28, 35.7121, 139.7068, 2],
  ['s04', 'cafe', 'shimokitazawa', '東口', 'おひとりさま喫茶', 900, 12, 23, '全席ひとり用の静かな喫茶店です。', 'w05', 'decided', 81, 35.6624, 139.668, 30],
  ['s05', 'leisure', 'shimokitazawa', '一番街', 'ボードゲームバー', 1500, 18, 25, '平日はひとりでも混ざれます。', null, 'active', 55, 35.6636, 139.6664, 4],
  ['s06', 'food', 'kichijoji', '中央口', 'ひとり鍋の店', 1200, 17, 23, 'カウンター8席の小鍋専門店です。', 'w09', 'opened', 90, 35.7049, 139.5786, 60],
  ['s07', 'cafe', 'kichijoji', '中道通り', 'スコーンの朝カフェ', 800, 8, 12, '焼きたてスコーンと紅茶のお店です。', null, 'active', 33, 35.7041, 139.576, 2],
  ['s08', 'grocery', 'sangenjaya', '世田谷通り', '量り売りの惣菜屋', 700, 16, 22, '100gから買えます。', null, 'active', 51, 35.6424, 139.6675, 8],
  ['s09', 'food', 'hiyoshi', '東口', '唐揚げのキッチンカー', 500, 17, 22, '部活帰りの時間に出店します。', null, 'active', 39, 35.5528, 139.6489, 3],
];
export const seedSurveys: Survey[] = surveyRows.map(
  ([id, category, area_id, place_label, item, price, open_hour, close_hour, note, source_want_id, status, answer_count, lat, lng, days]) => ({
    id, category, area_id, place_label, item, price, open_hour, close_hour, note, source_want_id, status, answer_count, lat, lng,
    author_id: DEMO_BUSINESS.id,
    author_name: DEMO_BUSINESS.display_name,
    created_at: daysAgo(days),
  }),
);

/** 毎回同じ結果になる擬似乱数 */
function createRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return value / 2147483647;
  };
}
function pickWeighted<T>(items: T[], weights: number[], random: number): T {
  let rest = random * weights.reduce((a, b) => a + b, 0);
  return items[weights.findIndex((w) => (rest -= w) < 0)] ?? items[0];
}

function slotWeights({ open_hour, close_hour }: Survey) {
  const starts = [6, 11, 15, 18, 23];
  const ends = [11, 15, 18, 23, 30];
  return starts.map((start, i) => 0.4 + Math.max(0, Math.min(close_hour, ends[i]) - Math.max(open_hour, start)));
}

export const seedAnswers: SurveyAnswer[] = seedSurveys.flatMap((survey, surveyIndex) => {
  const random = createRandom(7919 * (surveyIndex + 3));
  const prices = priceOptions(survey.price);
  return Array.from({ length: survey.answer_count }, (_, i): SurveyAnswer => {
    const base = {
      id: `${survey.id}-${i}`,
      survey_id: survey.id,
      user_id: `seed-user-${i}`,
      created_at: survey.created_at,
    };
    if (random() > 0.74) {
      const no_reason = pickWeighted(NO_REASONS.map((r) => r.id), [4, 3, 3, 4, 2], random());
      return { ...base, will_use: false, max_price: null, monthly_visits: null, time_slot: null, no_reason };
    }
    return {
      ...base,
      will_use: true,
      max_price: pickWeighted(prices, prices.map((p) => (p < survey.price ? 2 : p === survey.price ? 7 : p < survey.price * 1.5 ? 5 : 2)), random()),
      monthly_visits: pickWeighted([1, 2, 4, 8, 12], [2, 4, 6, 4, 2], random()),
      time_slot: pickWeighted(TIME_SLOTS.map((t) => t.id), slotWeights(survey), random()),
      no_reason: null,
    };
  });
});

/** 回答のお礼クーポンを使える協力店 */
export const partnerShops: Record<string, string[]> = {
  takadanobaba: ['パンのまるや', '喫茶ともしび', '麺処あおい'],
  shimokitazawa: ['古書とコーヒー 栞', 'カレー食堂ハナ'],
  kichijoji: ['だんご みずほ', 'コーヒースタンド杜'],
  sangenjaya: ['ベーカリー三角', '中華そば ゆい'],
  hiyoshi: ['定食こまち', 'クレープ ひより'],
};
