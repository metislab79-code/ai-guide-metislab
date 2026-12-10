import { ArrowRight, Bookmark, ChevronRight, KeyRound, Lightbulb, ListChecks, MessageCircleQuestion, PenLine, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import ContactCard from '../components/ContactCard';
import Footer from '../components/Footer';
import { PurposeTile, ToolMark } from '../components/icons';
import ProgressRing from '../components/ProgressRing';
import SearchBar from '../components/SearchBar';
import { useBookmarks } from '../hooks/useBookmarks';
import { contentPath, TYPE_LABEL, useContent } from '../hooks/useContent';
import { useMissionProgress } from '../hooks/useProgress';

const SEARCH_EXAMPLES = ['ChatGPT', 'MCP', '보고서 작성', '심층리서치', '바이브코딩'];
const FEATURED_TOOLS = ['chatgpt', 'gemini', 'claude', 'notebooklm', 'perplexity', 'canva'];
const FEATURED_MISSIONS = ['m01', 'm02', 'm06', 'm05'];

function SectionHead({ id, title, to }: { id: string; title: string; to?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between">
      <h2 id={id} className="h-section">{title}</h2>
      {to && <Link to={to} className="more-link">전체 보기<ChevronRight size={18} aria-hidden /></Link>}
    </div>
  );
}

export default function Home() {
  const c = useContent();
  const { list, remove } = useBookmarks();
  const [progress] = useMissionProgress();
  const doneCount = c.missions.filter((m) => progress[m.id]?.done).length;
  const next = c.missions.find((m) => !progress[m.id]?.done);

  // 오늘의 AI 용어: 날짜에 따라 매일 다른 용어를 보여 줍니다.
  const today = useMemo(() => {
    const d = new Date();
    const dayNumber = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
    return c.concepts[((dayNumber % c.concepts.length) + c.concepts.length) % c.concepts.length];
  }, [c.concepts]);

  return (
    <>
      {/* 첫 화면: 로고 색 그라데이션 + 검색 */}
      <section className="brand-hero relative mb-6 overflow-hidden rounded-[32px] px-5 pb-5 pt-7 shadow-card lg:mb-10 lg:rounded-[40px] lg:px-14 lg:pb-12 lg:pt-14" aria-label="통합 검색">
        <span aria-hidden className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/25 lg:-right-16 lg:-top-24 lg:h-96 lg:w-96" />
        <span aria-hidden className="absolute -bottom-16 right-16 h-32 w-32 rounded-full bg-white/15 lg:-bottom-28 lg:right-64 lg:h-64 lg:w-64" />
        <p className="relative text-sub font-bold opacity-80">처음 만나는 AI, 누구나 쉽게</p>
        <h1 className="relative mt-1 text-title font-extrabold leading-tight tracking-tight lg:mt-3 lg:text-[2.75rem]">오늘은 AI로<br />무엇을 해 볼까요?</h1>
        <div className="relative mt-5 lg:mt-8 lg:max-w-2xl"><SearchBar /></div>
        <ul className="no-scrollbar relative -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-wrap lg:px-0" aria-label="검색 예시">
          {SEARCH_EXAMPLES.map((q) => (
            <li key={q}>
              <Link className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-white/55 px-3.5 text-sub font-semibold text-[#0F172A] backdrop-blur transition active:scale-95" to={`/search?q=${encodeURIComponent(q)}`}>#{q}</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 목적별 바로가기: 앱 아이콘처럼 */}
      <section className="mb-7" aria-labelledby="home-purpose">
        <SectionHead id="home-purpose" title="무엇을 하고 싶으세요?" to="/tools" />
        <ul className="card grid grid-cols-4 gap-y-4 px-2 py-5 lg:grid-cols-8 lg:py-7">
          {c.categories.purposes.map((p) => (
            <li key={p.id}>
              <Link to={`/tools?purpose=${p.id}`} className="pressable flex flex-col items-center gap-2 rounded-2xl px-1 text-center" aria-label={`${p.title}: ${p.description}`}>
                <PurposeTile id={p.id} icon={p.icon} size="lg" />
                <span className="text-sub font-bold leading-tight">{p.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
      {today && (
        <section className="card mb-7 overflow-hidden p-0 lg:mt-14" aria-labelledby="home-today">
          <div className="bg-accent-soft px-5 pb-4 pt-5">
            <p id="home-today" className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-small font-extrabold"><Lightbulb size={16} className="text-accent" aria-hidden />오늘의 AI 용어</p>
            <p className="text-page font-extrabold tracking-tight">{today.title}</p>
            <p className="mt-1.5" data-tts="today-def">{today.definition}</p>
          </div>
          <div className="px-5 pb-5 pt-4">
            <p className="text-sub" data-tts="today-analogy"><span className="font-extrabold">쉽게 비유하면 </span>{today.analogy}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to={contentPath('concept', today.id)} className="btn btn-primary rounded-full">자세히 보기<ArrowRight size={18} aria-hidden /></Link>
              <AudioPlayer compact id="today" segments={[{ text: `오늘의 AI 용어, ${today.title}.` }, { key: 'today-def', text: today.definition }, { key: 'today-analogy', text: `쉽게 비유하면, ${today.analogy}` }]} />
            </div>
          </div>
        </section>
      )}

      {/* 추천 도구: 옆으로 넘겨 보는 카드 */}
      <section className="mb-7" aria-labelledby="home-tools">
        <SectionHead id="home-tools" title="추천 AI 도구" to="/tools" />
        <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0">
          {FEATURED_TOOLS.map((id) => c.toolById.get(id)).filter((t) => !!t).map((t) => (
            <li key={t.id} className="w-[42%] min-w-[150px] max-w-[200px] shrink-0 snap-start lg:w-auto lg:min-w-0 lg:max-w-none">
              <Link to={contentPath('tool', t.id)} className="card pressable flex h-full flex-col gap-3 p-4">
                <ToolMark name={t.name} id={t.id} />
                <span className="min-w-0">
                  <span className="block font-extrabold leading-snug">{t.name}</span>
                  <span className="mt-0.5 block text-small font-semibold text-muted">{t.category}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      </div>

      {/* 학습 현황 */}
      <section className="mb-7" aria-labelledby="home-missions">
        <SectionHead id="home-missions" title="실습하며 배우기" to="/missions" />
        <div className="card mb-3 flex items-center gap-4">
          <ProgressRing value={doneCount} max={c.missions.length} label="실습 완료" />
          <div className="min-w-0 flex-1">
            <p className="font-extrabold">실습 {c.missions.length}개 중 {doneCount}개 완료</p>
            <p className="text-sub text-muted">{next ? `다음 실습: ${next.title}` : '모든 실습을 마쳤어요. 대단해요!'}</p>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {FEATURED_MISSIONS.map((id) => c.missionById.get(id)).filter((m) => !!m).map((m) => (
            <li key={m.id}>
              <Link to={contentPath('mission', m.id)} className="card pressable flex h-full flex-col gap-2 p-4">
                <span className="flex items-center justify-between">
                  <span className="text-small font-extrabold text-primary">MISSION {String(m.number).padStart(2, '0')}</span>
                  {progress[m.id]?.done && <span className="rounded-full bg-ok-soft px-2 text-small font-bold text-ok">완료</span>}
                </span>
                <span className="font-extrabold leading-snug">{m.title}</span>
                <span className="mt-auto text-small font-semibold text-muted">{m.difficulty} · 약 {m.estimatedMinutes}분</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/quiz" className="card pressable mt-3 flex items-center gap-4 p-4">
          <span aria-hidden className="tile tone-violet tone-soft h-12 w-12"><ListChecks size={24} /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-extrabold">AI 용어 퀴즈</span>
            <span className="block text-sub text-muted">배운 내용을 4지선다로 확인해요</span>
          </span>
          <ChevronRight size={20} className="text-muted" aria-hidden />
        </Link>
      </section>

      <div className="lg:grid lg:grid-cols-2 lg:gap-6">
      <section className="mb-7" aria-labelledby="home-bookmarks">
        <SectionHead id="home-bookmarks" title="나의 북마크" to={list.length > 0 ? '/bookmarks' : undefined} />
        {list.length === 0 ? (
          <div className="card flex items-center gap-4 p-4 text-muted">
            <span aria-hidden className="tile h-12 w-12 bg-fill"><Bookmark size={22} /></span>
            <p className="text-sub">다시 보고 싶은 내용에서 ‘북마크’ 버튼을 누르면 여기에 모여요.</p>
          </div>
        ) : (
          <ul className="card divide-y divide-line p-0">
            {list.slice(0, 3).map((b) => (
              <li key={`${b.type}:${b.id}`} className="flex items-center gap-2 py-1 pl-4 pr-2">
                <Link to={contentPath(b.type, b.id)} className="flex min-h-12 min-w-0 flex-1 items-center gap-2.5">
                  <span className="badge shrink-0">{TYPE_LABEL[b.type]}</span>
                  <span className="truncate font-bold">{b.title}</span>
                </Link>
                <button className="icon-btn text-muted" onClick={() => remove(b.type, b.id)} aria-label={`${b.title} 북마크 삭제`}>
                  <Trash2 size={20} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-7" aria-labelledby="home-qna">
        <SectionHead id="home-qna" title="궁금한 점이 있나요?" />
        <div className="grid grid-cols-3 gap-3">
          {[
            { to: '/qna/new', label: '질문하기', icon: PenLine, tone: 'blue' },
            { to: '/qna/faq', label: '자주 묻는 질문', icon: MessageCircleQuestion, tone: 'teal' },
            { to: '/qna/my', label: '나의 질문', icon: KeyRound, tone: 'amber' },
          ].map(({ to, label, icon: Icon, tone }) => (
            <Link key={to} to={to} className="card pressable flex flex-col items-center gap-2 px-2 py-4 text-center">
              <span aria-hidden className={`tile tone-${tone} tone-soft h-12 w-12`}><Icon size={24} /></span>
              <span className="text-sub font-bold leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </section>
      </div>

      <ContactCard />
      <Footer />
    </>
  );
}
