-- =====================================================================
-- AI GUIDE by METISLAB · Q&A 데이터베이스 스키마
-- Supabase 대시보드 > SQL Editor 에 이 파일 전체를 붙여 넣고 실행하세요.
--
-- 설계 원칙
--  1) 교육생(비로그인)은 테이블에 직접 접근할 수 없습니다.
--     질문 등록·조회는 아래의 서버 함수(RPC)만 통해 처리됩니다.
--  2) 관리자는 Supabase Auth 로 로그인하고, admins 테이블에 등록된
--     계정만 RLS 정책을 통과합니다(권한 확인은 DB 서버에서 수행).
--  3) 보안 코드는 원문을 저장하지 않고 bcrypt 해시만 저장합니다.
--  4) service_role 키(비밀 키)는 앱 어디에서도 사용하지 않습니다.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. 관리자
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '메티스랩 강사',
  created_at   timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- 2. 질문 · 답변 · FAQ
-- ---------------------------------------------------------------------
create sequence if not exists public.question_number_seq start 1001;

create table if not exists public.questions (
  id                    uuid primary key default gen_random_uuid(),
  question_number       text not null unique,
  access_code_hash      text not null,
  category              text not null,
  tool_id               text,
  related_content_id    text,
  related_content_title text,
  nickname              text,
  title                 text not null check (char_length(title) between 1 and 100),
  content               text not null check (char_length(content) between 1 and 2000),
  visibility            text not null default 'private' check (visibility in ('public', 'private')),
  moderation_status     text not null default 'pending' check (moderation_status in ('pending', 'approved', 'hidden')),
  answer_status         text not null default 'waiting' check (answer_status in ('waiting', 'answered')),
  failed_attempts       int  not null default 0,
  locked_until          timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  deleted_at            timestamptz
);
create index if not exists questions_created_idx on public.questions (created_at desc);
create index if not exists questions_public_idx on public.questions (visibility, moderation_status) where deleted_at is null;

create table if not exists public.answers (
  id                  uuid primary key default gen_random_uuid(),
  question_id         uuid not null unique references public.questions (id) on delete cascade,
  author_id           uuid default auth.uid(),
  author_display_name text not null default '메티스랩 강사',
  title               text not null default '',
  content             text not null check (char_length(content) between 1 and 5000),
  source_urls         jsonb not null default '[]'::jsonb,
  related_content_ids jsonb not null default '[]'::jsonb,
  publish_status      text not null default 'draft' check (publish_status in ('draft', 'published')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table if not exists public.faqs (
  id                  text primary key,
  category            text not null,
  question            text not null,
  answer              text not null,
  related_content_ids jsonb not null default '[]'::jsonb,
  source_urls         jsonb not null default '[]'::jsonb,
  display_order       int  not null default 0,
  last_verified_at    date,
  publish_status      text not null default 'published' check (publish_status in ('draft', 'review', 'published', 'recheck', 'hidden')),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. 스팸 방지용 내부 테이블 (누구도 직접 읽을 수 없음)
-- ---------------------------------------------------------------------
create table if not exists public.app_config (
  key   text primary key,
  value text not null
);
-- 접속 주소(IP)를 그대로 저장하지 않기 위한 무작위 소금값
insert into public.app_config (key, value)
values ('client_salt', encode(extensions.gen_random_bytes(24), 'hex'))
on conflict (key) do nothing;

create table if not exists public.rate_limits (
  bucket       text not null,
  key_hash     text not null,
  window_start timestamptz not null,
  count        int not null default 1,
  primary key (bucket, key_hash, window_start)
);

create table if not exists public.submission_log (
  client_hash  text not null,
  content_hash text not null,
  created_at   timestamptz not null default now()
);
create index if not exists submission_log_idx on public.submission_log (client_hash, content_hash, created_at);

-- ---------------------------------------------------------------------
-- 4. 트리거
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists questions_touch on public.questions;
create trigger questions_touch before update on public.questions
  for each row execute function public.touch_updated_at();
drop trigger if exists answers_touch on public.answers;
create trigger answers_touch before update on public.answers
  for each row execute function public.touch_updated_at();
drop trigger if exists faqs_touch on public.faqs;
create trigger faqs_touch before update on public.faqs
  for each row execute function public.touch_updated_at();

-- 답변이 공개되면 질문의 답변 상태를 '답변 완료'로 맞춥니다.
create or replace function public.sync_answer_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    update public.questions set answer_status = 'waiting' where id = old.question_id;
    return old;
  end if;
  update public.questions
     set answer_status = case when new.publish_status = 'published' then 'answered' else 'waiting' end
   where id = new.question_id;
  return new;
end $$;

drop trigger if exists answers_sync on public.answers;
create trigger answers_sync after insert or update or delete on public.answers
  for each row execute function public.sync_answer_status();

-- ---------------------------------------------------------------------
-- 5. 내부 도우미 함수
-- ---------------------------------------------------------------------
-- 접속자를 구분하는 익명 해시(소금값 + IP). 원래 IP는 저장하지 않습니다.
create or replace function public.client_key()
returns text
language plpgsql stable security definer
set search_path = public, extensions
as $$
declare
  v_headers json;
  v_ip text;
  v_salt text;
begin
  begin
    v_headers := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    v_headers := null;
  end;
  v_ip := coalesce(nullif(trim(split_part(coalesce(v_headers ->> 'x-forwarded-for', ''), ',', 1)), ''), 'unknown');
  select value into v_salt from public.app_config where key = 'client_salt';
  return encode(extensions.digest(coalesce(v_salt, '') || v_ip, 'sha256'), 'hex');
end $$;

-- 요청 횟수 제한. 허용이면 true, 초과면 false 를 돌려줍니다.
create or replace function public.check_rate_limit(p_bucket text, p_max int, p_window_seconds int)
returns boolean
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_key text := public.client_key();
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_count int;
begin
  delete from public.rate_limits where window_start < now() - interval '2 days';
  insert into public.rate_limits as r (bucket, key_hash, window_start, count)
  values (p_bucket, v_key, v_window, 1)
  on conflict (bucket, key_hash, window_start) do update set count = r.count + 1
  returning r.count into v_count;
  return v_count <= p_max;
end $$;

create or replace function public.clean_text(p text)
returns text language sql immutable as $$
  select trim(regexp_replace(coalesce(p, ''), E'[\\x01-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]', '', 'g'));
$$;

-- ---------------------------------------------------------------------
-- 6. 교육생용 서버 함수 (RPC)
-- ---------------------------------------------------------------------

-- 6-1. 질문 등록: 입력값을 검증하고 질문 번호와 보안 코드를 발급합니다.
create or replace function public.submit_question(
  p_category text,
  p_title text,
  p_content text,
  p_visibility text default 'private',
  p_consent boolean default false,
  p_tool text default null,
  p_nickname text default null,
  p_related_content_id text default null,
  p_related_content_title text default null
)
returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_category text := public.clean_text(p_category);
  v_title text := public.clean_text(p_title);
  v_content text := public.clean_text(p_content);
  v_tool text := nullif(public.clean_text(p_tool), '');
  v_nickname text := nullif(public.clean_text(p_nickname), '');
  v_rel_id text := nullif(public.clean_text(p_related_content_id), '');
  v_rel_title text := nullif(public.clean_text(p_related_content_title), '');
  v_visibility text := coalesce(p_visibility, 'private');
  v_alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_bytes bytea;
  v_code text := '';
  v_number text;
  v_client text := public.client_key();
  v_content_hash text;
  v_created timestamptz;
  i int;
begin
  if p_consent is not true then
    return jsonb_build_object('status', 'invalid', 'field', 'consent');
  end if;
  if v_category not in ('AI 도구 사용법', 'AI 기능', 'AI 용어', '프롬프트', '실습 및 오류', '개인정보 및 보안', '교육 및 강의 문의', '기타') then
    return jsonb_build_object('status', 'invalid', 'field', 'category');
  end if;
  if char_length(v_title) < 1 or char_length(v_title) > 100 then
    return jsonb_build_object('status', 'invalid', 'field', 'title');
  end if;
  if char_length(v_content) < 1 or char_length(v_content) > 2000 then
    return jsonb_build_object('status', 'invalid', 'field', 'content');
  end if;
  if v_nickname is not null and char_length(v_nickname) > 20 then
    return jsonb_build_object('status', 'invalid', 'field', 'nickname');
  end if;
  if v_visibility not in ('public', 'private') then
    return jsonb_build_object('status', 'invalid', 'field', 'visibility');
  end if;
  if char_length(coalesce(v_tool, '')) > 50
     or char_length(coalesce(v_rel_id, '')) > 100
     or char_length(coalesce(v_rel_title, '')) > 200 then
    return jsonb_build_object('status', 'invalid', 'field', 'related');
  end if;

  -- 같은 내용을 10분 안에 다시 등록하면 중복으로 처리
  v_content_hash := encode(extensions.digest(v_title || E'\n' || v_content, 'sha256'), 'hex');
  delete from public.submission_log where created_at < now() - interval '1 day';
  if exists (
    select 1 from public.submission_log
     where client_hash = v_client and content_hash = v_content_hash
       and created_at > now() - interval '10 minutes'
  ) then
    return jsonb_build_object('status', 'duplicate');
  end if;

  -- 요청 횟수 제한: 10분에 5건, 하루 20건
  if not public.check_rate_limit('submit_10m', 5, 600)
     or not public.check_rate_limit('submit_1d', 20, 86400) then
    return jsonb_build_object('status', 'rate_limited');
  end if;

  -- 보안 코드: 예측하기 어려운 무작위 12자리(약 60비트)
  v_bytes := extensions.gen_random_bytes(12);
  for i in 0..11 loop
    v_code := v_code || substr(v_alphabet, (get_byte(v_bytes, i) % 32) + 1, 1);
  end loop;

  v_number := 'Q' || lpad(nextval('public.question_number_seq')::text, 6, '0');

  insert into public.questions
    (question_number, access_code_hash, category, tool_id, related_content_id, related_content_title,
     nickname, title, content, visibility)
  values
    (v_number, extensions.crypt(v_code, extensions.gen_salt('bf', 8)), v_category, v_tool, v_rel_id, v_rel_title,
     v_nickname, v_title, v_content, v_visibility)
  returning created_at into v_created;

  insert into public.submission_log (client_hash, content_hash) values (v_client, v_content_hash);

  return jsonb_build_object(
    'status', 'ok',
    'question_number', v_number,
    'access_code', substr(v_code, 1, 4) || '-' || substr(v_code, 5, 4) || '-' || substr(v_code, 9, 4),
    'created_at', v_created
  );
end $$;

-- 6-2. 나의 질문 조회: 질문 번호 + 보안 코드가 모두 맞아야 내용을 돌려줍니다.
--      5번 틀리면 15분 동안 해당 질문 조회를 잠급니다.
create or replace function public.get_my_question(p_number text, p_code text)
returns jsonb
language plpgsql security definer
set search_path = public, extensions
as $$
declare
  v_number text := upper(regexp_replace(coalesce(p_number, ''), '[^A-Za-z0-9]', '', 'g'));
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  q public.questions%rowtype;
  a public.answers%rowtype;
begin
  if not public.check_rate_limit('lookup_10m', 20, 600) then
    return jsonb_build_object('status', 'rate_limited');
  end if;
  if char_length(v_number) = 0 or char_length(v_number) > 20 or char_length(v_code) <> 12 then
    return jsonb_build_object('status', 'invalid');
  end if;

  select * into q from public.questions
   where question_number = v_number and deleted_at is null
   for update;
  if not found then
    return jsonb_build_object('status', 'invalid');
  end if;

  if q.locked_until is not null and q.locked_until > now() then
    return jsonb_build_object('status', 'locked');
  end if;

  if extensions.crypt(v_code, q.access_code_hash) <> q.access_code_hash then
    if q.failed_attempts + 1 >= 5 then
      update public.questions set failed_attempts = 0, locked_until = now() + interval '15 minutes' where id = q.id;
    else
      update public.questions set failed_attempts = q.failed_attempts + 1 where id = q.id;
    end if;
    return jsonb_build_object('status', 'invalid');
  end if;

  if q.failed_attempts <> 0 or q.locked_until is not null then
    update public.questions set failed_attempts = 0, locked_until = null where id = q.id;
  end if;

  select * into a from public.answers where question_id = q.id and publish_status = 'published';

  return jsonb_build_object(
    'status', 'ok',
    'question', jsonb_build_object(
      'question_number', q.question_number,
      'category', q.category,
      'tool_id', q.tool_id,
      'related_content_id', q.related_content_id,
      'related_content_title', q.related_content_title,
      'nickname', q.nickname,
      'title', q.title,
      'content', q.content,
      'visibility', q.visibility,
      'moderation_status', q.moderation_status,
      'answer_status', q.answer_status,
      'created_at', q.created_at
    ),
    'answer', case when a.id is null then null else jsonb_build_object(
      'author_display_name', a.author_display_name,
      'title', a.title,
      'content', a.content,
      'source_urls', a.source_urls,
      'related_content_ids', a.related_content_ids,
      'created_at', a.created_at,
      'updated_at', a.updated_at
    ) end
  );
end $$;

-- 6-3. 공개 질문 목록: '공개'로 등록되고 관리자가 승인한 질문만 돌려줍니다.
create or replace function public.list_public_questions()
returns jsonb
language sql stable security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(row_to_json(t) order by t.created_at desc), '[]'::jsonb)
  from (
    select q.id, q.question_number, q.category, q.tool_id, q.nickname, q.title,
           q.answer_status, q.created_at,
           left(q.content, 120) as excerpt,
           a.content as answer_content
      from public.questions q
      left join public.answers a on a.question_id = q.id and a.publish_status = 'published'
     where q.visibility = 'public' and q.moderation_status = 'approved' and q.deleted_at is null
     order by q.created_at desc
     limit 300
  ) t;
$$;

-- 6-4. 공개 질문 상세
create or replace function public.get_public_question(p_id uuid)
returns jsonb
language sql stable security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', q.id,
    'question_number', q.question_number,
    'category', q.category,
    'tool_id', q.tool_id,
    'related_content_id', q.related_content_id,
    'related_content_title', q.related_content_title,
    'nickname', q.nickname,
    'title', q.title,
    'content', q.content,
    'answer_status', q.answer_status,
    'created_at', q.created_at,
    'answer', (
      select jsonb_build_object(
        'author_display_name', a.author_display_name,
        'title', a.title,
        'content', a.content,
        'source_urls', a.source_urls,
        'related_content_ids', a.related_content_ids,
        'created_at', a.created_at,
        'updated_at', a.updated_at)
      from public.answers a
      where a.question_id = q.id and a.publish_status = 'published')
  )
  from public.questions q
  where q.id = p_id and q.visibility = 'public' and q.moderation_status = 'approved' and q.deleted_at is null;
$$;

-- ---------------------------------------------------------------------
-- 7. 접근 권한 (Row Level Security)
-- ---------------------------------------------------------------------
alter table public.admins         enable row level security;
alter table public.questions      enable row level security;
alter table public.answers        enable row level security;
alter table public.faqs           enable row level security;
alter table public.app_config     enable row level security;
alter table public.rate_limits    enable row level security;
alter table public.submission_log enable row level security;
-- app_config, rate_limits, submission_log 에는 정책이 없으므로
-- 서버 함수 외에는 아무도 읽거나 쓸 수 없습니다.

drop policy if exists admins_self_select on public.admins;
create policy admins_self_select on public.admins
  for select to authenticated using (user_id = auth.uid());

drop policy if exists questions_admin_select on public.questions;
create policy questions_admin_select on public.questions
  for select to authenticated using (public.is_admin());
drop policy if exists questions_admin_update on public.questions;
create policy questions_admin_update on public.questions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists answers_admin_all on public.answers;
create policy answers_admin_all on public.answers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists faqs_public_select on public.faqs;
create policy faqs_public_select on public.faqs
  for select to anon, authenticated using (publish_status = 'published' or public.is_admin());
drop policy if exists faqs_admin_insert on public.faqs;
create policy faqs_admin_insert on public.faqs
  for insert to authenticated with check (public.is_admin());
drop policy if exists faqs_admin_update on public.faqs;
create policy faqs_admin_update on public.faqs
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists faqs_admin_delete on public.faqs;
create policy faqs_admin_delete on public.faqs
  for delete to authenticated using (public.is_admin());

-- 함수 실행 권한: 내부 도우미는 막고, 교육생용 함수만 엽니다.
revoke all on function public.client_key() from public, anon, authenticated;
revoke all on function public.check_rate_limit(text, int, int) from public, anon, authenticated;
revoke all on function public.submit_question(text, text, text, text, boolean, text, text, text, text) from public;
revoke all on function public.get_my_question(text, text) from public;
revoke all on function public.list_public_questions() from public;
revoke all on function public.get_public_question(uuid) from public;
revoke all on function public.is_admin() from public;

grant execute on function public.submit_question(text, text, text, text, boolean, text, text, text, text) to anon, authenticated;
grant execute on function public.get_my_question(text, text) to anon, authenticated;
grant execute on function public.list_public_questions() to anon, authenticated;
grant execute on function public.get_public_question(uuid) to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 테이블 권한: 비로그인(anon)은 FAQ 읽기만 가능
revoke all on public.questions, public.answers, public.admins,
              public.app_config, public.rate_limits, public.submission_log from anon;
revoke all on public.app_config, public.rate_limits, public.submission_log,
              public.questions, public.answers, public.admins, public.faqs from authenticated;
revoke all on public.faqs from anon;
grant select on public.faqs to anon;
grant select, insert, update, delete on public.faqs to authenticated;
grant select, update on public.questions to authenticated;
grant select, insert, update, delete on public.answers to authenticated;
grant select on public.admins to authenticated;
revoke all on sequence public.question_number_seq from anon, authenticated;
