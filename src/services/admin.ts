// 관리자용 API. 권한은 DB의 RLS 정책(is_admin)이 서버에서 확인합니다.
// 화면에서 버튼을 숨기는 것은 편의일 뿐이며, 권한이 없으면 DB가 요청을 거부합니다.
import type { AdminAnswer, AdminQuestion, FaqRow } from '../types/qna';
import { getSupabase, QnaError, toQnaError } from './supabase';

export async function signIn(email: string, password: string) {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) {
    if (!navigator.onLine) throw new QnaError('offline');
    throw new QnaError(error.status === 400 ? 'invalid' : 'network');
  }
}

export async function signOut() {
  await getSupabase().auth.signOut();
}

export async function getSessionEmail(): Promise<string | null> {
  const { data } = await getSupabase().auth.getSession();
  return data.session?.user.email ?? null;
}

/** 서버(DB)에 관리자 여부를 묻습니다. */
export async function checkAdmin(): Promise<boolean> {
  const { data, error } = await getSupabase().rpc('is_admin');
  if (error) throw toQnaError(error);
  return data === true;
}

export async function getAdminDisplayName(): Promise<string> {
  const { data } = await getSupabase().from('admins').select('display_name').maybeSingle();
  return (data?.display_name as string | undefined) ?? '메티스랩 강사';
}

export async function listAllQuestions(): Promise<AdminQuestion[]> {
  const { data, error } = await getSupabase()
    .from('questions')
    .select('id, question_number, category, tool_id, related_content_id, related_content_title, nickname, title, content, visibility, moderation_status, answer_status, created_at, updated_at, deleted_at, answers(*)')
    .order('created_at', { ascending: false })
    .limit(500);
  if (error) throw toQnaError(error);
  return (data ?? []) as unknown as AdminQuestion[];
}

export function answerOf(q: AdminQuestion): AdminAnswer | null {
  if (!q.answers) return null;
  return Array.isArray(q.answers) ? q.answers[0] ?? null : q.answers;
}

async function mustAffect<T>(p: PromiseLike<{ data: T[] | null; error: { message?: string; code?: string } | null }>) {
  const { data, error } = await p;
  if (error) throw toQnaError(error);
  // RLS에 막히면 오류 없이 0건이 반환되므로 권한 없음으로 처리합니다.
  if (!data || data.length === 0) throw new QnaError('forbidden');
  return data;
}

export async function updateQuestion(id: string, patch: Partial<Pick<AdminQuestion, 'moderation_status' | 'deleted_at' | 'visibility'>>) {
  await mustAffect(getSupabase().from('questions').update(patch).eq('id', id).select('id'));
}

export async function saveAnswer(questionId: string, a: Pick<AdminAnswer, 'author_display_name' | 'title' | 'content' | 'source_urls' | 'related_content_ids' | 'publish_status'>) {
  await mustAffect(
    getSupabase().from('answers').upsert({ question_id: questionId, ...a }, { onConflict: 'question_id' }).select('id'),
  );
}

export async function listAllFaqs(): Promise<FaqRow[]> {
  const { data, error } = await getSupabase().from('faqs').select('*').order('display_order');
  if (error) throw toQnaError(error);
  return (data ?? []) as FaqRow[];
}

export async function upsertFaqs(rows: FaqRow[]) {
  await mustAffect(getSupabase().from('faqs').upsert(rows, { onConflict: 'id' }).select('id'));
}

export async function deleteFaq(id: string) {
  await mustAffect(getSupabase().from('faqs').delete().eq('id', id).select('id'));
}
