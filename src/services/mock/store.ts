import type {
  Coupon, Notification, Opening, Profile, Support, Survey, SurveyAnswer, UserRole, Want,
} from '@/types';
import { DEMO_BUSINESS, DEMO_RESIDENT, seedAnswers, seedSurveys, seedWants } from './seed';

/**
 * Supabase 接続までの仮データベース。localStorage に保存するので再読み込みしても残る。
 * 接続が済んだら services/mock ごと削除する。
 */
interface MockState {
  accounts: Profile[];
  session_id: string | null;
  wants: Want[];
  supports: Support[];
  surveys: Survey[];
  answers: SurveyAnswer[];
  coupons: Coupon[];
  notifications: Notification[];
  openings: Opening[];
}

const STORAGE_KEY = 'hoshii-mock-v2';

/** デモをすぐ始められるよう、最初から住民でログインした状態にする */
const initialState = (): MockState => ({
  accounts: [DEMO_RESIDENT, DEMO_BUSINESS],
  session_id: DEMO_RESIDENT.id,
  wants: seedWants,
  supports: [],
  surveys: seedSurveys,
  answers: seedAnswers,
  coupons: [],
  notifications: [],
  openings: [],
});

function load(): MockState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...initialState(), ...(JSON.parse(saved) as MockState) };
  } catch {
    // 保存領域が使えない・壊れている場合は初期データで始める
  }
  return initialState();
}

let state = load();

export const getState = () => state;

export function setState(patch: Partial<MockState>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 保存できなくても画面上の操作は続けられる
  }
}

export const resetState = () => setState(initialState());

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
export const delay = (ms = 150) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export const currentProfile = () => state.accounts.find((a) => a.id === state.session_id) ?? null;

export function requireRole(role: UserRole): Profile {
  const profile = currentProfile();
  if (!profile) throw new Error('ログインが必要です');
  if (profile.role !== role) {
    throw new Error(role === 'resident' ? '住民アカウントで利用できます' : '事業者アカウントで利用できます');
  }
  return profile;
}

export function addTickets(userId: string, amount: number) {
  setState({
    accounts: state.accounts.map((a) => (a.id === userId ? { ...a, ticket_count: a.ticket_count + amount } : a)),
  });
}
