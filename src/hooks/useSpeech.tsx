import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { readStore, KEYS } from '../utils/storage';
import { DEFAULT_SETTINGS, type Settings } from './useSettings';

// 음성 안내 (Web Speech API)
// 문단을 짧은 문장으로 나누어 차례로 읽고, 읽는 문단을 화면에서 강조합니다.

export type Segment = { key?: string; text: string };

type SpeechState = { owner: string | null; status: 'idle' | 'playing' | 'paused' };
type SpeechApi = SpeechState & {
  supported: boolean;
  speak: (owner: string, segments: Segment[]) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
};

const Ctx = createContext<SpeechApi | null>(null);

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

function splitSentences(seg: Segment): Segment[] {
  const parts = seg.text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?。…])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const out: Segment[] = [];
  for (const p of parts) {
    // 너무 긴 문장은 일부 브라우저에서 끊기므로 쉼표 기준으로 한 번 더 나눕니다.
    if (p.length > 160) p.split(/(?<=,)\s+/).forEach((s) => out.push({ key: seg.key, text: s }));
    else out.push({ key: seg.key, text: p });
  }
  return out;
}

function pickKoreanVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang?.toLowerCase().startsWith('ko') && v.localService)
    ?? voices.find((v) => v.lang?.toLowerCase().startsWith('ko'))
    ?? null;
}

function highlight(key?: string) {
  document.querySelectorAll('.tts-active').forEach((el) => el.classList.remove('tts-active'));
  if (!key) return;
  const el = document.querySelector(`[data-tts="${CSS.escape(key)}"]`);
  if (el) {
    el.classList.add('tts-active');
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

export function SpeechProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SpeechState>({ owner: null, status: 'idle' });
  const queue = useRef<Segment[]>([]);
  const index = useRef(0);
  const token = useRef(0);
  const location = useLocation();

  const stop = useCallback(() => {
    token.current += 1;
    if (supported) window.speechSynthesis.cancel();
    highlight();
    setState({ owner: null, status: 'idle' });
  }, []);

  const playFrom = useCallback((owner: string, my: number) => {
    const seg = queue.current[index.current];
    if (!seg) {
      highlight();
      setState({ owner: null, status: 'idle' });
      return;
    }
    const u = new SpeechSynthesisUtterance(seg.text);
    u.lang = 'ko-KR';
    const voice = pickKoreanVoice();
    if (voice) u.voice = voice;
    u.rate = (readStore<Partial<Settings>>(KEYS.settings, {}).speechRate ?? DEFAULT_SETTINGS.speechRate);
    u.onend = () => {
      if (token.current !== my) return;
      index.current += 1;
      playFrom(owner, my);
    };
    u.onerror = (e) => {
      if (token.current !== my) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      highlight();
      setState({ owner: null, status: 'idle' });
      window.dispatchEvent(new CustomEvent('aiguide:speech-error'));
    };
    highlight(seg.key);
    window.speechSynthesis.speak(u);
  }, []);

  const speak = useCallback((owner: string, segments: Segment[]) => {
    if (!supported) return;
    token.current += 1;
    window.speechSynthesis.cancel();
    queue.current = segments.filter((s) => s.text?.trim()).flatMap(splitSentences);
    index.current = 0;
    setState({ owner, status: 'playing' });
    const my = token.current;
    // cancel 직후 바로 speak 하면 무시하는 브라우저가 있어 잠깐 기다립니다.
    window.setTimeout(() => { if (token.current === my) playFrom(owner, my); }, 60);
  }, [playFrom]);

  const pause = useCallback(() => {
    if (!supported) return;
    // 일부 모바일 브라우저는 pause()가 동작하지 않아, 현재 문장에서 멈췄다가 그 문장부터 다시 읽습니다.
    token.current += 1;
    window.speechSynthesis.cancel();
    setState((s) => (s.owner ? { ...s, status: 'paused' } : s));
  }, []);

  const resume = useCallback(() => {
    if (!supported) return;
    setState((s) => {
      if (!s.owner) return s;
      token.current += 1;
      const my = token.current;
      const owner = s.owner;
      window.setTimeout(() => { if (token.current === my) playFrom(owner, my); }, 60);
      return { ...s, status: 'playing' };
    });
  }, [playFrom]);

  // 화면을 이동하면 읽던 음성을 멈춥니다.
  useEffect(() => stop, [location.pathname, stop]);
  useEffect(() => {
    if (!supported) return;
    window.speechSynthesis.getVoices();
    const onHide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [stop]);

  const api = useMemo<SpeechApi>(() => ({ ...state, supported, speak, pause, resume, stop }), [state, speak, pause, resume, stop]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useSpeech() {
  const v = useContext(Ctx);
  if (!v) throw new Error('SpeechProvider가 필요합니다.');
  return v;
}
