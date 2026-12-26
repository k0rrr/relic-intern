import { lazy } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/app-layout';
import { RequireAuth } from '@/components/layout/require-auth';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/auth-context';
import BusinessPage from '@/pages/business';
import DashboardPage from '@/pages/dashboard';
import HomePage from '@/pages/home';
import LoginPage from '@/pages/login';
import MyPage from '@/pages/mypage';
import NotFoundPage from '@/pages/not-found';
import PostDetailPage from '@/pages/post-detail';
import RankingPage from '@/pages/ranking';
import SignupPage from '@/pages/signup';

// 地図ライブラリを使う画面だけ分割読み込みする
const MapPage = lazy(() => import('@/pages/map'));
const NewPostPage = lazy(() => import('@/pages/new-post'));

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1 } } });

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route element={<AppLayout />}>
              <Route index element={<HomePage />} />
              <Route path="map" element={<MapPage />} />
              <Route path="ranking" element={<RankingPage />} />
              <Route path="posts" element={<Navigate to="/map" replace />} />
              <Route path="posts/new" element={<RequireAuth><NewPostPage /></RequireAuth>} />
              <Route path="posts/:id" element={<PostDetailPage />} />
              <Route path="mypage" element={<RequireAuth><MyPage /></RequireAuth>} />
              <Route path="business" element={<BusinessPage />} />
              <Route path="dashboard" element={<RequireAuth business><DashboardPage tab="demand" /></RequireAuth>} />
              <Route path="dashboard/surveys" element={<RequireAuth business><DashboardPage tab="surveys" /></RequireAuth>} />
              <Route path="login" element={<LoginPage />} />
              <Route path="signup" element={<SignupPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}
