import { Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SearchBar({ initial = '', placeholder = 'AI 도구, 기능, 용어를 검색해 보세요.', onSearch }: { initial?: string; placeholder?: string; onSearch?: (q: string) => void }) {
  const [q, setQ] = useState(initial);
  const navigate = useNavigate();
  // 바깥에서 검색어가 바뀌면(추천 검색어 선택 등) 입력창에도 반영합니다.
  useEffect(() => { setQ((cur) => (cur.trim() === initial ? cur : initial)); }, [initial]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    if (onSearch) onSearch(v);
    else if (v) navigate(`/search?q=${encodeURIComponent(v)}`);
  };
  return (
    <form role="search" onSubmit={submit} className="relative flex items-center">
      <label className="sr-only" htmlFor="search-input">검색어</label>
      <input
        id="search-input"
        type="search"
        enterKeyHint="search"
        className="field min-h-14 rounded-full pl-5 pr-16"
        placeholder={placeholder}
        value={q}
        onChange={(e) => { setQ(e.target.value); onSearch?.(e.target.value.trim()); }}
      />
      <button type="submit" className="btn btn-primary absolute right-1.5 min-h-11 w-11 rounded-full px-0 shadow-none" aria-label="검색">
        <Search size={20} aria-hidden />
      </button>
    </form>
  );
}
