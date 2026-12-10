import { Link } from 'react-router-dom';
import { useContent } from '../hooks/useContent';
import { formatDate, mailtoHref } from '../utils/clipboard';

export default function Footer() {
  const { brand, metadata } = useContent();
  const linkCls = 'inline-flex min-h-11 items-center px-1 font-medium underline underline-offset-4';
  return (
    <footer className="mt-8 border-t border-line pt-4 text-sub text-muted">
      <nav aria-label="바닥글 메뉴" className="flex flex-wrap gap-x-4">
        <Link className={linkCls} to="/about">메티스랩 소개</Link>
        <a className={linkCls} href={brand.websiteUrl} target="_blank" rel="noopener noreferrer">공식 홈페이지<span className="sr-only"> (새 창)</span></a>
        <a className={linkCls} href={mailtoHref(brand.contactEmail, brand.emailSubject, brand.emailBody)}>이메일 문의</a>
        <Link className={linkCls} to="/about#privacy">개인정보 처리 안내</Link>
        <Link className={linkCls} to="/about#terms">이용 안내</Link>
      </nav>
      <p className="mt-2">콘텐츠 최종 업데이트 {formatDate(metadata.lastUpdatedAt)} · 버전 {metadata.contentVersion}</p>
      <p className="mt-1">Copyright © 2026 {brand.brandName}</p>
    </footer>
  );
}
