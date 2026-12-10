import { ChevronRight, Scale } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Chips, Empty, PageHeader } from '../components/ui';
import { contentPath, useContent } from '../hooks/useContent';
import { normalize } from '../utils/search';

export default function Concepts() {
  const c = useContent();
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? 'all';
  const [q, setQ] = useState('');

  const groups = useMemo(() => {
    const nq = normalize(q);
    return c.categories.conceptCategories
      .filter((g) => cat === 'all' || g.id === cat)
      .map((g) => ({
        ...g,
        items: c.concepts.filter((k) => k.category === g.id && (!nq || [k.title, k.englishName, ...k.aliases].some((s) => normalize(s).includes(nq)))),
      }))
      .filter((g) => g.items.length > 0);
  }, [c, cat, q]);

  return (
    <>
      <PageHeader title="AI 핵심 용어" description={`어려운 AI 용어 ${c.concepts.length}개를 쉬운 말과 비유로 풀었어요.`} />
      <label className="sr-only" htmlFor="concept-q">용어 검색</label>
      <input id="concept-q" type="search" className="field mb-3 rounded-full px-5" placeholder="용어로 찾기 (예: MCP, 엠씨피)" value={q} onChange={(e) => setQ(e.target.value)} />
      <Chips
        label="용어 분류"
        value={cat}
        onChange={(v) => setParams(v === 'all' ? {} : { cat: v }, { replace: true })}
        options={[{ value: 'all', label: '전체' }, ...c.categories.conceptCategories.map((g) => ({ value: g.id, label: g.title }))]}
      />

      {cat === 'all' && !q && (
        <section className="mb-5" aria-labelledby="cmp-list">
          <h2 id="cmp-list" className="h-section mb-3">헷갈리는 개념 비교</h2>
          <ul className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
            {c.comparisons.map((m, i) => (
              <li key={m.id} className="w-[62%] min-w-[200px] max-w-[260px] shrink-0 snap-start lg:w-auto lg:min-w-0 lg:max-w-none">
                <Link to={`/concepts/compare/${m.id}`} className={`pressable tone-${['violet', 'blue', 'teal', 'orange', 'pink'][i % 5]} tone-soft flex h-full min-h-28 flex-col justify-between gap-3 rounded-3xl p-4`}>
                  <Scale size={24} aria-hidden />
                  <span className="font-extrabold leading-snug">{m.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {groups.length === 0 && <Empty title="찾는 용어가 없어요"><Link to="/qna/new" className="btn btn-outline">이 용어 질문하기</Link></Empty>}
      {groups.map((g) => (
        <section key={g.id} className="mb-5" aria-labelledby={`cat-${g.id}`}>
          <h2 id={`cat-${g.id}`} className="h-section">{g.title} <span className="text-sub font-semibold text-muted">{g.items.length}개</span></h2>
          <p className="mb-3 text-sub text-muted">{g.description}</p>
          <ul className="card divide-y divide-line p-0 sm:grid sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3">
            {g.items.map((k) => (
              <li key={k.id}>
                <Link to={contentPath('concept', k.id)} className="flex h-full min-h-16 items-center gap-3 px-5 py-3.5 transition-colors active:bg-fill">
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold">{k.title}</span>
                      <span className="badge">{k.difficulty}</span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-sub text-muted">{k.definition}</span>
                  </span>
                  <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
