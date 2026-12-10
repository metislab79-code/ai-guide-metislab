/** 도구 id → 질문 등록 화면의 '관련 AI 도구' 선택지 */
export const TOOL_OPTION: Record<string, string> = {
  chatgpt: 'ChatGPT', gemini: 'Gemini', claude: 'Claude', notebooklm: 'NotebookLM', perplexity: 'Perplexity',
  'ai-studio': 'Google AI Studio', flow: 'Google Flow', 'flow-music': 'AI 음악 제작 도구', copilot: 'Microsoft Copilot', canva: 'Canva',
};

export const LIMITS = { nickname: 20, title: 100, content: 2000 };
