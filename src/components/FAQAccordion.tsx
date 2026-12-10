import { ChevronDown, MessageCircleQuestion } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Faq } from '../types/content';
import { formatDate } from '../utils/clipboard';
import AudioPlayer from './AudioPlayer';
import { BookmarkButton, RelatedLinks } from './ui';

export default function FAQAccordion({ faqs, initialOpenId }: { faqs: Faq[]; initialOpenId?: string }) {
  const [open, setOpen] = useState<string | null>(initialOpenId ?? null);

  useEffect(() => {
    if (!initialOpenId) return;
    setOpen(initialOpenId);
    document.getElementById(initialOpenId)?.scrollIntoView({ block: 'start' });
  }, [initialOpenId]);

  return (
    <ul className="card divide-y divide-line overflow-hidden p-0">
      {faqs.map((f) => {
        const isOpen = open === f.id;
        const paragraphs = f.answer.split(/\n\n+/);
        return (
          <li key={f.id} id={f.id} className="scroll-mt-20">
            <h3>
              <button
                type="button"
                className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-5 py-4 text-left font-bold transition-colors active:bg-fill"
                aria-expanded={isOpen}
                aria-controls={`${f.id}-panel`}
                onClick={() => setOpen(isOpen ? null : f.id)}
              >
                <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-small font-extrabold text-primary">Q</span>
                <span className="flex-1">{f.question}</span>
                <ChevronDown className={`shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
              </button>
            </h3>
            {isOpen && (
              <div id={`${f.id}-panel`} className="bg-fill/50 px-5 pb-5 pt-3">
                <span className="badge mb-2">{f.category}</span>
                <div className="space-y-3">
                  {paragraphs.map((p, i) => (
                    <p key={i} data-tts={`${f.id}-${i}`} className="whitespace-pre-line">{p}</p>
                  ))}
                </div>
                {f.relatedContentIds.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-2 text-sub font-semibold text-muted">관련 콘텐츠</p>
                    <RelatedLinks refs={f.relatedContentIds} />
                  </div>
                )}
                {f.sourceUrls.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {f.sourceUrls.map((s) => (
                      <li key={s}><a className="link break-all text-small" href={s} target="_blank" rel="noopener noreferrer">{s}</a></li>
                    ))}
                  </ul>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <AudioPlayer compact id={`faq-${f.id}`} segments={[{ text: f.question }, ...paragraphs.map((p, i) => ({ key: `${f.id}-${i}`, text: p }))]} />
                  <BookmarkButton type="faq" id={f.id} title={f.question} />
                  <Link className="btn btn-ghost" to={`/qna/new?${new URLSearchParams({ refTitle: f.question, category: '기타' })}`}>
                    <MessageCircleQuestion size={18} aria-hidden />
                    더 질문하기
                  </Link>
                </div>
                {f.lastVerifiedAt && <p className="mt-3 text-small text-muted">최종 확인일 {formatDate(f.lastVerifiedAt)}</p>}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
