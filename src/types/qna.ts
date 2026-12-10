export type AnswerView = {
  author_display_name: string;
  title: string;
  content: string;
  source_urls: string[];
  related_content_ids: string[];
  created_at: string;
  updated_at: string;
};

export type PublicQuestionSummary = {
  id: string;
  question_number: string;
  category: string;
  tool_id: string | null;
  nickname: string | null;
  title: string;
  answer_status: 'waiting' | 'answered';
  created_at: string;
  excerpt: string;
  answer_content: string | null;
};

export type QuestionView = {
  id?: string;
  question_number: string;
  category: string;
  tool_id: string | null;
  related_content_id: string | null;
  related_content_title: string | null;
  nickname: string | null;
  title: string;
  content: string;
  visibility?: 'public' | 'private';
  moderation_status?: 'pending' | 'approved' | 'hidden';
  answer_status: 'waiting' | 'answered';
  created_at: string;
  answer?: AnswerView | null;
};

export type NewQuestionInput = {
  category: string;
  tool: string;
  nickname: string;
  title: string;
  content: string;
  visibility: 'public' | 'private';
  consent: boolean;
  relatedContentId?: string;
  relatedContentTitle?: string;
};

/** 이 기기에 보관하는 나의 질문 조회 정보 */
export type MyQuestionRef = { number: string; code: string; title: string; createdAt: string };

export type AdminAnswer = {
  id: string;
  question_id: string;
  author_display_name: string;
  title: string;
  content: string;
  source_urls: string[];
  related_content_ids: string[];
  publish_status: 'draft' | 'published';
  created_at: string;
  updated_at: string;
};

export type AdminQuestion = {
  id: string;
  question_number: string;
  category: string;
  tool_id: string | null;
  related_content_id: string | null;
  related_content_title: string | null;
  nickname: string | null;
  title: string;
  content: string;
  visibility: 'public' | 'private';
  moderation_status: 'pending' | 'approved' | 'hidden';
  answer_status: 'waiting' | 'answered';
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  answers: AdminAnswer | AdminAnswer[] | null;
};

export type FaqRow = {
  id: string;
  category: string;
  question: string;
  answer: string;
  related_content_ids: string[];
  source_urls: string[];
  display_order: number;
  last_verified_at: string | null;
  publish_status: 'draft' | 'review' | 'published' | 'recheck' | 'hidden';
};
