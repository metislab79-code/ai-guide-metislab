// 여러 화면에서 함께 쓰는 작은 부품 모음
import { Bookmark, BookmarkCheck, Check, ChevronRight, CircleAlert, CircleCheck, CircleHelp, CircleX, Copy, ExternalLink, MessageCircleQuestion, Share2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useBookmarks } from '../hooks/useBookmarks';
import { TYPE_LABEL, useResolveRef, type ContentType } from '../hooks/useContent';
import { useToast } from '../hooks/useToast';
import type { ReviewStatus, SupportStatus } from '../types/content';
import { copyText, formatDate } from '../utils/clipboard';

export function PageHeader({ title, description, eyebrow, actions }: { title: string; description?: string; eyebrow?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 pt-2 lg:mb-8">
      {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div>}
      <h1 className="h-page">{title}</h1>
      {description && <p className="mt-1.5 text-muted">{description}</p>}
      {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Section({ title, tts, children, icon }: { title: string; tts?: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <section className="card mb-3" data-tts={tts}>
      <h2 className="h-section mb-3 flex items-center gap-2">{icon}{title}</h2>
      {children}
    </section>
  );
}

export function Bullets({ items, ordered }: { items: string[]; ordered?: boolean }) {
  if (ordered) {
    return (
      <ol className="space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3">
            <span aria-hidden className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-small font-extrabold text-primary">{i + 1}</span>
            <span><span className="sr-only">{i + 1}단계. </span>{t}</span>
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="space-y-1.5">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2">
          <span aria-hidden className="mt-[0.62em] h-2 w-2 shrink-0 rounded-full brand-gradient" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function ExtLink({ href, children, className = 'btn btn-outline btn-lg' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ExternalLink size={18} aria-hidden />
      <span className="sr-only">(새 창에서 열림)</span>
    </a>
  );
}

export function CopyButton({ text, label = '복사', className = 'btn btn-primary', doneLabel = '복사했어요' }: { text: string; label?: string; className?: string; doneLabel?: string }) {
  const [done, setDone] = useState(false);
  const toast = useToast();
  const onClick = async () => {
    const ok = await copyText(text);
    if (ok) {
      setDone(true);
      toast(doneLabel);
      window.setTimeout(() => setDone(false), 2000);
    } else {
      toast('복사하지 못했어요. 글자를 길게 눌러 직접 복사해 주세요.', 'bad');
    }
  };
  return (
    <button type="button" className={className} onClick={onClick}>
      {done ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
      {done ? '복사 완료' : label}
    </button>
  );
}

export function PromptBox({ title, prompt }: { title?: string; prompt: string }) {
  return (
    <div className="rounded-2xl bg-fill p-4">
      {title && <p className="mb-1 text-sub font-bold text-primary">{title}</p>}
      <p className="whitespace-pre-wrap select-text text-[0.95rem]">{prompt}</p>
      <div className="mt-3">
        <CopyButton text={prompt} label="프롬프트 복사" className="btn btn-primary w-full" doneLabel="프롬프트를 복사했어요. AI 입력창에 붙여 넣으세요." />
      </div>
    </div>
  );
}

export function BookmarkButton({ type, id, title }: { type: ContentType; id: string; title: string }) {
  const { has, toggle } = useBookmarks();
  const toast = useToast();
  const on = has(type, id);
  return (
    <button
      type="button"
      className={`btn ${on ? 'btn-primary' : 'btn-ghost'}`}
      aria-pressed={on}
      onClick={() => toast(toggle(type, id, title) ? '북마크에 저장했어요' : '북마크에서 뺐어요')}
    >
      {on ? <BookmarkCheck size={18} aria-hidden /> : <Bookmark size={18} aria-hidden />}
      {on ? '저장됨' : '북마크'}
    </button>
  );
}

export function ShareButton({ title }: { title: string }) {
  const toast = useToast();
  const onClick = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} | AI GUIDE`, url });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    toast(ok ? '이 페이지 주소를 복사했어요' : '주소를 복사하지 못했어요', ok ? 'ok' : 'bad');
  };
  return (
    <button type="button" className="btn btn-ghost" onClick={onClick}>
      <Share2 size={18} aria-hidden />
      공유
    </button>
  );
}

/** 콘텐츠별 질문 연결: 보고 있던 콘텐츠 정보를 질문 등록 화면에 자동 입력합니다. */
export function AskButton({ type, id, title, label }: { type: ContentType; id: string; title: string; label: string }) {
  const category = type === 'tool' ? 'AI 도구 사용법' : type === 'feature' ? 'AI 기능' : type === 'concept' ? 'AI 용어' : '실습 및 오류';
  const params = new URLSearchParams({ ref: `${type}:${id}`, refTitle: title, category });
  return (
    <Link to={`/qna/new?${params}`} className="btn btn-outline btn-lg">
      <MessageCircleQuestion size={20} aria-hidden />
      {label}
    </Link>
  );
}

export function VerifiedNote({ date, status, sources }: { date: string; status?: ReviewStatus; sources?: string[] }) {
  return (
    <div className="mb-3 rounded-3xl bg-fill p-5 text-sub text-muted">
      <p>
        <span className="font-semibold text-ink">최종 확인일</span> {formatDate(date)}
        {status && status !== 'verified' && (
          <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-small font-semibold text-ink">
            <CircleAlert size={14} aria-hidden />
            {status === 'partial' ? '일부 내용 확인 필요' : '확인 필요'}
          </span>
        )}
      </p>
      <p className="mt-1">AI 서비스는 자주 바뀌어요. 실제 화면과 다르면 공식 도움말을 확인해 주세요.</p>
      {sources && sources.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">공식 출처 {sources.length}개 보기</summary>
          <ul className="space-y-1">
            {sources.map((s) => (
              <li key={s}>
                <a href={s} target="_blank" rel="noopener noreferrer" className="link break-all text-small">{s}</a>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

const SUPPORT: Record<SupportStatus, { label: string; cls: string; icon: typeof CircleCheck }> = {
  supported: { label: '지원', cls: 'bg-ok-soft text-ok', icon: CircleCheck },
  partial: { label: '부분 지원', cls: 'bg-accent-soft text-ink', icon: CircleAlert },
  unsupported: { label: '미지원', cls: 'bg-bad-soft text-bad', icon: CircleX },
  unverified: { label: '확인 필요', cls: 'bg-line text-ink', icon: CircleHelp },
};

export function SupportBadge({ status }: { status: SupportStatus }) {
  const s = SUPPORT[status];
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-small font-bold ${s.cls}`}>
      <Icon size={14} aria-hidden />
      {s.label}
    </span>
  );
}
export const supportLabel = (s: SupportStatus) => SUPPORT[s].label;

/** 관련 콘텐츠 링크 목록 ("tool:chatgpt" 형식 참조) */
export function RelatedLinks({ refs }: { refs: string[] }) {
  const resolve = useResolveRef();
  const items = refs.map(resolve).filter((x): x is NonNullable<typeof x> => x !== null);
  if (items.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((it) => (
        <li key={`${it.type}:${it.id}`}>
          <Link to={it.path} className="chip">
            <span className="text-small font-bold text-primary">{TYPE_LABEL[it.type]}</span>
            {it.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function RowLink({ to, title, description, badge, icon }: { to: string; title: string; description?: string; badge?: ReactNode; icon?: ReactNode }) {
  return (
    <Link to={to} className="card pressable flex h-full min-h-16 items-center gap-4 p-4">
      {icon}
      <span className="min-w-0 flex-1">
        {badge && <span className="mb-1 flex flex-wrap items-center gap-1.5">{badge}</span>}
        <span className="block font-bold leading-snug">{title}</span>
        {description && <span className="mt-0.5 line-clamp-2 block text-sub text-muted">{description}</span>}
      </span>
      <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'warn' | 'bad' | 'ok'; children: ReactNode }) {
  const cls = kind === 'warn' ? 'bg-accent-soft' : kind === 'bad' ? 'bg-bad-soft text-bad' : kind === 'ok' ? 'bg-ok-soft' : 'bg-primary-soft';
  return (
    <div role={kind === 'bad' ? 'alert' : 'note'} className={`mb-3 flex gap-2.5 rounded-2xl p-4 text-sub ${cls}`}>
      <CircleAlert className="mt-0.5 shrink-0" size={20} aria-hidden />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 py-10 text-center">
      <span aria-hidden className="mb-1 flex h-14 w-14 items-center justify-center rounded-full bg-fill text-muted"><CircleHelp size={28} /></span>
      <p className="font-bold">{title}</p>
      {children}
    </div>
  );
}

export function Chips<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={value === o.value} className={`chip ${value === o.value ? 'chip-on' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
