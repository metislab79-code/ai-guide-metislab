import { useParams } from 'react-router-dom';
import AudioPlayer from '../components/AudioPlayer';
import { RelatedLinks, Section, ShareButton } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { formatDate } from '../utils/clipboard';
import NotFound from './NotFound';

/** 핵심 개념 비교 카드: 표 + 간단한 그림(나란히 놓인 카드)으로 차이를 보여 줍니다. */
export default function Compare() {
  const { id = '' } = useParams();
  const c = useContent();
  const m = c.comparisons.find((x) => x.id === id);
  if (!m) return <NotFound />;

  const segments = [
    { text: `${m.title}.` },
    { key: 'intro', text: m.intro },
    ...m.items.map((it, i) => ({ key: `item-${i}`, text: `${it.name}. ${it.summary} 비유하면, ${it.analogy} 예를 들면, ${it.example}` })),
    { key: 'common', text: `공통점. ${m.common}` },
    { key: 'diff', text: `핵심 차이. ${m.difference}` },
  ];

  return (
    <article>
      <header className="detail-hero">
        <span className="badge mb-1">개념 비교</span>
        <h1 className="h-page">{m.title}</h1>
        <p className="mt-1 text-muted" data-tts="intro">{m.intro}</p>
      </header>
      <div className="mb-3 flex flex-wrap gap-2"><ShareButton title={m.title} /></div>
      <div className="mb-3"><AudioPlayer id={`cmp-${m.id}`} segments={segments} /></div>

      {/* 한눈에 보기: 나란히 놓인 요약 카드 */}
      <ul className={`mb-3 grid gap-2 ${m.items.length > 2 ? 'grid-cols-2' : 'grid-cols-2'}`} aria-label="한눈에 보기">
        {m.items.map((it, i) => (
          <li key={it.name} className="rounded-3xl bg-primary-soft p-4">
            <span aria-hidden className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-small font-bold text-on-primary">{i + 1}</span>
            <p className="font-extrabold leading-tight">{it.name}</p>
            <p className="mt-1 text-small">{it.summary}</p>
          </li>
        ))}
      </ul>

      <div className="card mb-3 overflow-x-auto p-0">
        <table className="w-full min-w-[34rem] border-collapse text-left text-[0.9rem]">
          <caption className="sr-only">{m.title} 비교표</caption>
          <thead>
            <tr className="bg-primary-soft">
              <th scope="col" className="p-3">구분</th>
              <th scope="col" className="p-3">무엇인가요</th>
              <th scope="col" className="p-3">비유</th>
              <th scope="col" className="p-3">활용 사례</th>
            </tr>
          </thead>
          <tbody>
            {m.items.map((it, i) => (
              <tr key={it.name} className="border-t border-line align-top" data-tts={`item-${i}`}>
                <th scope="row" className="p-3 font-bold text-primary">{it.name}</th>
                <td className="p-3">{it.summary}</td>
                <td className="p-3">{it.analogy}</td>
                <td className="p-3">{it.example}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mb-3 text-small text-muted">표가 잘리면 옆으로 밀어서 보세요.</p>

      <Section title="공통점" tts="common"><p>{m.common}</p></Section>
      <Section title="핵심 차이" tts="diff"><p>{m.difference}</p></Section>
      <Section title="관련 용어"><RelatedLinks refs={m.relatedConceptIds.map((x) => `concept:${x}`)} /></Section>
      <p className="text-small text-muted">최종 확인일 {formatDate(m.lastVerifiedAt)}</p>
    </article>
  );
}
