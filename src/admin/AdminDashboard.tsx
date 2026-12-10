import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Notice } from '../components/ui';
import { answerOf, listAllQuestions } from '../services/admin';
import { errorMessage } from '../services/supabase';
import type { AdminQuestion } from '../types/qna';

export default function AdminDashboard() {
  const [list, setList] = useState<AdminQuestion[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listAllQuestions().then(setList).catch((e) => setError(errorMessage(e)));
  }, []);

  const live = (list ?? []).filter((q) => !q.deleted_at);
  const cards = [
    { label: '답변 대기', value: live.filter((q) => answerOf(q)?.publish_status !== 'published').length, to: '/admin/qna?view=waiting' },
    { label: '공개 승인 대기', value: live.filter((q) => q.visibility === 'public' && q.moderation_status === 'pending').length, to: '/admin/qna?view=review' },
    { label: '전체 질문', value: live.length, to: '/admin/qna?view=all' },
  ];

  return (
    <>
      <h1 className="h-page mb-4">질문 처리 현황</h1>
      {error && <Notice kind="bad">{error}</Notice>}
      {!list && !error && <p role="status" className="text-muted">불러오고 있습니다…</p>}
      {list && (
        <ul className="mb-6 grid gap-3 sm:grid-cols-3">
          {cards.map((c) => (
            <li key={c.label}>
              <Link to={c.to} className="card block pressable">
                <span className="block text-sub text-muted">{c.label}</span>
                <span className="block text-[2rem] font-extrabold text-primary">{c.value}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        <Link to="/admin/qna" className="btn btn-primary btn-lg">Q&amp;A 관리</Link>
        <Link to="/admin/faq" className="btn btn-outline btn-lg">FAQ 관리</Link>
      </div>
      <Notice>
        <p className="font-bold">답변 원칙</p>
        <ul className="list-disc pl-5">
          <li>초보자가 이해할 수 있는 쉬운 말과 친절한 존댓말로 답합니다.</li>
          <li>해결 방법은 단계별로 적고, 공식 자료에 근거합니다.</li>
          <li>확인되지 않은 정보는 ‘확인 필요’라고 적습니다.</li>
          <li>개인정보나 기관 내부 정보가 담긴 질문은 공개하지 않습니다.</li>
        </ul>
      </Notice>
    </>
  );
}
