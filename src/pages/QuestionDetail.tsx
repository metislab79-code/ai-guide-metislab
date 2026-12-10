import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import BackendNotice, { useQnaAvailable } from '../components/BackendNotice';
import { QuestionBody } from '../components/QuestionCard';
import { BookmarkButton, Empty, Notice, PageHeader, ShareButton } from '../components/ui';
import { getPublicQuestion } from '../services/qna';
import { errorMessage } from '../services/supabase';
import type { QuestionView } from '../types/qna';

export default function QuestionDetail() {
  const { id = '' } = useParams();
  const available = useQnaAvailable();
  const [state, setState] = useState<{ status: 'loading' | 'ready' | 'missing' | 'error'; q?: QuestionView; error?: string }>({ status: 'loading' });

  useEffect(() => {
    if (!available) return;
    setState({ status: 'loading' });
    getPublicQuestion(id)
      .then((q) => setState(q ? { status: 'ready', q } : { status: 'missing' }))
      .catch((e) => setState({ status: 'error', error: errorMessage(e) }));
  }, [id, available]);

  const q = state.q;
  return (
    <>
      <PageHeader title="질문과 답변" />
      <BackendNotice />
      {available && state.status === 'loading' && <p role="status" className="py-6 text-center text-muted">불러오고 있어요…</p>}
      {available && state.status === 'error' && <Notice kind="bad">{state.error}</Notice>}
      {available && state.status === 'missing' && (
        <Empty title="볼 수 없는 질문이에요">
          <p className="text-sub text-muted">비공개 질문이거나, 아직 공개 승인되지 않았거나, 삭제된 질문이에요.</p>
          <Link to="/qna/my" className="btn btn-primary btn-lg">나의 질문 확인하기</Link>
        </Empty>
      )}
      {q && state.status === 'ready' && (
        <article className="card">
          <QuestionBody q={q}>
            <div className="flex flex-wrap gap-2">
              <AudioPlayer compact id={`qna-${id}`} segments={[
                { key: 'q-title', text: `질문. ${q.title}` }, { key: 'q-content', text: q.content },
                ...(q.answer ? q.answer.content.split(/\n\n+/).map((p, i) => ({ key: `ans-${i}`, text: i === 0 ? `답변. ${p}` : p })) : []),
              ]} />
              {q.answer && <BookmarkButton type="qna" id={id} title={q.title} />}
              <ShareButton title={q.title} />
            </div>
          </QuestionBody>
        </article>
      )}
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Link to="/qna/questions" className="btn btn-ghost btn-lg">공개 질문 목록</Link>
        <Link to="/qna/new" className="btn btn-outline btn-lg">나도 질문하기</Link>
      </div>
    </>
  );
}
