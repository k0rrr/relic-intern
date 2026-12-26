import type { Profile, UserRole } from '@/types';
import { DEMO_BUSINESS, DEMO_RESIDENT } from './mock/seed';
import { currentProfile, delay, getState, newId, resetState, setState } from './mock/store';

// TODO(supabase): supabase.auth.getSession() + profiles の取得に置き換える
export async function getCurrentProfile(): Promise<Profile | null> {
  return currentProfile();
}

// TODO(supabase): supabase.auth.signInWithPassword({ email, password })
// 仮実装ではパスワードを照合も保存もしない
export async function signIn(input: { email: string; password: string }): Promise<Profile> {
  await delay();
  const existing = getState().accounts.find((a) => a.email === input.email);
  if (!existing) throw new Error('このメールアドレスは登録されていません。新規登録してください。');
  setState({ session_id: existing.id });
  return existing;
}

// TODO(supabase): supabase.auth.signUp({ email, password, options: { data: { display_name, role } } })
export async function signUp(input: {
  email: string;
  password: string;
  display_name: string;
  role: UserRole;
}): Promise<Profile> {
  await delay();
  const { accounts } = getState();
  if (accounts.some((a) => a.email === input.email)) {
    throw new Error('このメールアドレスは登録済みです。ログインしてください。');
  }
  const { email, display_name, role } = input;
  const profile: Profile = { id: newId(), email, display_name, role, ticket_count: 0 };
  setState({ session_id: profile.id, accounts: [...accounts, profile] });
  return profile;
}

// TODO(supabase): supabase.auth.signOut()
export async function signOut(): Promise<void> {
  setState({ session_id: null });
}

/** 画面確認用。Supabase 接続時に削除する */
export async function signInAsDemo(role: UserRole): Promise<Profile> {
  setState({ session_id: (role === 'business' ? DEMO_BUSINESS : DEMO_RESIDENT).id });
  return currentProfile()!;
}

/** 画面確認用。投稿・回答・クーポンをすべて最初の状態に戻す */
export async function resetDemo(): Promise<Profile> {
  resetState();
  return currentProfile()!;
}
