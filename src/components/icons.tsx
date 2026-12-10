import { AppWindow, ChartColumn, Clapperboard, FileText, Music, Palette, PenLine, Search, type LucideIcon } from 'lucide-react';
import { useState } from 'react';

const MAP: Record<string, LucideIcon> = {
  PenLine, FileText, Search, Palette, Clapperboard, Music, BarChart3: ChartColumn, AppWindow,
};

export type Tone = 'blue' | 'violet' | 'pink' | 'orange' | 'green' | 'teal' | 'amber' | 'indigo';
const TONES: Tone[] = ['blue', 'violet', 'pink', 'orange', 'green', 'teal', 'amber', 'indigo'];

/** 문자열마다 항상 같은 색을 고릅니다(목록에서 항목을 구분하기 쉽게). */
export function toneOf(key: string): Tone {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TONES[h % TONES.length];
}

const PURPOSE_TONE: Record<string, Tone> = {
  writing: 'blue', summary: 'violet', search: 'teal', design: 'pink',
  video: 'orange', music: 'indigo', data: 'green', app: 'amber',
};
export const purposeTone = (id: string): Tone => PURPOSE_TONE[id] ?? toneOf(id);

export function PurposeIcon({ name, size = 26 }: { name: string; size?: number }) {
  const Icon = MAP[name] ?? Search;
  return <Icon size={size} aria-hidden />;
}

/** 목적 아이콘을 색 타일에 담은 모양 */
export function PurposeTile({ id, icon, size = 'md' }: { id: string; icon: string; size?: 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'h-14 w-14' : 'h-12 w-12';
  return (
    <span aria-hidden className={`tile tone-${purposeTone(id)} tone-soft ${cls}`}>
      <PurposeIcon name={icon} size={size === 'lg' ? 28 : 24} />
    </span>
  );
}

const TOOL_TONE: Record<string, Tone> = {
  chatgpt: 'green', gemini: 'blue', claude: 'orange', notebooklm: 'violet', perplexity: 'teal',
  'ai-studio': 'indigo', flow: 'pink', 'flow-music': 'amber', copilot: 'blue', canva: 'violet',
};
const TOOL_LETTER: Record<string, string> = { notebooklm: 'N', 'ai-studio': 'AI', 'flow-music': 'FM' };

// 각 서비스 공식 사이트에서 받은 로고(public/logos, 출처는 public/logos/SOURCES.md)
const TOOL_LOGO = new Set(['chatgpt', 'gemini', 'claude', 'notebooklm', 'perplexity', 'ai-studio', 'flow', 'flow-music', 'copilot', 'canva']);

/** 도구 로고. 로고 파일이 없거나 불러오지 못하면 이름 첫 글자 표시로 대신합니다. */
export function ToolMark({ name, id, size = 'md' }: { name: string; id?: string; size?: 'sm' | 'md' | 'lg' }) {
  const key = id ?? name;
  const [failed, setFailed] = useState(false);
  const cls = size === 'lg' ? 'h-[72px] w-[72px] rounded-[22px] text-[1.7rem]' : size === 'sm' ? 'h-10 w-10 text-[1rem]' : 'h-12 w-12 text-[1.15rem]';
  if (id && TOOL_LOGO.has(id) && !failed) {
    const px = size === 'lg' ? 72 : size === 'sm' ? 40 : 48;
    return (
      <span aria-hidden className={`tile overflow-hidden bg-white shadow-[0_0_0_1px_rgb(15_23_42/0.08),0_2px_6px_-2px_rgb(15_23_42/0.18)] ${cls}`}>
        <img src={`${import.meta.env.BASE_URL}logos/${id}.png`} alt="" width={px} height={px} loading="lazy" decoding="async" className="h-full w-full object-cover" onError={() => setFailed(true)} />
      </span>
    );
  }
  const letter = (id && TOOL_LETTER[id]) || name.replace(/^(Google|Microsoft)\s+/, '').charAt(0);
  return (
    <span aria-hidden className={`tile tone-${TOOL_TONE[key] ?? toneOf(key)} tone-solid font-extrabold tracking-tight shadow-[inset_0_-2px_0_rgb(0_0_0/0.08)] ${cls}`}>
      {letter}
    </span>
  );
}

