import { ListChecks } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import { AskButton, BookmarkButton, RelatedLinks, Section, ShareButton, VerifiedNote } from '../components/ui';
import { useContent } from '../hooks/useContent';
import NotFound from './NotFound';

export default function ConceptDetail() {
  const { slug = '' } = useParams();
  const c = useContent();
  const k = c.conceptById.get(slug);
  if (!k) return <NotFound />;
  const cat = c.categories.conceptCategories.find((g) => g.id === k.category);
  const hasQuiz = c.quizzes.some((q) => q.conceptId === k.id);
  const cards = c.comparisons.filter((m) => m.relatedConceptIds.includes(k.id));

  const segments = [
    { text: `${k.title}.` },
    { key: 'def', text: k.definition },
    { key: 'analogy', text: `쉽게 비유하면, ${k.analogy}` },
    { key: 'example', text: `실제 업무에서는, ${k.example}` },
  ];

  return (
    <article>
      <header className="detail-hero">
        <div className="mb-1 flex flex-wrap gap-2">
          {cat && <Link to={`/concepts?cat=${cat.id}`} className="badge">{cat.title}</Link>}
          <span className="badge">난이도 {k.difficulty}</span>
        </div>
        <h1 className="h-page">{k.title}</h1>
        <p className="text-sub font-semibold text-muted">{k.englishName}</p>
      </header>
      <div className="action-row">
        <BookmarkButton type="concept" id={k.id} title={k.title} />
        <ShareButton title={k.title} />
      </div>
      <div className="mb-3"><AudioPlayer id={`concept-${k.id}`} segments={segments} /></div>

      <Section title="한 문장 정의" tts="def"><p className="text-[1.05rem] font-semibold">{k.definition}</p></Section>
      <Section title="쉽게 비유하면?" tts="analogy"><p>{k.analogy}</p></Section>
      <Section title="실제 업무 활용 사례" tts="example"><p>{k.example}</p></Section>

      {cards.length > 0 && (
        <Section title="헷갈리는 개념 비교">
          <ul className="space-y-2">
            {cards.map((m) => <li key={m.id}><Link className="link inline-flex min-h-11 items-center" to={`/concepts/compare/${m.id}`}>{m.title}</Link></li>)}
          </ul>
        </Section>
      )}
      {k.relatedConceptIds.length > 0 && <Section title="관련 용어"><RelatedLinks refs={k.relatedConceptIds.map((id) => `concept:${id}`)} /></Section>}
      {k.relatedToolIds.length > 0 && <Section title="관련 AI 도구"><RelatedLinks refs={k.relatedToolIds.map((id) => `tool:${id}`)} /></Section>}
      {k.relatedMissionIds.length > 0 && <Section title="관련 실습"><RelatedLinks refs={k.relatedMissionIds.map((id) => `mission:${id}`)} /></Section>}

      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        {hasQuiz && (
          <Link to={`/quiz?mode=concept&id=${k.id}`} className="btn btn-primary btn-lg"><ListChecks size={20} aria-hidden />퀴즈 풀기</Link>
        )}
        <AskButton type="concept" id={k.id} title={k.title} label="이 용어에 대해 질문하기" />
      </div>
      <VerifiedNote date={k.lastVerifiedAt} sources={k.sourceUrls} />
    </article>
  );
}
