// 콘텐츠 데이터(public/data/*.json) 구조 정의
// 콘텐츠를 수정할 때는 이 구조를 지켜 주세요. `npm run validate`로 검사할 수 있습니다.

/** 공개 상태: published(공개) | draft(초안) | review(검수 중) | recheck(재검토) | hidden(숨김) */
export type PublishStatus = 'published' | 'draft' | 'review' | 'recheck' | 'hidden';

/** 검수 상태: verified(공식 자료 확인) | partial(일부만 확인) | needs-check(확인 필요) */
export type ReviewStatus = 'verified' | 'partial' | 'needs-check';

export type PurposeId =
  | 'writing' | 'summary' | 'search' | 'design' | 'video' | 'music' | 'data' | 'app';

export interface Tool {
  id: string;            // 예: "chatgpt" (변경 금지, URL에도 사용)
  slug: string;          // id와 동일
  name: string;          // 화면에 보이는 이름
  englishName?: string;
  aliases: string[];     // 검색용 별칭 (예: "챗지피티")
  category: string;      // 분류 (예: "범용 AI 비서")
  purposes: PurposeId[];
  definition: string;    // 한 줄 정의
  recommendedFor: string[];   // 이런 분에게 추천해요
  useCases: string[];         // 이럴 때 사용하세요
  gettingStarted: string[];   // 시작하는 방법
  keyFeatures: { name: string; description: string }[]; // 3~5개
  usageSteps: string[];       // 단계별 사용법
  workExamples: string[];     // 업무 활용 사례
  examplePrompts: { title: string; prompt: string }[];
  planConditions: string;     // 무료/유료 제공 범위 (금액 기재 금지)
  pricingUrl: string | null;  // 공식 요금제 페이지
  officialUrl: string | null; // 공식 서비스 주소 (미검증이면 null)
  helpUrl: string | null;     // 공식 도움말
  relatedMissionIds: string[];
  relatedConceptIds: string[];
  precautions: string[];
  notice?: string;            // 명칭 변경 등 중요한 안내
  tags: string[];
  sourceUrls: string[];
  lastVerifiedAt: string;     // YYYY-MM-DD
  reviewStatus: ReviewStatus;
  publishStatus: PublishStatus;
}

export type SupportStatus = 'supported' | 'partial' | 'unsupported' | 'unverified';

export interface FeatureComparisonRow {
  service: string;       // AI 서비스명
  officialName: string;  // 공식 기능명
  status: SupportStatus; // 지원 | 부분 지원 | 미지원 | 확인 필요
  access: string;        // 접근 방법
  condition: string;     // 이용 조건
  difference: string;    // 기능 차이
  url: string | null;    // 공식 링크
}

export interface Feature {
  id: string;
  slug: string;
  title: string;
  englishName: string;
  aliases: string[];
  definition: string;
  analogy: string;
  whenToUse: string[];
  workExamples: string[];
  comparison: FeatureComparisonRow[]; // ChatGPT, Gemini, Claude, Perplexity, Gemini Notebook 순서
  conditionsNote: string;
  relatedConceptIds: string[];
  relatedMissionIds: string[];
  precautions: string[];
  tags: string[];
  sourceUrls: string[];
  lastVerifiedAt: string;
  reviewStatus: ReviewStatus;
  publishStatus: PublishStatus;
}

export interface Concept {
  id: string;
  slug: string;
  title: string;         // 한글 용어명
  englishName: string;   // 영문명 및 약어
  aliases: string[];
  category: string;      // categories.json의 conceptCategories id
  difficulty: '입문' | '기초' | '활용';
  definition: string;    // 한 문장 정의
  analogy: string;       // 쉽게 비유하면?
  example: string;       // 실제 업무 활용 사례
  relatedConceptIds: string[];
  relatedToolIds: string[];
  relatedMissionIds: string[];
  tags: string[];
  sourceUrls: string[];
  lastVerifiedAt: string;
  publishStatus: PublishStatus;
}

export interface Quiz {
  id: string;            // "q-<conceptId>"
  conceptId: string;
  category: string;
  question: string;
  options: { id: 'a' | 'b' | 'c' | 'd'; text: string }[];
  correctAnswerId: 'a' | 'b' | 'c' | 'd';
  explanation: string;
  difficulty: '입문' | '기초' | '활용';
  publishStatus: PublishStatus;
}

export interface MissionStep {
  title: string;
  description: string;
  prompt?: string;       // 복사용 프롬프트
}

export interface Mission {
  id: string;            // "m01" ~ "m10"
  number: number;
  title: string;
  level: 'intro' | 'work'; // 입문 실습 | 업무 활용 실습
  objective: string;
  difficulty: '입문' | '기초' | '활용';
  estimatedMinutes: number;
  toolIds: string[];
  toolNote: string;      // 사용할 도구 설명
  prerequisites: string[];
  accountNote: string;   // 계정 및 이용 조건
  steps: MissionStep[];  // 3~5개
  expectedResult: string;
  precautions: string[];
  alternativeMission: string;
  relatedConceptIds: string[];
  relatedFeatureIds: string[];
  lastVerifiedAt: string;
  reviewStatus: ReviewStatus;
  publishStatus: PublishStatus;
}

export interface Faq {
  id: string;            // "faq-01"
  category: string;      // categories.json의 faqCategories 중 하나(한글 이름)
  question: string;
  answer: string;        // 문단은 \n\n 으로 구분
  relatedContentIds: string[]; // "tool:chatgpt", "feature:web-search", "concept:mcp", "mission:m01"
  sourceUrls: string[];
  displayOrder: number;
  lastVerifiedAt: string;
  publishStatus: PublishStatus;
}

export interface ComparisonCard {
  id: string;
  title: string;         // 예: "스킬 vs 커넥터 vs MCP vs 플러그인"
  intro: string;
  items: { name: string; summary: string; analogy: string; example: string }[];
  common: string;        // 공통점
  difference: string;    // 핵심 차이
  relatedConceptIds: string[];
  lastVerifiedAt: string;
}

export interface Categories {
  purposes: { id: PurposeId; title: string; icon: string; description: string }[];
  conceptCategories: { id: string; title: string; description: string }[];
  faqCategories: string[];
  questionCategories: string[];
  questionTools: string[];
}

export interface Brand {
  brandName: string;
  productName: string;
  tagline: string;
  websiteUrl: string;
  contactEmail: string;
  services: string;
  educationFields: string[];
  emailSubject: string;
  emailBody: string;
}

export interface Metadata {
  contentVersion: string;
  lastUpdatedAt: string;
  notes: string[];
}

export interface ContentBundle {
  tools: Tool[];
  features: Feature[];
  concepts: Concept[];
  missions: Mission[];
  quizzes: Quiz[];
  faqs: Faq[];
  comparisons: ComparisonCard[];
  categories: Categories;
  brand: Brand;
  metadata: Metadata;
}
