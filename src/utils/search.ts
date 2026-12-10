import type { ContentBundle } from '../types/content';
import type { ContentType } from '../hooks/useContent';
import { contentPath } from '../hooks/useContent';

export type SearchDoc = {
  type: ContentType;
  id: string;
  title: string;
  subtitle: string;
  path: string;
  aliases: string[];
  tags: string[];
  body: string;
};

export type SearchHit = SearchDoc & { score: number };

/** 검색어 정규화: 소문자, 공백·기호 제거 (예: "Deep Research" = "deepresearch") */
export function normalize(s: string) {
  return s.normalize('NFC').toLowerCase().replace(/[\s\-_.·,/()[\]'"!?:]+/g, '');
}

export function buildIndex(c: ContentBundle): SearchDoc[] {
  const purposeTitle = new Map(c.categories.purposes.map((p) => [p.id, p.title]));
  const docs: SearchDoc[] = [];
  for (const t of c.tools) {
    docs.push({
      type: 'tool', id: t.id, title: t.name, subtitle: t.definition, path: contentPath('tool', t.id),
      aliases: [...t.aliases, t.englishName ?? ''],
      tags: [...t.tags, t.category, ...t.purposes.map((p) => purposeTitle.get(p) ?? '')],
      body: [t.useCases, t.recommendedFor, t.workExamples, t.keyFeatures.map((k) => `${k.name} ${k.description}`)].flat().join(' '),
    });
  }
  for (const f of c.features) {
    docs.push({
      type: 'feature', id: f.id, title: f.title, subtitle: f.definition, path: contentPath('feature', f.id),
      aliases: [...f.aliases, f.englishName], tags: f.tags,
      body: [f.analogy, f.whenToUse, f.workExamples, f.comparison.map((r) => `${r.service} ${r.officialName}`)].flat().join(' '),
    });
  }
  for (const k of c.concepts) {
    docs.push({
      type: 'concept', id: k.id, title: k.title, subtitle: k.definition, path: contentPath('concept', k.id),
      aliases: [...k.aliases, k.englishName], tags: k.tags, body: `${k.analogy} ${k.example}`,
    });
  }
  for (const m of c.missions) {
    docs.push({
      type: 'mission', id: m.id, title: m.title, subtitle: m.objective, path: contentPath('mission', m.id),
      aliases: [`MISSION ${String(m.number).padStart(2, '0')}`, `미션 ${m.number}`], tags: [m.toolNote],
      body: [m.expectedResult, m.steps.map((s) => `${s.title} ${s.description}`)].flat().join(' '),
    });
  }
  for (const f of c.faqs) {
    docs.push({
      type: 'faq', id: f.id, title: f.question, subtitle: f.answer.split('\n')[0], path: contentPath('faq', f.id),
      aliases: [], tags: [f.category], body: f.answer,
    });
  }
  return docs;
}

function scoreDoc(doc: SearchDoc, q: string): number {
  const title = normalize(doc.title);
  if (title === q) return 100;                                   // 1. 제목 정확 일치
  const aliases = doc.aliases.map(normalize).filter(Boolean);
  if (aliases.includes(q)) return 90;                            // 2. 별칭 일치
  if (title.startsWith(q)) return 80;
  if (title.includes(q)) return 70;
  if (aliases.some((a) => a.includes(q))) return 60;
  if (doc.tags.map(normalize).some((t) => t && (t.includes(q) || (q.length >= 2 && q.includes(t) && t.length >= 2)))) return 50; // 3. 키워드·태그
  if (normalize(doc.subtitle).includes(q)) return 30;
  if (normalize(doc.body).includes(q)) return 20;                // 4. 본문
  return 0;
}

export function search(docs: SearchDoc[], query: string): SearchHit[] {
  const q = normalize(query);
  if (!q) return [];
  const tokens = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  const hits: SearchHit[] = [];
  for (const doc of docs) {
    let score = scoreDoc(doc, q);
    if (!score && tokens.length > 1) {
      // 여러 단어 검색: 모든 단어가 어딘가에 들어 있으면 결과에 포함
      const each = tokens.map((t) => scoreDoc(doc, t));
      if (each.every((s) => s > 0)) score = Math.min(...each) * 0.6;
    }
    if (score > 0) hits.push({ ...doc, score });
  }
  const order: Record<string, number> = { tool: 0, feature: 1, concept: 2, mission: 3, faq: 4, qna: 5 };
  return hits.sort((a, b) => b.score - a.score || order[a.type] - order[b.type] || a.title.localeCompare(b.title, 'ko'));
}
