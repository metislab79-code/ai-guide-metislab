import { Globe, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useContent } from '../hooks/useContent';
import { mailtoHref } from '../utils/clipboard';
import { CopyButton, ExtLink } from './ui';

/** 메티스랩 브랜드 영역: 홈페이지 연결, 교육 문의, 이메일 */
export default function ContactCard({ full }: { full?: boolean }) {
  const { brand } = useContent();
  return (
    <section className="card mb-3" aria-label="메티스랩 안내">
      <div className="logo-plate mb-3 inline-block shadow-card">
        <img src={`${import.meta.env.BASE_URL}brand/logo-full.png`} alt="메티스경영연구소 Metis Lab" width={948} height={396} className="h-auto w-44" />
      </div>
      <p className="mb-3 text-sub text-muted">{brand.services}</p>
      <div className={`grid gap-2 sm:grid-cols-2 ${full ? '' : 'lg:grid-cols-3'}`}>
        <ExtLink href={brand.websiteUrl} className="btn btn-primary btn-lg">
          <Globe size={20} aria-hidden />
          메티스랩 홈페이지
        </ExtLink>
        <Link to="/contact" className="btn btn-outline btn-lg">교육 및 강의 문의</Link>
        <a href={mailtoHref(brand.contactEmail, brand.emailSubject, brand.emailBody)} className="btn btn-outline btn-lg">
          <Mail size={20} aria-hidden />
          이메일 보내기
        </a>
        {full && <CopyButton text={brand.contactEmail} label="이메일 주소 복사" className="btn btn-ghost btn-lg" doneLabel="이메일 주소를 복사했어요" />}
      </div>
      <p className="mt-3 select-text break-all text-sub">
        <span className="text-muted">이메일 </span>
        <span className="font-semibold">{brand.contactEmail}</span>
      </p>
      <p className="mt-1 text-small text-muted">이메일 앱이 열리지 않으면 주소를 복사해서 사용해 주세요.</p>
    </section>
  );
}
