# AI GUIDE by METISLAB

처음 만나는 AI, 누구나 쉽게. — AI 초보 교육생을 위한 모바일 학습 가이드 웹앱(PWA)입니다. 휴대폰에서는 앱처럼 하단 탭으로, PC(가로 1024px 이상)에서는 상단 메뉴와 여러 열 화면의 웹사이트로 보입니다.

- 학습 콘텐츠(도구 10 · 기능 5 · 용어 50 · 실습 10 · 퀴즈 50 · FAQ 20 · 개념 비교 5)는 `public/data/*.json` 에 있고, 서버 없이도 열립니다.
- 질문·답변(Q&A)만 Supabase(PostgreSQL)를 사용합니다. 연결하지 않으면 Q&A 화면은 "아직 연결되지 않았다"고 안내하고 등록을 막습니다.
- 북마크, 실습·퀴즈 기록, 설정은 기기(localStorage)에만 저장하며, 방문 추적·분석 기능은 없습니다.

| 문서 | 내용 |
|---|---|
| 이 문서 | 설치·실행, Q&A 백엔드 설정, 관리자 인증, 배포, 테스트 |
| [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) | 콘텐츠 수정 매뉴얼, 데이터 구조 |
| [docs/QNA_OPERATIONS.md](docs/QNA_OPERATIONS.md) | Q&A 운영 매뉴얼 |
| [docs/TEST_CHECKLIST.md](docs/TEST_CHECKLIST.md) | 기능 테스트 체크리스트(검증 결과 포함) |
| [docs/LIMITATIONS.md](docs/LIMITATIONS.md) | 미구현 사항과 기술적 제약, PRD와 달라진 점 |
| [docs/verification-2026-12-10.md](docs/verification-2026-12-10.md) | AI 서비스 공식 자료 검증 기록 |

## 1. 설치 및 실행

Node.js 20 이상이 필요합니다.

```powershell
npm install
```

```powershell
npm run dev
```

브라우저에서 http://localhost:5173 을 엽니다. (개발 모드에서는 오프라인 기능이 꺼져 있습니다.)

오프라인·홈 화면 추가까지 확인하려면 빌드한 결과를 실행합니다.

```powershell
npm run build
```

```powershell
npm run preview
```

| 명령 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 콘텐츠 검사 → 타입 검사 → 배포용 빌드(`dist/`) |
| `npm run preview` | 빌드 결과 실행(PWA 포함) |
| `npm run validate` | 콘텐츠 데이터 검사 |
| `npm run test:db` | Q&A DB 보안 규칙 테스트(설치 불필요, 메모리 DB) |
| `npm run seed:faq` | `faq.json` → `supabase/seed/faq.sql` 생성 |
| `npm run icons` | 앱 아이콘 PNG 다시 만들기 |

> **Dropbox 폴더 주의**: 이 폴더가 Dropbox 안에 있으면 `npm install` 중 "EBUSY" 오류가 날 수 있습니다(동기화가 파일을 잠그기 때문). 다시 실행하면 대개 해결되며, 가능하면 `node_modules` 폴더를 Dropbox 동기화에서 제외하거나 프로젝트를 Dropbox 밖으로 옮겨 주세요.

## 2. Q&A 백엔드 설정 (Supabase)

1. https://supabase.com 에서 프로젝트를 만듭니다. (지역은 서울 권장)
2. **SQL Editor** 에 [supabase/migrations/0001_qna.sql](supabase/migrations/0001_qna.sql) 전체를 붙여 넣고 실행합니다.
3. (선택) [supabase/seed/faq.sql](supabase/seed/faq.sql) 을 실행해 기본 FAQ 20개를 DB에 넣습니다. 관리자 화면의 "기본 FAQ 가져오기"로도 할 수 있습니다.
4. **Project Settings > API** 에서 Project URL 과 anon(publishable) 키를 복사합니다.
5. `.env.example` 을 `.env` 로 복사하고 값을 넣습니다.

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

6. 다시 빌드(또는 개발 서버 재시작)합니다.

이 두 값은 브라우저에 공개되는 값입니다. 보호는 DB가 합니다.

- 교육생(비로그인)은 테이블을 직접 읽거나 쓸 수 없고, 서버 함수 4개만 실행할 수 있습니다: `submit_question`(입력 검증·중복·횟수 제한·보안 코드 발급), `get_my_question`(번호+보안 코드 검증, 5회 실패 시 15분 잠금), `list_public_questions`, `get_public_question`(공개+승인된 질문만).
- 보안 코드는 bcrypt 해시로만 저장합니다. 접속 주소(IP)는 무작위 소금값을 섞은 해시로만 잠시 사용합니다.
- **service_role 키(비밀 키)는 이 앱에서 쓰지 않습니다.** `.env` 나 소스코드에 넣지 마세요.

## 3. 관리자 인증 설정

관리자 계정 정보는 소스코드에 없습니다. Supabase에서 직접 만듭니다.

1. **Authentication > Users > Add user** 에서 운영자 이메일과 비밀번호로 사용자를 만듭니다. (Auto Confirm User 체크)
2. **Authentication > Sign In / Providers** 에서 "Allow new users to sign up"을 끕니다. (외부인이 가입하지 못하게)
3. SQL Editor 에서 관리자 목록에 등록합니다.

```sql
insert into public.admins (user_id, display_name)
select id, '메티스랩 강사' from auth.users where email = '운영자@이메일';
```

4. 앱의 `/admin` 주소로 접속해 로그인합니다.

로그인만으로는 관리자가 되지 않습니다. `admins` 테이블에 있는 계정만 DB 정책(RLS)을 통과하며, 이 검사는 화면이 아니라 DB 서버에서 이루어집니다. 관리자를 빼려면 `delete from public.admins where user_id = '...'` 를 실행합니다.

## 4. 배포

정적 사이트로 배포합니다. HTTPS가 필수입니다(PWA·복사·홈 화면 추가에 필요).

**Vercel**: 저장소를 가져온 뒤 Framework = Vite, Build = `npm run build`, Output = `dist`. Environment Variables 에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 를 넣습니다. 주소 새로고침 처리는 `vercel.json` 에 들어 있습니다.

**GitHub Pages**: `.github/workflows/deploy.yml` 이 들어 있어 `main` 브랜치에 올릴 때마다 자동으로 빌드·배포합니다. 처음 한 번 저장소 Settings → Pages → Source 를 **GitHub Actions** 로 정하면 됩니다. 주소는 `https://아이디.github.io/저장소이름/` 이고, 하위 주소는 빌드할 때 `BASE_PATH` 로 맞춥니다. Q&A 서버를 연결하려면 Settings → Secrets and variables → Actions → **Variables** 에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 를 넣고 다시 배포합니다(둘 다 공개되어도 되는 값).

**Netlify**: 저장소를 연결하면 `netlify.toml` 설정을 그대로 씁니다. 환경변수 두 개를 Site settings 에 넣습니다.

배포 후 확인:

- `/tools/chatgpt` 같은 상세 주소로 직접 접속·새로고침이 되는지
- 휴대폰에서 홈 화면 추가, 비행기 모드에서 열람이 되는지
- Supabase **Authentication > URL Configuration** 의 Site URL 을 배포 주소로 바꿨는지
- 제안 도메인 `guide.metislab.co.kr` 은 DNS 관리 권한을 확인한 뒤 호스팅 서비스의 도메인 설정에서 연결합니다.

콘텐츠를 고쳐 다시 배포하면, 사용 중인 교육생 화면에 "새로운 콘텐츠가 있어요 · 업데이트" 안내가 뜹니다.

## 5. 테스트 방법

```powershell
npm run validate
```

```powershell
npm run test:db
```

화면 테스트는 [docs/TEST_CHECKLIST.md](docs/TEST_CHECKLIST.md) 를 따라 실제 휴대폰에서 진행합니다.

## 6. 폴더 구조

```
public/data/        콘텐츠 데이터(JSON)  ← 콘텐츠는 여기만 고치면 됩니다
public/icons/       앱 아이콘
src/pages/          교육생 화면
src/admin/          관리자 화면(교육생 화면과 분리, 따로 불러옴)
src/components/     공통 부품(헤더, 하단 탭, 음성 버튼, FAQ 등)
src/hooks/          콘텐츠 로딩, 설정, 북마크, 음성 안내, 진행 기록
src/services/       Supabase 연결(교육생용 qna.ts, 관리자용 admin.ts)
src/utils/          검색, 저장, 복사
supabase/           DB 스키마(migrations)와 FAQ 초기 데이터(seed)
scripts/            콘텐츠 검사, 아이콘, FAQ 시드 생성
tests/              DB 보안 규칙 테스트
```

## 7. 디자인 기준

- 색: Primary `#0F766E`, Secondary `#14B8A6`, Accent `#F59E0B`, Background `#F0FDFA` (다크 모드 색은 `src/index.css` 의 `[data-theme=dark]`)
- 본문 글자는 PRD의 Text Secondary(`#64748B`)보다 조금 진한 `#56657A`, 성공·오류 글자는 `#15803D`·`#B91C1C` 를 씁니다. 연한 배경 위에서 명도 대비 4.5:1 을 넉넉히 넘기기 위해서입니다.
- 글자 크기 3단계(18/20/22px)는 `html` 의 기준 크기를 바꾸는 방식이라 모든 글자와 여백이 함께 커집니다.
- 버튼 최소 높이 44px, 주요 버튼 56px. 상태는 색과 함께 아이콘·글자로도 표시합니다.
- 글꼴은 페이퍼로지(Paperlogy, 파일을 `public/fonts` 에 포함해 외부 연결 없이 표시), 페이퍼로지에 없는 글자는 Pretendard가 대신 표시. 아이콘은 Lucide.
- 색상과 로고는 메티스랩 로고 기준. 원본은 `assets/brand/metislab-logo.jpg` 이며, 교체 후 `npm run icons` 를 실행하면 심벌·앱 아이콘이 다시 만들어집니다.

문의: ceo@metislab.co.kr · https://metislab.co.kr
