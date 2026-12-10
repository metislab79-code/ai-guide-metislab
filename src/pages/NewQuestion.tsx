import { CircleCheck, Send } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BackendNotice, { useQnaAvailable } from '../components/BackendNotice';
import { CopyButton, Notice, PageHeader, RelatedLinks } from '../components/ui';
import { useContent, useResolveRef } from '../hooks/useContent';
import { useStored } from '../hooks/useStored';
import { submitQuestion } from '../services/qna';
import { errorMessage, QnaError } from '../services/supabase';
import type { MyQuestionRef, NewQuestionInput } from '../types/qna';
import { LIMITS, TOOL_OPTION } from '../utils/qna';
import { KEYS, removeStore } from '../utils/storage';

type Draft = Omit<NewQuestionInput, 'consent'>;
const EMPTY: Draft = { category: '', tool: '', nickname: '', title: '', content: '', visibility: 'private' };
type Errors = Partial<Record<'category' | 'title' | 'content' | 'nickname' | 'consent', string>>;

export default function NewQuestion() {
  const c = useContent();
  const resolve = useResolveRef();
  const [params] = useSearchParams();
  const available = useQnaAvailable();
  const [draft, setDraft] = useStored<Draft>(KEYS.questionDraft, EMPTY);
  const [, setMine] = useStored<MyQuestionRef[]>(KEYS.myQuestions, []);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const [done, setDone] = useState<{ number: string; code: string } | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  // 콘텐츠별 질문 연결: 보고 있던 콘텐츠의 ID·제목·카테고리를 자동 입력합니다(수정 가능).
  const ref = params.get('ref') ?? '';
  const refTitle = params.get('refTitle') ?? '';
  const refCategory = params.get('category') ?? '';
  useEffect(() => {
    if (!ref && !refTitle && !refCategory) return;
    setDraft((prev) => {
      const [type, id] = ref.split(':');
      return {
        ...prev,
        category: c.categories.questionCategories.includes(refCategory) ? refCategory : prev.category,
        tool: type === 'tool' && TOOL_OPTION[id] ? TOOL_OPTION[id] : prev.tool,
        title: prev.title || (refTitle ? `${refTitle} 관련 질문` : ''),
        relatedContentId: ref && resolve(ref) ? ref : prev.relatedContentId,
        relatedContentTitle: ref && resolve(ref) ? resolve(ref)!.title : prev.relatedContentTitle,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, refTitle, refCategory]);

  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  const set = (patch: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const validate = (): Errors => {
    const e: Errors = {};
    if (!draft.category) e.category = '질문 카테고리를 골라 주세요.';
    if (!draft.title.trim()) e.title = '질문 제목을 적어 주세요.';
    else if (draft.title.length > LIMITS.title) e.title = `제목은 ${LIMITS.title}자까지 쓸 수 있어요.`;
    if (!draft.content.trim()) e.content = '질문 내용을 적어 주세요.';
    else if (draft.content.length > LIMITS.content) e.content = `내용은 ${LIMITS.content.toLocaleString()}자까지 쓸 수 있어요.`;
    if (draft.nickname.length > LIMITS.nickname) e.nickname = `닉네임은 ${LIMITS.nickname}자까지 쓸 수 있어요.`;
    if (!consent) e.consent = '개인정보 안내를 확인하고 체크해 주세요.';
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (sending) return; // 중복 등록 방지
    setFailure('');
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) {
      window.setTimeout(() => errorRef.current?.focus(), 0);
      return;
    }
    setSending(true);
    try {
      const res = await submitQuestion({ ...draft, title: draft.title.trim(), content: draft.content.trim(), nickname: draft.nickname.trim(), consent });
      setMine((prev) => [{ number: res.question_number, code: res.access_code, title: draft.title.trim(), createdAt: res.created_at }, ...prev]);
      removeStore(KEYS.questionDraft);
      setDone({ number: res.question_number, code: res.access_code });
    } catch (err) {
      if (err instanceof QnaError && err.code === 'invalid' && err.field) {
        setFailure('입력한 내용 중 서버에서 받아들이지 못한 항목이 있어요. 글자 수와 필수 항목을 다시 확인해 주세요.');
      } else setFailure(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  // ---------- 등록 완료 화면 ----------
  if (done) {
    return (
      <div className="card">
        <div className="mb-2 flex items-center gap-2 text-ok"><CircleCheck size={28} aria-hidden /></div>
        <h1 ref={doneRef} tabIndex={-1} className="h-page mb-2 outline-none">질문이 정상적으로 등록되었습니다.</h1>
        <p className="mb-4 text-muted">답변이 등록되면 ‘나의 질문 확인’에서 볼 수 있어요. 답변 시간은 운영 상황에 따라 달라질 수 있어요.</p>
        <dl className="mb-3 space-y-3 rounded-3xl bg-primary-soft p-5">
          <div><dt className="text-sub font-semibold">질문 번호</dt><dd className="select-text text-page font-extrabold tracking-wide">{done.number}</dd></div>
          <div><dt className="text-sub font-semibold">보안 코드 (비공개 조회용)</dt><dd className="select-text text-page font-extrabold tracking-widest">{done.code}</dd></div>
        </dl>
        <CopyButton text={`AI GUIDE 질문 번호: ${done.number}\n보안 코드: ${done.code}`} label="질문 번호와 보안 코드 복사" className="btn btn-primary btn-lg mb-3" doneLabel="질문 번호와 보안 코드를 복사했어요" />
        <Notice kind="warn">
          <p className="font-bold">보안 코드는 지금만 볼 수 있어요. 꼭 따로 보관해 주세요.</p>
          <p>이 기기에서는 ‘나의 질문’에 자동으로 저장돼요. 하지만 다른 기기에서 보거나, 브라우저 기록을 지운 뒤에는 질문 번호와 보안 코드가 있어야 조회할 수 있어요.</p>
        </Notice>
        <div className="grid gap-2 sm:grid-cols-2">
          <Link to="/qna/my" className="btn btn-outline btn-lg">나의 질문 확인</Link>
          <Link to="/qna" className="btn btn-ghost btn-lg">Q&amp;A 홈으로 이동</Link>
        </div>
      </div>
    );
  }

  const linked = draft.relatedContentId ? resolve(draft.relatedContentId) : null;
  const errorList = Object.values(errors);

  return (
    <>
      <PageHeader title="궁금한 내용을 질문해 주세요." description="AI 사용법, 기능, 용어, 실습 중 발생한 문제를 자유롭게 질문할 수 있습니다." />
      <BackendNotice />

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {errorList.length > 0 && (
          <div ref={errorRef} tabIndex={-1} role="alert" className="rounded-xl border border-bad bg-bad-soft p-3 text-bad outline-none">
            <p className="font-bold">확인이 필요한 항목이 {errorList.length}개 있어요.</p>
            <ul className="list-disc pl-5 text-sub">{errorList.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        )}

        {linked && (
          <div className="card">
            <p className="mb-2 text-sub font-semibold text-muted">이 콘텐츠에 대한 질문으로 연결돼요</p>
            <RelatedLinks refs={[draft.relatedContentId!]} />
            <button type="button" className="btn btn-ghost mt-2 text-sub" onClick={() => set({ relatedContentId: undefined, relatedContentTitle: undefined })}>연결 해제</button>
          </div>
        )}

        <div>
          <label className="label" htmlFor="q-cat">질문 카테고리 <span className="text-bad">(필수)</span></label>
          <select id="q-cat" className="field" value={draft.category} aria-invalid={!!errors.category} onChange={(e) => set({ category: e.target.value })}>
            <option value="">골라 주세요</option>
            {c.categories.questionCategories.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="q-tool">관련 AI 도구 <span className="font-normal text-muted">(선택)</span></label>
          <select id="q-tool" className="field" value={draft.tool} onChange={(e) => set({ tool: e.target.value })}>
            <option value="">선택 안 함</option>
            {c.categories.questionTools.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="q-nick">닉네임 <span className="font-normal text-muted">(선택)</span></label>
          <input id="q-nick" className="field" maxLength={LIMITS.nickname} value={draft.nickname} aria-describedby="q-nick-help" onChange={(e) => set({ nickname: e.target.value })} autoComplete="off" />
          <p id="q-nick-help" className="mt-1 text-small text-muted">비워 두면 ‘익명’으로 표시돼요. 실명은 쓰지 않아도 돼요. (최대 {LIMITS.nickname}자)</p>
        </div>

        <div>
          <label className="label" htmlFor="q-title">질문 제목 <span className="text-bad">(필수)</span></label>
          <input id="q-title" className="field" maxLength={LIMITS.title} value={draft.title} aria-invalid={!!errors.title} aria-describedby="q-title-count" onChange={(e) => set({ title: e.target.value })} />
          <p id="q-title-count" className="mt-1 text-right text-small text-muted">{draft.title.length} / {LIMITS.title}자</p>
        </div>

        <div>
          <label className="label" htmlFor="q-content">질문 내용 <span className="text-bad">(필수)</span></label>
          <textarea id="q-content" rows={7} className="field" maxLength={LIMITS.content} value={draft.content} aria-invalid={!!errors.content} aria-describedby="q-content-count"
            placeholder="어떤 도구에서, 무엇을 하다가, 어떤 점이 궁금한지 적어 주세요." onChange={(e) => set({ content: e.target.value })} />
          <p id="q-content-count" className="mt-1 text-right text-small text-muted">{draft.content.length.toLocaleString()} / {LIMITS.content.toLocaleString()}자</p>
        </div>

        <fieldset>
          <legend className="label">답변 공개 설정</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {([['private', '비공개 질문', '나만 볼 수 있어요. (기본)'], ['public', '공개 질문', '관리자 확인 후 다른 분들도 볼 수 있어요.']] as const).map(([value, label, help]) => (
              <label key={value} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 ${draft.visibility === value ? 'border-primary bg-primary-soft' : 'border-transparent bg-surface shadow-card'}`}>
                <input type="radio" name="visibility" className="mt-1 h-5 w-5 accent-[var(--c-primary)]" checked={draft.visibility === value} onChange={() => set({ visibility: value })} />
                <span><span className="block font-bold">{label}</span><span className="block text-small text-muted">{help}</span></span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="card p-4">
          <p className="mb-2 font-bold">개인정보 안내</p>
          <ul className="mb-3 list-disc space-y-1 pl-5 text-sub text-muted">
            <li>이름, 연락처, 주민등록번호 같은 개인정보와 기관·회사 내부 정보는 적지 말아 주세요.</li>
            <li>질문 내용은 답변을 위해 서버에 저장되고, 메티스랩 강사와 운영자가 확인해요.</li>
            <li>공개 질문은 관리자가 확인한 뒤에 공개돼요. 개인정보가 있으면 공개하지 않아요.</li>
            <li>삭제를 원하면 질문 번호를 적어 {c.brand.contactEmail} 로 요청해 주세요.</li>
          </ul>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input type="checkbox" className="h-6 w-6 accent-[var(--c-primary)]" checked={consent} aria-invalid={!!errors.consent} onChange={(e) => setConsent(e.target.checked)} />
            위 안내를 확인했어요. <span className="text-bad">(필수)</span>
          </label>
        </div>

        {failure && <Notice kind="bad">{failure}</Notice>}

        <button type="submit" className="btn btn-primary btn-lg" disabled={sending || !available}>
          <Send size={20} aria-hidden />
          {sending ? '등록하고 있어요…' : '질문 등록하기'}
        </button>
        <p className="text-center text-small text-muted">
          {available ? '쓰던 내용은 이 기기에 임시 저장돼요.' : '지금은 등록할 수 없어요. 쓰던 내용은 이 기기에 임시 저장되니, 연결된 뒤 다시 ‘질문 등록하기’를 눌러 주세요.'}
        </p>
      </form>
    </>
  );
}
