import { ChevronDown, KeyRound, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import BackendNotice, { useQnaAvailable } from '../components/BackendNotice';
import { QuestionBody } from '../components/QuestionCard';
import { Empty, Notice, PageHeader } from '../components/ui';
import { useStored } from '../hooks/useStored';
import { getMyQuestion } from '../services/qna';
import { errorMessage, QnaError } from '../services/supabase';
import type { MyQuestionRef, QuestionView } from '../types/qna';
import { formatDate } from '../utils/clipboard';
import { KEYS } from '../utils/storage';

type Loaded = { status: 'loading' } | { status: 'ready'; q: QuestionView } | { status: 'error'; message: string };

function lookupMessage(e: unknown) {
  if (e instanceof QnaError && e.code === 'invalid') return '질문 번호 또는 보안 코드가 맞지 않아요. 다시 확인해 주세요.';
  return errorMessage(e);
}

export default function MyQuestions() {
  const available = useQnaAvailable();
  const [mine, setMine] = useStored<MyQuestionRef[]>(KEYS.myQuestions, []);
  const [open, setOpen] = useState<string | null>(null);
  const [loaded, setLoaded] = useState<Record<string, Loaded>>({});
  const [number, setNumber] = useState('');
  const [code, setCode] = useState('');
  const [manual, setManual] = useState<Loaded | null>(null);

  const fetchOne = (ref: MyQuestionRef) => {
    setLoaded((s) => ({ ...s, [ref.number]: { status: 'loading' } }));
    getMyQuestion(ref.number, ref.code)
      .then((q) => setLoaded((s) => ({ ...s, [ref.number]: { status: 'ready', q } })))
      .catch((e) => setLoaded((s) => ({ ...s, [ref.number]: { status: 'error', message: lookupMessage(e) } })));
  };

  const toggle = (ref: MyQuestionRef) => {
    if (open === ref.number) return setOpen(null);
    setOpen(ref.number);
    if (available) fetchOne(ref);
  };

  const forget = (ref: MyQuestionRef) => {
    if (!window.confirm(`이 기기에서 ${ref.number} 조회 정보를 지울까요?\n\n보안 코드를 따로 보관하지 않았다면 이 질문과 답변을 다시 볼 수 없어요. (서버의 질문은 지워지지 않아요.)`)) return;
    setMine((prev) => prev.filter((x) => x.number !== ref.number));
  };

  const onLookup = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!number.trim() || !code.trim()) return setManual({ status: 'error', message: '질문 번호와 보안 코드를 모두 적어 주세요.' });
    setManual({ status: 'loading' });
    try {
      const q = await getMyQuestion(number, code);
      setManual({ status: 'ready', q });
      // 조회에 성공하면 이 기기에도 저장해 다음부터 바로 볼 수 있게 합니다.
      setMine((prev) => (prev.some((x) => x.number === q.question_number) ? prev : [{ number: q.question_number, code: code.trim().toUpperCase(), title: q.title, createdAt: q.created_at }, ...prev]));
    } catch (e) {
      setManual({ status: 'error', message: lookupMessage(e) });
    }
  };

  return (
    <>
      <PageHeader title="나의 질문 확인" description="가입 없이, 내가 남긴 질문과 답변을 확인할 수 있어요." />
      <BackendNotice />

      <section className="mb-5" aria-labelledby="my-saved">
        <h2 id="my-saved" className="h-section mb-2">이 기기에서 등록한 질문</h2>
        {mine.length === 0 ? (
          <Empty title="이 기기에 저장된 질문이 없어요">
            <Link to="/qna/new" className="btn btn-primary btn-lg">질문하기</Link>
          </Empty>
        ) : (
          <ul className="space-y-2">
            {mine.map((ref) => {
              const st = loaded[ref.number];
              const isOpen = open === ref.number;
              return (
                <li key={ref.number} className="card p-0">
                  <div className="flex items-center">
                    <button type="button" className="flex min-h-16 min-w-0 flex-1 cursor-pointer items-center gap-3 px-4 py-3 text-left" aria-expanded={isOpen} onClick={() => toggle(ref)}>
                      <span className="min-w-0 flex-1">
                        <span className="block text-small font-semibold text-muted">{ref.number} · {formatDate(ref.createdAt)}</span>
                        <span className="block truncate font-bold">{ref.title}</span>
                      </span>
                      <ChevronDown className={`shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden />
                    </button>
                    <button className="icon-btn mr-1 text-muted" onClick={() => forget(ref)} aria-label={`${ref.number} 조회 정보 삭제`}><Trash2 size={20} aria-hidden /></button>
                  </div>
                  {isOpen && (
                    <div className="border-t border-line p-4" aria-live="polite">
                      {!available && <p className="text-sub text-muted">서버에 연결되면 질문 내용과 답변을 볼 수 있어요.</p>}
                      {st?.status === 'loading' && <p role="status" className="text-muted">불러오고 있어요…</p>}
                      {st?.status === 'error' && <><p className="text-bad">{st.message}</p><button className="btn btn-ghost mt-2" onClick={() => fetchOne(ref)}>다시 시도</button></>}
                      {st?.status === 'ready' && <QuestionBody q={st.q} />}
                      <details className="mt-3 text-sub">
                        <summary className="min-h-11 cursor-pointer py-2 font-semibold text-primary">보안 코드 보기</summary>
                        <p className="select-text font-bold tracking-widest">{ref.code}</p>
                        <p className="text-small text-muted">다른 기기에서 조회할 때 필요해요. 다른 사람에게 알려 주지 마세요.</p>
                      </details>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card mb-4" aria-labelledby="my-lookup">
        <h2 id="my-lookup" className="h-section mb-1 flex items-center gap-2"><KeyRound className="text-primary" aria-hidden />질문 번호로 조회</h2>
        <p className="mb-3 text-sub text-muted">다른 기기에서 등록했거나 기록이 지워졌다면, 등록할 때 받은 질문 번호와 보안 코드를 적어 주세요.</p>
        <form onSubmit={onLookup} className="space-y-3">
          <div>
            <label className="label" htmlFor="lk-number">질문 번호</label>
            <input id="lk-number" className="field" placeholder="예: Q001001" value={number} onChange={(e) => setNumber(e.target.value)} autoCapitalize="characters" autoComplete="off" />
          </div>
          <div>
            <label className="label" htmlFor="lk-code">보안 코드</label>
            <input id="lk-code" className="field tracking-widest" placeholder="예: ABCD-EFGH-JKLM" value={code} onChange={(e) => setCode(e.target.value)} autoCapitalize="characters" autoComplete="off" />
          </div>
          <button type="submit" className="btn btn-primary btn-lg" disabled={!available || manual?.status === 'loading'}>{manual?.status === 'loading' ? '조회하고 있어요…' : '조회하기'}</button>
        </form>
        <div className="mt-3" aria-live="polite">
          {manual?.status === 'error' && <Notice kind="bad">{manual.message}</Notice>}
          {manual?.status === 'ready' && <QuestionBody q={manual.q} />}
        </div>
        <p className="mt-2 text-small text-muted">보안 코드를 5번 틀리면 15분 동안 조회가 잠겨요. 질문 번호만으로는 비공개 질문을 볼 수 없어요.</p>
      </section>

      <Notice>질문 조회 정보는 학습 기록과 따로 보관돼요. ‘학습 기록 초기화’를 해도 지워지지 않지만, 브라우저 데이터를 지우면 함께 사라져요.</Notice>
    </>
  );
}
