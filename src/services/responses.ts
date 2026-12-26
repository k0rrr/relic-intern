import type { DemandResponse, PostComment, ResponseInput } from '@/types';
import { seedComments } from './mock/seed';
import { delay, getState, newId, requireSession, setState } from './mock/store';

// TODO(supabase): supabase.from('demand_responses').select('*').eq('post_id', id).maybeSingle()（RLS で本人分のみ）
export async function getMyResponse(postId: string): Promise<DemandResponse | null> {
  const { session, responses } = getState();
  return responses.find((r) => r.post_id === postId && r.user_id === session?.id) ?? null;
}

// TODO(supabase): supabase.from('demand_responses').upsert(row, { onConflict: 'post_id,user_id' })
export async function saveResponse(postId: string, input: ResponseInput): Promise<void> {
  await delay();
  const user = requireSession();
  const { posts, responses } = getState();
  const existing = responses.find((r) => r.post_id === postId && r.user_id === user.id);
  if (existing) {
    setState({ responses: responses.map((r) => (r === existing ? { ...existing, ...input } : r)) });
    return;
  }
  setState({
    responses: [
      ...responses,
      { ...input, id: newId(), post_id: postId, user_id: user.id, created_at: new Date().toISOString() },
    ],
    posts: posts.map((p) => (p.id === postId ? { ...p, support_count: p.support_count + 1 } : p)),
  });
}

// TODO(supabase): supabase.from('demand_responses').delete().eq('post_id', postId)
export async function cancelResponse(postId: string): Promise<void> {
  await delay();
  const user = requireSession();
  const { posts, responses } = getState();
  const existing = responses.find((r) => r.post_id === postId && r.user_id === user.id);
  if (!existing) return;
  setState({
    responses: responses.filter((r) => r !== existing),
    posts: posts.map((p) => (p.id === postId ? { ...p, support_count: p.support_count - 1 } : p)),
  });
}

// TODO(supabase): ひとことだけを公開するビュー post_comments から取得（希望価格などは公開しない）
export async function listComments(postId: string): Promise<PostComment[]> {
  await delay();
  const { responses, accounts } = getState();
  const mine = responses
    .filter((r) => r.post_id === postId && r.comment)
    .map((r) => ({
      id: r.id,
      comment: r.comment,
      created_at: r.created_at,
      author_name: accounts.find((a) => a.id === r.user_id)?.display_name ?? '退会したユーザー',
    }));
  return [...mine, ...seedComments.filter((c) => c.post_id === postId)].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  );
}
