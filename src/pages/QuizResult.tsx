import { Link } from 'react-router-dom';
import { Empty, PageHeader } from '../components/ui';
import { contentPath, useContent } from '../hooks/useContent';
import { useQuizStore } from '../hooks/useProgress';
import { formatDate } from '../utils/clipboard';

export default function QuizResult() {
  const c = useContent();
  const [store] = useQuizStore();
  const r = store.last;

  if (!r) {
    return (
      <>
        <PageHeader title="퀴즈 결과" />
        <Empty title="아직 푼 퀴즈가 없어요"><Link to="/quiz" className="btn btn-primary btn-lg">퀴즈 풀러 가기</Link></Empty>
      </>
    );
  }

  const score = Math.round((r.correct / Math.max(1, r.total)) * 100);
  const wrong = r.wrongIds.map((id) => c.quizzes.find((q) => q.id === id)).filter((q) => !!q);
  const message = score === 100 ? '완벽해요! 모두 맞혔어요.' : score >= 70 ? '잘하셨어요! 조금만 더 복습해 볼까요?' : '괜찮아요. 틀린 문제를 다시 보면 금방 익숙해져요.';

  return (
    <>
      <PageHeader title="퀴즈 결과" description={`${r.label} · ${formatDate(r.at)}`} />
      <section className="detail-hero text-center" aria-label="점수">
        <p className="text-sub font-semibold text-muted">점수</p>
        <p className="mt-1 text-[3.4rem] font-extrabold leading-none tracking-tight text-primary">{score}<span className="text-section">점</span></p>
        <p className="mt-2 font-semibold">{message}</p>
        <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-fill p-3"><dt className="text-small text-muted">전체 문항</dt><dd className="text-section font-extrabold">{r.total}</dd></div>
          <div className="rounded-2xl bg-ok-soft p-3"><dt className="text-small">정답</dt><dd className="text-section font-extrabold text-ok">{r.correct}</dd></div>
          <div className="rounded-2xl bg-bad-soft p-3"><dt className="text-small">오답</dt><dd className="text-section font-extrabold text-bad">{r.total - r.correct}</dd></div>
        </dl>
      </section>

      {wrong.length > 0 && (
        <section className="card mb-3" aria-labelledby="wrong-list">
          <h2 id="wrong-list" className="h-section mb-2">틀린 문제</h2>
          <ul className="space-y-3">
            {wrong.map((q) => {
              const concept = c.conceptById.get(q.conceptId);
              const answer = q.options.find((o) => o.id === q.correctAnswerId);
              return (
                <li key={q.id} className="border-t border-line pt-3 first:border-0 first:pt-0">
                  <p className="font-semibold">{q.question}</p>
                  <p className="mt-1 text-sub"><span className="font-bold text-ok">정답 </span>{answer?.text}</p>
                  <p className="mt-1 text-sub text-muted">{q.explanation}</p>
                  {concept && <Link className="link mt-1 inline-flex min-h-11 items-center text-sub" to={contentPath('concept', concept.id)}>‘{concept.title}’ 다시 보기</Link>}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="space-y-2">
        {store.wrongIds.length > 0 && <Link to="/quiz?mode=wrong" className="btn btn-primary btn-lg">오답 다시 풀기 ({store.wrongIds.length}문제)</Link>}
        <Link to="/quiz" className="btn btn-outline btn-lg">처음부터 다시 풀기</Link>
        <Link to="/concepts" className="btn btn-ghost btn-lg">용어 사전 보기</Link>
      </div>
      <p className="mt-3 text-center text-small text-muted">퀴즈 결과는 이 기기에만 저장되고, 외부로 보내지 않아요.</p>
    </>
  );
}
