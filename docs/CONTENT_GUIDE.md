# 콘텐츠 수정 매뉴얼

콘텐츠는 화면 코드와 분리되어 `public/data/` 의 JSON 파일에 있습니다. 화면 코드를 건드리지 않고 이 파일만 고치면 됩니다.

## 수정 순서

1. `public/data/` 에서 해당 파일을 엽니다.
2. 내용을 고치고, 그 항목의 `lastVerifiedAt`(최종 확인일)을 오늘 날짜로 바꿉니다.
3. `metadata.json` 의 `lastUpdatedAt` 과 `contentVersion` 을 올립니다.
4. `npm run validate` 로 검사합니다. 오류가 있으면 어떤 항목이 왜 틀렸는지 한국어로 알려 줍니다.
5. `npm run build` 후 배포합니다. 사용 중인 교육생에게는 "업데이트" 안내가 뜹니다.
6. FAQ를 고쳤고 DB에도 FAQ를 넣어 두었다면, 관리자 화면 > FAQ 관리에서도 같이 고칩니다(DB에 공개 FAQ가 있으면 DB 내용이 우선 표시됩니다).

## 파일별 내용

| 파일 | 내용 | 개수 |
|---|---|---|
| `tools.json` | AI 도구 가이드 | 10 |
| `features.json` | AI 공통 기능 사전 + 서비스별 비교표 | 5 |
| `concepts.json` | AI 핵심 용어 | 50 |
| `comparisons.json` | 헷갈리는 개념 비교 카드 | 5 |
| `missions.json` | 실습 미션(단계, 복사용 프롬프트) | 10 |
| `quizzes.json` | 용어 퀴즈(용어 1개당 1문항) | 50 |
| `faq.json` | 기본 FAQ | 20 |
| `categories.json` | 목적 8종, 용어 분류 7종, FAQ·질문 카테고리, 질문 화면의 도구 목록 |  |
| `brand.json` | 브랜드명, 홈페이지, 이메일, 교육 분야, 이메일 문의 제목·양식 |  |
| `metadata.json` | 콘텐츠 버전, 최종 업데이트일, 이용 안내 문구 |  |

각 항목의 정확한 구조는 [src/types/content.ts](../src/types/content.ts) 에 한국어 설명과 함께 정리되어 있습니다.

## 꼭 지킬 규칙

- **`id` 는 바꾸지 않습니다.** 주소(URL), 북마크, 다른 콘텐츠와의 연결에 쓰입니다. 서비스 이름이 바뀌어도 `id` 는 그대로 두고 `name` 과 `aliases` 를 고칩니다. (예: `notebooklm` → 화면 이름만 "Gemini Notebook (구 NotebookLM)")
- **서비스가 종료되면 지우지 말고** `publishStatus` 를 `"hidden"` 으로 바꿉니다. 화면에서만 사라집니다.
- **금액은 적지 않습니다.** `pricingUrl` 에 공식 요금제 페이지를 연결합니다. (검사 스크립트가 금액 표기를 잡아냅니다.)
- **확인하지 못한 내용은 쓰지 않습니다.** 꼭 필요하면 "확인 필요"라고 적고, 도구·기능의 `reviewStatus` 를 `"partial"` 또는 `"needs-check"` 로, 비교표의 `status` 를 `"unverified"` 로 둡니다. 화면에 "확인 필요" 표시가 붙습니다.
- 비슷한 기능을 "같은 기능"이라고 쓰지 않습니다. 비교표의 `difference` 에 다른 점을 적습니다.
- 링크는 `https://` 로 시작하는 공식 주소만 넣습니다.
- 문장은 중학생도 이해할 수 있게, 짧게, 존댓말로 씁니다.
- 실습 프롬프트에는 실제 개인정보 대신 가상의 이름·기관("가나다시청", "홍길동 주무관")만 씁니다.

## 값 목록

- `publishStatus`: `published`(공개) · `draft`(초안) · `review`(검수 중) · `recheck`(재검토) · `hidden`(숨김) — **`published` 만 화면에 나옵니다.**
- `reviewStatus`: `verified`(공식 자료 확인) · `partial`(일부 확인 필요) · `needs-check`(확인 필요)
- 비교표 `status`: `supported`(지원) · `partial`(부분 지원) · `unsupported`(미지원) · `unverified`(확인 필요)
- 관련 콘텐츠 참조(FAQ, 답변): `tool:chatgpt`, `feature:web-search`, `concept:mcp`, `mission:m01` 형식

## 자주 하는 작업

**공식 서비스 주소가 바뀌었을 때** — `tools.json` 에서 해당 도구의 `officialUrl`, `helpUrl`, `pricingUrl` 을 고칩니다. 주소를 아직 확인하지 못했다면 `officialUrl` 을 `null` 로 두면 "주소 확인 중" 안내가 대신 나옵니다.

**검색이 안 되는 말이 있을 때** — 해당 항목의 `aliases` 에 그 말을 추가합니다(예: `"엠씨피"`). 업무 목적 검색어(예: "보고서")는 `tags` 에 넣습니다.

**용어를 추가할 때** — `concepts.json` 에 항목을 추가하고, `quizzes.json` 에 `id: "q-<용어 id>"` 인 퀴즈를 하나 만듭니다. 검사 스크립트의 개수 기준(용어 50, 퀴즈 50)은 `scripts/validate-content.mjs` 위쪽의 `expectCount` 줄에서 바꿉니다.

**홈 화면의 추천 도구·추천 실습을 바꿀 때** — `src/pages/Home.tsx` 위쪽의 `FEATURED_TOOLS`, `FEATURED_MISSIONS` 목록을 고칩니다.

## 점검 주기

| 주기 | 할 일 |
|---|---|
| 매주 | 주요 AI 서비스 변경 사항 확인 |
| 매월 | 링크와 기능명 점검 |
| 분기 | 전체 콘텐츠 검수 |
| 교육 1주 전 | 실습에 쓰는 도구를 실제로 따라 해 보며 재확인 |
| 서비스 개편 시 | 관련 도구·기능·실습·FAQ·답변 함께 수정 |

2026-12-10 기준 검증 결과와 "확인 필요" 항목은 [verification-2026-12-10.md](verification-2026-12-10.md) 에 있습니다.
