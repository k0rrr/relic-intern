import { couponRecipients, placeName } from '@/lib/domain';
import { toDateInput } from '@/lib/utils';
import type { Coupon, CouponKind, NewOpening, Notification, Opening } from '@/types';
import { currentProfile, delay, getState, newId, setState } from './mock/store';
import { endOfDayAfter, requireOwnSurvey } from './surveys';
import { advanceWant } from './wants';

const REALIZED_COUPON_DAYS = 30;

// TODO(supabase): supabase.from('coupons').select('*').order('valid_from', { ascending: false })（RLS で本人分のみ）
export async function listMyCoupons(userId: string): Promise<Coupon[]> {
  await delay();
  deliverDueOpenings();
  return getState().coupons.filter((c) => c.user_id === userId);
}

// TODO(supabase): supabase.rpc('use_coupon', { coupon_id })
export async function redeemCoupon(couponId: string): Promise<void> {
  await delay();
  const { coupons } = getState();
  const coupon = coupons.find((c) => c.id === couponId);
  if (!coupon || coupon.user_id !== currentProfile()?.id) throw new Error('このクーポンは使えません。');
  if (coupon.used_at) throw new Error('このクーポンは使用済みです。');
  if (new Date(coupon.expires_at) < new Date()) throw new Error('このクーポンは有効期限が切れています。');
  setState({ coupons: coupons.map((c) => (c === coupon ? { ...c, used_at: new Date().toISOString() } : c)) });
}

// TODO(supabase): supabase.from('notifications').select('*')。Realtime で購読すると即時に届く
export async function listMyNotifications(userId: string): Promise<Notification[]> {
  await delay();
  deliverDueOpenings();
  return getState().notifications.filter((n) => n.user_id === userId);
}

// TODO(supabase): supabase.from('notifications').update({ read_at }).in('id', ids)
export async function markNotificationsRead(ids: string[]): Promise<void> {
  const read_at = new Date().toISOString();
  setState({
    notifications: getState().notifications.map((n) => (ids.includes(n.id) && !n.read_at ? { ...n, read_at } : n)),
  });
}

// TODO(supabase): supabase.from('openings').select('*').eq('survey_id', id).maybeSingle()
export async function getOpening(surveyId: string): Promise<Opening | null> {
  await delay();
  deliverDueOpenings();
  return getState().openings.find((o) => o.survey_id === surveyId) ?? null;
}

// TODO(supabase): supabase.rpc('register_opening', input)
export async function registerOpening(input: NewOpening): Promise<void> {
  await delay();
  const survey = requireOwnSurvey(input.survey_id);
  const { openings } = getState();
  if (survey.status !== 'decided') throw new Error('先に「出店決定」にしてください。');
  if (openings.some((o) => o.survey_id === survey.id)) throw new Error('開店はもう登録されています。');
  if (input.opens_on < toDateInput(new Date())) throw new Error('開店日は今日以降の日付にしてください。');
  setState({
    openings: [...openings, { ...input, registered_at: new Date().toISOString(), delivered_at: null }],
  });
  deliverDueOpenings();
}

/**
 * 開店日を迎えたお店のクーポンを届ける。
 * TODO(supabase): pg_cron などで毎日サーバー側から実行する（画面からは呼ばない）
 */
function deliverDueOpenings() {
  const today = toDateInput(new Date());
  for (const opening of getState().openings) {
    if (!opening.delivered_at && opening.opens_on <= today) deliver(opening);
  }
}

function deliver(opening: Opening) {
  const { surveys, openings, wants, supports, accounts, coupons, notifications } = getState();
  const survey = surveys.find((s) => s.id === opening.survey_id);
  if (!survey) return;
  const delivered_at = new Date().toISOString();
  setState({
    surveys: surveys.map((s) => (s.id === survey.id ? { ...s, status: 'opened' } : s)),
    openings: openings.map((o) => (o === opening ? { ...o, delivered_at } : o)),
  });
  const want = wants.find((w) => w.id === survey.source_want_id);
  if (!want) return;
  advanceWant(want.id, 'realized');

  // 開店日の登録より前に投稿・共感した人だけが対象
  const [year, month, day] = opening.opens_on.split('-').map(Number);
  const opensAt = new Date(year, month - 1, day);
  const rows = supports.filter((s) => s.want_id === want.id);
  // 仮データの共感者は件数だけで記録がないため、先に共感した人として数える
  const unnamed = want.support_count - rows.length;
  const quota = couponRecipients(want.support_count, opening.coupon_limit);
  const recipients: { user_id: string; kind: CouponKind; hasCoupon: boolean }[] = [
    { user_id: want.author_id, kind: 'founder' as const, hasCoupon: quota.founder > 0 && want.created_at < opening.registered_at },
    ...rows
      .filter((s) => s.created_at < opening.registered_at)
      .map((s, i) => ({ user_id: s.user_id, kind: 'supporter' as const, hasCoupon: unnamed + i < quota.supporters })),
  ].filter((r) => accounts.some((a) => a.id === r.user_id));

  const newCoupons: Coupon[] = [];
  const newNotifications = recipients.map(({ user_id, kind, hasCoupon }): Notification => {
    const coupon_id = hasCoupon ? newId() : null;
    if (coupon_id) {
      newCoupons.push({
        id: coupon_id, user_id, kind,
        shop_name: opening.shop_name,
        benefit: kind === 'founder' ? opening.founder_benefit : opening.supporter_benefit,
        place: placeName(survey),
        survey_id: survey.id,
        valid_from: opensAt.toISOString(),
        expires_at: endOfDayAfter(opensAt, REALIZED_COUPON_DAYS),
        used_at: null,
      });
    }
    return {
      id: newId(), user_id, want_id: want.id, status: 'realized', shop_name: opening.shop_name, coupon_id,
      created_at: delivered_at, read_at: null,
    };
  });
  setState({ coupons: [...newCoupons, ...coupons], notifications: [...newNotifications, ...notifications] });
}
