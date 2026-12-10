import { useCallback, useEffect, useState } from 'react';
import { Empty, Notice } from '../components/ui';
import { useContent } from '../hooks/useContent';
import { deleteFaq, listAllFaqs, upsertFaqs } from '../services/admin';
import { errorMessage } from '../services/supabase';
import type { FaqRow } from '../types/qna';

const STATUS: Record<FaqRow['publish_status'], string> = { draft: '초안', review: '검수 중', published: '공개', recheck: '재검토', hidden: '숨김' };
const today = () => new Date().toISOString().slice(0, 10);

export default function FAQManager() {
  const c = useContent();
  const [rows, setRows] = useState<FaqRow[] | null>(null);
  const [editing, setEditing] = useState<FaqRow | null>(null);
  const [message, setMessage] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () => listAllFaqs().then(setRows).catch((e) => setMessage({ kind: 'bad', text: errorMessage(e) })),
    [],
  );
  useEffect(() => { void load(); }, [load]);

  const run = async (fn: () => Promise<void>, okText: string) => {
    setBusy(true);
    setMessage(null);
    try {
      await fn();
      await load();
      setMessage({ kind: 'ok', text: okText });
      return true;
    } catch (e) {
      setMessage({ kind: 'bad', text: errorMessage(e) });
      return false;
    } finally {
      setBusy(false);
    }
  };

  // 앱에 들어 있는 기본 FAQ(public/data/faq.json)를 DB로 가져옵니다.
  const importDefaults = () => {
    if (!window.confirm(`기본 FAQ ${c.faqs.length}개를 DB에 가져올까요? 같은 번호(id)의 FAQ는 기본 내용으로 덮어씁니다.`)) return;
    void run(() => upsertFaqs(c.faqs.map((f) => ({
      id: f.id, category: f.category, question: f.question, answer: f.answer, related_content_ids: f.relatedContentIds,
      source_urls: f.sourceUrls, display_order: f.displayOrder, last_verified_at: f.lastVerifiedAt || null, publish_status: 'published',
    }))), '기본 FAQ를 가져왔습니다.');
  };

  const startNew = () => setEditing({
    id: `faq-${Date.now().toString(36)}`, category: c.categories.faqCategories[0], question: '', answer: '',
    related_content_ids: [], source_urls: [], display_order: (rows?.length ?? 0) + 1, last_verified_at: today(), publish_status: 'draft',
  });

  const save = async () => {
    if (!editing) return;
    if (!editing.question.trim() || !editing.answer.trim()) return setMessage({ kind: 'bad', text: '질문과 답변을 모두 적어 주세요.' });
    const ok = await run(() => upsertFaqs([{ ...editing, question: editing.question.trim(), answer: editing.answer.trim() }]), 'FAQ를 저장했습니다.');
    if (ok) setEditing(null);
  };

  const patch = (p: Partial<FaqRow>) => setEditing((prev) => (prev ? { ...prev, ...p } : prev));

  return (
    <>
      <h1 className="h-page mb-1">FAQ 관리</h1>
      <p className="mb-3 text-sub text-muted">DB에 공개 FAQ가 1개 이상 있으면 교육생 화면은 DB의 FAQ를 보여 줍니다. 비어 있으면 앱에 들어 있는 기본 FAQ를 보여 줍니다.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        <button className="btn btn-primary" onClick={startNew} disabled={busy}>새 FAQ 등록</button>
        <button className="btn btn-ghost" onClick={importDefaults} disabled={busy}>기본 FAQ {c.faqs.length}개 가져오기</button>
      </div>
      {message && <Notice kind={message.kind}>{message.text}</Notice>}

      {editing && (
        <div className="card mb-4 space-y-3 border-2 border-primary">
          <h2 className="h-section">FAQ 편집</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="text-sub font-semibold">카테고리
              <select className="field mt-1" value={editing.category} onChange={(e) => patch({ category: e.target.value })}>
                {c.categories.faqCategories.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <label className="text-sub font-semibold">표시 순서
              <input type="number" className="field mt-1" value={editing.display_order} onChange={(e) => patch({ display_order: Number(e.target.value) || 0 })} />
            </label>
            <label className="text-sub font-semibold">상태
              <select className="field mt-1" value={editing.publish_status} onChange={(e) => patch({ publish_status: e.target.value as FaqRow['publish_status'] })}>
                {Object.entries(STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-sub font-semibold">질문
            <input className="field mt-1" maxLength={200} value={editing.question} onChange={(e) => patch({ question: e.target.value })} />
          </label>
          <label className="block text-sub font-semibold">답변 <span className="font-normal text-muted">(문단은 빈 줄로 구분)</span>
            <textarea rows={8} className="field mt-1" maxLength={5000} value={editing.answer} onChange={(e) => patch({ answer: e.target.value })} />
          </label>
          <label className="block text-sub font-semibold">관련 콘텐츠 <span className="font-normal text-muted">(쉼표로 구분. 예: tool:chatgpt, concept:mcp, mission:m01)</span>
            <input className="field mt-1" value={editing.related_content_ids.join(', ')}
              onChange={(e) => patch({ related_content_ids: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} />
          </label>
          <label className="block text-sub font-semibold">공식 출처 링크 <span className="font-normal text-muted">(한 줄에 하나)</span>
            <textarea rows={2} className="field mt-1" value={editing.source_urls.join('\n')}
              onChange={(e) => patch({ source_urls: e.target.value.split(/\s+/).filter(Boolean) })} />
          </label>
          <label className="block text-sub font-semibold">최종 확인일
            <input type="date" className="field mt-1" value={editing.last_verified_at ?? ''} onChange={(e) => patch({ last_verified_at: e.target.value || null })} />
          </label>
          <div className="grid gap-2 sm:grid-cols-2">
            <button className="btn btn-ghost btn-lg" onClick={() => setEditing(null)} disabled={busy}>취소</button>
            <button className="btn btn-primary btn-lg" onClick={() => void save()} disabled={busy}>저장</button>
          </div>
        </div>
      )}

      {!rows && <p role="status" className="text-muted">불러오고 있습니다…</p>}
      {rows && rows.length === 0 && (
        <Empty title="DB에 등록된 FAQ가 없습니다">
          <p className="text-sub text-muted">‘기본 FAQ 가져오기’를 누르면 초기 FAQ를 DB에 넣고 여기서 수정할 수 있습니다.</p>
        </Empty>
      )}
      <ul className="space-y-2">
        {rows?.map((r) => (
          <li key={r.id} className="card flex flex-wrap items-center gap-2">
            <span className="min-w-0 flex-1">
              <span className="mb-1 flex flex-wrap gap-1.5 text-small font-semibold">
                <span className="badge">{r.display_order}</span>
                <span className="badge">{r.category}</span>
                <span className={`rounded-full px-2.5 py-0.5 ${r.publish_status === 'published' ? 'bg-ok-soft text-ok' : 'bg-line'}`}>{STATUS[r.publish_status]}</span>
              </span>
              <span className="block font-bold">{r.question}</span>
            </span>
            <button className="btn btn-ghost" onClick={() => { setEditing(r); window.scrollTo({ top: 0 }); }} disabled={busy}>수정</button>
            <button className="btn border-2 border-bad bg-surface text-bad" disabled={busy}
              onClick={() => { if (window.confirm('이 FAQ를 삭제할까요? 되돌릴 수 없습니다. (잠시 내리려면 상태를 ‘숨김’으로 바꾸세요.)')) void run(() => deleteFaq(r.id), 'FAQ를 삭제했습니다.'); }}>삭제</button>
          </li>
        ))}
      </ul>
    </>
  );
}
