import { lazy } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/layout/app-layout';
import { RequireRole } from '@/components/layout/require-auth';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/contexts/auth-context';
import BizHomePage from '@/pages/biz/home';
import OpeningPage from '@/pages/biz/opening';
import SurveyResultPage from '@/pages/biz/survey-result';
import HomePage from '@/pages/home';
import LoginPage from '@/pages/login';
import MyPage from '@/pages/mypage';
import NotFoundPage from '@/pages/not-found';
import NotificationsPage from '@/pages/notifications';
import RankingPage from '@/pages/ranking';
import SignupPage from '@/pages/signup';
import SurveyPage from '@/pages/survey';
import WantDetailPage from '@/pages/want-detail';

// 地図ライブラリを使う画面だけ分割読み込みする
const MapPage = lazy(() => import('@/pages/map'));
const NewWantPage = lazy(() => import('@/pages/new-want'));
const NewSurveyPage = lazy(() => import('@/pages/biz/new-survey'));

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
              <Route path="posts/:id" element={<WantDetailPage />} />
              <Route path="posts/new" element={<RequireRole role="resident"><NewWantPage /></RequireRole>} />
              <Route path="surveys/:id" element={<SurveyPage />} />
              <Route path="mypage" element={<RequireRole role="resident"><MyPage /></RequireRole>} />
              <Route path="notifications" element={<RequireRole role="resident"><NotificationsPage /></RequireRole>} />
              <Route path="biz" element={<RequireRole role="business"><BizHomePage /></RequireRole>} />
              <Route path="biz/surveys/new" element={<RequireRole role="business"><NewSurveyPage /></RequireRole>} />
              <Route path="biz/surveys/:id" element={<RequireRole role="business"><SurveyResultPage /></RequireRole>} />
              <Route path="biz/surveys/:id/open" element={<RequireRole role="business"><OpeningPage /></RequireRole>} />
              <Route path="about" element={<Navigate to="/" replace />} />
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
