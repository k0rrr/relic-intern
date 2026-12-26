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
  ['w01', 'food', 'taira', '駅の北側', '野菜が多い定食屋', 600, '学校帰りに、ちゃんとした夕飯を食べたいです。', 'open', 312, 37.0628, 140.8915, 'みそ汁', 12],
  ['w02', 'study', 'taira', '駅前', '夜まで開いてる自習室', 300, '電車を待つあいだに、静かに勉強できる場所が欲しいです。', 'open', 218, 37.0558, 140.8888, '次の電車待ち', 20],
  ['w03', 'food', 'taira', '大学の前', 'スープのキッチンカー', 500, '2限と3限の間に、並ばず買えるとうれしい。', 'surveying', 143, 37.0584, 140.9052, '2限終わり', 15],
  ['w04', 'service', 'taira', '商店街', '靴も洗えるランドリー', 700, '海で砂だらけになった靴を洗いたいです。', 'open', 57, 37.0545, 140.8951, 'なお', 9],
  ['w05', 'cafe', 'yumoto', '温泉街', 'ひとりで長居できる喫茶店', 900, '湯上がりに、本を1冊読み切れるくらいゆっくりしたいです。', 'decided', 264, 37.0096, 140.8466, 'しおり', 40],
  ['w06', 'leisure', 'yumoto', '駅前', '学生でも借りられる展示室', null, '友人と写真展をやりたいです。', 'open', 88, 37.0052, 140.8522, 'フィルム3本目', 7],
  ['w07', 'grocery', 'onahama', '港の近く', '夜も開いてる魚屋', 500, '仕事帰りに、刺身を1人前だけ買いたいです。', 'open', 103, 36.9468, 140.9001, 'めひかり', 25],
  ['w08', 'sports', 'onahama', '海の近く', 'シャワーだけ使える施設', 500, '海沿いを走ったあと、汗を流して帰りたいです。', 'open', 197, 36.9481, 140.9079, 'ゆるラン', 14],
  ['w09', 'food', 'izumi', '駅前', 'ひとり鍋の店', 1200, '1人前の小鍋を出してくれるカウンターが欲しい。', 'realized', 231, 36.9574, 140.8527, '白菜', 70],
  ['w10', 'study', 'izumi', '駅の南側', 'オンライン面接用の個室', 500, '30分から借りられる、壁が白い部屋がいいです。', 'open', 172, 36.9531, 140.8552, '就活中', 11],
  ['w11', 'beauty', 'ueda', '商店街', '前髪カット専門店', 600, '10分くらいで、予約なしで行けるお店があったら毎月通います。', 'open', 46, 36.9229, 140.7942, 'ぱっつん', 6],
  ['w12', 'food', 'ueda', '国道沿い', '22時以降も開いてる定食屋', 750, '部活や残業が終わる時間に、寄れるお店が欲しいです。', 'open', 308, 36.9187, 140.7996, '補欠GK', 22],
  ['w13', 'leisure', 'onahama', '商店街', '楽器の練習室', 800, '家だと音が出せません。1時間単位で借りたいです。', 'open', 94, 36.9511, 140.9037, 'ベース担当', 4],
  ['w14', 'service', 'ueda', '駅前', '自転車をすぐ直せる店', null, 'パンクすると、駅から家まで押して帰ることになります。', 'open', 8, 36.9211, 140.7983, 'ちゃりつう', 1],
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
  ['s01', 'food', 'taira', '駅前', '握りたておにぎり屋', 250, 7, 14, '注文を受けてから握る、持ち帰り中心のお店です。', null, 'active', 47, 37.0589, 140.8934, 3],
  ['s02', 'food', 'taira', '大学の前', 'スープのキッチンカー', 500, 11, 15, '日替わりスープとパンのセットです。', 'w03', 'active', 62, 37.0577, 140.9015, 5],
  ['s03', 'cafe', 'taira', '商店街', '間借りの朝カフェ', 600, 7, 11, 'バーの空き時間を借りて、朝だけ営業します。', null, 'active', 28, 37.0561, 140.8975, 2],
  ['s04', 'cafe', 'yumoto', '温泉街', 'おひとりさま喫茶', 900, 12, 21, '全席ひとり用の静かな喫茶店です。', 'w05', 'decided', 81, 37.0094, 140.8482, 30],
  ['s05', 'leisure', 'yumoto', '温泉街', 'ボードゲームバー', 1500, 18, 25, '湯上がりに、ひとりでも混ざれます。', null, 'active', 55, 37.0078, 140.8475, 4],
  ['s06', 'food', 'izumi', '駅前', 'ひとり鍋の店', 1200, 17, 23, 'カウンター8席の小鍋専門店です。', 'w09', 'opened', 90, 36.9572, 140.853, 60],
  ['s07', 'cafe', 'onahama', '海の近く', 'スコーンの朝カフェ', 800, 8, 12, '焼きたてスコーンと紅茶のお店です。', null, 'active', 33, 36.9492, 140.9054, 2],
  ['s08', 'grocery', 'ueda', '駅前', '量り売りの惣菜屋', 700, 16, 21, '100gから買えます。', null, 'active', 51, 36.9203, 140.7948, 8],
  ['s09', 'food', 'izumi', '駅前', '唐揚げのキッチンカー', 500, 17, 21, '部活や仕事の帰りの時間に出店します。', null, 'active', 39, 36.9553, 140.8569, 3],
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

/** 回答のお礼クーポンを使える協力店。実在の店と混同しないよう、見本と分かる名前にしている */
export const partnerShops: Record<string, string[]> = {
  taira: ['パン屋さん（見本）', '喫茶店（見本）', 'ラーメン店（見本）'],
  yumoto: ['温泉まんじゅう店（見本）', '食堂（見本）'],
  onahama: ['海鮮食堂（見本）', 'コーヒースタンド（見本）'],
  izumi: ['ベーカリー（見本）', '中華そば店（見本）'],
  ueda: ['定食屋さん（見本）', 'クレープ店（見本）'],
};
