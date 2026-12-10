import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ToolMark } from '../components/icons';
import { Link } from 'react-router-dom';
import { Chips, Empty, PageHeader } from '../components/ui';
import { contentPath, useContent } from '../hooks/useContent';
import { normalize } from '../utils/search';

export default function Tools() {
  const c = useContent();
  const [params, setParams] = useSearchParams();
  const purpose = params.get('purpose') ?? 'all';
  const [q, setQ] = useState('');

  const list = useMemo(() => {
    const nq = normalize(q);
    return c.tools
      .filter((t) => purpose === 'all' || t.purposes.includes(purpose as never))
      .filter((t) => !nq || [t.name, ...t.aliases, t.category].some((s) => normalize(s).includes(nq)))
      .sort((a, b) => a.name.localeCompare(b.name, 'ko')); // 가나다순
  }, [c.tools, purpose, q]);

  const current = c.categories.purposes.find((p) => p.id === purpose);

  return (
    <>
      <PageHeader title="AI 도구" description={current ? `‘${current.title}’에 쓰기 좋은 도구예요.` : '하고 싶은 일에 맞는 AI 도구를 찾아보세요.'} />
      <label className="sr-only" htmlFor="tool-q">도구 이름 검색</label>
      <input id="tool-q" type="search" className="field mb-3 rounded-full px-5" placeholder="도구 이름으로 찾기 (예: 제미나이)" value={q} onChange={(e) => setQ(e.target.value)} />
      <Chips
        label="목적별 필터"
        value={purpose}
        onChange={(v) => setParams(v === 'all' ? {} : { purpose: v }, { replace: true })}
        options={[{ value: 'all', label: '전체' }, ...c.categories.purposes.map((p) => ({ value: p.id as string, label: p.title }))]}
      />
      <p className="mb-3 text-sub font-semibold text-muted" aria-live="polite">도구 {list.length}개</p>
      {list.length === 0 ? (
        <Empty title="조건에 맞는 도구가 없어요">
          <button className="btn btn-outline" onClick={() => { setQ(''); setParams({}, { replace: true }); }}>전체 도구 보기</button>
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {list.map((t) => (
            <li key={t.id}>
              <Link to={contentPath('tool', t.id)} className="card pressable flex h-full flex-col gap-3 p-4">
                <ToolMark name={t.name} id={t.id} />
                <span className="font-extrabold leading-snug">{t.name}</span>
                <span className="line-clamp-3 text-small text-muted">{t.definition}</span>
                <span className="mt-auto self-start rounded-full bg-fill px-2.5 py-0.5 text-small font-bold text-muted">{t.category}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
