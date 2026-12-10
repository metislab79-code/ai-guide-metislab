// 콘텐츠 데이터 유효성 검사:  npm run validate
// public/data/*.json 의 개수, 필수 항목, 서로 연결된 ID가 올바른지 확인합니다.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'data');
const load = (name) => JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'));
const errors = [];
const err = (m) => errors.push(m);

const tools = load('tools'), features = load('features'), concepts = load('concepts'), missions = load('missions');
const quizzes = load('quizzes'), faqs = load('faq'), comparisons = load('comparisons'), categories = load('categories');
const brand = load('brand'), metadata = load('metadata');

const ids = {
  tool: new Set(tools.map((x) => x.id)), feature: new Set(features.map((x) => x.id)),
  concept: new Set(concepts.map((x) => x.id)), mission: new Set(missions.map((x) => x.id)),
};
const expectCount = (name, list, n) => { if (list.length !== n) err(`${name}: ${n}개여야 하는데 ${list.length}개입니다.`); };
const unique = (name, list) => { const s = new Set(); for (const x of list) { if (s.has(x.id)) err(`${name}: id 중복 "${x.id}"`); s.add(x.id); } };
const need = (name, obj, fields) => { for (const f of fields) if (obj[f] === undefined || obj[f] === '' ) err(`${name} "${obj.id}": "${f}" 항목이 비어 있습니다.`); };
const refs = (name, obj, field, type) => { for (const r of obj[field] ?? []) if (!ids[type].has(r)) err(`${name} "${obj.id}".${field}: 없는 ${type} id "${r}"`); };
const date = (name, obj) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(obj.lastVerifiedAt ?? '')) err(`${name} "${obj.id}": lastVerifiedAt 형식은 YYYY-MM-DD 입니다.`); };
const https = (name, obj, urls) => { for (const u of urls) if (u && !/^https:\/\//.test(u)) err(`${name} "${obj.id}": 링크는 https:// 로 시작해야 합니다 (${u})`); };
const STATUS = ['published', 'draft', 'review', 'recheck', 'hidden'];

expectCount('도구', tools, 10); expectCount('기능', features, 5); expectCount('용어', concepts, 50);
expectCount('실습', missions, 10); expectCount('퀴즈', quizzes, 50); expectCount('FAQ', faqs, 20); expectCount('비교 카드', comparisons, 5);
for (const [n, l] of [['도구', tools], ['기능', features], ['용어', concepts], ['실습', missions], ['퀴즈', quizzes], ['FAQ', faqs], ['비교 카드', comparisons]]) unique(n, l);

const purposeIds = new Set(categories.purposes.map((p) => p.id));
for (const t of tools) {
  need('도구', t, ['id', 'slug', 'name', 'category', 'definition', 'planConditions', 'reviewStatus', 'publishStatus']);
  if (t.slug !== t.id) err(`도구 "${t.id}": slug 는 id 와 같아야 합니다.`);
  for (const p of t.purposes) if (!purposeIds.has(p)) err(`도구 "${t.id}": 없는 목적 "${p}"`);
  if (t.keyFeatures.length < 3 || t.keyFeatures.length > 5) err(`도구 "${t.id}": 핵심 기능은 3~5개여야 합니다.`);
  refs('도구', t, 'relatedMissionIds', 'mission'); refs('도구', t, 'relatedConceptIds', 'concept');
  https('도구', t, [t.officialUrl, t.helpUrl, t.pricingUrl, ...t.sourceUrls]); date('도구', t);
  if (!STATUS.includes(t.publishStatus)) err(`도구 "${t.id}": publishStatus 값이 올바르지 않습니다.`);
  if (/\d[\d,]*\s?(원|달러|USD)|\$\s?\d/.test(JSON.stringify(t))) err(`도구 "${t.id}": 금액은 적지 않습니다(공식 요금제 링크 사용).`);
}
for (const p of purposeIds) if (!tools.some((t) => t.purposes.includes(p))) err(`목적 "${p}"에 해당하는 도구가 없습니다.`);

for (const f of features) {
  need('기능', f, ['id', 'title', 'englishName', 'definition', 'analogy', 'conditionsNote']);
  if (f.comparison.length !== 5) err(`기능 "${f.id}": 비교표는 5개 서비스여야 합니다.`);
  for (const r of f.comparison) {
    if (!['supported', 'partial', 'unsupported', 'unverified'].includes(r.status)) err(`기능 "${f.id}" ${r.service}: 지원 상태 값이 올바르지 않습니다.`);
    https('기능', f, [r.url]);
  }
  refs('기능', f, 'relatedMissionIds', 'mission'); refs('기능', f, 'relatedConceptIds', 'concept'); date('기능', f);
}

const catIds = new Set(categories.conceptCategories.map((c) => c.id));
for (const k of concepts) {
  need('용어', k, ['id', 'title', 'englishName', 'category', 'difficulty', 'definition', 'analogy', 'example']);
  if (!catIds.has(k.category)) err(`용어 "${k.id}": 없는 분류 "${k.category}"`);
  refs('용어', k, 'relatedConceptIds', 'concept'); refs('용어', k, 'relatedToolIds', 'tool'); refs('용어', k, 'relatedMissionIds', 'mission');
  https('용어', k, k.sourceUrls); date('용어', k);
  if (!quizzes.some((q) => q.conceptId === k.id)) err(`용어 "${k.id}": 퀴즈가 없습니다.`);
}

for (const q of quizzes) {
  if (!ids.concept.has(q.conceptId)) err(`퀴즈 "${q.id}": 없는 용어 "${q.conceptId}"`);
  if (q.options.length !== 4) err(`퀴즈 "${q.id}": 보기는 4개여야 합니다.`);
  if (!q.options.some((o) => o.id === q.correctAnswerId)) err(`퀴즈 "${q.id}": 정답 id 가 보기에 없습니다.`);
  need('퀴즈', q, ['question', 'explanation']);
}

for (const m of missions) {
  need('실습', m, ['id', 'title', 'objective', 'toolNote', 'accountNote', 'expectedResult', 'alternativeMission']);
  if (m.steps.length < 3 || m.steps.length > 5) err(`실습 "${m.id}": 단계는 3~5개여야 합니다.`);
  if (!['intro', 'work'].includes(m.level)) err(`실습 "${m.id}": level 은 intro 또는 work 입니다.`);
  refs('실습', m, 'toolIds', 'tool'); refs('실습', m, 'relatedConceptIds', 'concept'); refs('실습', m, 'relatedFeatureIds', 'feature'); date('실습', m);
}

for (const f of faqs) {
  need('FAQ', f, ['id', 'category', 'question', 'answer']);
  if (!categories.faqCategories.includes(f.category)) err(`FAQ "${f.id}": 없는 카테고리 "${f.category}"`);
  for (const r of f.relatedContentIds) { const [t, id] = r.split(':'); if (!ids[t]?.has(id)) err(`FAQ "${f.id}": 없는 관련 콘텐츠 "${r}"`); }
  https('FAQ', f, f.sourceUrls);
}

for (const c of comparisons) {
  if (c.items.length < 2) err(`비교 카드 "${c.id}": 비교 대상이 2개 이상이어야 합니다.`);
  refs('비교 카드', c, 'relatedConceptIds', 'concept');
}

if (brand.websiteUrl !== 'https://metislab.co.kr') err('brand.websiteUrl 이 공식 홈페이지 주소와 다릅니다.');
if (brand.contactEmail !== 'ceo@metislab.co.kr') err('brand.contactEmail 이 공식 이메일과 다릅니다.');
if (!/^\d{4}-\d{2}-\d{2}$/.test(metadata.lastUpdatedAt)) err('metadata.lastUpdatedAt 형식은 YYYY-MM-DD 입니다.');

if (errors.length) {
  console.error(`콘텐츠 검사 실패 (${errors.length}건)`);
  for (const e of errors) console.error(' - ' + e);
  process.exit(1);
}
console.log(`콘텐츠 검사 통과: 도구 ${tools.length} · 기능 ${features.length} · 용어 ${concepts.length} · 실습 ${missions.length} · 퀴즈 ${quizzes.length} · FAQ ${faqs.length} · 비교 카드 ${comparisons.length}`);
