import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import { Chips, Empty, PageHeader, RowLink } from '../components/ui';
import { contentPath, TYPE_LABEL, useContent, type ContentType } from '../hooks/useContent';
import { buildIndex, search, type SearchDoc } from '../utils/search';

type Filter = 'all' | 'tool' | 'feature' | 'concept' | 'mission' | 'qna';
const SUGGEST = ['ChatGPT', 'MCP', '보고서', '심층리서치', '바이브코딩', '요약'];

export default function Search() {
  const c = useContent();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [filter, setFilter] = useState<Filter>('all');
  const [qnaDocs, setQnaDocs] = useState<SearchDoc[]>([]);

  // 공개 승인된 Q&A만 검색 대상에 넣습니다(서버 함수가 승인된 것만 돌려줍니다).
  useEffect(() => {
    if (!import.meta.env.VITE_SUPABASE_URL || !navigator.onLine) return;
    // 서버 연결 코드는 필요할 때만 불러옵니다.
    import('../services/qna')
      .then((m) => m.listPublicQuestions())
      .then((list) => setQnaDocs(list.map((x) => ({
        type: 'qna' as ContentType, id: x.id, title: x.title, subtitle: x.excerpt, path: contentPath('qna', x.id),
        aliases: [], tags: [x.category, x.tool_id ?? ''], body: `${x.excerpt} ${x.answer_content ?? ''}`,
      }))))
      .catch(() => setQnaDocs([]));
  }, []);

  const index = useMemo(() => [...buildIndex(c), ...qnaDocs], [c, qnaDocs]);
  const hits = useMemo(() => search(index, q), [index, q]);
  // 'Q&A' 필터에는 FAQ와 공개 질문을 함께 보여 줍니다.
  const inFilter = (t: ContentType) => filter === 'all' || (filter === 'qna' ? t === 'qna' || t === 'faq' : t === filter);
  const shown = hits.filter((h) => inFilter(h.type));
  const count = (f: Filter) => hits.filter((h) => f === 'all' || (f === 'qna' ? h.type === 'qna' || h.type === 'faq' : h.type === f)).length;

  return (
    <>
      <PageHeader title="통합 검색" />
      <div className="mb-3">
        <SearchBar initial={q} onSearch={(v) => setParams(v ? { q: v } : {}, { replace: true })} />
      </div>
      {!q ? (
        <section aria-label="추천 검색어">
          <p className="mb-2 text-muted">한글, 영어, 줄임말로 찾을 수 있어요. 이런 검색어는 어떠세요?</p>
          <ul className="flex flex-wrap gap-2">
            {SUGGEST.map((s) => <li key={s}><button className="chip" onClick={() => setParams({ q: s })}>{s}</button></li>)}
          </ul>
        </section>
      ) : (
        <>
          <Chips
            label="검색 결과 필터"
            value={filter}
            onChange={setFilter}
            options={(['all', 'tool', 'feature', 'concept', 'mission', 'qna'] as Filter[]).map((f) => ({
              value: f, label: `${f === 'all' ? '전체' : TYPE_LABEL[f as ContentType]} ${count(f)}`,
            }))}
          />
          <p className="mb-2 text-sub text-muted" role="status" aria-live="polite">‘{q}’ 검색 결과 {shown.length}개</p>
          {shown.length === 0 ? (
            <Empty title="검색 결과가 없어요">
              <p className="text-sub text-muted">다른 말로 검색하거나, 아래에서 찾아보세요.</p>
              <ul className="flex flex-wrap justify-center gap-2">
                {SUGGEST.slice(0, 4).map((s) => <li key={s}><button className="chip" onClick={() => setParams({ q: s })}>{s}</button></li>)}
              </ul>
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/tools" className="btn btn-ghost">도구 보기</Link>
                <Link to="/concepts" className="btn btn-ghost">용어 보기</Link>
                <Link to="/missions" className="btn btn-ghost">실습 보기</Link>
              </div>
              <Link to={`/qna/new?${new URLSearchParams({ refTitle: q })}`} className="btn btn-primary btn-lg">‘{q}’ 질문하기</Link>
            </Empty>
          ) : (
            <ul className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
              {shown.map((h) => (
                <li key={`${h.type}:${h.id}`}>
                  <RowLink to={h.path} title={h.title} description={h.subtitle} badge={<span className="badge">{TYPE_LABEL[h.type]}</span>} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
