import { CircleCheck, Clock, Lock } from 'lucide-react';
import type { ReactNode } from 'react';
import type { AnswerView, QuestionView } from '../types/qna';
import { formatDate } from '../utils/clipboard';
import { RelatedLinks } from './ui';

export function AnswerStatus({ status }: { status: 'waiting' | 'answered' }) {
  return status === 'answered' ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-0.5 text-small font-bold text-ok"><CircleCheck size={14} aria-hidden />답변 완료</span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2.5 py-0.5 text-small font-bold text-ink"><Clock size={14} aria-hidden />답변 대기</span>
  );
}

export function QuestionMeta({ category, tool, nickname, createdAt, status, isPrivate }: { category: string; tool?: string | null; nickname?: string | null; createdAt: string; status: 'waiting' | 'answered'; isPrivate?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <AnswerStatus status={status} />
      <span className="badge">{category}</span>
      {tool && <span className="badge">{tool}</span>}
      {isPrivate && <span className="inline-flex items-center gap-1 rounded-full bg-line px-2.5 py-0.5 text-small font-bold"><Lock size={13} aria-hidden />비공개</span>}
      <span className="text-small text-muted">{nickname || '익명'} · {formatDate(createdAt)}</span>
    </div>
  );
}

export function AnswerBlock({ answer }: { answer: AnswerView }) {
  return (
    <section className="rounded-3xl bg-primary-soft p-5" aria-label="강사 답변">
      <p className="mb-1 text-sub font-bold text-primary">강사 답변 · {answer.author_display_name}</p>
      {answer.title && <h3 className="mb-2 font-extrabold">{answer.title}</h3>}
      <div className="space-y-3">
        {answer.content.split(/\n\n+/).map((p, i) => <p key={i} data-tts={`ans-${i}`} className="whitespace-pre-line">{p}</p>)}
      </div>
      {answer.source_urls?.length > 0 && (
        <div className="mt-3">
          <p className="text-sub font-semibold">공식 도움말</p>
          <ul className="space-y-1">
            {answer.source_urls.filter((u) => /^https?:\/\//i.test(u)).map((u) => (
              <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="link break-all text-small">{u}</a></li>
            ))}
          </ul>
        </div>
      )}
      {answer.related_content_ids?.length > 0 && <div className="mt-3"><RelatedLinks refs={answer.related_content_ids} /></div>}
      <p className="mt-3 text-small text-muted">답변 등록일 {formatDate(answer.created_at)}</p>
    </section>
  );
}

export function QuestionBody({ q, children }: { q: QuestionView; children?: ReactNode }) {
  return (
    <div className="space-y-3">
      <QuestionMeta category={q.category} tool={q.tool_id} nickname={q.nickname} createdAt={q.created_at} status={q.answer_status} isPrivate={q.visibility === 'private'} />
      <h2 className="h-section" data-tts="q-title">{q.title}</h2>
      <p className="whitespace-pre-line" data-tts="q-content">{q.content}</p>
      {q.related_content_id && (
        <div><p className="mb-1 text-sub font-semibold text-muted">관련 콘텐츠</p><RelatedLinks refs={[q.related_content_id]} /></div>
      )}
      {q.answer ? <AnswerBlock answer={q.answer} /> : (
        <p className="rounded-xl bg-bg p-3 text-sub text-muted">아직 답변이 등록되지 않았어요. 답변 시간은 운영 상황에 따라 달라질 수 있어요.</p>
      )}
      {children}
    </div>
  );
}
