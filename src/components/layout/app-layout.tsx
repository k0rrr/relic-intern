import { Suspense, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, ClipboardList, Home, LogOut, Map, Plus, Ticket, Trophy, User, type LucideIcon } from 'lucide-react';
import { RealizedDialog } from '@/components/coupons/realized-dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/auth-context';
import { useMyNotifications } from '@/hooks/use-data';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';
import { Logo } from './logo';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
}
const NAV: Record<UserRole, NavItem[]> = {
  resident: [
    { to: '/', label: 'ホーム', icon: Home },
    { to: '/map', label: '地図', icon: Map },
    { to: '/posts/new', label: '投稿', icon: Plus, primary: true },
    { to: '/ranking', label: 'ランキング', icon: Trophy },
    { to: '/mypage', label: 'マイページ', icon: User },
  ],
  business: [
    { to: '/biz', label: '自分の調査', icon: ClipboardList },
    { to: '/biz/surveys/new', label: '調査をつくる', icon: Plus, primary: true },
    { to: '/ranking', label: '欲しい順', icon: Trophy },
    { to: '/map', label: '地図', icon: Map },
  ],
};

export function AppLayout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  // 地図は画面いっぱいに使うのでフッターを出さない
  const showFooter = pathname !== '/map';

  return (
    <div className="flex min-h-dvh flex-col pb-[var(--tabbar-h)]">
      <a href="#main" className="sr-only z-50 rounded-md bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        本文へ移動
      </a>
      <div className="sticky top-0 z-40 h-[var(--header-h)]">
        <DemoBar />
        <Header />
      </div>
      <main id="main" className="flex-1">
        <Suspense fallback={<p className="p-8 text-center text-sm text-muted-foreground">読み込み中…</p>}>
          <Outlet />
        </Suspense>
      </main>
      {showFooter && <Footer />}
      <TabBar />
      <RealizedAnnouncer />
    </div>
  );
}

/** 実現のお知らせは、回答や投稿の途中を避けて地図かマイページを開いたときに出す */
function RealizedAnnouncer() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { data = [] } = useMyNotifications();
  if (user?.role !== 'resident' || !['/', '/map', '/mypage'].includes(pathname)) return null;
  const unread = data.find((n) => n.status === 'realized' && !n.read_at && n.user_id === user.id);
  return unread ? <RealizedDialog key={unread.id} notification={unread} /> : null;
}

/** 画面確認用の立場の切り替え。Supabase 接続時に削除する */
function DemoBar() {
  const { user, signInAsDemo, resetDemo } = useAuth();
  const navigate = useNavigate();
  const enter = async (role: UserRole) => {
    await signInAsDemo(role);
    navigate(role === 'business' ? '/biz' : '/');
  };
  return (
    <div className="h-9 bg-foreground text-background">
      <div className="container flex h-full items-center gap-2 text-xs font-bold">
        <span className="opacity-80">デモ</span>
        <div role="group" aria-label="立場の切り替え" className="flex">
          {([['resident', '住民'], ['business', '事業者']] as const).map(([role, label]) => (
            <button
              key={role}
              type="button"
              aria-pressed={user?.role === role}
              onClick={() => enter(role)}
              className={cn('h-9 px-4 focus-visible:ring-inset', user?.role === role ? 'bg-primary text-primary-foreground' : 'hover:bg-white/15')}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="ml-auto h-9 px-2 underline underline-offset-4 focus-visible:ring-inset"
          onClick={async () => {
            await resetDemo();
            navigate('/');
          }}
        >
          最初からやり直す
        </button>
      </div>
    </div>
  );
}

function Header() {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  const { data: notifications = [] } = useMyNotifications();
  const unread = notifications.filter((n) => !n.read_at).length;
  const onAuthPage = pathname === '/login' || pathname === '/signup';
  const loginPath = onAuthPage ? `/login${search}` : `/login?next=${encodeURIComponent(pathname + search)}`;
  const isBusiness = user?.role === 'business';
  const links = isBusiness
    ? NAV.business
    : [{ to: '/map', label: '地図で探す' }, { to: '/ranking', label: 'ランキング' }, { to: '/#business', label: '事業者の方へ' }];

  return (
    <header className="h-[calc(100%-2.25rem)] border-b bg-card">
      <div className="container flex h-full items-center gap-2">
        <Logo />
        <nav aria-label="メイン" className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) => cn('rounded-md px-3 py-2 text-sm font-bold hover:bg-secondary', isActive && !l.to.includes('#') && 'bg-secondary')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {!isBusiness && (
            <Button asChild className="hidden lg:inline-flex"><Link to="/posts/new"><Plus />欲しいを投稿</Link></Button>
          )}
          {user?.role === 'resident' && (
            <>
              <Link
                to="/mypage"
                aria-label={`回答チケット${user.ticket_count}枚`}
                className="flex h-10 items-center gap-1.5 rounded-md border-2 border-primary bg-accent px-2.5 text-sm font-bold"
              >
                <Ticket className="size-4" />
                <span className="hidden sm:inline">チケット</span>
                <strong key={user.ticket_count} className="pop text-lg font-black leading-none">{user.ticket_count}</strong>枚
              </Link>
              <Button asChild variant="ghost" size="icon" className="relative">
                <Link to="/notifications" aria-label={`お知らせ${unread ? `（未読${unread}件）` : ''}`}>
                  <Bell className="!size-5" />
                  {unread > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-want px-1 text-xs text-white">{unread}</span>}
                </Link>
              </Button>
            </>
          )}
          {!loading && (user ? <UserMenu /> : (
            <Button asChild variant="outline"><Link to={loginPath}>ログイン</Link></Button>
          ))}
        </div>
      </div>
    </header>
  );
}

function UserMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const isBusiness = user.role === 'business';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="アカウントメニュー"
        className={cn('grid size-10 place-items-center rounded-full text-sm font-black', isBusiness ? 'bg-survey text-white' : 'bg-secondary')}
      >
        {user.display_name.slice(0, 1).toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <span className="block font-bold">{user.display_name}</span>
          <span className="text-xs text-muted-foreground">{isBusiness ? '事業者' : '住民'}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate(isBusiness ? '/biz' : '/mypage')}>
          {isBusiness ? <ClipboardList /> : <User />}
          {isBusiness ? '自分の調査' : 'マイページ'}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={async () => {
            navigate('/');
            await signOut();
          }}
        >
          <LogOut />
          ログアウト
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TabBar() {
  const { user } = useAuth();
  const items = NAV[user?.role ?? 'resident'];
  return (
    <nav aria-label="タブ" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="flex h-[3.7rem]">
        {items.map(({ to, label, icon: Icon, primary }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end
              className={({ isActive }) =>
                cn('flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-muted-foreground focus-visible:ring-inset', isActive && 'text-foreground')
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn('grid h-7 w-11 place-items-center rounded-md', isActive && 'bg-secondary', primary && 'bg-primary text-primary-foreground')}>
                    <Icon className="size-5" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="mt-16 border-t bg-card">
      <div className="container flex flex-col gap-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">表示中の投稿・人数・お店は、画面確認用の架空のデータです。</p>
        <Link to="/#business" className="py-2 hover:underline">事業者の方へ</Link>
      </div>
    </footer>
  );
}
