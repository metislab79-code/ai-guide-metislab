import { ChevronRight, KeyRound, ListChecks, PenLine } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import BackendNotice from '../components/BackendNotice';
import ContactCard from '../components/ContactCard';
import FAQAccordion from '../components/FAQAccordion';
import SearchBar from '../components/SearchBar';
import { Empty, PageHeader } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { useFaqs } from '../hooks/useFaqs';
import { normalize } from '../utils/search';

export default function QnA() {
  const c = useContent();
  const faqs = useFaqs();
  const [q, setQ] = useState('');
  const nq = normalize(q);
  const found = nq ? faqs.filter((f) => normalize(f.question + f.answer + f.category).includes(nq)) : [];

  return (
    <>
      <PageHeader title="무엇이 궁금하세요?" description="자주 묻는 질문을 먼저 찾아보고, 없으면 질문을 남겨 주세요." />
      <BackendNotice />
      <div className="mb-4"><SearchBar placeholder="질문을 검색해 보세요. (예: 복사, 무료)" onSearch={setQ} /></div>

      {nq ? (
        <section className="mb-5" aria-live="polite">
          <h2 className="h-section mb-2">자주 묻는 질문에서 {found.length}개 찾았어요</h2>
          {found.length > 0 ? <FAQAccordion faqs={found} /> : (
            <Empty title="알맞은 답을 찾지 못했어요">
              <Link to={`/qna/new?${new URLSearchParams({ refTitle: q })}`} className="btn btn-primary btn-lg">직접 질문하기</Link>
              <Link to={`/search?q=${encodeURIComponent(q)}`} className="btn btn-ghost btn-lg">전체 콘텐츠에서 검색</Link>
            </Empty>
          )}
        </section>
      ) : (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <Link to="/qna/new" className="pressable col-span-2 flex items-center gap-4 rounded-3xl bg-primary p-5 text-on-primary shadow-[0_10px_24px_-10px_var(--c-primary)]">
              <span aria-hidden className="tile h-12 w-12 bg-white/20"><PenLine size={24} /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-section font-extrabold">질문하기</span>
                <span className="block text-sub opacity-90">강사에게 궁금한 점을 남겨요</span>
              </span>
              <ChevronRight aria-hidden />
            </Link>
            <Link to="/qna/my" className="card pressable flex flex-col gap-3 p-4">
              <span aria-hidden className="tile tone-amber tone-soft h-11 w-11"><KeyRound size={22} /></span>
              <span className="font-extrabold leading-tight">나의 질문 확인</span>
            </Link>
            <Link to="/qna/questions" className="card pressable flex flex-col gap-3 p-4">
              <span aria-hidden className="tile tone-teal tone-soft h-11 w-11"><ListChecks size={22} /></span>
              <span className="font-extrabold leading-tight">공개 질문과 답변</span>
            </Link>
          </div>

          <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-8">
          <section className="mb-5" aria-labelledby="qna-faq">
            <div className="mb-2 flex items-center justify-between">
              <h2 id="qna-faq" className="h-section">자주 묻는 질문</h2>
              <Link to="/qna/faq" className="more-link">전체 {faqs.length}개<ChevronRight size={18} aria-hidden /></Link>
            </div>
            <FAQAccordion faqs={faqs.slice(0, 5)} />
          </section>

          <section className="mb-5" aria-labelledby="qna-cat">
            <h2 id="qna-cat" className="h-section mb-2">질문 카테고리</h2>
            <ul className="flex flex-wrap gap-2">
              {c.categories.faqCategories.map((cat) => (
                <li key={cat}><Link className="chip" to={`/qna/faq?cat=${encodeURIComponent(cat)}`}>{cat}</Link></li>
              ))}
            </ul>
          </section>
          </div>
        </>
      )}

      <ContactCard />
    </>
  );
}
