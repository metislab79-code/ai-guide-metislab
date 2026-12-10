import { NavLink, useLocation } from 'react-router-dom';
import { isTabActive, TABS } from './navTabs';

/** 하단 탭(휴대폰·태블릿): 선택한 탭은 아이콘 뒤에 알약 모양 배경을 깔아 표시합니다. PC에서는 상단 메뉴로 바뀝니다. */
export default function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="주요 메뉴" className="safe-bottom fixed lg:hidden inset-x-0 bottom-0 z-40 rounded-t-[28px] bg-surface/95 shadow-float backdrop-blur-xl">
      <ul className="mx-auto grid max-w-3xl grid-cols-6 px-1">
        {TABS.map((tab) => {
          const { to, label, icon: Icon } = tab;
          const active = isTabActive(tab, pathname);
          return (
            <li key={to}>
              <NavLink
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`flex h-[68px] flex-col items-center justify-center gap-1 text-[12px] ${active ? 'font-extrabold text-primary' : 'font-semibold text-muted'}`}
              >
                <span className={`flex h-[32px] w-[52px] items-center justify-center rounded-full transition-colors duration-200 ${active ? 'bg-primary-soft' : ''}`}>
                  <Icon size={22} strokeWidth={active ? 2.5 : 2} aria-hidden />
                </span>
                <span className="leading-none">{label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
