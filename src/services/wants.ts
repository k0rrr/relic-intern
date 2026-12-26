import { statusIndex, TICKETS } from '@/lib/constants';
import type { NewWant, Notification, Support, Want, WantFilter } from '@/types';
import { addTickets, delay, getState, newId, requireRole, setState } from './mock/store';

// TODO(supabase): supabase.from('wants_with_stats').select('*') に .eq() / .order() をつなげる
export async function listWants(filter: WantFilter = {}): Promise<Want[]> {
  await delay();
  return getState()
    .wants.filter(
      (w) =>
        (!filter.area_id || w.area_id === filter.area_id) &&
        (!filter.category || w.category === filter.category) &&
        (!filter.author_id || w.author_id === filter.author_id),
    )
    .sort((a, b) =>
      filter.sort === 'new' ? b.created_at.localeCompare(a.created_at) : b.support_count - a.support_count,
    );
}

// TODO(supabase): supabase.from('wants_with_stats').select('*').eq('id', id).maybeSingle()
export async function getWant(id: string): Promise<Want | null> {
  await delay();
  return getState().wants.find((w) => w.id === id) ?? null;
}

// TODO(supabase): supabase.rpc('create_want', input)（投稿の追加とチケット3枚の付与を1つの処理で行う）
export async function createWant(input: NewWant): Promise<Want> {
  await delay();
  const user = requireRole('resident');
  const want: Want = {
    ...input,
    id: newId(),
    status: 'open',
    author_id: user.id,
    author_name: user.display_name,
    support_count: 0,
    created_at: new Date().toISOString(),
  };
  setState({ wants: [want, ...getState().wants] });
  addTickets(user.id, TICKETS.post);
  return want;
}

// TODO(supabase): supabase.from('supports').select('*').eq('user_id', userId)（RLS で本人分のみ）
export async function listMySupports(userId: string): Promise<Support[]> {
  await delay();
  return getState().supports.filter((s) => s.user_id === userId);
}

// TODO(supabase): supabase.rpc('support_want', { want_id, desired_price })（unique 制約で1人1回に制限）
export async function supportWant(wantId: string, desired_price: number): Promise<void> {
  await delay();
  const user = requireRole('resident');
  const { wants, supports } = getState();
  const want = wants.find((w) => w.id === wantId);
  if (!want) throw new Error('この投稿は見つかりませんでした。');
  if (want.author_id === user.id) throw new Error('自分の投稿には「需要あり！」を付けられません。');
  if (want.status === 'realized') throw new Error('この「欲しい」はもう実現しています。');
  if (supports.some((s) => s.want_id === wantId && s.user_id === user.id)) {
    throw new Error('この投稿にはもう「需要あり！」を付けています。');
  }
  setState({
    supports: [
      ...supports,
      { id: newId(), want_id: wantId, user_id: user.id, desired_price, created_at: new Date().toISOString() },
    ],
    wants: wants.map((w) => (w.id === wantId ? { ...w, support_count: w.support_count + 1 } : w)),
  });
  addTickets(user.id, TICKETS.support);
}

/**
 * 状態を先へ進めて、投稿者と共感者へ知らせる。後戻りはしない。
 * TODO(supabase): 調査の作成・出店決定のRPCの中で行う
 */
export function advanceWant(wantId: string, status: Notification['status']) {
  const { wants, supports, notifications, accounts } = getState();
  const want = wants.find((w) => w.id === wantId);
  if (!want || statusIndex(status) <= statusIndex(want.status)) return;
  setState({ wants: wants.map((w) => (w.id === wantId ? { ...w, status } : w)) });
  // 実現のお知らせは、クーポンと一緒に開店処理から送る
  if (status === 'realized') return;
  const audience = [want.author_id, ...supports.filter((s) => s.want_id === wantId).map((s) => s.user_id)];
  const created = audience
    .filter((id) => accounts.some((a) => a.id === id))
    .map((user_id): Notification => ({
      id: newId(), user_id, want_id: wantId, status, shop_name: null, coupon_id: null,
      created_at: new Date().toISOString(), read_at: null,
    }));
  setState({ notifications: [...created, ...notifications] });
}
