import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import FAQAccordion from '../components/FAQAccordion';
import { Chips, Empty, PageHeader } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { useFaqs } from '../hooks/useFaqs';
import { normalize } from '../utils/search';

export default function FAQ() {
  const c = useContent();
  const faqs = useFaqs();
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const cat = params.get('cat') ?? 'all';
  const [q, setQ] = useState('');
  const nq = normalize(q);
  const openId = hash ? decodeURIComponent(hash.slice(1)) : undefined;

  const list = faqs
    .filter((f) => cat === 'all' || f.category === cat)
    .filter((f) => !nq || normalize(f.question + f.answer).includes(nq));
  const cats = c.categories.faqCategories.filter((x) => faqs.some((f) => f.category === x));

  return (
    <>
      <PageHeader title="자주 묻는 질문" description="질문을 누르면 답변이 펼쳐져요." />
      <label className="sr-only" htmlFor="faq-q">질문과 답변 검색</label>
      <input id="faq-q" type="search" className="field mb-3" placeholder="질문과 답변에서 찾기" value={q} onChange={(e) => setQ(e.target.value)} />
      <Chips label="FAQ 카테고리" value={cat} onChange={(v) => setParams(v === 'all' ? {} : { cat: v }, { replace: true })}
        options={[{ value: 'all', label: '전체' }, ...cats.map((x) => ({ value: x, label: x }))]} />
      {list.length === 0 ? (
        <Empty title="찾는 질문이 없어요"><Link to="/qna/new" className="btn btn-primary btn-lg">직접 질문하기</Link></Empty>
      ) : <FAQAccordion faqs={list} initialOpenId={openId} />}
      <div className="mt-4"><Link to="/qna/new" className="btn btn-outline btn-lg">원하는 답이 없나요? 질문하기</Link></div>
    </>
  );
}
