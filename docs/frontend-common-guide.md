# Orot 프론트엔드 공통문서

2026년 12월 10일 · 기준: 프론트 `dev`(#10까지 머지), 백엔드 `dev`(#20까지 머지)

> 이 문서는 **네 명이 같은 방식으로 화면을 만들기 위한 약속**을 적는다. 코드와 문서가 다르면 코드가 기준이고, 문서를 고친다.
>
> - **(제안)**: 팀 확정 전이다. 회의에서 정해지면 표시를 지운다.
> - **(예정)**: 하기로 했지만 아직 `dev`에 없는 코드다. 머지되면 표시를 지운다.

**같이 보는 문서**

| 문서                                      | 내용                                   |
| ----------------------------------------- | -------------------------------------- |
| [`CLAUDE.md`](../CLAUDE.md)               | 기술 스택, 폴더, 협업 규칙의 원본      |
| [`design/DESIGN.md`](../design/DESIGN.md) | 색상 토큰, 화면 목록, 공통 컴포넌트    |
| 백엔드 `docs/backend-common-guide.md`     | API 형식, 에러 코드, Enum, 도메인 담당 |

---

## 1. 프로젝트 한눈에

Orot은 이력서 대신 실무 문제 풀이로 구직자와 기업을 연결하는 블라인드 채용 플랫폼이다. 프론트엔드는 참여자 화면과 기업 화면을 나눠 만들고, 기업 화면에서 참여자의 익명성을 지킨다.

| 구분             | 참여자                                  | 기업                                             |
| ---------------- | --------------------------------------- | ------------------------------------------------ |
| 백엔드 역할 이름 | `USER`                                  | `COMPANY`                                        |
| 화면 폴더        | `src/pages/user/`                       | `src/pages/corp/`                                |
| 하는 일          | 기업 문제 풀이, AI 연습 문제, 결과 확인 | 문제·평가 기준 출제, 통과 풀이 검토, 연락처 요청 |

**일정:** 12월 개발, **12/29 발표**. 지금은 1·2차 범위만 만든다. 3차(분야 육각형, 헤드헌팅, 공간 꾸미기)는 만들지 않는다.

### 블라인드 규칙 (모든 기업 화면에 적용)

- 참여자는 **익명 번호**로만 표시한다. 이름, 학교, 나이, 닉네임, 연락처를 보여 주지 않는다.
- 이메일은 **연락처 제공 응답**을 받은 화면에서만 보여 준다.
- 응답에 숨겨야 할 값이 들어 있으면 화면에서만 가리지 말고 **백엔드 담당에게 알린다.** 화면에서 가려도 브라우저 개발자 도구에서는 보인다.
- "평가 오류"와 "기준 미달"은 문구를 구분해서 보여 준다.

---

## 2. 기술 스택

| 영역        | 확정                  | 쓰는 방식                                         |
| ----------- | --------------------- | ------------------------------------------------- |
| 화면        | **React 19 + Vite 8** | 함수형 컴포넌트, `.jsx`                           |
| 스타일      | **Tailwind CSS 4**    | 색은 `src/index.css`의 토큰만 쓴다                |
| 화면 이동   | react-router-dom 7    | 라우트는 `src/routes/`에 모은다 (예정)            |
| 서버 호출   | axios                 | `src/axios/axiosInstance.js`만 거친다               |
| 서버 데이터 | TanStack Query 5      | 조회는 `useQuery`, 저장·수정·삭제는 `useMutation` |
| 전역 상태   | zustand 5             | 로그인 정보처럼 여러 화면이 같이 쓰는 값만        |
| 아이콘      | lucide-react          | 필요한 것만 import                                |
| 마크다운    | react-markdown + remark-gfm + remark-breaks | 문제·풀이 글을 그린다. 엔터 한 번도 줄바꿈으로 보인다 |
| 달력        | react-day-picker      | 마감일 선택                                       |
| 애니메이션  | motion                | 랜딩에서만                                        |
| 코드 리뷰   | CodeRabbit            | `dev`로 가는 PR 자동 리뷰(한국어)                 |

- **라이브러리를 새로 설치할 때는 먼저 팀에 묻는다.** 마크다운은 `react-markdown`·`remark-gfm`·`remark-breaks`로 그리고(`Markdown`), 글쓰기 도구 줄과 미리보기는 직접 만들어 쓴다(`MarkdownEditor`, `utils/markdownTools.js`). 폼 검증 라이브러리는 아직 정하지 않았다.
- `package.json`이 바뀌면 `package-lock.json`도 같이 커밋한다.

---

## 3. 로컬 실행

1. Node.js **20.19 이상인 20 버전, 22.13 이상인 22 버전, 24 이상** 중 하나를 쓴다. (`node -v`로 확인)
2. 저장소 루트에 `.env.local`을 만든다. `.gitignore`에 들어 있어 커밋되지 않는다.

```properties
VITE_API_BASE_URL=http://localhost:8080
```

3. 패키지를 설치하고 실행한다. `dev`를 새로 받은 뒤에는 `npm install`을 다시 한다.

```bash
npm install
npm run dev
```

4. **Chrome**에서 `http://localhost:5173`을 연다.

**PR을 올리기 전에 둘 다 통과해야 한다.**

```bash
npm run lint
npm run build
```

**주의**

- 환경 변수를 바꾸면 개발 서버를 껐다 켜야 적용된다.
- `VITE_`로 시작하는 값은 **브라우저에 그대로 공개된다.** API 키나 비밀번호를 넣지 않는다.
- 백엔드는 `http://localhost:5173`에서 온 요청만 허용한다. 포트가 5174로 뜨거나 `127.0.0.1`로 열면 CORS 오류가 난다.
- 로그인 쿠키에 `Secure`가 붙어 있어 Safari에서는 로컬 로그인이 안 될 수 있다.

### 백엔드 띄우기

기본 설정은 백엔드 공통문서 3장을 따른다. 지금은 `tbl_submission` SQL이 없어 그냥 실행하면 서버가 뜨지 않으니, 아래처럼 테이블 검사를 끄고 실행한다.

```bash
./gradlew bootRun --args='--spring.jpa.hibernate.ddl-auto=none'
```

---

## 4. 폴더 구조와 코드 규칙

```
src/
├── main.jsx                   # 앱 진입점, 루트 렌더링
├── App.jsx                    # 라우터 연결, 앱을 켤 때 로그인 재발급
├── queryClient.js             # 공유 QueryClient. 조회 403은 위로 던진다
├── index.css                  # 전역 스타일, 글꼴, 색 토큰
│
├── axios/
│   └── axiosInstance.js       # 공유 axios, 토큰 붙이기, 401 재발급
│
├── api/                       # 서버 호출. 백엔드 domain 이름과 맞춘다
│   ├── adminAPI.js            # 관리자 기능 (기업 승인, AI 평가, 연습 문제, 회원·문제)
│   ├── authAPI.js             # 로그인, 토큰 재발급, 로그아웃, 비밀번호 재설정 메일 요청·재설정
│   ├── accountAPI.js          # 로그인한 회원의 비밀번호 변경, 탈퇴와 탈퇴 인증번호 (/api/members/me)
│   ├── socialAuthAPI.js       # 간편 로그인 시작 주소, 소셜 가입·연결 (/api/auth/social)
│   ├── memberAPI.js           # 회원가입, 중복 확인, 이메일·사업자 인증
│   ├── userAPI.js             # 내 프로필, 닉네임 확인·수정
│   ├── companyAPI.js          # 기업 정보, 대표 이미지
│   ├── problemAPI.js          # 문제 출제·목록·상세, 분야/태그
│   ├── submissionAPI.js       # 풀이 시작·임시저장·제출·취소, 첨부 올리기·받기, 결과
│   ├── answerReviewAPI.js     # 기업 답안 검토, 첨부 받기, 연락처 요청, 관심 풀이
│   ├── practiceAPI.js         # AI 연습 문제
│   ├── chatbotAPI.js          # 챗봇 질문, 지난 대화
│   ├── evaluationAPI.js       # AI 평가 결과 (예정)
│   ├── contactAPI.js          # 기업 연락 요청, 수락/보류 (예정)
│   ├── bookmarkAPI.js         # 북마크 추가·삭제·목록 (예정)
│   └── notificationAPI.js     # 알림 목록, 읽음 처리 (예정)
│
├── landing/                   # 랜딩 (다른 담당). reactbits/(외부 복사 컴포넌트)도 이 안에 있다
│
├── pages/                     # 화면. 구직자(user), 기업(corp), 관리자(admin)를 나눈다
│   ├── admin/                 # 관리자(ADMIN)
│   │   ├── login/             # 관리자 로그인
│   │   ├── companies/         # 기업 승인
│   │   ├── evaluations/       # 실패한 AI 평가
│   │   ├── practice/          # 연습 문제 관리·검토
│   │   ├── members/           # 회원·문제 관리
│   │   └── empty/             # 아직 만들지 않은 화면
│   ├── user/                  # 구직자(USER)
│   │   ├── main/              # 메인. 로그인 없이 열린다
│   │   ├── login/             # 로그인
│   │   ├── signup/            # 1단계 이메일 인증, 2단계 정보 입력
│   │   ├── problem/           # 문제 목록(로그인 없이 열림)·상세. 목록 카드의 태그는 한 줄에 들어가는 만큼만 보이고 나머지는 +개수(ProblemCardTags)로 줄인다. 상세는 기업 상세와 같이 제목 카드(ProblemDetailHeader) 아래 본문 카드에 상황·요구사항 탭이 있고(비공개 문제는 잠금 안내), 출제 기업은 한 줄 카드(ProblemCompanyButton)를 누르면 기업 정보 창(ProblemCompanyDialog)이 열린다
│   │   ├── submission/        # 실무 풀이 작성·제출
│   │   ├── practice/          # AI 연습 문제 시작(고르기 + 풀던 문제)·풀이·결과
│   │   ├── mypage/            # 마이페이지. 왼쪽 메뉴 + 오른쪽 탭 (아래 '마이페이지 구조')
│   │   ├── chat/              # 챗봇 크게 보기 (아래 '챗봇')
│   │   ├── bookmark/          # 북마크한 문제 (예정)
│   │   ├── contact/           # 받은 연락 요청 수락·보류 (예정)
│   │   └── notification/      # 알림 목록, 읽음 처리 (예정)
│   └── corp/                  # 기업(COMPANY)
│       ├── main/              # 기업 메인
│       ├── login/             # 기업 로그인
│       ├── signup/            # 회사 이메일 인증 → 기업 정보 입력 → 계정 설정
│       ├── info/              # 기업 정보, 대표 이미지
│       ├── problem/           # 문제 출제
│       └── answer/            # 답안 검토 목록·상세, 관심 풀이, 이메일 요청 (통과 답안이 없을 때 `NoPassedNotice`)
│
├── components/                # 여러 페이지가 같이 쓰는 것만
│   ├── ui/                    # Button, Input, ConfirmDialog, NoticeBox, Badge, FilterSelect,
│   │   │                      # AdminHeading, AdminTabs, LoginButton, LogoutButton 등
│   │   ├── auth/              # 로그인·회원가입·비밀번호 재설정 공통 폼 (LoginForm, PasswordFields 등)
│   │   └── guard/             # 403 접근 제한 처리 (ForbiddenBoundary, ForbiddenView)
│   ├── chatbot/               # 구직자 챗봇 (아래 '챗봇')
│   └── layout/                # UserLayout, CorpLayout, AdminLayout, UserHeader, CorpHeader, AdminHeader, AuthSplitLayout, WorkHeader
│
├── routes/                    # 라우트 정의
│   ├── index.jsx              # 전체 라우트 모음
│   └── RequireRole.jsx        # 로그인·역할(USER/COMPANY/ADMIN)로 접근 제한
│
├── stores/                    # zustand 전역 상태
│   └── authStore.js           # 토큰, 역할, 로그인 확인이 끝났는지(initialized)
│
├── hooks/                     # react-query 훅. 도메인별로 묶는다
│                              # (useAdmin, useAuth, useAccount, useSignup, useUser, useCompany, useProblems, useSubmission, usePractice, useAnswerReviews, useChatbot)
├── constants/                 # 주소(paths), 역할(role), 분야, 연습 문제 같은 고정값
├── assets/                    # 이미지
└── utils/                     # 날짜, 문자열, 오류 판별 등 작은 함수 (남은 시간 계산 `getCountdown`은 date.js, 마크다운 서식 버튼 함수는 markdownTools.js)
```

- 이 트리는 **앞으로 완성할 모습**이다. 아직 없는 폴더와 파일은 필요해질 때 만든다.
- 백엔드는 풀이를 `submission`이라고 부른다. 프론트의 `solution`과 같은 것이다.
- 회원가입 함수는 `memberAPI.js`에 두지만, 실제 주소는 `/api/auth/signup/...`이다.

### 마이페이지 구조

왼쪽 메뉴는 `MyPageSidebar`, 오른쪽은 `MyPage.jsx`가 주소를 보고 탭 하나를 고른다. 메뉴 항목은 `utils/menus.js`에 모여 있다.

```
pages/user/mypage/
├── MyPage.jsx                 # 주소(?tab=, /submissions/:id)로 오른쪽 탭을 고른다
├── utils/menus.js             # 왼쪽 메뉴 묶음·항목, 기본 탭
└── components/
    ├── MyPageSidebar.jsx      # 왼쪽 메뉴
    ├── MyPageCard.jsx         # 탭 안의 흰 칸 (제목 + 내용). compact면 위아래 여백을 20px에서 16px로 줄인다
    ├── account/               # 계정 관리: AccountTab + AccountInfoCard·NicknameCard·EmailConsentCard (비밀번호 변경은 공용 ChangePasswordSection)
    ├── solutions/             # 풀이 내역 목록: DraftTab, SubmittedTab, WaitingTab, EvaluatedTab + SolutionList·SolutionRow·SolutionToolbar
    ├── practice/              # 연습 기록: PracticeTab(목록·페이지) + PracticePassedTabs(통과 여부 탭) + PracticeToolbar(분야 칩) + PracticeDetailTab(연습 풀이 결과)
    ├── withdraw/              # 회원 탈퇴 창: WithdrawDialog (왼쪽 메뉴의 '회원 탈퇴' 버튼이 연다)
    └── detail/                # 풀이 상세 (/submissions/:id): DetailTab, ProblemCard(제목·시각·상태 이름표 + 문제 보기), FeedbackCard(AI 피드백), AnswerCard(내 답안), detailStatus.js(상태별 이름표·탭 값)
```

- 오른쪽에 들어가는 한 화면은 `○○Tab`, 그 안의 칸은 `○○Card`, 창은 `○○Dialog`로 쓴다. 메뉴나 틀은 `MyPage○○`로 쓴다.
- 풀이 상세(`/submissions/:submissionId`)도 `MyPage`가 보여 주는 탭이다. 풀이 상태(`detailStatus.js`의 `tab`)에 맞는 왼쪽 메뉴가 선택된다.
- 목록 탭 네 개는 `SolutionList`가 검색·분야·페이지를 맡고, 탭은 불러올 상태와 한 줄의 모양만 정한다.
- 연습 기록(`PracticeTab`)은 `SolutionRow`를 같이 쓰고, 난이도는 `extra` 칸으로 넘겨 제목·분야·난이도·결과·버튼 5칸(40 : 20 : 10 : 15 : 15)으로 그린다. `extra`가 없으면 4칸(37 : 22 : 28 : 15)이다.
- 계정 관리 탭(`AccountTab`)은 가입 정보(이메일·가입 일시를 넓은 화면에서 한 줄에 나란히) → 닉네임 → 비밀번호 변경(공용 `ChangePasswordSection`에 `compact`) → 이메일 제공 동의 순서다. 넓은 화면에서는 남은 화면 높이를 넘으면 제목 줄을 두고 칸들만 카드 안에서 스크롤한다. 칸의 위아래 여백은 `compact`로 줄인다.
- 밑줄 탭은 공통 `components/ui/UnderlineTabs.jsx`를 쓴다(연습 기록의 통과 여부, 내 역량 변화의 주간·월간). 아래 선은 부모 줄이 긋는다.
- 연습 기록 위 한 줄은 왼쪽에 통과 여부 밑줄 탭(`PASSED_TABS`: 전체·통과·미달·오류), 오른쪽에 분야 칩이다. 칩 크기와 줄 높이(46px)는 실무 풀이 목록과 같다. 서버가 `평가 오류`를 거르지 못해 오류 탭은 받은 한 쪽 안에서만 거른다.
- 연습 풀이 결과(`/practice/submissions/:id`)도 `MyPage`가 보여 주는 탭(`PracticeDetailTab`)이고 왼쪽 메뉴는 `연습 기록`이 선택된다. 문제 카드 → 채점 결과(채점 중·평가 오류·결과) → 제출한 답안 → 문제 다시 보기 순서이고, 카드 모양은 실무 풀이 상세와 같게 `rounded-[18px] border border-line`이다. 채점 로직은 `practice/PracticeResultPage.jsx`의 `EvaluationSection`을 쓴다.
- AI 연습 문제 풀이 화면(`/practice/problems/:id`, `PracticeSolvePage`)은 실무 풀이처럼 `UserLayout` 밖의 헤더 없는 전체 화면이다(`ForbiddenBoundary fullScreen`). 위에 `WorkHeader`(제목 `AI 연습 문제 풀이`, 오른쪽 `ExitButton`)를 두고, 넓은 화면에서는 화면 높이를 꽉 채워 왼쪽 문제 카드와 오른쪽 답안 카드를 1 : 1로 놓는다. 두 카드는 실무 풀이와 같은 이중 테두리이고 길면 카드 안에서만 스크롤한다. 좁은 화면은 `문제`·`답안` 탭이다. 답안 입력칸 위에는 공통 `FieldLabel`로 `내 답안`을 두고 글자 수는 입력칸 오른쪽 아래(`corner`)에 둔다. 답안 카드 아래 `답안 지우기`는 확인 창을 거쳐 브라우저에 보관한 답안을 지우고 시작 화면으로 간다(풀던 문제 목록에서는 지우지 않는다). 문제가 내려가 화면이 열리지 않을 때(`PRACTICE_PROBLEM_NOT_FOUND`) 보관한 초안이 있으면 오류 화면에 `풀던 답안 지우기`를 둔다.
- 풀이 화면은 쓰는 대로 답안을 이 탭의 `sessionStorage`에 자동으로 보관한다(`utils/practiceDraft.js`). 답안이 있는 채로 `나가기`를 누르면 확인 창(`나가기` / `계속 작성하기`)을 띄우고, 나가도 보관한 답안은 남아 같은 문제를 다시 열면 이어서 쓴다. 답안이 비었으면 묻지 않는다. 제출하면 보관한 답안을 지운다.
- 연습 문제 본문(`ProblemView`)의 `문제 상황`·`요구사항`은 마크다운이 아니라 서버가 조립한 일반 글이라 줄바꿈만 살려 그리고, 서버가 붙인 `■` 머리글 줄만 굵게 한다. 두 구역과 `평가 기준`은 흰 카드이고, 평가 기준은 번호·문장·점수, 종류 알약(`정답 찾기` 파랑, `조건 판단` 보라), 그 항목까지 쌓인 점수 비율 막대로 보여 준다. 난이도 알약은 초급 초록·중급 노랑·고급 빨강, 통과 점수는 `point` 색이다. 이 본문은 마이페이지 연습 풀이 결과에서도 같이 쓴다.
- 제출한 연습 답안은 마크다운 입력칸으로 쓴 글이라 결과 화면에서 공통 `Markdown`으로 그린다.
- AI 연습 문제 시작 화면(`/practice`, `PracticeStartPage`)은 `PracticeLayout wide`로 `UserLayout`의 최대 너비(`max-w-340`)를 그대로 쓰고, 맨 위에 공통 `PageHeading`을 둔다. 1280px 이상에서는 왼쪽에 분야·난이도를 고르는 카드, 오른쪽에 `DraftList`(이 브라우저에 저장된 풀던 문제, 없으면 안내 문구)를 1 : 1로 놓고, 그보다 좁으면 위아래로 쌓는다(풀던 문제가 있으면 위, 없으면 아래). 좁은 화면(1024px 미만)에서는 최근 3개만 보이고 `풀던 문제 N개 더 보기`로 펼친다. 지난 풀이 기록은 마이페이지 `연습 기록`에서 본다. 분야 타일 아이콘은 실무 문제와 같은 `constants/fields.js`를 쓴다.
- 분야 칩 순서는 실무 문제와 같게 `백엔드·프론트엔드·데이터·DevOps·AI·보안`이다(`PRACTICE_FIELDS`).
- 마이페이지 맨 위 제목 줄은 공통 `PageHeading`(실무 문제 목록과 같은 모양)이다. 제목은 `{닉네임}님의 마이페이지`, 오른쪽 두 칸은 같은 비율(2.2 : 7.8)이라 목록과 높이가 맞는다.
- `이메일 전달 내역`(`?tab=contact`, `components/contact/EmailTransferTab`)은 `GET /api/users/me/email-transfers`의 결과를 카드로 보여 준다(한 줄에 1·2·3장, 한 쪽 9건, 이메일 주소는 보여 주지 않는다). 카드에서 연 제안 상세와 풀이 상세의 `목록으로`는 이 탭으로 돌아온다(`state.from`).
- 풀이 상세는 위에서부터 문제 카드(`ProblemCard`) → AI 피드백(평가 완료만) → 내 답안(`AnswerCard`)이다. 문제 내용(상황·요구사항)은 `문제 보기` 창(공통 `ProblemDialog`)에서 보고, 태그는 풀이 상세 응답의 `tags`를 쓴다. 긴 글은 바깥 큰 카드 하나만 스크롤한다.
- 풀이 화면(`/submissions/:id/solve`)에서 나가기는 들어온 곳으로 돌아간다. 들어가는 링크가 `state={{ from: 주소 }}`를 넘기고, 풀이 화면이 `toExitPath(from)`(`pages/user/submission/utils/exitPath.js`)으로 안전한 주소만 골라 쓴다. 없거나 이상하면 실무 문제 목록으로 간다.
- 제안 받기 설정의 풀이 목록에서 풀이 상세를 열면 `state={{ from: 주소 }}`를 넘긴다. 상세의 `목록으로`는 그때만 제안 받기 설정으로 돌아가고, 그 밖에는 풀이 상태의 내역 탭이나 연습 기록으로 간다.
- 풀이 작성 화면(`SolveWorkspace`)은 기업 출제 화면과 같은 틀이다. 헤더(공통 `WorkHeader`: 가운데 제목, 오른쪽에 저장 문구 12.5px와 공통 `ExitButton`), 본문 3 : 1, 카드(`border`, 바깥 모서리 26px·안쪽 20px)가 같고, 풀이 입력칸(`SolutionEditor`)은 공통 `MarkdownEditor`를 쓴다. 문제 카드(`ProblemCard`)는 분야·제목·태그와 `출제 기업`·`문제 보기` 버튼만 두고 기업 정보와 문제 내용은 각각 `ProblemCompanyDialog`·`ProblemDialog` 창으로 보며, 공개·비공개는 위쪽 시간 표시줄(`SolveTimer`) 안에서 알린다. 글자 수는 입력칸 오른쪽 아래에(`MarkdownEditor`의 `corner`), 풀이 취소는 `풀이` 이름 줄 오른쪽 끝에(`FieldLabel`의 `right`) 둔다. 제출·취소한 풀이는 `풀이` 옆에 자물쇠가 붙은 빨간 알약(`제출됨 · 수정 불가`)으로 알리고, 저장 상태 문구는 `임시 저장됨`이다. 오른쪽 안내 상자(`Notice`)는 상태와 관계없이 보인다. 첨부 영역(`AttachmentList`)은 점선 상자, 안내 문구, 올린 파일 목록 순서이고, 프롬프트 칸도 같은 점선 테두리다.
- 날짜는 공통 `utils/date.js`가 `2026.12.21 14:10`처럼 요일 없이 보여 준다.

### 챗봇

- 메뉴 선택의 목적을 요청에 전달한다(`GUIDE`: 이용 안내, `PROBLEM`: 문제 찾기, `FIELD`: 분야 상담, `COMFORT`: 위로, `AUTO`: 미정). 오리의 예시 질문도 목적을 포함한다. 서버가 명시적 전환을 판정하면 응답의 purpose로 갱신하고, 대화 목록·임시 저장에서도 복원한다.
- 메뉴를 둘러보는 목적과 현재 대화의 목적을 나눠 보관한다. 대화로 돌아가면 원래 목적을 복원하고, 늦게 도착한 응답이 새 메뉴 선택을 덮어쓰지 않게 revision으로 구분한다. 재시도는 원래 요청의 목적을 사용한다.
- 입력 안내 문구는 목적에 맞게 표시한다. 서비스와 무관한 요청은 안내만 표시하고 새 서버 기록을 만들지 않는다. 목적 확인 문답은 서버에서 맥락만 기록한다. 3문항 상담 선택·진행 상태 보존은 기존 흐름을 유지한다.

- `UserHeader`의 `ChatbotLauncher`가 버튼과 창을 맡는다. 로그인한 구직자(`USER`)에게만 보이고, 640px보다 좁으면 창이 화면을 가득 채운다.
- 헤더의 `물어보기`는 로그아웃과 같은 공통 `Button`의 `outline` 모양과 기본 크기를 사용한다. 오리 아이콘은 유지하고, 좁은 화면에서는 글자만 숨긴다.
- `크게 보기`(1024px보다 넓을 때)는 `/chat` 페이지(`pages/user/chat/ChatPage.jsx`)로 간다. 왼쪽에 지난 대화와 오리(`ChatSidebar`), 오른쪽에 작은 창과 같은 대화 칸(`ChatView`)이 있다. `작게 보기`는 들어올 때 넘긴 `state.from`이 있으면 보던 화면으로 돌아가 작은 창을 연다. 글자 크기와 여백은 칸 폭에 따라 `@xl:`로 바뀐다.
- 챗봇 이름과 버튼 문구는 `constants/chatbot.js`에 있다. 이름을 바꿀 때는 여기만 고친다.
- 대화 상태는 `UserLayout`의 `ChatbotProvider`가 들고 있어 작은 창과 페이지가 같은 대화를 본다. 쓰던 글과 분야 상담까지 `sessionStorage`에 보관해(`utils/chatDraft.js`) 새로고침하거나 헤더가 없는 화면에 다녀와도 이어진다. 로그아웃하거나 다른 회원이 로그인하면 지운다.
- 첫 화면의 `이용 방법`과 `문제 찾기`는 예시 질문 메뉴다. 선택한 질문은 일반 입력과 같은 AI 요청으로 처리하고 대화에 저장한다. 별도 FAQ 화면·API는 사용하지 않는다.
- 예시 질문과 직접 입력한 질문은 AI에게 보내고 대화에 저장한다. 예시 질문은 메뉴에서만 보여 주고 일반 답변 아래에는 붙이지 않는다. 이전 버전에서 `sessionStorage`에 보관한 예시 질문도 숨긴다. 분야 상담의 선택지·상담 시작·문제 보러 가기·오류 재시도 버튼은 그대로 제공한다.
- `처음으로`·메뉴·지난 대화 목록 열기는 대화와 대화방 번호를 유지한다. 지난 대화 목록 열기는 진행 중 상담도 유지한다. `대화로 돌아가기`로 복귀한다. 첫 화면·메뉴·지난 대화 목록에서 질문을 보내거나 상담을 시작하면 이전 대화에 붙이지 않고 새 대화로 시작한다. 진행 중 상담이 있을 때 `분야 상담`을 누르면 그 상담을 이어 간다. `처음으로`·다른 대화 선택·새 대화·첫 화면 질문에서 미완료 상담이나 저장하지 못한 결과가 있으면 공통 `ConfirmDialog`로 종료 여부를 확인한다. 저장 중에도 이동 확인이 필요하다. 취소하면 내용과 입력을 유지하고, 이동 확정 때만 초기화한다. `처음으로`에서 확정하면 상담만 지우고 상담 앞뒤로 나눈 대화는 남긴다. 미완료 상담은 서버에 저장하지 않는다. 상담 두 번째 질문부터 보이는 `처음부터 다시 고를래요`는 확인 없이 고르던 답만 지우고 첫 질문으로 돌아간다. 상담 전에 나눈 대화는 남긴다.
- 질문·답변 본문은 `font-normal`(400)로 표시한다. 답변의 마크다운 강조도 챗봇 안에서만 400으로 맞춘다. `ChatLog`의 기존 스크롤 배치는 유지한다.
- 제목은 첫 질문으로 시작하고, 성공한 일반 문답 3쌍 후 서버가 한 번 요약한다. 분야 상담의 고정 문답은 횟수에서 제외한다. 목록의 대화 관리에서 이름 변경·삭제가 가능하며, 직접 바꾼 제목은 자동 생성으로 덮어쓰지 않는다. 같은 제목의 별도 대화도 각각 유지한다.
- 지난 대화 조회의 `sources`를 화면 entry로 전달하여 출처·추천 문제 카드를 복원한다. 과거에 저장하지 않은 카드는 복원할 수 없다. 최근 대화 50개와 메시지 200개 조회 제한은 유지하고 무한 스크롤은 추가하지 않는다.
- 분야 상담(질문 3개와 결과)은 `utils/consult.js`가 계산하고, 결과가 나오면 한 번 저장한다(`POST /api/chatbot/consults`). 서버는 질문·답·결과를 글로 저장하고, 다시 열 때 `restoreConsults`가 질문 문구를 보고 결과 카드를 다시 그린다. 질문 문구를 바꿀 때는 백엔드와 함께 바꾼다. 중간에 그만둔 상담은 저장하지 않는다.
- 상담 연못은 작은 창이면 연잎(`ConsultPond`), 크게 보기 페이지면 이름표(`ConsultLane`)다. 페이지의 헤엄치는 오리는 옆으로 도는 그림 7장을 이어 붙인 `participant-turn.webp`를 쓴다.
- 3D 오리는 메인 화면의 모델(`duck.json`)과 그리는 코드(`duckRenderer.js`)를 같이 쓰고 마이크(`mic-parts.json`)만 더한다. 마이크 부품은 머리와 함께 돌도록 이름을 `headset`, `pad`로 둔다. 작은 창에서는 고개로 커서를 보고 정지할 수 있으며, 크게 보기 페이지에서는 말할 때 부리만 움직인다.

### 새 파일을 어디에 둘까

| 만들 것                                            | 위치                                                   |
| -------------------------------------------------- | ------------------------------------------------------ |
| 한 화면에서만 쓰는 컴포넌트                        | 그 화면 폴더 안 (예: `pages/corp/problem/components/`) |
| 두 화면 이상에서 쓰는 작은 컴포넌트 (버튼, 입력칸) | `components/ui/`                                       |
| 두 화면 이상에서 쓰는 화면 틀 (헤더, 로그인 틀)    | `components/layout/`                                   |
| 서버를 부르는 함수                                 | `api/`                                                 |
| 그 함수를 화면에서 쓰게 해 주는 훅                 | `hooks/`                                               |

### 코드 규칙

- 컴포넌트와 파일 이름은 PascalCase(`FieldLabel.jsx`), 함수와 변수는 camelCase로 쓴다.
- 들여쓰기 4칸, 작은따옴표, **세미콜론 없음**. 랜딩과 `reactbits/`는 예외다.
- 화면 컴포넌트는 `export default function 이름()`으로 만든다.
- 컴포넌트 위에는 **무엇인지, 어떤 값을 받는지** 한국어 주석으로 적는다. (예: `WriteStep.jsx`)
- 여러 컴포넌트가 같이 쓰는 값은 공통 부모가 들고 `props`로 내려 준다. (예: `ProblemFormPage.jsx`)

### 고치지 않는 곳

`src/landing/reactbits/`, `design/screens/`, `.claude/`, `.mcp.json`

---

## 5. 서버 통신 규칙

**화면 → 훅(`hooks/`) → API 함수(`api/`) → `axiosInstance` 순서로만 호출한다.** 화면에서 axios를 직접 부르지 않는다.

```js
// src/api/problemAPI.js (예시)
export async function getProblems(params) {
  const { data } = await axiosInstance.get("/api/problems/user", { params });
  return data;
}

// src/hooks/useProblems.js (예시)
export function useProblems(params) {
  return useQuery({
    queryKey: ["problems", params],
    queryFn: () => getProblems(params),
  });
}
```

- 주소는 `/api`부터 적는다. 앞부분(`http://localhost:8080`)은 `.env.local`에서 붙는다.
- **토큰 붙이기와 401 처리는 `axiosInstance.js`에서만 한다.** 화면에서 `Authorization` 헤더를 직접 넣지 않고, 401을 직접 처리하지 않는다. 로그인 화면으로 보내는 일은 `RequireRole`이 한다.
- 저장·수정·삭제에 성공하면 `invalidateQueries`로 관련 목록을 다시 불러온다.
- 서버에서 받은 데이터는 zustand에 복사해 두지 않는다. 같은 데이터가 두 곳에 있으면 서로 어긋난다.
- **파일을 올릴 때는** 그 요청에 `headers: { 'Content-Type': 'multipart/form-data' }`를 적는다. 기본값이 JSON이라 빠뜨리면 파일이 제대로 가지 않는다.
- 아직 없는 API의 요청·응답 모양은 **추측하지 말고 백엔드 담당에게 묻는다.**

> API 명세서 v0.1(엑셀)은 초기 설계라 지금 백엔드와 다른 곳이 있다. (`/api/v1`, `loginId`, `PARTICIPANT` 등) **백엔드 코드를 기준으로 한다.**

### 응답 형식

```
성공 (예: 로그인)  →  { "accessToken": "eyJhbGciOi...", "role": "USER" }
실패              →  { "code": "DUPLICATE_EMAIL", "message": "이미 사용 중인 이메일입니다." }
```

성공과 실패는 HTTP 상태로 구분한다. axios에서는 실패한 응답이 `error.response`에 들어온다.

### 에러 처리

| 상황                      | 화면에서 할 일                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------- |
| 400 `INVALID_INPUT`       | 서버의 `message`를 보여 준다                                                       |
| 401 `INVALID_CREDENTIALS` | 로그인 화면에 "이메일 또는 비밀번호를 확인해 주세요."                              |
| 그 밖의 401               | `axiosInstance`가 재발급하고 다시 요청한다. 서버가 재발급을 401·403으로 거절하면 로그인 정보를 비우고 `RequireRole`이 로그인 화면으로 보낸다. 네트워크 오류 등으로 실패하면 로그인 정보는 유지한다 |
| 403 `ACCESS_DENIED`       | 조회는 `ForbiddenBoundary`가 "접근할 수 없는 페이지예요"를 보여 준다. 저장·제출은 그 창 안에 서버의 `message`를 보여 준다 |
| 403 `INACTIVE_MEMBER`     | 탈퇴했거나 비활성화된 계정이라고 안내한다                                          |
| 409 `DUPLICATE_...`       | 해당 입력칸 아래에 서버의 `message`를 보여 준다                                    |
| 500, 또는 응답 없음       | "잠시 후 다시 시도해 주세요."                                                      |

- 어떤 오류인지는 문구가 아니라 **`error.response?.data?.code`** 로 구분한다. 문구는 바뀔 수 있다.
- 500 오류는 `code`가 없고, 서버가 꺼져 있으면 `error.response` 자체가 없다. 그래서 `?.`를 붙이고 기본 문구를 준비한다.

---

## 6. 로그인과 인증

| 항목          | 규칙                                                                            |
| ------------- | ------------------------------------------------------------------------------- |
| Access Token  | 15분. **메모리(zustand)에만** 보관한다. `localStorage`에 저장하지 않는다        |
| Refresh Token | `HttpOnly` 쿠키라 프론트 코드로 읽을 수 없다. 브라우저가 알아서 보낸다          |
| 쿠키 전송     | `axiosInstance`에 `withCredentials: true` (예정)                                |
| 새로고침      | Access Token이 사라지므로 앱을 켤 때 `POST /api/auth/reissue`로 되찾는다. 끝날 때까지 `RequireRole`이 기다린다(`initialized`) |
| 로그아웃      | `POST /api/auth/logout` 응답을 받은 뒤 역할과 상관없이 구직자 메인(`/`)으로 이동한다 |

**재발급에서 꼭 지킬 것 (예정)**

- `login`, `reissue` 요청이 401이면 재발급하지 않는다. 비밀번호 오류도 401이다.
- 재발급은 **한 번에 하나만** 보낸다. Refresh Token은 한 번 쓰면 무효가 되어, 동시에 보내면 하나가 실패한다.
- 재시도는 한 번만 한다.
- 재발급으로 **다른 계정**이 되면(다른 탭에서 로그인) 이전 계정이 보낸 요청은 다시 보내지 않는다. 요청을 보낼 때의 회원 번호(`sub`)를 `config.sentSubject`에 기억해 비교한다. 조회는 `authStore`가 이전 결과를 비우고 새 계정으로 다시 불러온다.

**화면 접근 제한은 편의 기능이다.** 실제 보안은 백엔드가 401·403으로 지킨다.

### 비밀번호 재설정

- 개인은 `/forgot-password` → 메일의 `/reset-password?token=...` → `/login`으로 이동한다.
- 기업은 `/corp/forgot-password` → 메일의 `/corp/reset-password?token=...` → `/corp/login`으로 이동한다. 기업 페이지는 기업 로그인과 같은 `AuthSplitLayout`의 `corp` 우주 배경과 기업 메인 로고 링크를 사용한다.
- 메일 요청과 새 비밀번호 입력은 `ForgotPasswordForm`, `ResetPasswordForm`을 공유한다. `memberRole`에 따라 이메일 라벨, 로그인 복귀, 만료 시 재발송 링크를 선택한다.
- API는 기존대로 메일 요청에 `{ email }`, 변경 요청에 `{ token, newPassword, newPasswordConfirm }`을 보낸다. 실제 메일의 개인·기업 경로는 백엔드가 DB의 회원 유형으로 결정한다.
- 가입 여부와 관계없이 같은 메일 요청 안내를 표시한다. 링크가 만료됐거나 변경이 완료돼도 각 회원 유형의 화면 안에서 이동한다.

### 간편 로그인 (AUTH-008)

- 구글·카카오·네이버·깃허브 아이콘은 구직자 로그인 화면(`SocialLogin`)에만 둔다. 서비스의 로그인 화면으로 넘어가야 하므로 axios가 아니라 `getSocialLoginUrl(id)` 링크로 연다.
- 이미 가입한 회원은 백엔드가 `/`로 보내고, 앱을 켤 때의 재발급으로 로그인된다. 처음 온 사람은 `/signup/social`로 보낸다. 실패하면 `/login?socialError=`로 돌아온다.
- `/signup/social`(`SocialSignupPage`)은 서버가 준 `nextStep`에 따라 이메일 인증(`VERIFY_EMAIL`), 닉네임·동의(`SIGNUP`), 기존 계정 연결(`LINK`)을 보여 준다. 가입이나 연결이 끝나면 바로 로그인된다.
- 간편 로그인으로만 가입한 회원은 비밀번호가 없다(내 프로필의 `hasPassword: false`). 탈퇴는 메일 인증번호로 확인하고, 계정 관리에는 비밀번호 변경 대신 `PasswordCreateCard`를 보여 준다.
- 서비스 아이콘은 회사 로고라 `lucide-react`에 없어서 `src/assets/social/`의 이미지를 쓴다. 목록은 `constants/social.js`에 있다.

### 기업 회원가입

- `/corp/signup`은 **이메일 인증 → 기업 정보 입력 → 계정 설정** 3단계다. `SignupProgress`, `EmailVerifyStep`, `Input`, `Button`, `Badge`, `PasswordFields`, `SignupDoneDialog`를 재사용한다.
- 기업 정보 단계의 `CorpInfoStep`은 기업명·사업자등록번호·대표자명·개업연월일을 받는다. `useVerifyBusiness`가 `POST /api/auth/business/verify`를 호출하며, 국세청 진위·영업 상태와 가입 중복을 모두 통과해야 다음으로 이동한다.
- `CorpAccountStep`은 확인한 기업·사업자번호·로그인 이메일을 요약하고 비밀번호와 약관 동의를 받는다. 최종 가입 요청에도 대표자명과 개업연월일을 보내며 서버가 다시 검증한다.
- 이전 단계로 돌아가도 입력을 유지한다. 사업자 정보나 이메일 인증 정보가 바뀌면 확인 결과를 초기화한다. 이메일 인증 만료는 1단계로 돌아가 재인증하도록 안내한다.
- 국세청 인증키는 백엔드에만 설정한다. 로컬 UI 테스트를 위해 바꾼 단계·이메일·토큰 초기값은 커밋하지 않는다.

---

## 7. 화면 주소

| 주소                             | 화면                                         | 접근   | 상태   |
| -------------------------------- | -------------------------------------------- | ------ | ------ |
| `/`                              | 구직자 메인                                  | 누구나 | 있음   |
| `/landing`                       | 랜딩 (다른 화면에서 연결하지 않음)           | 누구나 | 있음   |
| `/corp/problem/new`              | 문제 출제 (새로 만들기)                      | 기업   | 있음   |
| `/corp/problem/:problemId?step=` | 문제 출제 (`write`, `rubric`, `review`)      | 기업   | 있음   |
| `/corp/problem`                  | 문제 관리 (상태별 3열: 임시 저장·모집 중·모집 마감) | 기업   | 있음   |
| `/corp/problem/list/:status`     | 문제 관리 상태별 전체 목록 (`draft`, `open`, `closed`). 표, 제목 검색, 모집 중·마감은 분야 칩, 10개씩 | 기업   | (제안) |
| `/corp/problem/:problemId/view`  | 문제 상세 (모집 중·마감). 상황·요구사항·평가 기준 탭, 모집 현황(D-day, 제한 시간, 게시일, 마감일, 제출된 답안). 마감이면 답안 검토 카드(통과 답안 수, `/corp/answer/:problemId`로 이동). 임시 저장 문제는 막음 | 기업   | 있음 |
| `/corp/answer?review=&sort=&page=` | 답안 검토 목록                              | 기업   | 있음   |
| `/corp/answer/:problemId?submission=` | 답안 검토 상세 (통과 답안, 이메일 요청). 뒤로는 들어온 화면으로 감 | 기업   | 있음   |
| `/corp/favorites?page=`          | 관심 풀이. 답안 검토 상세에서 별로 담은 답안을 최근에 담은 순서로 모아 봄 | 기업   | 있음   |
| `/submissions/:submissionId`     | 실무 풀이 상세. 마이페이지 안의 탭으로 열리고 풀이 상태에 맞는 왼쪽 메뉴가 선택됨 | 참여자 | 있음   |
| `/mypage?tab=`                   | 마이페이지 (`account`, `contact`, `draft`, `submitted`, `waiting`, `evaluated`, `practice`, `hexagon`). 없는 값은 `account` | 참여자 | 있음   |
| `/chat`                          | 챗봇 크게 보기                               | 참여자 | 있음   |
| `/login`                         | 참여자 로그인                                | 누구나 | (제안) |
| `/corp/login`                    | 기업 로그인                                  | 누구나 | (제안) |
| `/signup`                        | 참여자 회원가입                              | 누구나 | 있음 |
| `/signup/social`                 | 간편 로그인 가입·기존 계정 연결 (백엔드가 보냄) | 누구나 | 있음 |
| `/corp/signup`                   | 기업 회원가입                                | 누구나 | 있음 |
| `/problems`                      | 실무 문제 목록. **참여자가 로그인하면 이동** | 참여자 | (제안) |
| `/corp`                          | 기업 메인. **기업이 로그인하면 이동**        | 기업   | 있음 |
| `/admin/login`                   | 관리자 로그인                                | 누구나 | 있음 |
| `/admin`                         | 기업 승인 화면으로 이동                      | 관리자 | 있음 |
| `/admin/companies`               | 기업 승인                                    | 관리자 | 있음 |
| `/admin/evaluations`             | 실패한 AI 평가                               | 관리자 | 있음 |
| `/admin/practice-problems`       | 연습 문제 관리          | 관리자 | 있음 |
| `/admin/practice-problems/:practiceProblemId` | 연습 문제 검토·수정             | 관리자 | 있음 |
| `/admin/members`                 | 회원·문제 관리          | 관리자 | 있음 |
| `/admin/reports`                 | 신고 관리                                    | 관리자 | 임시 화면 |
| `/admin/stats`                   | 서비스 통계                                  | 관리자 | 임시 화면 |

- 기업 화면은 `/corp` 아래에 모은다.
- 단어는 소문자로 쓰고 `-`로 잇는다. **(제안)**
- 새 주소를 만들면 이 표에 한 줄 추가한다.
- 지금은 출제 화면에 접근 제한이 걸려 있지 않다.

---

## 8. 디자인 규칙

기준은 와이어프레임의 **Page 2**이고, 같은 화면의 HTML이 `design/screens/`에 있다. **화면을 만들기 전에 해당 HTML을 먼저 본다.**

- **색은 토큰으로 쓴다.** `text-[#5F6B78]` 대신 `text-muted`로 쓴다. 토큰에 없는 색이 필요하면 `src/index.css`에 추가하고 `DESIGN.md` 표에도 적는다.
- 자주 쓰는 토큰: `ink`(글씨·주 버튼), `muted`(보조 글씨), `canvas`(배경), `surface`(카드), `line`(테두리), `rust`(포인트)
- **구직자 화면 틀:** 헤더는 기업 헤더와 같은 높이(`h-18`)이고 선택된 메뉴는 `ink` 밑줄이다. 본문은 `max-w-340`(1360px), 배경은 `canvas`다. 구직자 화면에서 `corp-` 이름의 색은 쓰지 않는다
- **알약은 테두리가 있다.** 모서리는 `rounded-lg`이고, 배경·글자·테두리(`-bg`·`-ink`·`-line`)를 한 묶음으로 쓴다. 직접 만들지 말고 `Badge`, `FieldChip`, `JoinStatus`를 쓴다.
- 한국어 문장은 단어 중간에서 줄이 바뀌지 않게 `break-keep`을 붙인다.
- 아이콘은 `lucide-react`에서 고른다. SVG를 직접 붙여 넣지 않는다.
- 화면 문구는 `~해요`로 쓴다. (예: "아직 작성한 문제 상황이 없어요.") **(제안)**

### 기업 화면 틀

- 본문 폭은 구직자 화면과 같다(`max-w-340`, 양옆 `px-4 md:px-6 lg:px-8`). 헤더(`CorpHeader`)도 같은 폭이고 높이는 `h-18`이다. 기업 메인(`/corp`)만 헤더를 투명하게 화면 위에 올려 쓴다(`overlay`, 로고·메뉴 흰색).
- 위쪽 메뉴는 `문제 관리 · 답안 검토 · 관심 풀이 · 포지션 제안 · 기업 관리`다(`/corp/info`가 `기업 관리`).
- 관심 풀이와 답안 검토의 이메일 상태는 공통 `ContactTag`로 표시한다. 요청 전(`NONE`)은 `이메일 요청 안 함`, 제공됨(`PROVIDED`)은 `이메일 받음`, 제공 거절(`DENIED`)은 `비공개`다. 관심 풀이의 이메일 열은 상태 문구가 들어갈 최소 너비를 둔다.
- 목록 화면(답안 검토, 문제 관리 상태별 목록, 답안 상세)은 PC에서 화면 높이에 맞추고(`lg:h-[calc(100dvh-8rem)]`, 헤더 72 + 위 8 + 아래 48) 목록 칸 안에서만 스크롤한다. 페이지 번호는 표 아래 같은 높이(42px)의 자리를 항상 차지해서 표 끝 위치가 같고, 번호의 한가운데가 아래 여백 시작선에 온다.
- 답안 검토 제목 줄은 공통 `PageHeading`이다. 요약 카드(`검토 가능 문제`, `AI 평가 중인 문제`)와 필터 탭은 숫자가 겹치지 않게 탭에는 숫자를 두지 않는다.
- 기업 관리(`/corp/info`)는 제목 줄(`{기업명}님, 안녕하세요`) 아래에 왼쪽 기업 카드와 오른쪽 탭을 2.5 : 7.5로 둔다. 카드·글자 크기는 마이페이지(`내 계정`)와 같다. 승인된 기업은 `기업 정보` 카드 아래 안내 카드로 알리고, 그 밖의 상태(미신청·심사 중·반려)는 위쪽 띠(`VerificationBand`)로 알린다.
- 출제 화면(`ProblemFormPage`)을 나가거나 게시를 마치면 들어온 곳으로 돌아간다. 임시 저장 상태별 목록의 줄은 `state={{ from: 주소+쪽 }}`를 넘기고, 그 밖의 진입(문제 관리 메인)은 `from`이 없어서 문제 관리 메인으로 간다. 단계를 옮기거나 처음 저장해 주소가 바뀌어도 `state`를 이어 준다.
- 임시 저장 전체 목록(`ProblemTable`)의 `삭제`는 확인 창(`DeleteProblemDialog`)을 거쳐 `DELETE /api/problems/{id}`(`useDeleteProblem`)를 부른다. 서버는 행을 지우지 않고 `CANCELED`로 바꾸고 목록에서 뺀다. 이미 삭제한 문제는 204, 없는 문제·남의 문제는 404(`PROBLEM_NOT_FOUND`), 게시한 문제는 409(`PROBLEM_NOT_EDITABLE`)라 오류는 확인 창 안에 안내한다. 이 쪽의 마지막 문제를 지우면 앞 쪽으로 돌아간다.
- 평가 기준은 입력칸 세 개다(`CriteriaField`, 서식 도구 없음). `꼭 포함`은 필수이고, `탈락`·`애매할 때`는 선택이라 `+ 추가`로 펼치고 `삭제`로 접는다. 접으면 내용도 지운다. 저장할 때는 고정 제목과 함께 `criteria` 글 하나로 합치고 불러올 때 다시 나눈다(`utils/criteria.js`). 서버(`CriteriaParser`)도 같은 제목으로 나누므로 제목 문구는 양쪽을 같이 바꾼다.
- 답안 검토 상세의 `전체 답안` 탭은 풀이를 `Markdown`으로 그린다. AI가 인용한 문장의 초록 칠은 `markQuotes`(remark 플러그인)가 원문 위치로 찾아 칠한다. 줄바꿈 플러그인이 글 위치를 지우므로 `Markdown`의 `plugins`는 줄바꿈보다 앞에 실행된다.
- 출제 화면의 문제 상황·요구 사항 입력칸은 `MarkdownEditor`(서식 도구 줄, 편집·미리보기)다. 기업 쪽 보는 화면(문제 상세, `문제 · 평가 기준 보기` 창)도 `Markdown`으로 그려서 구직자 화면과 같게 보인다.

### 로그인·회원가입 화면 틀

- 로그인·회원가입·비밀번호 재설정은 공통 `AuthSplitLayout`을 쓴다. 왼쪽은 그림과 문구, 오른쪽은 폼이다.
- `variant`로 왼쪽 모양이 갈린다. 구직자(`user`, 기본)는 메인과 같은 밝은 배경에 오리(`assets/user-home/duck-poster.webp`), 기업(`corp`)은 메인과 같은 우주 배경(`assets/corp-home/nebula.webp`와 `SPACE_SHADE`)에 흰 글씨다. 기업 로그인·회원가입은 `variant="corp"`와 `homePath`를 넘긴다. 관리자(`admin`) 로그인은 관리자 화면과 같은 배경(`BACKDROP`)을 쓰고, `panelContent`로 메뉴 카드(`pages/admin/login/components/AdminMenuCards.jsx`)를 넘겨 오른쪽에서 왼쪽으로 흐르게 한다.
- 왼쪽 제목(`풀이로`·`오롯이`)과 오른쪽 폼은 두 칸이 나란할 때(1040px 이상) 로그인·회원가입·비밀번호 화면 모두 같은 높이(`--auth-top`, 창 높이 900px에서 200px)에서 시작한다. 두 칸이 나란할 때 왼쪽 칸은 창 높이로 고정(`sticky`)돼, 긴 폼을 스크롤해도 그대로다. 폼 너비(회원가입 `isSignup` 460px, 그 밖에 400px)는 `AuthSplitLayout`이 정하므로 화면에서 따로 주지 않는다. 구직자의 오리는 제목 아래 남는 높이 안에서만 커지고 화면을 늘리지 않는다.
- 왼쪽 위 로고는 헤더와 같은 `assets/orot-logo.svg`다. 기업의 어두운 배경에서는 흰색으로 뒤집는다.

### 화면 크기 (제안)

- 기업 문제 출제 화면은 PC(1024px 이상, Tailwind `lg`)만 지원한다.
- 더 좁은 화면에는 "PC에서 해 주세요" 안내를 보여 준다.

### 이미 있는 공통 컴포넌트 (`src/components/ui/`)

새로 만들기 전에 먼저 확인한다.

| 이름            | 쓰임                              |
| --------------- | --------------------------------- |
| `FieldLabel`    | 입력칸 위의 이름 줄 (`text`로 알약을 붙이고 `tone`은 `green`·`gray`·`orange`·`red`, `right`로 오른쪽 끝에 버튼을 둔다) |
| `MarkdownEditor` | 마크다운 글 입력칸 (서식 도구 줄, 편집·미리보기, 비었을 때 `작성 시작하기` 안내. `lead`로 도구 줄 왼쪽에 이름·글자 수를, `corner`로 입력칸 오른쪽 아래에 글자 수 등을 둔다. `maxLength`로 글자 수를 막는다). 기업 출제 두 칸과 구직자 풀이 작성, 연습 풀이가 쓴다 |
| `ExitButton` | 작업 화면(풀이 작성·문제 출제) 위쪽 줄의 나가기 버튼. 위쪽 줄은 `layout/WorkHeader`가 만든다 |
| `ProblemDialog` | 문제 보기 창 (상황·요구사항 탭, 분야 알약, 태그). 마이페이지 풀이 상세와 풀이 작성 화면이 쓴다 |
| `ProblemCompanyDialog` | 출제 기업 정보 창 (대표 이미지, 기업명, 업종, 소개). 문제 상세와 풀이 작성 화면이 쓴다 |
| `Markdown`      | 마크다운 글을 그리는 곳 (이미지는 그리지 않는다. `plugins`로 remark 플러그인을 더한다). 구직자 풀이 작성·마이페이지·기업 출제와 문제 상세가 쓴다 |
| `ConfirmDialog` | 확인 창 (내용이 길면 `wide`)     |
| `PageHeading`   | PC 화면 맨 위 제목 줄 (제목·설명·오른쪽 칸). 실무 문제 목록·마이페이지가 쓴다 |
| `AdminHeading`  | 관리자 화면 맨 위 제목 줄 (제목·설명·오른쪽 칸). `PageHeading`과 같은 글자 모양이고 좁은 화면에서도 보인다 |
| `AdminTabs`     | 관리자 목록 위의 알약 탭 (`tabs`는 `{ value, label }` 목록) |
| `Badge`         | 상태 알약 (테두리 있음. `tone`: `gray`, `neutral`, `plain`, `point`, `blue`, `violet`, `success`, `error`, `rust`, `notice`, `orange`로 색을 고름) |
| `FilterSelect`  | 드롭다운. 목록 위의 걸러 보기, 입력 창의 고르는 칸은 `variant="field"` |
| `Input`         | 입력칸 (한 줄. 여러 줄은 `as="textarea"`로 같은 모양을 씀) |
| `Button`        | 버튼 (`variant`: `primary`, `outline`, `ghost`(배경 없는 테두리. 메인의 크림색 바탕 위), `text`, `danger`, `dangerOutline` / `size`: `sm`, `md`, `lg`. 크기별 모서리는 8px, 10px, 12px. 이동하는 버튼은 `as={Link}`로 링크를 버튼 모양으로 그림) |
| `Pagination`    | 목록 아래 페이지 번호 (3개씩 묶음) |
| `JoinStatus`    | 접수·모집 상태 알약 (진행 중 파랑·깜빡임, 마감 회색. 테두리 있음. `tone`: `blue`, `violet`로 색을 직접 고름) |
| `Message`       | 로딩·에러·빈 목록 안내 칸         |
| `FieldChip`     | 직무 분야 알약 (분야별 색·아이콘). `as="button"`이면 선택 버튼으로 쓰며 `aria-pressed`로 선택 표시. 내 역량 변화의 분야별 추이 선택에도 재사용 |
| `NoticeBox`     | 아이콘이 붙은 안내 상자 (`notice`, `success`, `error`) |
| `SignupProgress`  | 회원가입 진행 표시 (막대형)       |
| `EmailVerifyStep` | 가입의 이메일 인증 단계           |
| `PasswordFields`  | 새 비밀번호와 확인 입력칸         |
| `ForgotPasswordForm` | 개인·기업 공통 재설정 메일 요청. `memberRole`로 이메일 라벨과 로그인 복귀 경로 선택 |
| `ResetPasswordForm` | 개인·기업 공통 새 비밀번호 입력. 성공·만료·로그인 복귀 링크를 유형별로 연결 |
| `ChangePasswordSection` | 로그인한 상태의 비밀번호 변경 칸 (`ui/account/`, 마이페이지 '계정 관리'·기업 정보의 '계정 설정'). `compact`면 위아래 여백을 줄인다 |
| `WithdrawSection` | 회원 탈퇴 칸. 확인 창에서 비밀번호·사유 입력 (`ui/account/`) |
| `WithdrawDoneDialog` | 탈퇴 완료 창. 화면이 아니라 `App.jsx`에 하나 둔다. 탈퇴한 계정의 로그인만 정리한다 (`ui/account/`) |

앞으로 만들 것: `ui/`에 `Field`, `layout/`에 `AuthSplitLayout`, `AppHeader`, `Footer`. **만들기 전에 팀에 알려** 같은 컴포넌트를 두 번 만들지 않는다.

### 접근성 기본

- 입력칸에는 `label`을 연결한다. (`htmlFor`와 `id`를 같은 값으로)
- 누르는 것은 `button`, 이동하는 것은 `Link`로 만든다. `div`에 `onClick`을 달지 않는다.
- 폼 제출이 아닌 버튼에는 `type="button"`을 적는다. 빠뜨리면 폼이 제출될 수 있다.
- 글자가 없는 아이콘 버튼에는 `aria-label`을 단다.

### 모든 조회 화면에 필요한 상태 4가지

**불러오는 중 · 오류 · 비어 있음 · 정상**을 모두 만든다. 정상 화면만 만들면 서버가 느리거나 데이터가 없을 때 빈 화면이 보인다.

---

## 9. 백엔드와 맞춰 쓰는 값

철자가 하나라도 다르면 동작하지 않는다. 전체 목록은 백엔드 공통문서 7장에 있다.

| 이름               | 값                                                                            |
| ------------------ | ----------------------------------------------------------------------------- |
| `Role`             | `USER`, `COMPANY`, `ADMIN`                                                    |
| `CompanyStatus`    | `PENDING`, `APPROVED`, `REJECTED`                                             |
| `ProblemStatus`    | `DRAFT`, `OPEN`, `CLOSED`, `CANCELED`, `HIDDEN`                               |
| `SubmissionStatus` | `DRAFT`, `SUBMITTED`, `EVALUATING`, `FAILED`, `PASSED`, `EXPIRED`, `CANCELED` |
| `Difficulty`       | `BEGINNER`, `INTERMEDIATE`, `ADVANCED`                                        |
| 분야               | 백엔드, 프론트엔드, 데이터, AI, DevOps, 보안                                  |

- 폴더와 주소는 `corp`, 역할 값은 **`COMPANY`** 다. 헷갈리기 쉽다.
- **`CANCELED`** 는 L이 하나다.
- 여러 화면에서 쓰는 값은 `src/constants/`에 한 번만 적고 import한다.

---

## 10. 공통으로 먼저 만들 것

한 사람이 만들면 모두가 쓰는 것이다. 담당이 없는 것은 회의에서 정한다.

| 할 일                                    | 안 하면 생기는 문제                          | 담당                |
| ---------------------------------------- | -------------------------------------------- | ------------------- |
| 쿠키 전송, 401 자동 재발급               | 로그인이 유지되지 않는다                     | 인석 (`feat/login`) |
| `QueryClientProvider` 연결               | `useQuery`, `useMutation`을 쓰면 오류가 난다 | 인석 (`feat/login`) |
| `src/routes/`로 라우트 옮기기            | `App.jsx`에 주소가 계속 쌓인다               | 미정 (팀 합의 후 별도 PR) |
| `AuthSplitLayout`                        | 로그인·회원가입 화면이 각자 틀을 만든다      | 인석 (`feat/login`) |
| `Input`                                  | 화면마다 버튼 크기와 색이 달라진다           | 미정                |
| `AppHeader`, `Footer`                    | 메뉴와 로그아웃 버튼 자리가 없다             | 미정                |
| 배포 환경의 `VITE_API_BASE_URL`과 도메인 | 배포 후 API 호출이나 로그인 유지가 안 된다   | 비움 (같은 도메인 /api)                |

---

## 11. Git 규칙

- 브랜치: 최신 `dev`에서 `feat/...`, `chore/...`, `docs/...`로 만든다. 백엔드의 `feature/...`와 다르다.
- PR은 `dev`로 올린다. **올리기 전에 `dev`를 받아서 합친다.** (`git pull origin dev`)
- 커밋: `feat`, `fix`, `docs`, `refactor`, `test`, `chore` + 한글 제목 50자 이내. **백엔드와 같은 방식**이다. (예: `feat: 기업 문제 작성 1단계 화면 추가`)
- `git add .` 대신 **파일을 지정해서** add한다.
- 작업 전에 Garlic에 할 일과 고칠 영역을 등록한다. 방법은 `.claude/rules/garlic.md`를 따른다.

### 작업 범위 규칙

**자기가 맡은 작업 이외의 코드는 건드리지 않는다.**

- 다른 사람이 만든 파일은 수정, 삭제, 이동, 이름 변경을 하지 않는다. 자동 정렬로 코드 모양만 바뀐 것도 커밋하지 않는다.
- 다른 사람의 코드에서 버그나 고칠 점을 찾으면 직접 고치지 말고 **담당자에게 알린다.**
- 함께 쓰는 파일(`App.jsx`, `main.jsx`, `index.css`, `package.json` 등)은 작업에 꼭 필요할 때만, **필요한 줄만** 고치고 PR 설명에 적는다.
- 폴더 구조를 바꾸거나 코드를 정리하는 일은 팀과 합의한 뒤 **별도 PR**로 올린다.
- PR을 올리기 전에 `Files changed`에서 내 작업이 아닌 파일이 없는지 확인한다.

### GitHub 보호 규칙 (`main`, `dev`)

| 규칙                                            | 의미                                |
| ----------------------------------------------- | ----------------------------------- |
| 직접 push·강제 push·삭제 금지                   | 반드시 PR로만 들어간다              |
| merge 방식은 **`Create a merge commit`만** 허용 | Squash, Rebase는 쓰지 않는다        |
| **모든 리뷰 스레드 resolve 필수**               | 하나라도 열려 있으면 merge가 막힌다 |
| 승인 리뷰 0개                                   | 승인 없이도 merge할 수 있다         |

### PR 올리기 전 확인

- [ ] `npm run lint`, `npm run build`가 통과한다
- [ ] 와이어프레임과 비교했다
- [ ] 불러오는 중·오류·비어 있음 상태가 있다
- [ ] 색 값을 직접 적지 않았다
- [ ] `console.log`와 `.env.local`이 들어가지 않았다
- [ ] 기업 화면이라면 블라인드 규칙을 지켰다
- [ ] 화면이 바뀌었다면 PR에 스크린샷을 넣었다 (제안)

---

## 12. 담당

| 화면                                     | 담당                     | 차수  |
| ---------------------------------------- | ------------------------ | ----- |
| 로그인·재발급·로그아웃                   | 인석                     | 1차   |
| 회원가입                                 | 미정                     | 1차   |
| 탈퇴·비밀번호 변경·재설정                | 인석                     | 1차   |
| 문제 출제 (기업)                         | 미정 (화면 작업 진행 중) | 1차   |
| 풀이 결과 확인                           | 미정                     | 1차   |
| 문제 목록·상세·풀이 작성                 | 미정                     | 2차   |
| AI 연습 문제                             | 미정                     | 2차   |
| 기업 대시보드·제출 풀이 검토·연락처 요청 | 미정                     | 1·2차 |

> 백엔드 도메인 담당은 백엔드 공통문서 11장에 있다. 화면도 같은 사람이 맡을지 회의에서 정한다.

---

## 13. 회의에서 정할 것

- [ ] **화면 담당:** 12장의 미정 칸. 백엔드 도메인 담당이 화면도 맡을지
- [ ] **공통 컴포넌트 담당:** 10장의 미정 칸
- [ ] **화면 주소:** 7장의 (제안) 주소
- [ ] **응답 형식:** 지금처럼 그대로 받을지, `{ success, data, error }`로 감쌀지 (백엔드와 함께)
- [ ] **페이지 시작 번호:** 0부터 또는 1부터 (백엔드와 함께)
- [ ] **폼 검증 라이브러리**
- [ ] **지원 화면 크기:** PC만 만들지, 모바일도 만들지. 지금 출제 화면은 가로 960px 이상만 지원한다
- [ ] **승인 전(PENDING) 기업:** 로그인 후 어떤 화면을 보여 줄지
- [ ] **API 문서:** Swagger를 붙일지, 명세서 엑셀을 고쳐 쓸지 (백엔드와 함께)
- [ ] **프론트·백엔드 배포 도메인:** 쿠키가 `SameSite=Strict`라 도메인이 아예 다르면 로그인이 유지되지 않는다
