import { LogOut, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Notice } from '../components/ui';
import { checkAdmin, getSessionEmail, signOut } from '../services/admin';
import { backendConfigured, errorMessage } from '../services/supabase';
import AdminLogin from './AdminLogin';

type Auth =
  | { status: 'checking' }
  | { status: 'signed-out' }
  | { status: 'not-admin'; email: string }
  | { status: 'admin'; email: string }
  | { status: 'error'; message: string };

/**
 * 관리자 화면 공통 틀. 교육생 화면과 분리되어 있습니다.
 * 로그인 후 서버(DB)에 관리자 여부를 물어 확인합니다.
 * 화면을 숨기는 것과 별개로, 모든 데이터 요청은 DB의 접근 권한 정책(RLS)이 다시 검사합니다.
 */
export default function AdminLayout() {
  const [auth, setAuth] = useState<Auth>({ status: 'checking' });

  const check = useCallback(async () => {
    setAuth({ status: 'checking' });
    try {
      const email = await getSessionEmail();
      if (!email) return setAuth({ status: 'signed-out' });
      const ok = await checkAdmin();
      setAuth(ok ? { status: 'admin', email } : { status: 'not-admin', email });
    } catch (e) {
      setAuth({ status: 'error', message: errorMessage(e) });
    }
  }, []);

  useEffect(() => {
    document.title = '관리자 | AI GUIDE';
    if (backendConfigured) void check();
    return () => { document.title = 'AI GUIDE by METISLAB'; };
  }, [check]);

  const logout = async () => {
    await signOut();
    setAuth({ status: 'signed-out' });
  };

  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex min-h-14 max-w-5xl flex-wrap items-center gap-2 px-4 py-2">
          <Link to="/admin" className="mr-auto flex min-h-11 items-center gap-2 font-extrabold"><ShieldCheck className="text-primary" aria-hidden />AI GUIDE 관리자</Link>
          {auth.status === 'admin' && (
            <>
              <nav aria-label="관리자 메뉴" className="flex gap-1">
                {[['/admin', '현황'], ['/admin/qna', 'Q&A 관리'], ['/admin/faq', 'FAQ 관리']].map(([to, label]) => (
                  <NavLink key={to} to={to} end className={({ isActive }) => `btn min-h-11 px-3 text-sub ${isActive ? 'btn-primary' : 'btn-ghost'}`}>{label}</NavLink>
                ))}
              </nav>
              <button className="btn btn-ghost min-h-11 px-3 text-sub" onClick={logout}><LogOut size={16} aria-hidden />로그아웃</button>
            </>
          )}
          <Link to="/" className="btn btn-ghost min-h-11 px-3 text-sub">교육생 화면</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl p-4">
        {!backendConfigured && (
          <Notice kind="warn">
            <p className="font-bold">Q&amp;A 서버(Supabase)가 연결되지 않았습니다.</p>
            <p>.env 파일에 VITE_SUPABASE_URL 과 VITE_SUPABASE_ANON_KEY 를 설정한 뒤 다시 빌드해 주세요. 자세한 방법은 README의 ‘Q&amp;A 백엔드 설정’을 참고하세요.</p>
          </Notice>
        )}
        {backendConfigured && auth.status === 'checking' && <p role="status" className="py-10 text-center text-muted">권한을 확인하고 있습니다…</p>}
        {backendConfigured && auth.status === 'error' && <Notice kind="bad"><p>{auth.message}</p><button className="btn btn-ghost mt-2" onClick={check}>다시 시도</button></Notice>}
        {backendConfigured && auth.status === 'signed-out' && <AdminLogin onDone={check} />}
        {backendConfigured && auth.status === 'not-admin' && (
          <Notice kind="bad">
            <p className="font-bold">관리자 권한이 없는 계정입니다.</p>
            <p>{auth.email} 계정은 관리자 목록(admins)에 등록되어 있지 않습니다.</p>
            <button className="btn btn-ghost mt-2" onClick={logout}>로그아웃</button>
          </Notice>
        )}
        {backendConfigured && auth.status === 'admin' && <Outlet />}
      </main>
    </div>
  );
}
