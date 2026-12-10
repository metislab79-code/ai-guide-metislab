import { BookOpen, GraduationCap, House, Layers, LayoutGrid, MessageCircleQuestion } from 'lucide-react';

/** 6개 주요 메뉴: 휴대폰에서는 하단 탭, PC에서는 상단 메뉴로 씁니다. */
export const TABS = [
  { to: '/', label: '홈', icon: House, match: ['/search', '/bookmarks', '/settings', '/about'] },
  { to: '/tools', label: '도구', icon: LayoutGrid, match: ['/tools'] },
  { to: '/features', label: '기능', icon: Layers, match: ['/features'] },
  { to: '/concepts', label: '개념', icon: BookOpen, match: ['/concepts'] },
  { to: '/missions', label: '실습', icon: GraduationCap, match: ['/missions', '/quiz'] },
  { to: '/qna', label: 'Q&A', icon: MessageCircleQuestion, match: ['/qna', '/contact'] },
];

export const TAB_ROOTS = TABS.map((t) => t.to);

export function isTabActive(tab: (typeof TABS)[number], pathname: string) {
  const hit = tab.match.some((m) => pathname.startsWith(m));
  return tab.to === '/' ? pathname === '/' || hit : hit;
}
