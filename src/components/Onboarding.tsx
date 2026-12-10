import { BookOpen, GraduationCap, MessageCircleQuestion, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const SLIDES = [
  { icon: Search, title: 'AI GUIDE에 오신 것을 환영해요', text: '처음 만나는 AI, 누구나 쉽게. 가입이나 설치 없이 바로 사용할 수 있어요. 하고 싶은 일을 고르면 알맞은 AI 도구를 알려 드려요.' },
  { icon: BookOpen, title: '어려운 말은 쉽게 풀어 드려요', text: 'AI 도구 사용법, 기능, 전문 용어를 쉬운 말과 비유로 설명해요. ‘듣기’ 버튼을 누르면 소리로도 들을 수 있어요.' },
  { icon: GraduationCap, title: '한 단계씩 따라 해 보세요', text: '실습에서는 프롬프트를 한 번에 복사해 바로 써 볼 수 있어요. 퀴즈와 북마크로 복습도 할 수 있어요.' },
  { icon: MessageCircleQuestion, title: '궁금하면 질문하세요', text: '아래 Q&A 탭에서 질문을 남기면 강사가 답해 드려요. 화면 위의 버튼으로 글자 크기와 화면 밝기를 바꿀 수 있어요.' },
];

/** 첫 방문 안내 */
export default function Onboarding({ onClose }: { onClose: () => void }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const s = SLIDES[i];
  const Icon = s.icon;
  const last = i === SLIDES.length - 1;

  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-3 backdrop-blur-sm sm:items-center">
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="onb-title" className="sheet-up w-full max-w-md overflow-hidden rounded-[32px] bg-surface p-6 pt-0 shadow-xl outline-none">
        <div aria-hidden className="brand-hero -mx-6 mb-5 flex h-36 items-center justify-center">
          <span key={i} className="pop-in flex h-20 w-20 items-center justify-center rounded-[26px] bg-white/90 text-[#0A7EA4] shadow-lg"><Icon size={40} /></span>
        </div>
        <h2 id="onb-title" className="h-page mb-2">{s.title}</h2>
        <p className="mb-4 text-muted" aria-live="polite">{s.text}</p>
        <p className="mb-4 text-small text-muted" aria-label={`${SLIDES.length}장 중 ${i + 1}번째`}>
          {SLIDES.map((_, k) => (
            <span key={k} aria-hidden className={`mr-1.5 inline-block h-2 rounded-full ${k === i ? 'w-7 bg-primary' : 'w-2 bg-line'}`} />
          ))}
        </p>
        <div className="flex gap-2">
          {!last && <button className="btn btn-ghost min-h-14 flex-1" onClick={onClose}>건너뛰기</button>}
          {i > 0 && last && <button className="btn btn-ghost min-h-14 flex-1" onClick={() => setI(i - 1)}>이전</button>}
          <button className="btn btn-primary min-h-14 flex-[2]" onClick={() => (last ? onClose() : setI(i + 1))}>{last ? '시작하기' : '다음'}</button>
        </div>
      </div>
    </div>
  );
}
