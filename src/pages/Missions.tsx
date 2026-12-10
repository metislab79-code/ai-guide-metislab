import { ChevronRight, CircleCheck, ListChecks, RotateCcw } from 'lucide-react';
import ProgressRing from '../components/ProgressRing';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/ui';
import { contentPath, useContent } from '../hooks/useContent';
import { useMissionProgress, useQuizStore } from '../hooks/useProgress';

export default function Missions() {
  const c = useContent();
  const [progress] = useMissionProgress();
  const [quiz] = useQuizStore();
  const doneCount = c.missions.filter((m) => progress[m.id]?.done).length;

  const groups = [
    { id: 'intro', title: '입문 실습', desc: '처음이라면 여기부터 시작하세요.' },
    { id: 'work', title: '업무 활용 실습', desc: '실제 업무에 바로 써 보는 실습이에요.' },
  ] as const;

  return (
    <>
      <PageHeader title="실습과 퀴즈" description="한 단계씩 따라 하고, 퀴즈로 복습해 보세요." />

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <section className="card flex items-center gap-4" aria-label="실습 완료 현황">
          <ProgressRing value={doneCount} max={c.missions.length} label="실습 완료" size={72} />
          <div>
            <p className="text-small font-bold text-muted">나의 실습</p>
            <p className="text-section font-extrabold" aria-live="polite">{doneCount}개 완료</p>
            <p className="text-sub text-muted">전체 {c.missions.length}개 실습</p>
          </div>
        </section>
        <section className="card tone-violet tone-soft flex flex-col gap-3" aria-labelledby="quiz-card">
          <div className="flex items-center gap-3">
            <span aria-hidden className="tile tone-solid h-11 w-11"><ListChecks size={22} /></span>
            <div>
              <h2 id="quiz-card" className="font-extrabold text-ink">AI 용어 퀴즈</h2>
              <p className="text-small font-semibold text-ink/70">4지선다로 배운 내용을 확인해요</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/quiz" className="btn btn-primary flex-1 rounded-full">{quiz.session ? '이어서 풀기' : '퀴즈 풀기'}<ChevronRight size={18} aria-hidden /></Link>
            {quiz.wrongIds.length > 0 && <Link to="/quiz?mode=wrong" className="btn flex-1 rounded-full bg-surface text-ink"><RotateCcw size={16} aria-hidden />오답 {quiz.wrongIds.length}문제</Link>}
          </div>
        </section>
      </div>

      {groups.map((g) => (
        <section key={g.id} className="mb-5" aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`} className="h-section">{g.title}</h2>
          <p className="mb-3 text-sub text-muted">{g.desc}</p>
          <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0">
            {c.missions.filter((m) => m.level === g.id).map((m) => {
              const p = progress[m.id];
              return (
                <li key={m.id}>
                  <Link to={contentPath('mission', m.id)} className="card pressable flex h-full items-center gap-4 p-4">
                    <span aria-hidden className={`tile h-14 w-14 flex-col leading-none ${p?.done ? 'bg-ok-soft text-ok' : g.id === 'intro' ? 'tone-teal tone-soft' : 'tone-indigo tone-soft'}`}>
                      {p?.done ? <CircleCheck size={26} /> : <><span className="text-[10px] font-bold opacity-80">MISSION</span><span className="text-[20px] font-extrabold">{String(m.number).padStart(2, '0')}</span></>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="sr-only">MISSION {String(m.number).padStart(2, '0')}. </span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="font-extrabold leading-snug">{m.title}</span>
                        {p?.done ? <span className="rounded-full bg-ok-soft px-2 py-0.5 text-small font-bold text-ok">완료</span>
                          : p && p.screen > 0 ? <span className="rounded-full bg-accent-soft px-2 py-0.5 text-small font-bold">진행 중</span> : null}
                      </span>
                      <span className="mt-0.5 block text-sub text-muted">{m.difficulty} · 약 {m.estimatedMinutes}분</span>
                      <span className="line-clamp-1 block text-small text-muted">{m.toolNote}</span>
                    </span>
                    <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
