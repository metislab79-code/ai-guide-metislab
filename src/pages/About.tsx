import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ContactCard from '../components/ContactCard';
import { Bullets, PageHeader, Section } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { formatDate } from '../utils/clipboard';

export default function About() {
  const { brand, metadata } = useContent();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' });
  }, [hash]);

  return (
    <>
      <PageHeader title="메티스랩 소개" description={`${brand.productName} by ${brand.brandName} · ${brand.tagline}`} />
      <Section title="AI GUIDE는 이런 앱이에요">
        <p>AI를 처음 배우는 분이 여러 생성형 AI 도구의 사용법, 핵심 기능, 전문 용어를 쉽게 이해하고 직접 실습하며, 궁금한 점을 질문할 수 있는 학습 가이드예요.</p>
        <p className="mt-2">가입이나 설치 없이 QR코드나 주소로 접속할 수 있어요. 강의 중에는 실습 교재로, 강의가 끝난 뒤에는 복습 자료로 써 보세요.</p>
      </Section>
      <ContactCard full />

      <div id="privacy" className="scroll-mt-20">
        <Section title="개인정보 처리 안내">
          <Bullets items={[
            '회원가입과 로그인이 없어요. 이름, 이메일, 전화번호를 요구하지 않아요.',
            '북마크, 실습·퀴즈 기록, 설정은 이 기기의 브라우저에만 저장되고 외부로 보내지 않아요.',
            '방문 기록을 추적하거나 분석하는 기능, 위치정보 수집 기능을 사용하지 않아요.',
            '질문을 등록하면 질문 분류, 관련 도구, 닉네임(선택), 제목, 내용이 답변을 위해 서버에 저장돼요.',
            '같은 질문을 반복해서 올리는 것을 막기 위해 접속 정보를 알아볼 수 없게 바꾼 값(해시)을 잠시 사용하며, 원래 접속 주소는 저장하지 않아요.',
            '질문에는 개인정보나 기관 내부 정보를 쓰지 말아 주세요. 그런 내용이 있으면 공개하지 않고 관리자가 따로 처리해요.',
            '공개로 등록한 질문도 관리자가 확인한 뒤에만 공개돼요. 비공개 질문은 질문 번호와 보안 코드가 있어야만 볼 수 있어요.',
            `질문 삭제를 원하면 질문 번호를 적어 ${brand.contactEmail} 로 요청해 주세요.`,
            '질문과 답변의 보관 기간은 운영 정책이 확정되면 이곳에 안내할게요.',
          ]} />
        </Section>
      </div>

      <div id="terms" className="scroll-mt-20">
        <Section title="이용 안내">
          <Bullets items={[
            'AI 서비스의 이름, 기능, 메뉴는 자주 바뀌어요. 각 페이지의 ‘최종 확인일’을 함께 확인해 주세요.',
            '‘확인 필요’로 표시된 내용은 공식 자료에서 아직 확인하지 못한 내용이에요.',
            'AI의 답변은 틀릴 수 있어요. 중요한 내용은 반드시 출처를 확인해 주세요.',
            '외부 AI 서비스나 메티스랩 홈페이지로 이동하면 해당 서비스의 이용약관과 개인정보 처리방침이 따로 적용돼요.',
            '요금은 이 앱에 적지 않아요. 각 서비스의 공식 요금제 안내를 확인해 주세요.',
            '질문에 대한 답변 시간은 운영 상황에 따라 달라질 수 있어요.',
          ]} />
          <ul className="mt-3 space-y-1 text-sub text-muted">
            {metadata.notes.map((n) => <li key={n}>· {n}</li>)}
          </ul>
        </Section>
      </div>
      <p className="text-small text-muted">콘텐츠 최종 업데이트 {formatDate(metadata.lastUpdatedAt)} · 버전 {metadata.contentVersion} · Copyright © 2026 {brand.brandName}</p>
    </>
  );
}
