-- FAQ 초기 데이터 (public/data/faq.json 에서 자동 생성: npm run seed:faq)
-- Supabase SQL Editor 에서 0001_qna.sql 을 실행한 뒤 이 파일을 실행하세요.
-- 관리자 화면(FAQ 관리 > 기본 FAQ 가져오기)으로도 같은 작업을 할 수 있습니다.
insert into public.faqs (id, category, question, answer, related_content_ids, source_urls, display_order, last_verified_at, publish_status)
values
  ('faq-01', 'AI 시작하기', '생성형 AI란 무엇인가요?', '생성형 AI는 글, 그림, 음악, 영상 같은 새로운 결과물을 만들어 주는 인공지능이에요. 사람이 말하듯 글로 요청하면 그에 맞는 답을 만들어 줘요.

예를 들어 ‘회의 안내문을 써 주세요’라고 쓰면 안내문 초안을 바로 써 줘요. ChatGPT, Gemini, Claude가 대표적인 생성형 AI 서비스예요.

다만 생성형 AI는 그럴듯한 답을 만들어 내는 도구라서 틀린 내용을 말할 때도 있어요. 초안을 빠르게 만드는 조수로 쓰고, 중요한 내용은 사람이 꼭 확인해 주세요.', '["concept:generative-ai","concept:llm","mission:m01"]'::jsonb, '[]'::jsonb, 1, '2026-12-10', 'published'),
  ('faq-02', 'AI 시작하기', 'AI를 처음 사용할 때 어떤 도구가 좋은가요?', '처음이라면 ChatGPT, Gemini, Claude 중 하나만 골라서 시작해 보세요. 세 도구 모두 무료로 시작할 수 있고, 입력창에 글을 써서 보내는 방식이 같아요.

고르기 어렵다면 이렇게 해 보세요. 구글 계정을 이미 쓰고 있다면 Gemini가 가입 없이 바로 시작하기 편해요. 그 밖에는 주변에서 많이 쓰는 도구를 고르면 물어볼 사람이 있어서 좋아요.

어느 도구가 가장 좋다고 딱 정하기는 어려워요. 하나를 2주 정도 써 본 뒤 다른 도구에 같은 질문을 해 보면 나에게 맞는 도구를 찾을 수 있어요. 이 앱의 미션 1부터 따라 해 보세요.', '["tool:chatgpt","tool:gemini","tool:claude","mission:m01"]'::jsonb, '[]'::jsonb, 2, '2026-12-10', 'published'),
  ('faq-03', 'AI 도구 사용법', 'ChatGPT와 Gemini의 차이는 무엇인가요?', 'ChatGPT는 OpenAI가, Gemini는 구글이 만든 AI 서비스예요. 둘 다 질문에 답하고, 글을 쓰고, 자료를 요약하는 기본 기능은 비슷해요.

가장 큰 차이는 연결되는 서비스예요. Gemini는 구글 계정으로 쓰고, 연결된 앱(Connected Apps)을 통해 구글 캘린더 같은 구글 서비스와 함께 쓸 수 있어요. ChatGPT는 검색(Search), 심층리서치(Deep research), 프로젝트(Projects), 에이전트 기능인 Work 등을 제공해요.

같은 기능이라도 이름이 달라요. 예를 들어 문서를 옆에 띄워 고치는 작업 공간은 Gemini에서 Canvas라고 불러요. ChatGPT의 canvas는 현재 이전 모델에서만 제공돼요. 기능과 이용 조건은 자주 바뀌니 각 서비스의 공식 안내를 확인해 주세요.', '["tool:chatgpt","tool:gemini","feature:canvas-workspace"]'::jsonb, '["https://help.openai.com/en/articles/6825453-chatgpt-release-notes","https://support.google.com/gemini/answer/16275805","https://gemini.google/us/release-notes/"]'::jsonb, 3, '2026-12-10', 'published'),
  ('faq-04', 'AI 도구 사용법', 'Claude는 어떤 업무에 적합한가요?', 'Claude는 Anthropic이 만든 AI 서비스예요. 보고서나 안내문 같은 글을 쓰고 다듬는 일, 긴 문서를 읽고 요약하는 일에 많이 쓰여요.

아티팩트(Artifacts) 기능을 쓰면 문서나 간단한 앱을 대화창 옆에 따로 띄워서 만들고 고칠 수 있어요. 프로젝트(Projects)에 자주 쓰는 자료와 지침을 모아 두면 같은 설명을 반복하지 않아도 돼요.

무료로도 시작할 수 있어요. 다만 조사 기능인 Research처럼 유료 플랜에서만 쓸 수 있는 기능도 있어요. 어떤 도구가 내 업무에 맞는지는 같은 질문을 여러 도구에 해 보고 직접 비교하는 것이 가장 정확해요.', '["tool:claude","concept:artifact","concept:project"]'::jsonb, '["https://support.claude.com","https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them","https://support.claude.com/en/articles/11088861-use-research-on-claude"]'::jsonb, 4, '2026-12-10', 'published'),
  ('faq-05', '무료 및 유료 서비스', '무료 AI와 유료 AI는 무엇이 다른가요?', '대부분의 AI 서비스는 무료로 시작할 수 있어요. 무료와 유료의 차이는 보통 세 가지예요. 하루에 쓸 수 있는 양, 쓸 수 있는 모델의 성능, 그리고 일부 고급 기능의 사용 여부예요.

예를 들어 심층리서치나 에이전트 같은 기능은 무료에서 횟수가 적거나 유료에서만 쓸 수 있는 경우가 있어요. 서비스마다 조건이 다르고 자주 바뀌어요.

처음에는 무료로 충분히 써 보세요. 사용량 제한에 자주 걸리거나 꼭 필요한 기능이 생겼을 때 유료를 고민해도 늦지 않아요. 요금과 제공 범위는 반드시 각 서비스의 공식 요금제 페이지에서 확인해 주세요.', '["tool:chatgpt","tool:gemini","tool:claude","concept:team-plan"]'::jsonb, '["https://chatgpt.com/pricing","https://one.google.com/about/google-ai-plans/","https://claude.com/pricing","https://www.perplexity.ai/hub/pricing"]'::jsonb, 5, '2026-12-10', 'published'),
  ('faq-06', '프롬프트 작성', '프롬프트는 어떻게 작성하나요?', '프롬프트는 AI에게 보내는 요청 글이에요. 신입 직원에게 일을 부탁하듯이 구체적으로 쓰면 돼요.

다음 네 가지를 넣어 보세요. 첫째, 역할이에요. 예: 당신은 공공기관 홍보 담당자입니다. 둘째, 상황과 목적이에요. 누가 읽는 글인지, 왜 필요한지 적어요. 셋째, 할 일이에요. 무엇을 써 달라는지 분명히 적어요. 넷째, 형식이에요. 분량, 말투, 표나 목록 같은 모양을 정해요.

한 번에 완벽하게 쓰지 않아도 괜찮아요. 답을 보고 ‘더 짧게’, ‘더 쉽게’, ‘표로 바꿔서’처럼 이어서 요청하면 점점 좋아져요. 이 앱의 미션 1과 미션 2에서 직접 연습해 볼 수 있어요.', '["concept:prompt","concept:persona","mission:m01","mission:m02"]'::jsonb, '[]'::jsonb, 6, '2026-12-10', 'published'),
  ('faq-07', 'AI 시작하기', 'AI 답변이 틀릴 수도 있나요?', '네, 틀릴 수 있어요. AI는 사실이 아닌 내용을 그럴듯하게 지어낼 때가 있어요. 이것을 환각(할루시네이션)이라고 불러요.

특히 숫자, 날짜, 법령, 사람 이름, 최신 소식에서 자주 틀려요. 말투가 자신 있어 보여도 정확하다는 뜻은 아니에요.

그래서 중요한 내용은 꼭 확인해 주세요. 출처를 물어보고, 원문을 직접 읽고, 공식 기관 자료와 비교해 보세요. AI의 답은 초안으로 쓰고 마지막 판단은 사람이 한다고 생각하면 안전해요.', '["concept:hallucination","concept:source-check","mission:m03"]'::jsonb, '[]'::jsonb, 7, '2026-12-10', 'published'),
  ('faq-08', 'AI 도구 사용법', 'AI 답변의 출처는 어떻게 확인하나요?', '웹 검색 기능을 쓰면 AI가 답과 함께 출처를 보여 줘요. Perplexity는 기본으로 출처를 보여 주고, ChatGPT와 Claude는 웹 검색(Web search)을 켜거나 최신 정보를 물으면 출처가 붙어요.

확인하는 순서는 이래요. 1) 답에 붙은 숫자나 출처 이름을 눌러요. 2) 열린 원문에서 AI가 말한 내용이 실제로 있는지 찾아요. 3) 글을 쓴 곳이 믿을 만한 기관이나 언론인지 봐요. 4) 작성 날짜가 너무 오래되지 않았는지 확인해요.

출처가 붙어 있어도 요약이 틀리거나, 출처에 없는 내용을 말할 때가 있어요. 출처가 없는 답이라면 ‘출처를 알려 주세요’라고 다시 물어보고, 알려 준 주소가 실제로 열리는지도 확인해 주세요.', '["concept:source-check","feature:web-search","tool:perplexity","mission:m03"]'::jsonb, '["https://help.openai.com/en/articles/9237897-chatgpt-search","https://support.claude.com/en/articles/10684626-enable-and-use-web-search"]'::jsonb, 8, '2026-12-10', 'published'),
  ('faq-09', 'AI 기능', '심층리서치란 무엇인가요?', '심층리서치는 AI가 여러 웹 자료를 스스로 찾아 읽고, 출처가 달린 보고서로 정리해 주는 기능이에요. 일반 대화보다 시간이 더 걸리지만 훨씬 많은 자료를 살펴봐요.

서비스마다 이름이 조금씩 달라요. ChatGPT는 Deep research, Gemini와 Perplexity는 Deep Research, Claude는 Research라고 불러요. 보통 입력창의 + 또는 파일 추가 버튼에서 찾을 수 있고, 메뉴 이름은 바뀔 수 있어요.

이용 조건도 달라요. Gemini는 모든 사용자가 쓸 수 있다고 안내되어 있고, Claude의 Research는 유료 플랜 전용이에요. ChatGPT는 무료에서 제한적으로 제공돼요. 보고서에도 틀린 내용이 있을 수 있으니 중요한 숫자는 출처를 눌러 확인해 주세요.', '["feature:deep-research","concept:deep-research","mission:m04"]'::jsonb, '["https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt","https://support.google.com/gemini/answer/15719111","https://support.claude.com/en/articles/11088861-use-research-on-claude","https://www.perplexity.ai/help-center/en/articles/10738684-what-is-research-mode"]'::jsonb, 9, '2026-12-10', 'published'),
  ('faq-10', 'AI 기능', '캔버스와 아티팩트는 무엇인가요?', '둘 다 대화창 옆에 결과물을 따로 띄워 놓고 만들고 고치는 작업 공간이에요. 대화는 왼쪽에서 하고, 문서나 앱은 오른쪽에서 보는 식이에요. 긴 글을 고칠 때 전체를 다시 받지 않아도 돼서 편해요.

이름은 서비스마다 달라요. Gemini에서는 Canvas(캔버스), Claude에서는 Artifacts(아티팩트)라고 불러요. 문서뿐 아니라 간단한 앱이나 코드도 만들어서 바로 눌러 볼 수 있어요.

Gemini의 Canvas는 무료로 쓸 수 있다고 안내되어 있고, Claude의 아티팩트도 무료에서 만들 수 있지만 일부 유형은 유료예요. ChatGPT의 canvas는 현재 이전 모델에서만 제공돼요. 이 앱의 미션 6과 미션 7에서 직접 해 볼 수 있어요.', '["feature:canvas-workspace","concept:canvas","concept:artifact","mission:m06"]'::jsonb, '["https://support.google.com/gemini/answer/16047321","https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them"]'::jsonb, 10, '2026-12-10', 'published'),
  ('faq-11', 'AI 전문 용어', 'MCP란 무엇인가요?', 'MCP는 Model Context Protocol의 줄임말이에요. AI 프로그램을 캘린더, 문서함, 업무 프로그램 같은 바깥 시스템에 연결하기 위한 공개 표준이에요.

쉽게 비유하면 여러 기기를 하나의 모양으로 꽂을 수 있게 해 주는 공통 충전 단자 같은 거예요. 서비스마다 연결 방법을 따로 만들지 않고 같은 규칙으로 연결할 수 있게 해 줘요.

일반 사용자는 MCP를 직접 다룰 일이 거의 없어요. AI 서비스 화면에서 커넥터나 연결된 앱을 켜는 것으로 충분해요. 다만 연결하면 AI가 내 자료를 볼 수 있게 되니, 어떤 권한을 주는지는 꼭 확인해 주세요.', '["concept:mcp","concept:mcp-server","concept:connector","mission:m09"]'::jsonb, '["https://modelcontextprotocol.io/"]'::jsonb, 11, '2026-12-10', 'published'),
  ('faq-12', 'AI 전문 용어', '커넥터와 스킬은 무엇이 다른가요?', '커넥터는 AI를 다른 서비스와 이어 주는 연결 통로예요. 캘린더나 문서함을 연결하면 AI가 그 안의 내용을 보고 답할 수 있어요. Claude에서는 Connectors, Gemini에서는 연결된 앱(Connected Apps)이라고 불러요.

스킬은 AI에게 일하는 방법을 미리 알려 주는 업무 설명서예요. 예를 들어 ‘민원 답변은 이런 형식으로 써 주세요’라는 지침을 저장해 두고 필요할 때 불러 써요. Claude와 Gemini 모두 Skills(스킬)라는 이름을 써요.

정리하면 커넥터는 무엇을 볼 수 있는지를 넓혀 주고, 스킬은 어떻게 일할지를 정해 줘요. 둘을 함께 쓰면 연결된 자료를 정해진 방식으로 처리하게 할 수 있어요. Gemini의 예전 기능인 Gems는 스킬로 바뀌고 있어요.', '["concept:connector","concept:skill","mission:m08","mission:m09"]'::jsonb, '["https://support.claude.com/en/articles/12512176-what-are-skills","https://academy.claude.com/tutorials/getting-started-with-connectors","https://support.google.com/gemini/answer/18560919"]'::jsonb, 12, '2026-12-10', 'published'),
  ('faq-13', 'AI 전문 용어', 'AI 에이전트란 무엇인가요?', 'AI 에이전트는 질문에 답만 하는 것이 아니라, 목표를 주면 여러 단계를 스스로 계획하고 실행하는 AI예요. 예를 들어 자료를 찾고, 정리하고, 파일로 만드는 일을 이어서 해 줘요.

챗봇이 물어보면 대답해 주는 상담원이라면, 에이전트는 일을 맡기면 처리하고 결과를 가져오는 비서에 가까워요.

서비스마다 이름이 달라요. ChatGPT는 Work, Gemini는 Task, Claude는 Claude Cowork, Perplexity는 Computer라고 불러요. 유료 플랜에서만 되거나 무료에서는 제한적인 경우가 많아요. 에이전트는 사람 대신 실제 행동을 하므로, 어떤 권한을 주는지와 결과가 맞는지를 꼭 확인해 주세요.', '["feature:agent","concept:agent","concept:tool-calling"]'::jsonb, '["https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex","https://support.google.com/gemini/answer/17094507","https://support.claude.com/en/articles/16761823-claude-cowork-and-chat-are-one-claude","https://www.perplexity.ai/help-center/en/articles/13837784-what-is-computer"]'::jsonb, 13, '2026-12-10', 'published'),
  ('faq-14', 'AI 전문 용어', '바이브코딩이란 무엇인가요?', '바이브코딩은 코드를 직접 쓰지 않고, 만들고 싶은 것을 말로 설명해서 AI가 프로그램을 만들게 하는 방식이에요. ‘이런 계산기를 만들어 주세요’라고 쓰면 AI가 코드를 쓰고 바로 실행해 보여 줘요.

코딩을 몰라도 간단한 계산기, 체크리스트, 설문 화면 같은 것을 만들어 볼 수 있어요. Gemini의 Canvas나 Claude의 아티팩트에서 해 볼 수 있고, Google AI Studio에도 앱을 만드는 기능이 있어요.

다만 AI가 만든 프로그램에는 오류나 보안 문제가 있을 수 있어요. 직접 눌러 보며 결과가 맞는지 확인하고, 개인정보나 업무 자료를 다루는 용도로는 전문가의 검토 없이 쓰지 않는 것이 좋아요. 미션 7에서 직접 체험해 보세요.', '["concept:vibe-coding","tool:ai-studio","mission:m07"]'::jsonb, '["https://support.google.com/gemini/answer/16047321","https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them"]'::jsonb, 14, '2026-12-10', 'published'),
  ('faq-15', '개인정보 및 보안', 'AI에 회사 문서를 올려도 되나요?', '먼저 소속 회사나 기관의 보안 규정을 확인해 주세요. 규정이 가장 우선이에요. 허락 없이 개인정보가 담긴 자료나 내부 문서를 올리면 안 돼요. 규정을 잘 모르겠다면 보안 담당 부서에 먼저 물어보세요.

허용된 경우에도 꼭 필요한 부분만 올리고, 이름과 연락처 같은 개인정보는 지우거나 가상의 내용으로 바꿔 주세요. 회사가 계약한 업무용 AI가 있다면 개인 계정 대신 그것을 써 주세요.

참고로 서비스마다 내 대화를 AI 학습에 쓰지 않도록 하는 설정이 있어요. ChatGPT는 설정의 Data controls 안에 ‘Improve the model for everyone’, Claude는 설정의 Privacy 안에 ‘Help Improve our AI models’ 항목이 있어요. Gemini는 Gemini 기록 관련 설정에서 조정하며, 이름이 바뀌는 중이에요. 기록을 남기지 않는 임시 채팅도 있어요. ChatGPT는 Temporary chat, Gemini는 Temporary Chat, Claude는 Incognito chats라고 불러요.

이런 설정을 켜도 올려도 된다는 뜻은 아니에요. 설정은 보조 수단이고, 판단 기준은 언제나 소속 기관의 규정이에요.', '["concept:company-data-protection","concept:training-opt-out","concept:temporary-chat","concept:privacy"]'::jsonb, '["https://help.openai.com/en/articles/7730893-data-controls-faq","https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-model-improvement-privacy-settings","https://support.google.com/gemini/answer/13594961","https://help.openai.com/en/articles/8914046-temporary-chat-faq","https://support.claude.com/en/articles/12260368-use-incognito-chats"]'::jsonb, 15, '2026-12-10', 'published'),
  ('faq-16', '개인정보 및 보안', 'AI가 만든 이미지의 저작권은 어떻게 되나요?', 'AI가 만든 이미지의 저작권은 아직 법적으로 정리가 끝나지 않은 문제예요. 나라마다 기준이 다르고, 지금도 논의가 계속되고 있어요. 그래서 한마디로 ‘된다’ 또는 ‘안 된다’고 말하기 어려워요.

또 서비스마다 이용 약관이 달라요. 만든 이미지를 상업적으로 써도 되는지, AI로 만들었다고 표시해야 하는지는 각 서비스의 약관을 직접 확인해 주세요. 약관은 바뀔 수 있으니 쓰기 직전에 다시 보는 것이 좋아요.

실제 인물, 유명 캐릭터, 특정 작가의 그림체를 따라 한 이미지는 다른 사람의 권리를 침해할 수 있으니 피해 주세요. 홍보물, 판매 상품, 공식 간행물처럼 중요한 용도라면 사용하기 전에 전문가의 자문을 받으시길 권해요.', '["concept:copyright","concept:image-generation","concept:deepfake"]'::jsonb, '[]'::jsonb, 16, '2026-12-10', 'published'),
  ('faq-17', 'AI 시작하기', '스마트폰에서도 AI를 사용할 수 있나요?', '네, 사용할 수 있어요. 대부분의 AI 서비스는 스마트폰 앱이나 스마트폰의 인터넷 브라우저에서 쓸 수 있어요.

시작하는 순서는 이래요. 1) 앱 장터(플레이 스토어 또는 앱 스토어)에서 서비스 이름을 검색해요. 2) 만든 회사 이름을 보고 공식 앱인지 확인해요. 이름이 비슷한 다른 앱이 많으니 주의해 주세요. 3) 설치한 뒤 로그인하고 입력창에 질문을 써요. 앱 설치가 부담스러우면 브라우저에서 공식 주소로 들어가도 돼요.

스마트폰에서는 자판 대신 마이크 버튼을 눌러 말로 질문할 수도 있어요. 다만 일부 기능은 PC에서만 되거나 화면이 좁아 불편할 수 있어요. 긴 문서 작업은 PC에서 하는 것이 편해요.', '["tool:chatgpt","tool:gemini","tool:claude","concept:voice-mode"]'::jsonb, '[]'::jsonb, 17, '2026-12-10', 'published'),
  ('faq-18', '실습 및 오류 해결', '프롬프트 복사가 안 되면 어떻게 하나요?', '먼저 복사 버튼을 한 번 더 눌러 보세요. 잠깐의 오류로 복사가 안 됐을 수 있어요.

그래도 안 되면 직접 복사해 주세요. 프롬프트 글자를 손가락으로 길게 누르면 글자가 선택돼요. 선택 범위를 끝까지 넓힌 뒤 ‘복사’를 누르면 돼요. 그다음 AI 앱의 입력창을 길게 눌러 ‘붙여넣기’를 선택하세요.

카카오톡 같은 앱 안에서 열린 화면(인앱 브라우저)에서는 복사가 막힐 때가 있어요. 이럴 때는 크롬, 삼성 인터넷, 사파리 같은 일반 브라우저에서 이 앱을 다시 열어 주세요. 화면의 메뉴에서 ‘다른 브라우저로 열기’를 고르거나, 주소를 복사해서 브라우저에 붙여 넣으면 돼요.', '["concept:prompt","mission:m01"]'::jsonb, '[]'::jsonb, 18, '2026-12-10', 'published'),
  ('faq-19', '실습 및 오류 해결', 'AI GUIDE를 홈 화면에 추가하려면 어떻게 하나요?', '홈 화면에 추가하면 앱처럼 아이콘을 눌러 바로 열 수 있어요.

안드로이드폰(크롬 또는 삼성 인터넷)에서는 이렇게 해 주세요. 1) 브라우저에서 AI GUIDE를 열어요. 2) 브라우저 메뉴 버튼을 눌러요. 3) ‘홈 화면에 추가’ 또는 ‘앱 설치’를 눌러요. 4) 추가 버튼을 누르면 홈 화면에 아이콘이 생겨요.

아이폰(사파리)에서는 이렇게 해 주세요. 1) 사파리에서 AI GUIDE를 열어요. 2) 공유 버튼(네모에서 화살표가 위로 나가는 모양)을 눌러요. 3) 목록을 내려 ‘홈 화면에 추가’를 눌러요. 4) 오른쪽 위의 추가를 눌러요.

이 안내는 앱의 설정 화면에서도 다시 볼 수 있어요. 카카오톡 등 다른 앱 안에서 열었다면 메뉴가 보이지 않을 수 있으니 크롬, 삼성 인터넷, 사파리에서 열어 주세요.', '["mission:m01"]'::jsonb, '[]'::jsonb, 19, '2026-12-10', 'published'),
  ('faq-20', '교육 및 강의 문의', '메티스랩 AI 교육은 어떻게 신청하나요?', '메티스랩 누리집(https://metislab.co.kr)을 방문하시거나 이메일(ceo@metislab.co.kr)로 문의해 주세요.

이 앱에서도 바로 문의할 수 있어요. ‘교육 및 강의 문의’ 화면에서 문의 버튼을 누르면 문의 양식이 적힌 이메일 작성 화면이 열려요. 기관명, 교육 대상, 희망 일정, 원하는 교육 내용을 적어서 보내 주시면 돼요.

이메일 앱이 열리지 않으면 위 이메일 주소를 복사해서 쓰시는 메일 서비스에서 직접 보내 주세요. 문의하실 때 개인정보는 꼭 필요한 만큼만 적어 주세요.', '["mission:m01"]'::jsonb, '["https://metislab.co.kr"]'::jsonb, 20, '2026-12-10', 'published')
on conflict (id) do update set
  category = excluded.category, question = excluded.question, answer = excluded.answer,
  related_content_ids = excluded.related_content_ids, source_urls = excluded.source_urls,
  display_order = excluded.display_order, last_verified_at = excluded.last_verified_at, publish_status = excluded.publish_status;
