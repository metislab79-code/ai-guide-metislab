import { KEYS } from '../utils/storage';
import { useStored } from './useStored';

/** 실습 진행 상태: 어느 화면까지 봤는지, 완료했는지 (기기에 저장) */
export type MissionProgress = Record<string, { screen: number; done: boolean; doneAt?: string }>;

export function useMissionProgress() {
  return useStored<MissionProgress>(KEYS.missions, {});
}

export type QuizSession = { label: string; ids: string[]; index: number; answers: Record<string, string> };
export type QuizResultData = { label: string; total: number; correct: number; wrongIds: string[]; at: string };
export type QuizStore = { wrongIds: string[]; session: QuizSession | null; last: QuizResultData | null };

export const EMPTY_QUIZ: QuizStore = { wrongIds: [], session: null, last: null };

export function useQuizStore() {
  const [raw, set] = useStored<Partial<QuizStore>>(KEYS.quiz, EMPTY_QUIZ);
  const store: QuizStore = { ...EMPTY_QUIZ, ...raw };
  const update = (fn: (prev: QuizStore) => QuizStore) => set((prev) => fn({ ...EMPTY_QUIZ, ...prev }));
  return [store, update] as const;
}
