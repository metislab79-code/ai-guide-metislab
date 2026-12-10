import { useEffect, useState } from 'react';
import { Notice } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { answerOf, getAdminDisplayName, saveAnswer } from '../services/admin';
import { errorMessage } from '../services/supabase';
import type { AdminQuestion } from '../types/qna';

/** 답변 작성·수정·공개 */
export default function AnswerEditor({ question, onSaved }: { question: AdminQuestion; onSaved: () => void }) {
  const c = useContent();
  const existing = answerOf(question);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [author, setAuthor] = useState(existing?.author_display_name ?? '');
  const [sources, setSources] = useState((existing?.source_urls ?? []).join('\n'));
  const [related, setRelated] = useState<string[]>(existing?.related_content_ids ?? (question.related_content_id ? [question.related_content_id] : []));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);

  useEffect(() => {
    if (!existing?.author_display_name) getAdminDisplayName().then(setAuthor).catch(() => setAuthor('메티스랩 강사'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const options = [
    ...c.tools.map((t) => ({ ref: `tool:${t.id}`, label: `도구 · ${t.name}` })),
    ...c.features.map((f) => ({ ref: `feature:${f.id}`, label: `기능 · ${f.title}` })),
    ...c.concepts.map((k) => ({ ref: `concept:${k.id}`, label: `개념 · ${k.title}` })),
    ...c.missions.map((m) => ({ ref: `mission:${m.id}`, label: `실습 · ${m.title}` })),
  ];
  const labelOf = (r: string) => options.find((o) => o.ref === r)?.label ?? r;

  const save = async (publish: boolean) => {
    if (!content.trim()) return setMessage({ kind: 'bad', text: '답변 내용을 적어 주세요.' });
    const urls = sources.split(/\s+/).map((s) => s.trim()).filter(Boolean);
    if (urls.some((u) => !/^https:\/\//i.test(u))) return setMessage({ kind: 'bad', text: '도움말 링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.' });
    setBusy(true);
    setMessage(null);
    try {
      await saveAnswer(question.id, {
        title: title.trim(), content: content.trim(), author_display_name: author.trim() || '메티스랩 강사',
        source_urls: urls, related_content_ids: related, publish_status: publish ? 'published' : 'draft',
      });
      setMessage({ kind: 'ok', text: publish ? '답변을 공개했습니다. 질문자가 ‘나의 질문’에서 볼 수 있습니다.' : '임시 저장했습니다. 아직 질문자에게 보이지 않습니다.' });
      onSaved();
    } catch (e) {
      setMessage({ kind: 'bad', text: errorMessage(e) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <h3 className="h-section">답변 {existing ? (existing.publish_status === 'published' ? '(공개됨)' : '(임시 저장)') : '작성'}</h3>
      <div>
        <label className="label" htmlFor="an-title">답변 제목</label>
        <input id="an-title" className="field" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="label" htmlFor="an-content">답변 내용</label>
        <textarea id="an-content" rows={9} className="field" maxLength={5000} value={content} onChange={(e) => setContent(e.target.value)} aria-describedby="an-help" />
        <p id="an-help" className="mt-1 text-small text-muted">문단은 빈 줄로 나눠 주세요. 글자 그대로 표시되며 HTML은 적용되지 않습니다. ({content.length} / 5,000자)</p>
      </div>
      <div>
        <label className="label" htmlFor="an-src">관련 공식 도움말 링크 <span className="font-normal text-muted">(한 줄에 하나)</span></label>
        <textarea id="an-src" rows={2} className="field" value={sources} onChange={(e) => setSources(e.target.value)} placeholder="https://" />
      </div>
      <div>
        <label className="label" htmlFor="an-rel">관련 AI 콘텐츠 연결 <span className="font-normal text-muted">(도구·개념·실습)</span></label>
        <select id="an-rel" className="field" value="" onChange={(e) => { if (e.target.value && !related.includes(e.target.value)) setRelated([...related, e.target.value]); }}>
          <option value="">추가할 콘텐츠를 고르세요</option>
          {options.map((o) => <option key={o.ref} value={o.ref}>{o.label}</option>)}
        </select>
        {related.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {related.map((r) => (
              <li key={r}>
                <button type="button" className="chip" onClick={() => setRelated(related.filter((x) => x !== r))} aria-label={`${labelOf(r)} 연결 해제`}>
                  {labelOf(r)} ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <label className="label" htmlFor="an-author">답변 작성자 표시명</label>
        <input id="an-author" className="field" maxLength={30} value={author} onChange={(e) => setAuthor(e.target.value)} />
      </div>
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="btn btn-ghost btn-lg" disabled={busy} onClick={() => save(false)}>임시 저장 (비공개)</button>
        <button type="button" className="btn btn-primary btn-lg" disabled={busy} onClick={() => save(true)}>{existing?.publish_status === 'published' ? '수정 내용 공개' : '답변 공개'}</button>
      </div>
    </div>
  );
}
