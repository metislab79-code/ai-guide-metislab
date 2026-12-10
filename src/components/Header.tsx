import { ALargeSmall, ChevronLeft, Moon, Settings as SettingsIcon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { isDarkNow, useSettings } from '../hooks/useSettings';
import { useToast } from '../hooks/useToast';
import { isTabActive, TAB_ROOTS, TABS } from './navTabs';

const FONT_LABEL = { md: '보통', lg: '크게', xl: '아주 크게' } as const;

/** 상단 막대: 휴대폰에서는 로고와 뒤로 가기, PC(넓은 화면)에서는 6개 메뉴까지 함께 보여 줍니다. */
export default function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [settings, update] = useSettings();
  const toast = useToast();
  const showBack = !TAB_ROOTS.includes(pathname);
  const dark = isDarkNow(settings.theme);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cycleFont = () => {
    const next = settings.fontSize === 'md' ? 'lg' : settings.fontSize === 'lg' ? 'xl' : 'md';
    update({ fontSize: next });
    toast(`글자 크기: ${FONT_LABEL[next]}`);
  };

  const goBack = () => {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate('/');
  };

  return (
    <header className={`sticky top-0 z-30 bg-bg/85 backdrop-blur-xl transition-shadow ${scrolled ? 'shadow-[0_1px_0_var(--c-border)]' : ''}`}>
      <div className="mx-auto flex h-[60px] max-w-3xl items-center gap-1 px-2 lg:h-[72px] lg:max-w-6xl lg:px-6">
        {showBack && (
          <button className="icon-btn -mr-1 h-[44px] w-[40px]" onClick={goBack} aria-label="뒤로 가기">
            <ChevronLeft size={28} aria-hidden />
          </button>
        )}
        <Link to="/" className="mr-auto flex lg:mr-6 min-h-[44px] min-w-0 items-center gap-2 rounded-full px-1.5" aria-label="AI GUIDE by METISLAB 홈으로">
          <img src={`${import.meta.env.BASE_URL}brand/logo-mark.png`} alt="" width={34} height={34} className="h-[34px] w-[34px] shrink-0" />
          <span className="flex flex-col whitespace-nowrap leading-none">
            <span className="text-[17px] font-extrabold tracking-tight text-ink">AI GUIDE</span>
            <span className="mt-0.5 text-[11px] font-semibold tracking-wide text-muted">by METISLAB</span>
          </span>
        </Link>
        <nav aria-label="주요 메뉴" className="mr-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {TABS.map((tab) => {
              const active = isTabActive(tab, pathname);
              return (
                <li key={tab.to}>
                  <NavLink
                    to={tab.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex h-[44px] items-center gap-2 rounded-full px-4 text-[16px] transition-colors ${active ? 'bg-primary-soft font-extrabold text-primary' : 'font-semibold text-muted hover:bg-fill hover:text-ink'}`}
                  >
                    <tab.icon size={19} strokeWidth={active ? 2.5 : 2} aria-hidden />
                    {tab.label}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
        <button className="icon-btn h-[44px] w-[44px]" onClick={cycleFont} aria-label={`글자 크기 바꾸기 (현재 ${FONT_LABEL[settings.fontSize]})`}>
          <ALargeSmall size={22} aria-hidden />
        </button>
        <button className="icon-btn h-[44px] w-[44px]" onClick={() => update({ theme: dark ? 'light' : 'dark' })} aria-label={dark ? '밝은 화면으로 바꾸기' : '어두운 화면으로 바꾸기'}>
          {dark ? <Sun size={22} aria-hidden /> : <Moon size={22} aria-hidden />}
        </button>
        <Link to="/settings" className="icon-btn h-[44px] w-[44px]" aria-label="설정">
          <SettingsIcon size={22} aria-hidden />
        </Link>
      </div>
    </header>
  );
}
