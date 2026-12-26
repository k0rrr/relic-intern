import type { DemandResponse, Post, Profile } from '@/types';
import { seedPosts, seedResponses } from './seed';

/**
 * Supabase 接続までの仮データベース。localStorage に保存するので再読み込みしても残る。
 * 接続が済んだら services/mock ごと削除する。
 */
interface MockState {
  posts: Post[];
  responses: DemandResponse[];
  session: Profile | null;
  accounts: Profile[];
}

const STORAGE_KEY = 'hoshii-mock-v1';

const initialState = (): MockState => ({ posts: seedPosts, responses: seedResponses, session: null, accounts: [] });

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

export const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const delay = (ms = 180) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function requireSession(): Profile {
  if (!state.session) throw new Error('ログインが必要です');
  return state.session;
}
