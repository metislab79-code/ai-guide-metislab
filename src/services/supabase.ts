import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Q&A 백엔드(Supabase) 연결 정보가 설정되어 있는지 여부 */
export const backendConfigured = Boolean(url && anonKey);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!backendConfigured) throw new QnaError('not_configured');
  if (!client) {
    client = createClient(url!, anonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: 'aiguide.admin.auth' },
    });
  }
  return client;
}

export type QnaErrorCode =
  | 'not_configured' | 'offline' | 'network' | 'invalid' | 'duplicate' | 'rate_limited' | 'locked' | 'forbidden' | 'unknown';

export class QnaError extends Error {
  code: QnaErrorCode;
  field?: string;
  constructor(code: QnaErrorCode, field?: string) {
    super(code);
    this.code = code;
    this.field = field;
  }
}

/** 오류를 사용자가 이해하기 쉬운 한국어 안내로 바꿉니다. */
export function errorMessage(e: unknown): string {
  const code = e instanceof QnaError ? e.code : 'unknown';
  switch (code) {
    case 'not_configured': return '질문·답변 기능이 아직 서버에 연결되지 않았습니다. 운영자에게 문의해 주세요.';
    case 'offline': return '인터넷에 연결되어 있지 않습니다. 연결 후 다시 시도해 주세요.';
    case 'network': return '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    case 'invalid': return '입력한 내용을 다시 확인해 주세요.';
    case 'duplicate': return '같은 질문이 방금 등록되었습니다. ‘나의 질문’에서 확인해 주세요.';
    case 'rate_limited': return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
    case 'locked': return '보안 코드를 여러 번 틀려 조회가 잠겼습니다. 15분 뒤에 다시 시도해 주세요.';
    case 'forbidden': return '이 작업을 할 권한이 없습니다.';
    default: return '문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';
  }
}

export function toQnaError(error: { message?: string; code?: string } | null): QnaError {
  if (!navigator.onLine) return new QnaError('offline');
  const msg = `${error?.message ?? ''}`.toLowerCase();
  if (msg.includes('fetch') || msg.includes('network')) return new QnaError('network');
  if (error?.code === '42501' || msg.includes('row-level security') || msg.includes('permission denied')) return new QnaError('forbidden');
  return new QnaError('unknown');
}
