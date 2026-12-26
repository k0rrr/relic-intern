import { getArea } from '@/lib/constants';
import type { NewPost, Post, PostFilter } from '@/types';
import { delay, getState, newId, requireSession, setState } from './mock/store';

// TODO(supabase): supabase.from('posts_with_stats').select('*') に .eq() / .order() / .limit() をつなげる
export async function listPosts(filter: PostFilter = {}): Promise<Post[]> {
  await delay();
  const { posts, responses } = getState();
  const query = filter.query?.trim().toLowerCase();
  const supportedIds = filter.supported_by
    ? new Set(responses.filter((r) => r.user_id === filter.supported_by).map((r) => r.post_id))
    : null;

  const result = posts.filter(
    (p) =>
      (!filter.area_id || p.area_id === filter.area_id) &&
      (!filter.category || p.category === filter.category) &&
      (!filter.kind || p.kind === filter.kind) &&
      (!filter.author_id || p.author_id === filter.author_id) &&
      (!supportedIds || supportedIds.has(p.id)) &&
      (!query ||
        [p.title, p.description, p.place_label, getArea(p.area_id)?.name ?? ''].join(' ').toLowerCase().includes(query)),
  );
  result.sort((a, b) =>
    filter.sort === 'new' ? b.created_at.localeCompare(a.created_at) : b.support_count - a.support_count,
  );
  return filter.limit ? result.slice(0, filter.limit) : result;
}

// TODO(supabase): supabase.from('posts_with_stats').select('*').eq('id', id).maybeSingle()
export async function getPost(id: string): Promise<Post | null> {
  await delay();
  return getState().posts.find((p) => p.id === id) ?? null;
}

// TODO(supabase): supabase.from('posts').insert(input).select('id').single()
export async function createPost(input: NewPost): Promise<Post> {
  await delay();
  const user = requireSession();
  if (input.kind === 'survey' && user.role !== 'business') {
    throw new Error('出店調査は事業者アカウントで投稿できます。');
  }
  const post: Post = {
    ...input,
    id: newId(),
    author_id: user.id,
    author_name: user.display_name,
    support_count: 0,
    created_at: new Date().toISOString(),
  };
  setState({ posts: [post, ...getState().posts] });
  return post;
}

// TODO(supabase): supabase.from('posts').delete().eq('id', id)（RLS で本人のみ許可）
export async function deletePost(id: string): Promise<void> {
  await delay();
  const user = requireSession();
  const { posts, responses } = getState();
  if (posts.find((p) => p.id === id)?.author_id !== user.id) throw new Error('自分の投稿だけ削除できます。');
  setState({ posts: posts.filter((p) => p.id !== id), responses: responses.filter((r) => r.post_id !== id) });
}
