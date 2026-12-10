// FAQ 초기 데이터 SQL 만들기:  npm run seed:faq
// public/data/faq.json → supabase/seed/faq.sql
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const faqs = JSON.parse(readFileSync(join(root, 'public', 'data', 'faq.json'), 'utf8'));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const rows = faqs.map((f) =>
  `  (${q(f.id)}, ${q(f.category)}, ${q(f.question)}, ${q(f.answer)}, ${q(JSON.stringify(f.relatedContentIds))}::jsonb, ${q(JSON.stringify(f.sourceUrls))}::jsonb, ${f.displayOrder}, ${f.lastVerifiedAt ? q(f.lastVerifiedAt) : 'null'}, ${q(f.publishStatus)})`);
const sql = `-- FAQ 초기 데이터 (public/data/faq.json 에서 자동 생성: npm run seed:faq)
-- Supabase SQL Editor 에서 0001_qna.sql 을 실행한 뒤 이 파일을 실행하세요.
-- 관리자 화면(FAQ 관리 > 기본 FAQ 가져오기)으로도 같은 작업을 할 수 있습니다.
insert into public.faqs (id, category, question, answer, related_content_ids, source_urls, display_order, last_verified_at, publish_status)
values
${rows.join(',\n')}
on conflict (id) do update set
  category = excluded.category, question = excluded.question, answer = excluded.answer,
  related_content_ids = excluded.related_content_ids, source_urls = excluded.source_urls,
  display_order = excluded.display_order, last_verified_at = excluded.last_verified_at, publish_status = excluded.publish_status;
`;
writeFileSync(join(root, 'supabase', 'seed', 'faq.sql'), sql);
console.log(`supabase/seed/faq.sql 생성 (${faqs.length}개)`);
