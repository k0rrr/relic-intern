import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth-context';
import { getDemandInsights, type InsightFilter } from '@/services/insights';
import { createPost, deletePost, getPost, listPosts } from '@/services/posts';
import { cancelResponse, getMyResponse, listComments, saveResponse } from '@/services/responses';
import type { NewPost, PostFilter, ResponseInput } from '@/types';

export const usePosts = (filter: PostFilter, enabled = true) =>
  useQuery({ queryKey: ['posts', filter], queryFn: () => listPosts(filter), placeholderData: keepPreviousData, enabled });

export const usePost = (id: string) => useQuery({ queryKey: ['post', id], queryFn: () => getPost(id) });

export const useComments = (postId: string) =>
  useQuery({ queryKey: ['comments', postId], queryFn: () => listComments(postId) });

export function useMyResponse(postId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-response', postId, user?.id],
    queryFn: () => getMyResponse(postId),
    enabled: !!user,
  });
}

export function useInsights(filter: InsightFilter) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['insights', user?.id, filter],
    queryFn: () => getDemandInsights(filter),
    enabled: user?.plan === 'pro',
    placeholderData: keepPreviousData,
  });
}

/** 投稿・賛同は一覧、詳細、ランキング、分析に影響するので、更新後はまとめて取り直す */
function useRefreshingMutation<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries() });
}

export const useCreatePost = () => useRefreshingMutation((input: NewPost) => createPost(input));
export const useDeletePost = () => useRefreshingMutation((id: string) => deletePost(id));
export const useSaveResponse = (postId: string) =>
  useRefreshingMutation((input: ResponseInput) => saveResponse(postId, input));
export const useCancelResponse = (postId: string) => useRefreshingMutation(() => cancelResponse(postId));
