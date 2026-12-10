import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ContentBundle, Concept, Faq, Feature, Mission, Tool } from '../types/content';

const FILES = ['tools', 'features', 'concepts', 'missions', 'quizzes', 'faq', 'comparisons', 'categories', 'brand', 'metadata'] as const;

type Loaded = ContentBundle & {
  toolById: Map<string, Tool>;
  featureById: Map<string, Feature>;
  conceptById: Map<string, Concept>;
  missionById: Map<string, Mission>;
};

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: Loaded };

const Ctx = createContext<Loaded | null>(null);

async function loadAll(): Promise<Loaded> {
  const results = await Promise.all(
    FILES.map(async (name) => {
      const res = await fetch(`${import.meta.env.BASE_URL}data/${name}.json`);
      if (!res.ok) throw new Error(name);
      return res.json();
    }),
  );
  const [tools, features, concepts, missions, quizzes, faqs, comparisons, categories, brand, metadata] = results;
  // 공개 상태(published)인 콘텐츠만 화면에 보여 줍니다.
  const pub = <T extends { publishStatus?: string }>(list: T[]) => list.filter((x) => (x.publishStatus ?? 'published') === 'published');
  const data = {
    tools: pub<Tool>(tools),
    features: pub<Feature>(features),
    concepts: pub<Concept>(concepts),
    missions: pub<Mission>(missions),
    quizzes: pub(quizzes),
    faqs: pub<Faq>(faqs).sort((a, b) => a.displayOrder - b.displayOrder),
    comparisons,
    categories,
    brand,
    metadata,
  } as ContentBundle;
  return {
    ...data,
    toolById: new Map(data.tools.map((x) => [x.id, x])),
    featureById: new Map(data.features.map((x) => [x.id, x])),
    conceptById: new Map(data.concepts.map((x) => [x.id, x])),
    missionById: new Map(data.missions.map((x) => [x.id, x])),
  };
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });

  const load = useCallback(() => {
    setState({ status: 'loading' });
    loadAll()
      .then((data) => setState({ status: 'ready', data }))
      .catch(() => setState({ status: 'error' }));
  }, []);

  useEffect(load, [load]);

  if (state.status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center p-6 text-muted" role="status" aria-live="polite">
        학습 콘텐츠를 불러오고 있어요…
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
        <p className="h-section">콘텐츠를 불러오지 못했어요</p>
        <p className="text-muted">인터넷 연결을 확인한 뒤 다시 시도해 주세요.</p>
        <button className="btn btn-primary btn-lg" onClick={load}>다시 시도</button>
      </div>
    );
  }
  return <Ctx.Provider value={state.data}>{children}</Ctx.Provider>;
}

export function useContent() {
  const v = useContext(Ctx);
  if (!v) throw new Error('ContentProvider가 필요합니다.');
  return v;
}

export type ContentType = 'tool' | 'feature' | 'concept' | 'mission' | 'faq' | 'qna';

export const TYPE_LABEL: Record<ContentType, string> = {
  tool: '도구', feature: '기능', concept: '개념', mission: '실습', faq: 'FAQ', qna: 'Q&A',
};

export function contentPath(type: ContentType, id: string) {
  switch (type) {
    case 'tool': return `/tools/${id}`;
    case 'feature': return `/features/${id}`;
    case 'concept': return `/concepts/${id}`;
    case 'mission': return `/missions/${id}`;
    case 'faq': return `/qna/faq#${id}`;
    case 'qna': return `/qna/questions/${id}`;
  }
}

/** "tool:chatgpt" 같은 참조를 제목과 주소로 바꿉니다. 없는 콘텐츠면 null. */
export function useResolveRef() {
  const c = useContent();
  return useMemo(
    () => (ref: string) => {
      const [type, id] = ref.split(':') as [ContentType, string];
      const title =
        type === 'tool' ? c.toolById.get(id)?.name
        : type === 'feature' ? c.featureById.get(id)?.title
        : type === 'concept' ? c.conceptById.get(id)?.title
        : type === 'mission' ? c.missionById.get(id)?.title
        : undefined;
      if (!title) return null;
      return { type, id, title, path: contentPath(type, id) };
    },
    [c],
  );
}
