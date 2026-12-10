// Q&A 데이터베이스 보안 규칙 테스트:  npm run test:db
// 실제 Postgres(PGlite, 설치 불필요)를 메모리에 띄워 supabase/migrations/0001_qna.sql 을 실행하고,
// 교육생(anon) · 일반 로그인 사용자 · 관리자 권한이 설계대로 동작하는지 확인합니다.
// Supabase 고유 요소(auth.users, auth.uid(), anon/authenticated 역할, 기본 권한)는 아래에서 흉내 냅니다.
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const db = new PGlite({ extensions: { pgcrypto } });

let passed = 0;
const failures = [];
const check = (name, cond, detail = '') => {
  if (cond) { passed += 1; console.log(`  통과  ${name}`); }
  else { failures.push(name); console.log(`  실패  ${name} ${detail}`); }
};
const as = async (role, uid = '') => {
  await db.exec(`reset role; select set_config('test.uid', '${uid}', false); set role ${role};`);
};
const superuser = () => db.exec('reset role;');
const one = async (sql, params) => (await db.query(sql, params)).rows[0];
const denied = async (sql) => { try { await db.query(sql); return false; } catch { return true; } };
const setIp = (ip) => db.exec(`select set_config('request.headers', '{"x-forwarded-for":"${ip}"}', false);`);

// ---- Supabase 환경 흉내 ----
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  create schema extensions; grant usage on schema extensions to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);
await db.exec(readFileSync(join(root, 'supabase', 'migrations', '0001_qna.sql'), 'utf8'));
await db.exec(readFileSync(join(root, 'supabase', 'migrations', '0001_qna.sql'), 'utf8')); // 두 번 실행해도 안전한지
await db.exec(readFileSync(join(root, 'supabase', 'seed', 'faq.sql'), 'utf8'));
console.log('마이그레이션과 FAQ 시드 실행 완료\n');

const ADMIN = '11111111-1111-1111-1111-111111111111';
const USER = '22222222-2222-2222-2222-222222222222';
await db.exec(`insert into auth.users values ('${ADMIN}', 'admin@example.test'), ('${USER}', 'user@example.test');
               insert into public.admins (user_id, display_name) values ('${ADMIN}', '테스트 강사');`);

const submit = (o = {}) => one(
  `select public.submit_question($1, $2, $3, $4, $5, $6, $7, $8, $9) as r`,
  [o.category ?? 'AI 용어', o.title ?? '테스트 질문', o.content ?? '내용입니다', o.visibility ?? 'private', o.consent ?? true, o.tool ?? null, o.nickname ?? null, o.rel ?? null, o.relTitle ?? null],
).then((x) => x.r);
const lookup = (n, c) => one(`select public.get_my_question($1, $2) as r`, [n, c]).then((x) => x.r);

console.log('[1] 교육생(비로그인)');
await as('anon'); await setIp('10.0.0.1');
check('questions 테이블 직접 조회 불가', await denied('select * from public.questions'));
check('answers 테이블 직접 조회 불가', await denied('select * from public.answers'));
check('questions 직접 등록 불가', await denied(`insert into public.questions (question_number, access_code_hash, category, title, content) values ('X','x','기타','t','c')`));
check('요청 제한 내부 함수 직접 실행 불가', await denied(`select public.check_rate_limit('x', 1, 60)`));
check('내부 설정(app_config) 조회 불가', await denied('select * from public.app_config'));
check('공개 FAQ 20개 조회 가능', (await one('select count(*)::int as n from public.faqs')).n === 20);
check('FAQ 수정 불가', await denied(`update public.faqs set question = 'x'`));

const priv = await submit({ title: '비공개 질문', content: '비공개 내용' });
check('질문 등록 성공 + 번호/보안 코드 발급', priv.status === 'ok' && /^Q\d{6}$/.test(priv.question_number) && /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(priv.access_code), JSON.stringify(priv));
const pub = await submit({ title: '공개 질문', content: '공개 내용', visibility: 'public', nickname: '길동', tool: 'ChatGPT', rel: 'tool:chatgpt' });
check('공개 질문 등록 성공', pub.status === 'ok');
check('같은 내용 재등록은 중복 처리', (await submit({ title: '공개 질문', content: '공개 내용', visibility: 'public' })).status === 'duplicate');
check('동의 없으면 거부', (await submit({ title: 'a', consent: false })).field === 'consent');
check('없는 카테고리 거부', (await submit({ title: 'b', category: '해킹' })).field === 'category');
check('제목 101자 거부', (await submit({ title: '가'.repeat(101) })).field === 'title');
check('내용 2001자 거부', (await submit({ title: 'c', content: '가'.repeat(2001) })).field === 'content');
check('닉네임 21자 거부', (await submit({ title: 'd', nickname: '가'.repeat(21) })).field === 'nickname');
check('공개 설정 값 검증', (await submit({ title: 'e', visibility: 'everyone' })).field === 'visibility');

check('질문 번호만으로는 조회 불가', (await lookup(priv.question_number, '')).status === 'invalid');
check('틀린 보안 코드 조회 불가', (await lookup(priv.question_number, 'AAAA-AAAA-AAAA')).status === 'invalid');
check('없는 번호도 같은 응답(번호 추측 방지)', (await lookup('Q999999', 'AAAA-AAAA-AAAA')).status === 'invalid');
const mine = await lookup(priv.question_number.toLowerCase(), priv.access_code.replace(/-/g, '').toLowerCase());
check('맞는 번호+코드로 조회 성공(대소문자·하이픈 무관)', mine.status === 'ok' && mine.question.title === '비공개 질문' && mine.answer === null);
check('조회 결과에 해시가 포함되지 않음', !JSON.stringify(mine).includes('access_code'));

check('미승인 공개 질문은 공개 목록에 없음', (await one('select public.list_public_questions() as r')).r.length === 0);

console.log('\n[2] 서버에 저장된 값');
await superuser();
const row = await one(`select access_code_hash, question_number from public.questions where question_number = $1`, [priv.question_number]);
check('보안 코드 원문을 저장하지 않음(bcrypt 해시)', row.access_code_hash.startsWith('$2') && !row.access_code_hash.includes(priv.access_code.replace(/-/g, '')));
check('접속 주소(IP) 원문을 저장하지 않음', !(JSON.stringify((await db.query('select * from public.rate_limits')).rows) + JSON.stringify((await db.query('select * from public.submission_log')).rows)).includes('10.0.0.1'));
const pubId = (await one(`select id from public.questions where question_number = $1`, [pub.question_number])).id;
const privId = (await one(`select id from public.questions where question_number = $1`, [priv.question_number])).id;

console.log('\n[3] 로그인했지만 관리자가 아닌 계정');
await as('authenticated', USER);
check('is_admin() = false', (await one('select public.is_admin() as r')).r === false);
check('질문이 한 건도 보이지 않음', (await one('select count(*)::int as n from public.questions')).n === 0);
check('질문 수정이 반영되지 않음', (await db.query(`update public.questions set moderation_status = 'approved' returning id`)).rows.length === 0);
check('답변 등록 거부', await denied(`insert into public.answers (question_id, content, publish_status) values ('${pubId}', '가짜 답변', 'published')`));
check('FAQ 등록 거부', await denied(`insert into public.faqs (id, category, question, answer) values ('x', 'AI 시작하기', 'q', 'a')`));
check('관리자 목록에 자신을 추가할 수 없음', await denied(`insert into public.admins (user_id) values ('${USER}')`));

console.log('\n[4] 관리자');
await as('authenticated', ADMIN);
check('is_admin() = true', (await one('select public.is_admin() as r')).r === true);
check('전체 질문 조회 가능', (await one('select count(*)::int as n from public.questions')).n === 2);
await db.query(`insert into public.answers (question_id, title, content, author_display_name, publish_status) values ($1, '답변', '임시 답변', '테스트 강사', 'draft')`, [privId]);
await as('anon');
check('임시 저장 답변은 질문자에게 보이지 않음', (await lookup(priv.question_number, priv.access_code)).answer === null);
await as('authenticated', ADMIN);
await db.query(`update public.answers set content = '공개된 답변', publish_status = 'published' where question_id = $1`, [privId]);
await db.query(`insert into public.answers (question_id, content, publish_status) values ($1, '공개 질문의 답변', 'published')`, [pubId]);
check('답변 공개 시 답변 상태가 자동으로 완료로 바뀜', (await one(`select answer_status from public.questions where id = $1`, [privId])).answer_status === 'answered');
check('질문 삭제(완전 삭제) 권한은 없음 — 숨김/삭제 표시만 가능', await denied(`delete from public.questions`));

await as('anon');
const answered = await lookup(priv.question_number, priv.access_code);
check('질문자가 공개된 답변 확인', answered.answer?.content === '공개된 답변' && answered.question.answer_status === 'answered');
check('승인 전에는 답변이 있어도 공개 목록에 없음', (await one('select public.list_public_questions() as r')).r.length === 0);
check('승인 전 공개 질문 상세 조회 불가', (await one('select public.get_public_question($1) as r', [pubId])).r === null);

await as('authenticated', ADMIN);
await db.query(`update public.questions set moderation_status = 'approved' where id = $1`, [pubId]);
await db.query(`update public.questions set moderation_status = 'approved' where id = $1`, [privId]); // 실수로 비공개를 승인해도
await as('anon');
const list = (await one('select public.list_public_questions() as r')).r;
check('승인된 공개 질문만 목록에 표시(비공개는 승인돼도 제외)', list.length === 1 && list[0].title === '공개 질문');
check('공개 질문 상세 + 답변 조회', (await one('select public.get_public_question($1) as r', [pubId])).r?.answer?.content === '공개 질문의 답변');
check('비공개 질문은 ID를 알아도 공개 조회 불가', (await one('select public.get_public_question($1) as r', [privId])).r === null);

await as('authenticated', ADMIN);
await db.query(`update public.questions set deleted_at = now() where id = $1`, [pubId]);
await as('anon');
check('삭제된 질문은 공개 목록에서 제외', (await one('select public.list_public_questions() as r')).r.length === 0);
check('삭제된 질문은 질문자 조회에서도 제외', (await lookup(pub.question_number, pub.access_code)).status === 'invalid');

console.log('\n[5] 조회 실패 횟수 제한 · 요청 횟수 제한');
await setIp('10.0.0.2');
for (let i = 0; i < 5; i++) await lookup(priv.question_number, 'BBBB-BBBB-BBBB');
check('5번 틀리면 맞는 코드도 잠김', (await lookup(priv.question_number, priv.access_code)).status === 'locked');
await superuser();
await db.query(`update public.questions set locked_until = now() - interval '1 minute' where id = $1`, [privId]);
await as('anon');
check('잠금 시간이 지나면 다시 조회 가능', (await lookup(priv.question_number, priv.access_code)).status === 'ok');

await setIp('10.0.0.3');
const results = [];
for (let i = 0; i < 7; i++) results.push((await submit({ title: `연속 질문 ${i}` })).status);
check('10분에 5건까지만 등록(6번째부터 제한)', results.slice(0, 5).every((s) => s === 'ok') && results[5] === 'rate_limited' && results[6] === 'rate_limited', results.join(','));
await setIp('10.0.0.4');
check('다른 접속자는 영향받지 않음', (await submit({ title: '다른 사람 질문' })).status === 'ok');
let lookups = [];
for (let i = 0; i < 22; i++) lookups.push((await lookup('Q000001', 'CCCC-CCCC-CCCC')).status);
check('조회도 10분에 20회까지만 허용', lookups[19] === 'invalid' && lookups[20] === 'rate_limited');


console.log(`\n결과: ${passed}개 통과, ${failures.length}개 실패`);
if (failures.length) { console.log('실패 항목:', failures.join(' / ')); process.exit(1); }
