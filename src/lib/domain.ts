import { getArea } from './constants';
import { formatYen } from './utils';
import type { AnonymousAnswer, Survey, Want } from '@/types';

type Located = Pick<Want, 'area_id' | 'place_label'>;
export const placeName = (at: Located) => `${getArea(at.area_id)?.name ?? ''} ${at.place_label}`.trim();

/** 「駅前に500円のカレー屋が欲しい」 */
export const wantSentence = (want: Pick<Want, 'place_label' | 'item' | 'desired_price'>) =>
  `${want.place_label}に${want.desired_price === null ? '' : `${formatYen(want.desired_price)}の`}${want.item}が欲しい`;

/** 「駅前に500円のカレー屋があったら、利用しますか？」 */
export const surveyQuestion = (survey: Pick<Survey, 'place_label' | 'item' | 'price'>) =>
  `${survey.place_label}に${formatYen(survey.price)}の${survey.item}があったら、利用しますか？`;

export const formatHour = (hour: number) => (hour >= 24 ? `翌${hour - 24}時` : `${hour}時`);
export const formatHours = (survey: Pick<Survey, 'open_hour' | 'close_hour'>) =>
  `${formatHour(survey.open_hour)}〜${formatHour(survey.close_hour)}`;

/** 予定価格を挟んで安い側・高い側を選べる、「いくらまで払うか」の選択肢 */
export function priceOptions(price: number) {
  const step = price < 300 ? 50 : price < 2000 ? 100 : 500;
  const options = [0.6, 0.8, 1.2, 1.4, 2].map((rate) => Math.max(step, Math.round((price * rate) / step) * step));
  return [...new Set([...options, price])].sort((a, b) => a - b);
}

/** その価格でも行くと答えた人と、その人たちの月の利用回数 */
export function simulatePrice(answers: AnonymousAnswer[], price: number) {
  const goers = answers.filter((a) => a.will_use && a.max_price >= price);
  return { people: goers.length, visits: goers.reduce((sum, a) => sum + (a.monthly_visits ?? 0), 0) };
}

/**
 * 実現クーポンが届く人数。発案者を先に、残りの枠を共感した順に配る。
 */
export function couponRecipients(supportCount: number, limit: number) {
  const founder = limit >= 1 ? 1 : 0;
  const supporters = Math.max(0, Math.min(supportCount, limit - founder));
  return { founder, supporters, total: founder + supporters, eligible: supportCount + 1 };
}
