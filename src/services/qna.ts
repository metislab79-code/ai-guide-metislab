// 교육생용 Q&A API. 모든 요청은 DB의 서버 함수(RPC)를 통해 검증됩니다.
import type { Faq } from '../types/content';
import type { FaqRow, NewQuestionInput, PublicQuestionSummary, QuestionView } from '../types/qna';
import { backendConfigured, getSupabase, QnaError, toQnaError } from './supabase';

export { backendConfigured };

function guard() {
  if (!backendConfigured) throw new QnaError('not_configured');
  if (!navigator.onLine) throw new QnaError('offline');
}

function unwrap<T extends { status: string; field?: string }>(data: T | null): T {
  if (!data) throw new QnaError('unknown');
  if (data.status === 'ok') return data;
  if (['invalid', 'duplicate', 'rate_limited', 'locked'].includes(data.status)) {
    throw new QnaError(data.status as 'invalid', data.field);
  }
  throw new QnaError('unknown');
}

export async function submitQuestion(input: NewQuestionInput) {
  guard();
  const { data, error } = await getSupabase().rpc('submit_question', {
    p_category: input.category,
    p_title: input.title,
    p_content: input.content,
    p_visibility: input.visibility,
    p_consent: input.consent,
    p_tool: input.tool || null,
    p_nickname: input.nickname || null,
    p_related_content_id: input.relatedContentId || null,
    p_related_content_title: input.relatedContentTitle || null,
  });
  if (error) throw toQnaError(error);
  return unwrap(data as { status: string; field?: string; question_number: string; access_code: string; created_at: string });
}

export async function getMyQuestion(number: string, code: string): Promise<QuestionView> {
  guard();
  const { data, error } = await getSupabase().rpc('get_my_question', { p_number: number, p_code: code });
  if (error) throw toQnaError(error);
  const ok = unwrap(data as { status: string; question: QuestionView; answer: QuestionView['answer'] });
  return { ...ok.question, answer: ok.answer };
}

export async function listPublicQuestions(): Promise<PublicQuestionSummary[]> {
  guard();
  const { data, error } = await getSupabase().rpc('list_public_questions');
  if (error) throw toQnaError(error);
  return (data ?? []) as PublicQuestionSummary[];
}

export async function getPublicQuestion(id: string): Promise<QuestionView | null> {
  guard();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await getSupabase().rpc('get_public_question', { p_id: id });
  if (error) throw toQnaError(error);
  return (data as QuestionView | null) ?? null;
}

export function faqFromRow(r: FaqRow): Faq {
  return {
    id: r.id, category: r.category, question: r.question, answer: r.answer,
    relatedContentIds: r.related_content_ids ?? [], sourceUrls: r.source_urls ?? [],
    displayOrder: r.display_order, lastVerifiedAt: r.last_verified_at ?? '', publishStatus: r.publish_status,
  };
}

/** DB에 등록된 공개 FAQ. 연결되지 않았거나 비어 있으면 null (기본 FAQ 파일을 사용). */
export async function listRemoteFaqs(): Promise<Faq[] | null> {
  if (!backendConfigured || !navigator.onLine) return null;
  const { data, error } = await getSupabase()
    .from('faqs').select('*').eq('publish_status', 'published').order('display_order');
  if (error || !data || data.length === 0) return null;
  return (data as FaqRow[]).map(faqFromRow);
}
