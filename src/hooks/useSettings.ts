import { useEffect } from 'react';
import { KEYS } from '../utils/storage';
import { useStored } from './useStored';

export type Settings = {
  fontSize: 'md' | 'lg' | 'xl';          // 18px / 20px / 22px
  theme: 'system' | 'light' | 'dark';
  speechRate: 0.8 | 1 | 1.2;
};
export const DEFAULT_SETTINGS: Settings = { fontSize: 'md', theme: 'system', speechRate: 1 };

export function useSettings() {
  const [raw, set] = useStored<Partial<Settings>>(KEYS.settings, {});
  const settings: Settings = { ...DEFAULT_SETTINGS, ...raw };
  const update = (patch: Partial<Settings>) => set((prev) => ({ ...prev, ...patch }));
  return [settings, update] as const;
}

/** 설정을 화면(html 요소)에 적용합니다. App에서 한 번만 사용합니다. */
export function useApplySettings() {
  const [settings] = useSettings();
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.font = settings.fontSize;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && mq.matches);
      root.dataset.theme = dark ? 'dark' : 'light';
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0B1220' : '#0F766E');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [settings.fontSize, settings.theme]);
}

export function isDarkNow(theme: Settings['theme']) {
  return theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
