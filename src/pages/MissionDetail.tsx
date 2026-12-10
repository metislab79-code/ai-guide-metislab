import { ChevronLeft, ChevronRight, CircleCheck, Clock, PartyPopper } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import { AskButton, BookmarkButton, Bullets, ExtLink, Notice, PromptBox, RelatedLinks, VerifiedNote } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { useMissionProgress } from '../hooks/useProgress';
import { useToast } from '../hooks/useToast';
import NotFound from './NotFound';

/**
 * 실습 화면: 한 화면에 한 단계씩 보여 줍니다.
 * 화면 0 = 준비, 화면 1..n = 단계, 화면 n+1 = 마무리
 * 어디까지 봤는지 기기에 저장해서, 앱을 닫았다 열어도 이어서 할 수 있습니다.
 */
export default function MissionDetail() {
  const { id = '' } = useParams();
  const c = useContent();
  const m = c.missionById.get(id);
  const [progress, setProgress] = useMissionProgress();
  const toast = useToast();
  const topRef = useRef<HTMLDivElement>(null);

  const total = m ? m.steps.length + 2 : 0;
  const saved = progress[id];
  const screen = Math.min(Math.max(saved?.screen ?? 0, 0), Math.max(total - 1, 0));

  useEffect(() => {
    topRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [screen]);

  if (!m) return <NotFound />;

  const go = (n: number) => setProgress((prev) => ({ ...prev, [m.id]: { ...(prev[m.id] ?? { done: false }), screen: n } }));
  const setDone = (done: boolean) => {
    setProgress((prev) => ({ ...prev, [m.id]: { screen, done, doneAt: done ? new Date().toISOString() : undefined } }));
    toast(done ? '실습 완료! 잘하셨어요.' : '완료 표시를 지웠어요.');
  };

  const tools = m.toolIds.map((t) => c.toolById.get(t)).filter((t) => !!t);
  const step = screen >= 1 && screen <= m.steps.length ? m.steps[screen - 1] : null;
  const label = screen === 0 ? '준비' : step ? `${screen}단계` : '마무리';

  return (
    <article>
      <header className="detail-hero">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className="badge">MISSION {String(m.number).padStart(2, '0')}</span>
          <span className="badge">{m.difficulty}</span>
          <span className="inline-flex items-center gap-1 text-small font-semibold text-muted"><Clock size={14} aria-hidden />약 {m.estimatedMinutes}분</span>
          {saved?.done && <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-0.5 text-small font-bold text-ok"><CircleCheck size={14} aria-hidden />완료</span>}
        </div>
        <h1 className="h-page mt-1">{m.title}</h1>
      <div className="mt-4" aria-label={`진행 상태: 전체 ${total}화면 중 ${screen + 1}번째, ${label}`} role="group">
        <div className="flex gap-1.5" aria-hidden>
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${i <= screen ? 'brand-gradient' : 'bg-fill'}`} />
          ))}
        </div>
        <p className="mt-1.5 text-small font-bold text-muted" aria-hidden>{label} · {screen + 1} / {total}</p>
      </div>
      </header>

      <div ref={topRef} tabIndex={-1} className="outline-none">
        {screen === 0 && (
          <div className="card mb-3 space-y-4">
            <div data-tts="obj"><h2 className="h-section mb-1">학습 목표</h2><p>{m.objective}</p></div>
            <div data-tts="tool">
              <h2 className="h-section mb-1">사용할 AI 도구</h2>
              <p className="mb-2">{m.toolNote}</p>
              <RelatedLinks refs={m.toolIds.map((t) => `tool:${t}`)} />
            </div>
            <div data-tts="pre"><h2 className="h-section mb-1">준비물</h2><Bullets items={m.prerequisites} /></div>
            <div data-tts="acc"><h2 className="h-section mb-1">계정 및 이용 조건</h2><p>{m.accountNote}</p></div>
            <div data-tts="care"><h2 className="h-section mb-1">주의사항</h2><Bullets items={m.precautions} /></div>
            <AudioPlayer compact id={`mission-${m.id}-0`} segments={[
              { key: 'obj', text: `학습 목표. ${m.objective}` },
              { key: 'tool', text: `사용할 AI 도구. ${m.toolNote}` },
              { key: 'pre', text: `준비물. ${m.prerequisites.join('. ')}` },
              { key: 'acc', text: `계정 및 이용 조건. ${m.accountNote}` },
              { key: 'care', text: `주의사항. ${m.precautions.join('. ')}` },
            ]} />
            <Notice>실습에는 실제 개인정보를 넣지 마세요. 제공되는 가상 예시만으로 충분해요.</Notice>
          </div>
        )}

        {step && (
          <div className="card mb-3">
            <p className="mb-2 inline-flex rounded-full bg-primary-soft px-3 py-0.5 text-sub font-extrabold text-primary">{screen}단계 / {m.steps.length}단계</p>
            <h2 className="h-section mb-2">{step.title}</h2>
            <p className="mb-3 whitespace-pre-line" data-tts="step">{step.description}</p>
            {step.prompt && <div className="mb-3"><PromptBox title="복사해서 쓰는 프롬프트" prompt={step.prompt} /></div>}
            <AudioPlayer compact id={`mission-${m.id}-${screen}`} segments={[{ text: `${screen}단계. ${step.title}.` }, { key: 'step', text: step.description }]} />
            {tools.some((t) => t.officialUrl) && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {tools.filter((t) => t.officialUrl).map((t) => (
                  <ExtLink key={t.id} href={t.officialUrl!} className="btn btn-outline min-h-12">{t.name} 열기</ExtLink>
                ))}
              </div>
            )}
          </div>
        )}

        {screen === total - 1 && (
          <div className="card mb-3 space-y-4">
            <div className="flex items-center gap-3"><span aria-hidden className="tile tone-amber tone-soft h-11 w-11"><PartyPopper size={22} /></span><h2 className="h-section">마지막 확인</h2></div>
            <div data-tts="exp"><h3 className="mb-1 font-bold">기대 결과</h3><p>{m.expectedResult}</p></div>
            <div data-tts="alt"><h3 className="mb-1 font-bold">도구를 쓸 수 없다면 (대체 실습)</h3><p>{m.alternativeMission}</p></div>
            <AudioPlayer compact id={`mission-${m.id}-end`} segments={[{ key: 'exp', text: `기대 결과. ${m.expectedResult}` }, { key: 'alt', text: `대체 실습. ${m.alternativeMission}` }]} />
            <button
              type="button"
              className={`btn btn-lg ${saved?.done ? 'btn-outline' : 'btn-primary'}`}
              aria-pressed={!!saved?.done}
              onClick={() => setDone(!saved?.done)}
            >
              <CircleCheck size={20} aria-hidden />
              {saved?.done ? '완료했어요 (누르면 취소)' : '실습 완료 체크하기'}
            </button>
            {(m.relatedConceptIds.length > 0 || m.relatedFeatureIds.length > 0) && (
              <div>
                <h3 className="mb-2 font-bold">관련 개념</h3>
                <RelatedLinks refs={[...m.relatedConceptIds.map((x) => `concept:${x}`), ...m.relatedFeatureIds.map((x) => `feature:${x}`)]} />
              </div>
            )}
            <Link to="/missions" className="btn btn-ghost btn-lg">다른 실습 보기</Link>
          </div>
        )}
      </div>

      <div className="sticky bottom-[calc(80px+env(safe-area-inset-bottom,0px))] z-20 lg:bottom-0 lg:pb-5 -mx-4 mb-4 grid grid-cols-[auto_1fr] gap-2 bg-gradient-to-t from-bg via-bg/95 to-transparent px-4 pb-2 pt-5">
        <button type="button" className="btn btn-ghost min-h-14 whitespace-nowrap rounded-full bg-surface px-5 shadow-card" disabled={screen === 0} onClick={() => go(screen - 1)}>
          <ChevronLeft size={20} aria-hidden />이전<span className="sr-only"> 단계</span>
        </button>
        <button type="button" className="btn btn-primary min-h-14 whitespace-nowrap rounded-full" disabled={screen === total - 1} onClick={() => go(screen + 1)}>
          {screen === 0 ? '실습 시작' : '다음 단계'}<ChevronRight size={20} aria-hidden />
        </button>
      </div>

      <div className="action-row">
        <BookmarkButton type="mission" id={m.id} title={m.title} />
        {screen > 0 && <button type="button" className="btn btn-ghost" onClick={() => go(0)}>처음으로</button>}
      </div>
      <div className="mb-3"><AskButton type="mission" id={m.id} title={m.title} label="실습 중 어려운 점 질문하기" /></div>
      <VerifiedNote date={m.lastVerifiedAt} status={m.reviewStatus} />
    </article>
  );
}
