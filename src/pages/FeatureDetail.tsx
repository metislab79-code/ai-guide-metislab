import { useParams } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import { AskButton, BookmarkButton, Bullets, RelatedLinks, Section, ShareButton, SupportBadge, supportLabel, VerifiedNote } from '../components/ui';
import { useContent } from '../hooks/useContent';
import NotFound from './NotFound';

export default function FeatureDetail() {
  const { slug = '' } = useParams();
  const c = useContent();
  const f = c.featureById.get(slug);
  if (!f) return <NotFound />;

  // 표는 소리로 읽기 좋은 문장으로 바꿉니다.
  const tableSpeech = f.comparison
    .map((r) => `${r.service}에서는 ${r.officialName}. ${supportLabel(r.status)}. ${r.difference}`)
    .join(' ');

  const segments = [
    { text: `${f.title}.` },
    { key: 'def', text: f.definition },
    { key: 'analogy', text: `쉽게 비유하면, ${f.analogy}` },
    { key: 'when', text: `이럴 때 사용해요. ${f.whenToUse.join('. ')}` },
    { key: 'work', text: `업무 활용 사례. ${f.workExamples.join('. ')}` },
    { key: 'table', text: `서비스별 비교. ${tableSpeech}` },
    { key: 'cond', text: `제공 조건. ${f.conditionsNote}` },
    { key: 'care', text: `주의사항. ${f.precautions.join('. ')}` },
  ];

  return (
    <article>
      <header className="detail-hero">
        <p className="text-sub font-semibold text-muted">{f.englishName}</p>
        <h1 className="h-page">{f.title}</h1>
        <p className="mt-1" data-tts="def">{f.definition}</p>
      </header>
      <div className="action-row">
        <BookmarkButton type="feature" id={f.id} title={f.title} />
        <ShareButton title={f.title} />
      </div>
      <div className="mb-3"><AudioPlayer id={`feature-${f.id}`} segments={segments} /></div>

      <Section title="쉽게 비유하면?" tts="analogy"><p>{f.analogy}</p></Section>
      <Section title="언제 사용하나요?" tts="when"><Bullets items={f.whenToUse} /></Section>
      <Section title="업무 활용 사례" tts="work"><Bullets items={f.workExamples} /></Section>

      <section className="mb-3" data-tts="table" aria-labelledby="cmp-title">
        <h2 id="cmp-title" className="h-section mb-1">AI 서비스별 비교</h2>
        <p className="mb-3 text-sub text-muted">이름이 비슷해도 완전히 같은 기능은 아니에요. 서비스마다 다른 점을 확인하세요.</p>
        <ul className="space-y-3">
          {f.comparison.map((r) => (
            <li key={r.service} className="card">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold">{r.service}</h3>
                <SupportBadge status={r.status} />
              </div>
              <dl className="space-y-2 text-[0.95rem]">
                <div><dt className="text-small font-bold text-muted">공식 기능명</dt><dd className="font-semibold text-primary">{r.officialName}</dd></div>
                <div><dt className="text-small font-bold text-muted">접근 방법</dt><dd>{r.access}</dd></div>
                <div><dt className="text-small font-bold text-muted">이용 조건</dt><dd>{r.condition}</dd></div>
                <div><dt className="text-small font-bold text-muted">기능 차이</dt><dd>{r.difference}</dd></div>
              </dl>
              {r.url && (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-flex min-h-11 items-center text-sub">
                  공식 도움말 보기<span className="sr-only"> (새 창)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <Section title="제공 조건" tts="cond"><p>{f.conditionsNote}</p></Section>
      {f.relatedConceptIds.length > 0 && <Section title="관련 용어"><RelatedLinks refs={f.relatedConceptIds.map((id) => `concept:${id}`)} /></Section>}
      {f.relatedMissionIds.length > 0 && <Section title="관련 실습"><RelatedLinks refs={f.relatedMissionIds.map((id) => `mission:${id}`)} /></Section>}
      <Section title="주의사항" tts="care"><Bullets items={f.precautions} /></Section>

      <div className="mb-3"><AskButton type="feature" id={f.id} title={f.title} label="이 기능에 대해 질문하기" /></div>
      <VerifiedNote date={f.lastVerifiedAt} status={f.reviewStatus} sources={f.sourceUrls} />
    </article>
  );
}
