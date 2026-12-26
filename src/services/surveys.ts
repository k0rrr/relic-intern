import { TICKETS } from '@/lib/constants';
import { placeName } from '@/lib/domain';
import type { AnonymousAnswer, AnswerInput, Coupon, NewSurvey, Survey, SurveyAnswer, SurveyFilter } from '@/types';
import { partnerShops } from './mock/seed';
import { addTickets, delay, getState, newId, requireRole, setState } from './mock/store';
import { advanceWant } from './wants';

const INSTANT_COUPON_DAYS = 30;

// TODO(supabase): supabase.from('surveys_with_stats').select('*') に .eq() をつなげる
export async function listSurveys(filter: SurveyFilter = {}): Promise<Survey[]> {
  await delay();
  return getState()
    .surveys.filter(
      (s) =>
        (!filter.area_id || s.area_id === filter.area_id) &&
        (!filter.author_id || s.author_id === filter.author_id) &&
        (!filter.source_want_id || s.source_want_id === filter.source_want_id) &&
        (!filter.active_only || s.status === 'active'),
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

// TODO(supabase): supabase.from('surveys_with_stats').select('*').eq('id', id).maybeSingle()
export async function getSurvey(id: string): Promise<Survey | null> {
  await delay();
  return getState().surveys.find((s) => s.id === id) ?? null;
}

// TODO(supabase): supabase.rpc('create_survey', input)（紐づけた投稿の状態変更と通知も同時に行う）
export async function createSurvey(input: NewSurvey): Promise<Survey> {
  await delay();
  const user = requireRole('business');
  const { surveys, wants } = getState();
  if (input.source_want_id && wants.find((w) => w.id === input.source_want_id)?.status === 'realized') {
    throw new Error('選んだ投稿はもう実現しています。別の投稿を選んでください。');
  }
  const survey: Survey = {
    ...input,
    id: newId(),
    status: 'active',
    author_id: user.id,
    author_name: user.display_name,
    answer_count: 0,
    created_at: new Date().toISOString(),
  };
  setState({ surveys: [survey, ...surveys] });
  if (survey.source_want_id) advanceWant(survey.source_want_id, 'surveying');
  return survey;
}

// TODO(supabase): supabase.rpc('decide_opening', { survey_id })
export async function decideOpening(surveyId: string): Promise<void> {
  await delay();
  const survey = requireOwnSurvey(surveyId);
  if (survey.status !== 'active') throw new Error('この調査はすでに出店が決まっています。');
  setState({ surveys: getState().surveys.map((s) => (s.id === surveyId ? { ...s, status: 'decided' } : s)) });
  if (survey.source_want_id) advanceWant(survey.source_want_id, 'decided');
}

export function requireOwnSurvey(surveyId: string): Survey {
  const user = requireRole('business');
  const survey = getState().surveys.find((s) => s.id === surveyId);
  if (!survey || survey.author_id !== user.id) throw new Error('自分の調査だけ操作できます。');
  return survey;
}

// TODO(supabase): supabase.from('survey_answers').select('*').eq('user_id', userId)（RLS で本人分のみ）
export async function listMyAnswers(userId: string): Promise<SurveyAnswer[]> {
  await delay();
  return getState().answers.filter((a) => a.user_id === userId);
}

/**
 * 回答を記録し、チケットを使い、お礼のクーポンを返す。
 * TODO(supabase): supabase.rpc('answer_survey', { survey_id, ...input })。3つを1つのトランザクションで行う
 */
export async function answerSurvey(surveyId: string, input: AnswerInput): Promise<Coupon> {
  await delay();
  const user = requireRole('resident');
  const { surveys, answers, coupons } = getState();
  const survey = surveys.find((s) => s.id === surveyId);
  if (!survey || survey.status !== 'active') throw new Error('この調査は受け付けを終了しました。');
  const mine = answers.filter((a) => a.user_id === user.id);
  if (mine.some((a) => a.survey_id === surveyId)) throw new Error('この調査にはもう回答しています。');
  const isFirst = mine.length === 0;
  if (!isFirst && user.ticket_count < TICKETS.answer) throw new Error('チケットが足りません。');

  const now = new Date();
  const shops = partnerShops[survey.area_id];
  const coupon: Coupon = {
    id: newId(),
    user_id: user.id,
    kind: 'instant',
    shop_name: shops[mine.length % shops.length],
    benefit: '50円引き',
    place: placeName({ area_id: survey.area_id, place_label: '' }),
    survey_id: surveyId,
    valid_from: now.toISOString(),
    expires_at: endOfDayAfter(now, INSTANT_COUPON_DAYS),
    used_at: null,
  };
  setState({
    answers: [...answers, { ...input, id: newId(), survey_id: surveyId, user_id: user.id, created_at: now.toISOString() }],
    surveys: surveys.map((s) => (s.id === surveyId ? { ...s, answer_count: s.answer_count + 1 } : s)),
    coupons: [coupon, ...coupons],
  });
  if (!isFirst) addTickets(user.id, -TICKETS.answer);
  return coupon;
}

// TODO(supabase): supabase.rpc('get_survey_answers', { survey_id })（作成者だけに、user_id を除いて返す）
export async function listSurveyAnswers(surveyId: string): Promise<AnonymousAnswer[]> {
  await delay();
  requireOwnSurvey(surveyId);
  return getState()
    .answers.filter((a) => a.survey_id === surveyId)
    .map(({ survey_id: _survey, user_id: _user, ...answer }) => answer);
}

export function endOfDayAfter(from: Date, days: number) {
  return new Date(from.getFullYear(), from.getMonth(), from.getDate() + days, 23, 59, 59).toISOString();
}
