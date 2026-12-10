import { RefreshCw, WifiOff } from 'lucide-react';
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useRegisterSW } from 'virtual:pwa-register/react';
import BottomNav from './components/BottomNav';
import Header from './components/Header';
import Onboarding from './components/Onboarding';
import { ContentProvider } from './hooks/useContent';
import { useOnline } from './hooks/useOnline';
import { useApplySettings } from './hooks/useSettings';
import { SpeechProvider } from './hooks/useSpeech';
import { useStored } from './hooks/useStored';
import { ToastProvider } from './hooks/useToast';
import About from './pages/About';
import Bookmarks from './pages/Bookmarks';
import Compare from './pages/Compare';
import ConceptDetail from './pages/ConceptDetail';
import Concepts from './pages/Concepts';
import Contact from './pages/Contact';
import FeatureDetail from './pages/FeatureDetail';
import Features from './pages/Features';
import Home from './pages/Home';
import MissionDetail from './pages/MissionDetail';
import Missions from './pages/Missions';
import NotFound from './pages/NotFound';
import Quiz from './pages/Quiz';
import QuizResult from './pages/QuizResult';
import Search from './pages/Search';
import Settings from './pages/Settings';
import ToolDetail from './pages/ToolDetail';
import Tools from './pages/Tools';
import { KEYS } from './utils/storage';

// Q&A와 관리자 화면은 서버 연결 코드가 필요하므로 따로 나눠 불러옵니다.
const QnA = lazy(() => import('./pages/QnA'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Questions = lazy(() => import('./pages/Questions'));
const QuestionDetail = lazy(() => import('./pages/QuestionDetail'));
const NewQuestion = lazy(() => import('./pages/NewQuestion'));
const MyQuestions = lazy(() => import('./pages/MyQuestions'));
const AdminLayout = lazy(() => import('./admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard'));
const QuestionManager = lazy(() => import('./admin/QuestionManager'));
const FAQManager = lazy(() => import('./admin/FAQManager'));

const Loading = () => (
  <div role="status" className="flex flex-col items-center gap-3 py-16 text-muted">
    <span aria-hidden className="h-8 w-8 animate-spin rounded-full border-[3px] border-line border-t-primary" />
    화면을 불러오고 있어요…
  </div>
);

function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" className="mx-auto max-w-3xl px-4 pt-2 lg:max-w-6xl lg:px-6">
      <p className="flex items-start gap-2 rounded-2xl bg-accent-soft px-4 py-2.5 text-sub font-medium">
        <WifiOff className="mt-0.5 shrink-0" size={18} aria-hidden />
        <span>현재 인터넷에 연결되어 있지 않습니다. 저장된 학습 콘텐츠는 계속 이용할 수 있어요.</span>
      </p>
    </div>
  );
}

/** 새 버전(콘텐츠 업데이트)이 있으면 알려 주고, 사용자가 눌렀을 때 갱신합니다. */
function UpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // 앱을 켜 둔 동안에도 한 시간마다 새 콘텐츠가 있는지 확인합니다.
      if (registration) window.setInterval(() => { if (navigator.onLine) void registration.update(); }, 60 * 60 * 1000);
    },
  });
  if (!needRefresh) return null;
  return (
    <div role="alert" className="fixed inset-x-0 bottom-[calc(84px+env(safe-area-inset-bottom,0px))] z-50 lg:bottom-6 flex justify-center px-4">
      <div className="pop-in flex max-w-md flex-wrap items-center gap-2 rounded-3xl bg-surface p-3 pl-5 shadow-[0_12px_40px_-8px_rgb(0_0_0/0.3)]">
        <p className="flex-1 text-sub font-semibold">새로운 콘텐츠가 있어요.</p>
        <button className="btn btn-ghost" onClick={() => setNeedRefresh(false)}>나중에</button>
        <button className="btn btn-primary" onClick={() => void updateServiceWorker(true)}><RefreshCw size={18} aria-hidden />업데이트</button>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return null;
}

/** 교육생 화면 공통 틀: 헤더 + 본문 + 하단 6탭 */
// PC에서 넓게 펼치는 목록 화면. 나머지(상세·입력 화면)는 읽기 편한 폭으로 가운데 둡니다.
const WIDE_PAGES = ['/', '/tools', '/features', '/concepts', '/missions', '/qna', '/search', '/bookmarks', '/qna/questions'];

function LearnerLayout() {
  const { pathname } = useLocation();
  const wide = WIDE_PAGES.includes(pathname);
  const [onboarded, setOnboarded] = useStored<boolean>(KEYS.onboarded, false);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3">본문으로 건너뛰기</a>
      <Header />
      <OfflineBanner />
      <main id="main" className="mx-auto max-w-3xl px-4 pb-[calc(104px+env(safe-area-inset-bottom,0px))] pt-2 lg:max-w-6xl lg:px-6 lg:pb-20 lg:pt-6">
        <div key={pathname} className={`page-in ${wide ? '' : 'lg:mx-auto lg:max-w-3xl'}`}>
          <Suspense fallback={<Loading />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <BottomNav />
      {!onboarded && <Onboarding onClose={() => setOnboarded(true)} />}
    </>
  );
}

function Shell() {
  useApplySettings();
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<LearnerLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tools/:slug" element={<ToolDetail />} />
          <Route path="/features" element={<Features />} />
          <Route path="/features/:slug" element={<FeatureDetail />} />
          <Route path="/concepts" element={<Concepts />} />
          <Route path="/concepts/compare/:id" element={<Compare />} />
          <Route path="/concepts/:slug" element={<ConceptDetail />} />
          <Route path="/missions" element={<Missions />} />
          <Route path="/missions/:id" element={<MissionDetail />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/quiz/result" element={<QuizResult />} />
          <Route path="/search" element={<Search />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/qna" element={<QnA />} />
          <Route path="/qna/faq" element={<FAQ />} />
          <Route path="/qna/questions" element={<Questions />} />
          <Route path="/qna/questions/:id" element={<QuestionDetail />} />
          <Route path="/qna/new" element={<NewQuestion />} />
          <Route path="/qna/my" element={<MyQuestions />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/admin" element={<Suspense fallback={<Loading />}><AdminLayout /></Suspense>}>
          <Route index element={<AdminDashboard />} />
          <Route path="qna" element={<QuestionManager />} />
          <Route path="faq" element={<FAQManager />} />
        </Route>
      </Routes>
      <UpdatePrompt />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || undefined}>
      <ToastProvider>
        <ContentProvider>
          <SpeechProvider>
            <Shell />
          </SpeechProvider>
        </ContentProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
