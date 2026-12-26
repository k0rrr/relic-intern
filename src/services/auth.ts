import type { Plan, Profile, UserRole } from '@/types';
import { delay, getState, newId, requireSession, setState } from './mock/store';

// TODO(supabase): supabase.auth.getSession() + profiles の取得に置き換える
export async function getCurrentProfile(): Promise<Profile | null> {
  return getState().session;
}

// TODO(supabase): supabase.auth.signInWithPassword({ email, password })
// 仮実装ではパスワードを照合も保存もしない
export async function signIn(input: { email: string; password: string }): Promise<Profile> {
  await delay();
  const { accounts } = getState();
  const existing = accounts.find((a) => a.email === input.email);
  const profile = existing ?? createProfile(input.email, input.email.split('@')[0], 'resident');
  setState({ session: profile, accounts: existing ? accounts : [...accounts, profile] });
  return profile;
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
  const profile = createProfile(input.email, input.display_name, input.role);
  setState({ session: profile, accounts: [...accounts, profile] });
  return profile;
}

/** 画面確認用。Supabase 接続時に削除する */
export async function signInAsDemo(role: UserRole): Promise<Profile> {
  await delay();
  const email = `${role}@demo.example`;
  const { accounts } = getState();
  const existing = accounts.find((a) => a.email === email);
  const profile = existing ?? createProfile(email, role === 'business' ? 'デモ商店' : 'デモ住民', role);
  setState({ session: profile, accounts: existing ? accounts : [...accounts, profile] });
  return profile;
}

// TODO(supabase): supabase.auth.signOut()
export async function signOut(): Promise<void> {
  setState({ session: null });
}

/** 画面確認用のプラン切り替え。本番では決済の Webhook からサーバー側で更新する */
export async function switchPlanForDemo(plan: Plan): Promise<Profile> {
  await delay();
  const profile = { ...requireSession(), plan };
  setState({ session: profile, accounts: getState().accounts.map((a) => (a.id === profile.id ? profile : a)) });
  return profile;
}

const createProfile = (email: string, display_name: string, role: UserRole): Profile => ({
  id: newId(),
  email,
  display_name,
  role,
  plan: 'free',
});
