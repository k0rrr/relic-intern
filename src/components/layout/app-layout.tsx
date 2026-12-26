import { Suspense, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { BarChart3, Home, LogOut, Map, Plus, Trophy, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/auth-context';
import { cn } from '@/lib/utils';
import { Logo } from './logo';

export function AppLayout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  // 地図は画面いっぱいに使うのでフッターを出さない
  const showFooter = pathname !== '/map';

  return (
    <div className="flex min-h-dvh flex-col pb-[var(--tabbar-h)]">
      <a href="#main" className="sr-only z-50 rounded-md bg-foreground px-4 py-2 text-background focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        本文へ移動
      </a>
      <Header />
      <main id="main" className="flex-1">
        <Suspense fallback={<p className="p-8 text-center text-sm text-muted-foreground">読み込み中…</p>}>
          <Outlet />
        </Suspense>
      </main>
      {showFooter && <Footer />}
      <TabBar />
    </div>
  );
}

function Header() {
  const { user, loading } = useAuth();
  const { pathname, search } = useLocation();
  const businessLink = user?.role === 'business' ? { to: '/dashboard', label: 'ダッシュボード' } : { to: '/business', label: '事業者の方へ' };
  const links = [{ to: '/map', label: '地図で探す' }, { to: '/ranking', label: 'ランキング' }, businessLink];
  const loginPath = pathname === '/login' || pathname === '/signup' ? `/login${search}` : `/login?next=${encodeURIComponent(pathname + search)}`;

  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="container flex h-[calc(var(--header-h)-1px)] items-center gap-2">
        <Logo />
        <nav aria-label="メイン" className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn('rounded-md px-3 py-2 text-sm font-bold hover:bg-secondary', isActive && 'bg-secondary')
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link to={businessLink.to} className="flex h-11 items-center px-2 text-xs font-bold md:hidden">
            {businessLink.label}
          </Link>
          <Button asChild className="hidden md:inline-flex">
            <Link to="/posts/new">
              <Plus />
              欲しいを投稿
            </Link>
          </Button>
          {!loading && (user ? <UserMenu /> : (
            <Button asChild variant="outline" className="h-9 px-3 md:h-11 md:px-4">
              <Link to={loginPath}>ログイン</Link>
            </Button>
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
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="アカウントメニュー"
        className="grid size-10 place-items-center rounded-full border border-input bg-accent text-sm font-black"
      >
        {user.display_name.slice(0, 1).toUpperCase()}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <span className="block font-bold">{user.display_name}</span>
          <span className="text-xs text-muted-foreground">{user.role === 'business' ? '事業者' : '一般ユーザー'}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate('/mypage')}>
          <User />
          マイページ
        </DropdownMenuItem>
        {user.role === 'business' && (
          <DropdownMenuItem onSelect={() => navigate('/dashboard')}>
            <BarChart3 />
            ダッシュボード
          </DropdownMenuItem>
        )}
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

const TABS = [
  { to: '/', label: 'ホーム', icon: Home },
  { to: '/map', label: '地図', icon: Map },
  { to: '/posts/new', label: '投稿', icon: Plus, primary: true },
  { to: '/ranking', label: 'ランキング', icon: Trophy },
  { to: '/mypage', label: 'マイページ', icon: User },
];

function TabBar() {
  return (
    <nav aria-label="タブ" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid h-[3.7rem] grid-cols-5">
        {TABS.map(({ to, label, icon: Icon, primary }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-muted-foreground focus-visible:ring-inset',
                  isActive && 'text-foreground',
                )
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
      <div className="container flex flex-col gap-5 py-8 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Logo />
          <p className="text-xs text-muted-foreground">表示中の投稿・人数は、画面確認用の架空のデータです。</p>
        </div>
        <nav aria-label="フッター" className="flex flex-wrap gap-x-5 gap-y-1">
          {[
            ['/map', '地図で探す'],
            ['/ranking', 'ランキング'],
            ['/posts/new', '投稿する'],
            ['/business', '事業者の方へ'],
          ].map(([to, label]) => (
            <Link key={to} to={to} className="py-2 hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
