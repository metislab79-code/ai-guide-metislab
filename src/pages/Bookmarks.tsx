import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chips, Empty, PageHeader } from '../components/ui';
import { useBookmarks } from '../hooks/useBookmarks';
import { contentPath, TYPE_LABEL, type ContentType } from '../hooks/useContent';
import { formatDate } from '../utils/clipboard';

type Filter = 'all' | ContentType;

export default function Bookmarks() {
  const { list, remove } = useBookmarks();
  const [filter, setFilter] = useState<Filter>('all');
  const shown = list.filter((b) => filter === 'all' || b.type === filter); // 최근 저장순

  return (
    <>
      <PageHeader title="나의 북마크" description="저장한 내용은 이 기기에만 보관돼요." />
      {list.length === 0 ? (
        <Empty title="아직 저장한 내용이 없어요">
          <p className="text-sub text-muted">도구, 용어, 실습 화면에서 ‘북마크’ 버튼을 눌러 보세요.</p>
          <Link to="/tools" className="btn btn-primary btn-lg">AI 도구 보러 가기</Link>
        </Empty>
      ) : (
        <>
          <Chips
            label="유형별 필터"
            value={filter}
            onChange={setFilter}
            options={[{ value: 'all' as Filter, label: `전체 ${list.length}` }, ...(Object.keys(TYPE_LABEL) as ContentType[]).map((t) => ({ value: t as Filter, label: TYPE_LABEL[t] }))]}
          />
          {shown.length === 0 ? <Empty title="이 유형으로 저장한 내용이 없어요" /> : (
            <ul className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
              {shown.map((b) => (
                <li key={`${b.type}:${b.id}`} className="card flex items-center gap-2 py-2 pr-2">
                  <Link to={contentPath(b.type, b.id)} className="flex min-h-14 min-w-0 flex-1 flex-col justify-center">
                    <span className="flex items-center gap-2"><span className="badge shrink-0">{TYPE_LABEL[b.type]}</span><span className="text-small text-muted">{formatDate(b.savedAt)} 저장</span></span>
                    <span className="mt-0.5 font-semibold">{b.title}</span>
                  </Link>
                  <button className="icon-btn text-muted" onClick={() => remove(b.type, b.id)} aria-label={`${b.title} 북마크 삭제`}><Trash2 size={20} aria-hidden /></button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
