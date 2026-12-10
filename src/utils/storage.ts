// 기기 내 저장(localStorage)을 안전하게 다루는 도구
// 저장에 실패하면(용량 부족, 사생활 보호 모드 등) 화면에 안내를 띄웁니다.

export const KEYS = {
  settings: 'aiguide.settings',
  bookmarks: 'aiguide.bookmarks',
  missions: 'aiguide.missions',
  quiz: 'aiguide.quiz',
  onboarded: 'aiguide.onboarded',
  faqCache: 'aiguide.cache.faqs',
  // 비공개 질문 조회 정보는 일반 학습 기록과 분리해서 보관합니다.
  myQuestions: 'aiguide.qna.my',
  questionDraft: 'aiguide.qna.draft',
} as const;

/** 학습 기록 초기화 때 지우는 키 (나의 질문 조회 정보는 지우지 않음) */
export const LEARNING_KEYS = [KEYS.bookmarks, KEYS.missions, KEYS.quiz];

const cache = new Map<string, unknown>();
const listeners = new Map<string, Set<() => void>>();

export function readStore<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let value = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) value = JSON.parse(raw) as T;
  } catch {
    value = fallback;
  }
  cache.set(key, value);
  return value;
}

export function writeStore<T>(key: string, value: T): boolean {
  cache.set(key, value);
  let ok = true;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    ok = false;
    window.dispatchEvent(new CustomEvent('aiguide:storage-error'));
  }
  listeners.get(key)?.forEach((fn) => fn());
  return ok;
}

export function removeStore(key: string) {
  cache.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    /* 무시 */
  }
  listeners.get(key)?.forEach((fn) => fn());
}

export function subscribeStore(key: string, fn: () => void) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(fn);
  return () => {
    listeners.get(key)?.delete(fn);
  };
}
