import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BackendNotice, { useQnaAvailable } from '../components/BackendNotice';
import { QuestionMeta } from '../components/QuestionCard';
import { Chips, Empty, Notice, PageHeader } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { listPublicQuestions } from '../services/qna';
import { errorMessage } from '../services/supabase';
import type { PublicQuestionSummary } from '../types/qna';

type Status = 'all' | 'answered';

export default function Questions() {
  const c = useContent();
  const available = useQnaAvailable();
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'ready' | 'error'; list: PublicQuestionSummary[]; error?: string }>({ status: 'idle', list: [] });
  const [status, setStatus] = useState<Status>('all');
  const cat = params.get('cat') ?? '';
  const tool = params.get('tool') ?? '';

  const load = () => {
    setState((s) => ({ ...s, status: 'loading' }));
    listPublicQuestions()
      .then((list) => setState({ status: 'ready', list }))
      .catch((e) => setState({ status: 'error', list: [], error: errorMessage(e) }));
  };
  useEffect(() => { if (available) load(); }, [available]);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  // 최신순(서버에서 최신순으로 내려옴)
  const list = state.list
    .filter((x) => status === 'all' || x.answer_status === 'answered')
    .filter((x) => !cat || x.category === cat)
    .filter((x) => !tool || x.tool_id === tool);

  return (
    <>
      <PageHeader title="공개 질문과 답변" description="다른 분들이 공개로 남긴 질문과 강사의 답변이에요. 관리자가 확인한 질문만 보여요." />
      <BackendNotice />
      {available && (
        <>
          <Chips label="답변 상태" value={status} onChange={setStatus} options={[{ value: 'all', label: '전체' }, { value: 'answered', label: '답변 완료' }]} />
          <div className="mb-3 grid grid-cols-2 gap-2">
            <label className="text-small font-semibold text-muted">카테고리
              <select className="field mt-1" value={cat} onChange={(e) => setParam('cat', e.target.value)}>
                <option value="">전체</option>
                {c.categories.questionCategories.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <label className="text-small font-semibold text-muted">AI 도구
              <select className="field mt-1" value={tool} onChange={(e) => setParam('tool', e.target.value)}>
                <option value="">전체</option>
                {c.categories.questionTools.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
          </div>
          {state.status === 'loading' && <p role="status" className="py-6 text-center text-muted">질문을 불러오고 있어요…</p>}
          {state.status === 'error' && (
            <Notice kind="bad"><p>{state.error}</p><button className="btn btn-ghost mt-2" onClick={load}>다시 시도</button></Notice>
          )}
          {state.status === 'ready' && list.length === 0 && (
            <Empty title={state.list.length === 0 ? '아직 공개된 질문이 없어요' : '조건에 맞는 질문이 없어요'}>
              <Link to="/qna/new" className="btn btn-primary btn-lg">첫 질문 남기기</Link>
            </Empty>
          )}
          <ul className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
            {list.map((x) => (
              <li key={x.id}>
                <Link to={`/qna/questions/${x.id}`} className="card block pressable">
                  <QuestionMeta category={x.category} tool={x.tool_id} nickname={x.nickname} createdAt={x.created_at} status={x.answer_status} />
                  <p className="mt-2 font-bold">{x.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-sub text-muted">{x.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-4"><Link to="/qna/new" className="btn btn-outline btn-lg">질문하기</Link></div>
    </>
  );
}
