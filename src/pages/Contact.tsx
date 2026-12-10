import { Globe, Mail, MessageCircleQuestion } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bullets, CopyButton, ExtLink, PageHeader, Section } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { mailtoHref } from '../utils/clipboard';

export default function Contact() {
  const { brand } = useContent();
  return (
    <>
      <PageHeader title="메티스랩과 함께 AI 역량을 높여 보세요." description="메티스랩은 공공기관, 기업, 소상공인 등 다양한 교육 대상을 위한 AI 활용 교육과 맞춤형 교육 프로그램을 지원합니다." />
      <Section title="교육 분야"><Bullets items={brand.educationFields} /></Section>
      <section className="card mb-3" aria-labelledby="contact-how">
        <h2 id="contact-how" className="h-section mb-3">문의하기</h2>
        <div className="space-y-2">
          <ExtLink href={brand.websiteUrl} className="btn btn-primary btn-lg"><Globe size={20} aria-hidden />공식 홈페이지 방문</ExtLink>
          <a href={mailtoHref(brand.contactEmail, brand.emailSubject, brand.emailBody)} className="btn btn-outline btn-lg"><Mail size={20} aria-hidden />이메일로 교육 문의</a>
          <CopyButton text={brand.contactEmail} label="이메일 주소 복사" className="btn btn-outline btn-lg" doneLabel="이메일 주소를 복사했어요" />
          <Link to="/qna/new?category=교육 및 강의 문의" className="btn btn-ghost btn-lg"><MessageCircleQuestion size={20} aria-hidden />Q&amp;A 질문하기</Link>
        </div>
        <dl className="mt-4 space-y-1 text-sub">
          <div className="flex flex-wrap gap-x-2"><dt className="text-muted">홈페이지</dt><dd className="select-text break-all font-semibold">{brand.websiteUrl}</dd></div>
          <div className="flex flex-wrap gap-x-2"><dt className="text-muted">이메일</dt><dd className="select-text break-all font-semibold">{brand.contactEmail}</dd></div>
        </dl>
      </section>
      <Section title="이메일 문의는 이렇게 진행돼요">
        <Bullets ordered items={[
          '‘이메일로 교육 문의’를 누르면 기기의 이메일 앱이 열려요.',
          '받는 사람, 제목, 문의 양식이 미리 채워져 있어요.',
          '내용을 확인하고 채운 뒤, 직접 ‘보내기’를 눌러 주세요. 앱이 대신 보내지 않아요.',
          '이메일 앱이 열리지 않으면 ‘이메일 주소 복사’를 눌러 사용하시는 메일에 붙여 넣어 주세요.',
        ]} />
        <details className="mt-3">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">문의 양식 미리 보기</summary>
          <p className="mb-1 text-sub font-bold">제목: {brand.emailSubject}</p>
          <pre className="select-text whitespace-pre-wrap rounded-xl bg-bg p-3 font-sans text-sub">{brand.emailBody}</pre>
          <div className="mt-2"><CopyButton text={`${brand.emailSubject}\n\n${brand.emailBody}`} label="양식 복사" className="btn btn-ghost" doneLabel="문의 양식을 복사했어요" /></div>
        </details>
      </Section>
      <p className="text-small text-muted">홈페이지로 이동하면 해당 사이트의 이용약관과 개인정보 처리방침이 적용돼요.</p>
    </>
  );
}
