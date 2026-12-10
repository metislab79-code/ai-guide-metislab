import { CircleCheck, CircleX } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import { Empty, PageHeader } from '../components/ui';
import { contentPath, useContent } from '../hooks/useContent';
import { useQuizStore, type QuizSession } from '../hooks/useProgress';

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


export default function Quiz() {
  const c = useContent();
  const [store, update] = useQuizStore();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const mode = params.get('mode');
  const modeId = params.get('id');
  const headRef = useRef<HTMLHeadingElement>(null);

  // 주소에 mode가 있으면 새 퀴즈를 시작합니다.
  useEffect(() => {
    if (!mode) return;
    let ids: string[] = [];
    let label = '';
    if (mode === 'mix') { ids = shuffle(c.quizzes).slice(0, 10).map((q) => q.id); label = '종합 퀴즈 10문항'; }
    else if (mode === 'all') { ids = c.quizzes.map((q) => q.id); label = `전체 퀴즈 ${c.quizzes.length}문항`; }
    else if (mode === 'cat') {
      const cat = c.categories.conceptCategories.find((g) => g.id === modeId);
      ids = c.quizzes.filter((q) => q.category === modeId).map((q) => q.id);
      label = `${cat?.title ?? '카테고리'} 퀴즈`;
    } else if (mode === 'wrong') {
      const valid = new Set(c.quizzes.map((q) => q.id));
      ids = store.wrongIds.filter((x) => valid.has(x)); label = '오답 다시 풀기';
    } else if (mode === 'concept') {
      ids = c.quizzes.filter((q) => q.conceptId === modeId).map((q) => q.id);
      label = `${c.conceptById.get(modeId ?? '')?.title ?? '용어'} 퀴즈`;
    }
    if (ids.length > 0) update((prev) => ({ ...prev, session: { label, ids, index: 0, answers: {} } }));
    navigate('/quiz', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, modeId]);

  const session = store.session;
  const quiz = session ? c.quizzes.find((q) => q.id === session.ids[session.index]) : undefined;

  useEffect(() => { headRef.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }, [session?.index]);

  if (mode) return null;

  // ---------- 퀴즈 고르기 ----------
  if (!session || !quiz) {
    return (
      <>
        <PageHeader title="AI 용어 퀴즈" description="용어 하나에 문제 하나, 4개 보기 중 정답을 골라 보세요. 기록은 이 기기에만 저장돼요." />
        {c.quizzes.length === 0 ? <Empty title="준비된 퀴즈가 없어요" /> : (
          <div className="space-y-3">
            <Link to="/quiz?mode=mix" className="btn btn-primary btn-lg">종합 퀴즈 10문항 풀기</Link>
            {store.wrongIds.length > 0 && <Link to="/quiz?mode=wrong" className="btn btn-outline btn-lg">오답 다시 풀기 ({store.wrongIds.length}문제)</Link>}
            <Link to="/quiz?mode=all" className="btn btn-outline btn-lg">전체 퀴즈 {c.quizzes.length}문항 풀기</Link>
            {store.last && <Link to="/quiz/result" className="btn btn-ghost btn-lg">지난 결과 보기</Link>}
            <section aria-labelledby="quiz-cat">
              <h2 id="quiz-cat" className="h-section mb-2 mt-5">카테고리별 퀴즈</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {c.categories.conceptCategories.map((g) => {
                  const n = c.quizzes.filter((q) => q.category === g.id).length;
                  if (!n) return null;
                  return (
                    <li key={g.id}>
                      <Link to={`/quiz?mode=cat&id=${g.id}`} className="card flex min-h-14 items-center justify-between py-3 font-bold pressable">
                        <span>{g.title}</span><span className="text-sub font-medium text-muted">{n}문항</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>
        )}
      </>
    );
  }

  // ---------- 퀴즈 풀기 ----------
  const s: QuizSession = session;
  const chosen = s.answers[quiz.id];
  const answered = chosen !== undefined;
  const isLast = s.index === s.ids.length - 1;
  const concept = c.conceptById.get(quiz.conceptId);
  const correctIdx = quiz.options.findIndex((o) => o.id === quiz.correctAnswerId);

  const choose = (optId: string) => {
    if (answered) return;
    update((prev) => (prev.session ? { ...prev, session: { ...prev.session, answers: { ...prev.session.answers, [quiz.id]: optId } } } : prev));
  };

  const next = () => {
    if (!isLast) {
      update((prev) => (prev.session ? { ...prev, session: { ...prev.session, index: prev.session.index + 1 } } : prev));
      return;
    }
    const byId = new Map(c.quizzes.map((q) => [q.id, q]));
    const wrong = s.ids.filter((qid) => s.answers[qid] !== byId.get(qid)?.correctAnswerId);
    const right = new Set(s.ids.filter((qid) => !wrong.includes(qid)));
    update((prev) => ({
      // 맞힌 문제는 오답 목록에서 빼고, 틀린 문제는 오답 목록에 넣습니다.
      wrongIds: [...new Set([...prev.wrongIds.filter((x) => !right.has(x)), ...wrong])],
      session: null,
      last: { label: s.label, total: s.ids.length, correct: s.ids.length - wrong.length, wrongIds: wrong, at: new Date().toISOString() },
    }));
    navigate('/quiz/result');
  };

  const quit = () => {
    if (window.confirm('퀴즈를 그만둘까요? 지금까지 푼 내용은 저장되지 않아요.')) update((prev) => ({ ...prev, session: null }));
  };

  return (
    <article>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sub font-bold text-primary">{s.label}</p>
        <button type="button" className="btn btn-ghost min-h-11 rounded-full px-4 text-sub" onClick={quit}>그만하기</button>
      </div>
      <div className="mb-1.5 h-2.5 overflow-hidden rounded-full bg-fill" role="progressbar" aria-valuemin={1} aria-valuemax={s.ids.length} aria-valuenow={s.index + 1} aria-label="퀴즈 진행 상태">
        <div className="brand-gradient h-full rounded-full transition-[width] duration-300" style={{ width: `${((s.index + 1) / s.ids.length) * 100}%` }} />
      </div>
      <p className="mb-3 text-small font-semibold text-muted">문제 {s.index + 1} / {s.ids.length}</p>

      <div className="card mb-3">
        <h1 ref={headRef} tabIndex={-1} className="h-section mb-3 outline-none" data-tts="q">{quiz.question}</h1>
        <AudioPlayer compact id={`quiz-${quiz.id}`} segments={[{ key: 'q', text: quiz.question }, ...quiz.options.map((o, i) => ({ key: `opt-${o.id}`, text: `${i + 1}번. ${o.text}` }))]} />
      </div>

      <ul className="mb-3 space-y-2">
        {quiz.options.map((o, i) => {
          const isCorrect = o.id === quiz.correctAnswerId;
          const isChosen = o.id === chosen;
          const cls = !answered ? 'border-transparent bg-surface shadow-card pressable'
            : isCorrect ? 'border-ok bg-ok-soft'
            : isChosen ? 'border-bad bg-bad-soft' : 'border-transparent bg-surface opacity-60';
          return (
            <li key={o.id}>
              <button type="button" data-tts={`opt-${o.id}`} disabled={answered} onClick={() => choose(o.id)}
                className={`flex min-h-16 w-full items-center gap-3 rounded-3xl border-2 px-4 py-3 text-left font-semibold disabled:cursor-default ${answered ? '' : 'cursor-pointer'} ${cls}`}>
                <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[1rem] font-extrabold text-primary">{i + 1}</span>
                <span className="sr-only">{i + 1}번.</span>
                <span className="flex-1">{o.text}</span>
                {answered && isCorrect && <span className="flex shrink-0 items-center gap-1 text-small font-bold text-ok"><CircleCheck size={18} aria-hidden />정답</span>}
                {answered && isChosen && !isCorrect && <span className="flex shrink-0 items-center gap-1 text-small font-bold text-bad"><CircleX size={18} aria-hidden />내가 고른 답</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        {answered && (
          <div className="card mb-3">
            <p className={`mb-1 flex items-center gap-2 font-extrabold ${chosen === quiz.correctAnswerId ? 'text-ok' : 'text-bad'}`}>
              {chosen === quiz.correctAnswerId ? <><CircleCheck aria-hidden />정답이에요!</> : <><CircleX aria-hidden />아쉬워요. 정답은 {correctIdx + 1}번이에요.</>}
            </p>
            <p data-tts="exp">{quiz.explanation}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <AudioPlayer compact id={`quiz-exp-${quiz.id}`} segments={[{ key: 'exp', text: quiz.explanation }]} />
              {concept && <Link to={contentPath('concept', concept.id)} className="btn btn-ghost">‘{concept.title}’ 용어 보기</Link>}
            </div>
          </div>
        )}
      </div>

      <button type="button" className="btn btn-primary btn-lg" disabled={!answered} onClick={next}>
        {isLast ? '결과 보기' : '다음 문제'}
      </button>
      {!answered && <p className="mt-2 text-center text-small text-muted">보기를 고르면 정답과 해설이 나와요.</p>}
    </article>
  );
}
