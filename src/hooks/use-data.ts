import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/auth-context';
import * as rewards from '@/services/rewards';
import * as surveys from '@/services/surveys';
import * as wants from '@/services/wants';
import type { AnswerInput, SurveyFilter, WantFilter } from '@/types';

// ---- 「欲しい」 ----
export const useWants = (filter: WantFilter, enabled = true) =>
  useQuery({ queryKey: ['wants', filter], queryFn: () => wants.listWants(filter), placeholderData: keepPreviousData, enabled });
export const useWant = (id: string | null | undefined) =>
  useQuery({ queryKey: ['want', id], queryFn: () => wants.getWant(id!), enabled: !!id });

// ---- 調査 ----
export const useSurveys = (filter: SurveyFilter, enabled = true) =>
  useQuery({ queryKey: ['surveys', filter], queryFn: () => surveys.listSurveys(filter), placeholderData: keepPreviousData, enabled });
export const useSurvey = (id: string) => useQuery({ queryKey: ['survey', id], queryFn: () => surveys.getSurvey(id) });

// ---- ログイン中の本人のデータ。キーに本人のIDを含め、切り替え時に混ざらないようにする ----
function useMine<T>(name: string, fetcher: (userId: string) => Promise<T>) {
  const { user } = useAuth();
  return useQuery({ queryKey: ['mine', user?.id, name], queryFn: () => fetcher(user!.id), enabled: !!user });
}
export const useMySupports = () => useMine('supports', wants.listMySupports);
export const useMyAnswers = () => useMine('answers', surveys.listMyAnswers);
export const useMyCoupons = () => useMine('coupons', rewards.listMyCoupons);
export const useMyNotifications = () => useMine('notifications', rewards.listMyNotifications);

export function useSurveyAnswers(surveyId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['mine', user?.id, 'survey-answers', surveyId],
    queryFn: () => surveys.listSurveyAnswers(surveyId),
    retry: false,
  });
}
export const useOpening = (surveyId: string) =>
  useQuery({ queryKey: ['opening', surveyId], queryFn: () => rewards.getOpening(surveyId) });

/** 1つの操作がチケット・状態・通知など複数の画面に影響するので、更新後はまとめて取り直す */
function useAction<TInput, TResult>(mutationFn: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  const { refresh } = useAuth();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await refresh();
      await queryClient.invalidateQueries();
    },
  });
}

export const useCreateWant = () => useAction(wants.createWant);
export const useSupportWant = (wantId: string) => useAction((price: number) => wants.supportWant(wantId, price));
export const useCreateSurvey = () => useAction(surveys.createSurvey);
export const useAnswerSurvey = (surveyId: string) =>
  useAction((input: AnswerInput) => surveys.answerSurvey(surveyId, input));
export const useDecideOpening = (surveyId: string) => useAction(() => surveys.decideOpening(surveyId));
export const useRegisterOpening = () => useAction(rewards.registerOpening);
export const useRedeemCoupon = () => useAction(rewards.redeemCoupon);
export const useMarkRead = () => useAction(rewards.markNotificationsRead);
