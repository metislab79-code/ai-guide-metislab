import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Empty, Notice } from '../components/ui';
import { useResolveRef } from '../hooks/useContent';
import { answerOf, listAllQuestions, updateQuestion } from '../services/admin';
import { errorMessage } from '../services/supabase';
import type { AdminQuestion } from '../types/qna';
import { formatDate } from '../utils/clipboard';
import AnswerEditor from './AnswerEditor';

type View = 'all' | 'waiting' | 'review' | 'answered' | 'hidden' | 'deleted';
const VIEWS: { value: View; label: string }[] = [
  { value: 'waiting', label: '답변 대기' },
  { value: 'review', label: '공개 승인 대기' },
  { value: 'answered', label: '답변 완료' },
  { value: 'hidden', label: '숨김' },
  { value: 'deleted', label: '삭제됨' },
  { value: 'all', label: '전체' },
];

const MOD = { pending: '검토 전', approved: '공개 승인', hidden: '숨김' } as const;

export default function QuestionManager() {
  const [params, setParams] = useSearchParams();
  const view = (params.get('view') as View) || 'waiting';
  const [list, setList] = useState<AdminQuestion[] | null>(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const resolve = useResolveRef();

  const load = useCallback(() => {
    setError('');
    return listAllQuestions().then(setList).catch((e) => setError(errorMessage(e)));
  }, []);
  useEffect(() => { void load(); }, [load]);

  const answered = (q: AdminQuestion) => answerOf(q)?.publish_status === 'published';
  const match = (q: AdminQuestion) => {
    if (view === 'deleted') return !!q.deleted_at;
    if (q.deleted_at) return false;
    if (view === 'waiting') return !answered(q) && q.moderation_status !== 'hidden';
    if (view === 'answered') return answered(q);
    if (view === 'review') return q.visibility === 'public' && q.moderation_status === 'pending';
    if (view === 'hidden') return q.moderation_status === 'hidden';
    return true;
  };
  const shown = (list ?? []).filter(match);
  const current = (list ?? []).find((q) => q.id === selected) ?? null;

  const act = async (q: AdminQuestion, patch: Parameters<typeof updateQuestion>[1], confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    try {
      await updateQuestion(q.id, patch);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="h-page mb-3">Q&amp;A 관리</h1>
      <div role="group" aria-label="질문 보기" className="mb-3 flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <button key={v.value} aria-pressed={view === v.value} className={`chip ${view === v.value ? 'chip-on' : ''}`}
            onClick={() => { setSelected(null); setParams({ view: v.value }, { replace: true }); }}>
            {v.label}
          </button>
        ))}
      </div>
      {error && <Notice kind="bad"><p>{error}</p><button className="btn btn-ghost mt-2" onClick={() => void load()}>다시 불러오기</button></Notice>}
      {!list && !error && <p role="status" className="text-muted">불러오고 있습니다…</p>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-label="질문 목록">
          {list && shown.length === 0 && <Empty title="해당하는 질문이 없습니다" />}
          <ul className="space-y-2">
            {shown.map((q) => (
              <li key={q.id}>
                <button type="button" onClick={() => setSelected(q.id)} aria-current={selected === q.id}
                  className={`card block w-full cursor-pointer text-left ${selected === q.id ? 'border-2 border-primary' : 'hover:border-primary'}`}>
                  <span className="mb-1 flex flex-wrap gap-1.5 text-small font-semibold">
                    <span className="badge">{q.question_number}</span>
                    <span className="badge">{q.visibility === 'public' ? '공개 희망' : '비공개'}</span>
                    <span className={`rounded-full px-2.5 py-0.5 ${answered(q) ? 'bg-ok-soft text-ok' : 'bg-accent-soft'}`}>
                      {answered(q) ? '답변 완료' : answerOf(q) ? '답변 임시 저장' : '답변 대기'}
                    </span>
                    {q.visibility === 'public' && <span className="rounded-full bg-line px-2.5 py-0.5">{MOD[q.moderation_status]}</span>}
                  </span>
                  <span className="block font-bold">{q.title}</span>
                  <span className="block text-small text-muted">{q.category}{q.tool_id ? ` · ${q.tool_id}` : ''} · {q.nickname || '익명'} · {formatDate(q.created_at)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="질문 상세" aria-live="polite">
          {!current ? (
            <div className="card text-muted">목록에서 질문을 선택해 주세요.</div>
          ) : (
            <div className="card space-y-4" key={current.id}>
              <div>
                <p className="text-small font-semibold text-muted">
                  {current.question_number} · {current.category}{current.tool_id ? ` · ${current.tool_id}` : ''} · {current.nickname || '익명'} · {formatDate(current.created_at)}
                </p>
                <h2 className="h-section mt-1">{current.title}</h2>
                <p className="mt-2 whitespace-pre-line">{current.content}</p>
                {current.related_content_id && (
                  <p className="mt-2 text-sub text-muted">
                    관련 콘텐츠: {resolve(current.related_content_id)?.title ?? current.related_content_title ?? current.related_content_id}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-line p-3">
                <p className="mb-2 font-bold">공개 관리</p>
                <p className="mb-2 text-sub text-muted">
                  {current.visibility === 'private'
                    ? '비공개 질문입니다. 공개 목록과 검색에 나오지 않으며, 질문자만 보안 코드로 볼 수 있습니다.'
                    : `공개 희망 질문입니다. 현재 상태: ${MOD[current.moderation_status]}. 개인정보나 내부 정보가 있으면 승인하지 마세요.`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {current.deleted_at ? (
                    <button className="btn btn-ghost" disabled={busy} onClick={() => act(current, { deleted_at: null })}>삭제 취소(복구)</button>
                  ) : (
                    <>
                      {current.visibility === 'public' && current.moderation_status !== 'approved' && (
                        <button className="btn btn-primary" disabled={busy}
                          onClick={() => act(current, { moderation_status: 'approved' }, '이 질문을 공개 목록에 올릴까요? 개인정보나 내부 정보가 없는지 확인해 주세요.')}>공개 승인</button>
                      )}
                      {current.moderation_status !== 'hidden' && (
                        <button className="btn btn-ghost" disabled={busy} onClick={() => act(current, { moderation_status: 'hidden' })}>숨김</button>
                      )}
                      {current.moderation_status === 'hidden' && (
                        <button className="btn btn-ghost" disabled={busy} onClick={() => act(current, { moderation_status: 'pending' })}>숨김 해제</button>
                      )}
                      {current.visibility === 'public' && (
                        <button className="btn btn-ghost" disabled={busy}
                          onClick={() => act(current, { visibility: 'private', moderation_status: 'pending' }, '이 질문을 비공개로 바꿀까요?')}>비공개로 전환</button>
                      )}
                      <button className="btn border-2 border-bad bg-surface text-bad" disabled={busy}
                        onClick={() => act(current, { deleted_at: new Date().toISOString() }, '이 질문을 삭제할까요? 목록·검색·질문자 조회에서 모두 제외됩니다. (‘삭제됨’ 보기에서 복구할 수 있습니다.)')}>삭제</button>
                    </>
                  )}
                </div>
              </div>

              {!current.deleted_at && <AnswerEditor question={current} onSaved={() => void load()} />}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
