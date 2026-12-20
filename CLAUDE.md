# Orot 프론트엔드

블라인드 실무 채용 플랫폼 **Orot**의 프론트엔드예요. 구직자와 기업이 쓰는 화면을 만들어요.

기능의 기준은 Notion의 「기능 요구사항 정의서」이고, 화면의 기준은 `design/`이에요.

## 기술 스택

### 사용 중인 기술

| 영역    | 도구                          | 용도                                   |
|-------|-----------------------------|--------------------------------------|
| 프레임워크 | React 19 + Vite             | 화면. 함수형 컴포넌트, 파일은 `.jsx`             |
| 스타일   | Tailwind CSS v4             | 스타일링. 색은 디자인 토큰만 사용                  |
| 라우팅   | react-router-dom 7          | 화면 이동. 라우트는 `src/routes/`에 모음        |
| 서버 통신 | axios                       | API 호출. 공유 인스턴스 `axiosInstance` 사용   |
| 서버 상태 | @tanstack/react-query       | 조회는 `useQuery`, 저장·게시는 `useMutation` |
| 전역 상태 | zustand                     | 로그인 정보만 보관 (`stores/authStore.js`)   |
| 애니메이션 | motion                      | 랜딩에서만 사용 (랜딩이 바뀌면 없어질 수 있음)          |
| 달력    | react-day-picker            | 실무 문제 풀이 마감일 선택                      |
| 마크다운  | react-markdown + remark-gfm | 실무 문제·AI 연습 문제 본문과 풀이 미리보기 표시        |
| 아이콘   | lucide-react                | 아이콘. 필요한 것만 import                   |

### 정해야 할 것

정해지기 전에는 설치하거나 직접 고르지 않고 사람에게 물어요.

- 폼 검증 라이브러리

## 폴더

```
src/
├── main.jsx            # 앱 진입점
├── App.jsx             # 라우터 연결, 앱 시작 시 로그인 토큰 재발급
├── queryClient.js      # 공유 QueryClient 하나. 조회 403 처리 기본 설정
├── index.css           # 전역 스타일, 색 토큰 정의
│
├── axios/
│   └── axiosInstance.js    # 공유 axios. 토큰 붙이기, 401 재발급. 서버 호출은 이곳만 거침
│
├── api/                # 서버 호출 함수. 백엔드 도메인 이름과 동일
│                       # (authAPI, memberAPI, userAPI, companyAPI, problemAPI, submissionAPI 등)
├── hooks/              # react-query 훅(서버 호출 훅). 한 화면에서만 써도 이곳에 둠. 도메인별 한 파일
│                       # (useAuth, useUser, useProblems ...)
│
├── pages/
│   ├── user/           # 구직자 화면: main, login, signup, problem, submission, practice, mypage
│   │   └── 화면이름/    # 화면 하나당 폴더 하나
│   │       ├── XxxPage.jsx     # 라우트에 연결되는 화면
│   │       ├── components/     # 이 화면 전용 컴포넌트
│   │       ├── hooks/          # 이 화면 전용 훅. 서버를 부르지 않는 것만
│   │       └── utils/          # 이 화면 전용 작은 함수
│   └── corp/           # 기업 화면: main, login, signup, info, problem
│
├── components/         # 두 군데 이상에서 쓰는 것만
│   ├── ui/             # 버튼, 입력칸, 안내 상자 같은 작은 조각
│   │   ├── auth/       # 로그인·회원가입 화면에만 사용
│   │   └── guard/      # 403 접근 제한 처리 (ForbiddenBoundary, ForbiddenView)
│   └── layout/         # 공용 헤더, 공용 레이아웃 같은 화면 틀
│
├── routes/
│   ├── index.jsx       # 전체 라우트 경로
│   └── RequireRole.jsx # 로그인·역할에 따른 경로 접근 제한
├── stores/
│   └── authStore.js    # 로그인 정보(accessToken, role, initialized)만 저장
├── constants/          # 주소(paths.js), 역할(role.js), 분야 등 고정값
├── utils/              # 여러 화면이 쓰는 작은 함수 (날짜, 오류 판별 등)
├── assets/             # 이미지
└── landing/            # 랜딩. 외부 복사 컴포넌트 reactbits/ 포함
```

**새 파일 위치**

| 만들 것                                        | 위치                                         |
|---------------------------------------------|--------------------------------------------|
| 한 화면에서만 쓰는 컴포넌트·함수, 서버를 부르지 않는 훅            | 그 화면 폴더의 `components/`, `utils/`, `hooks/` |
| 두 화면 이상이 쓰는 작은 컴포넌트                         | `components/ui/`                           |
| 두 화면 이상이 쓰는 화면 틀                            | `components/layout/`                       |
| 서버를 부르는 함수                                  | `api/`                                     |
| 그 함수를 화면에서 쓰게 하는 react-query 훅 (한 화면에서만 써도) | `src/hooks/`                               |
| 여러 곳에서 쓰는 주소·역할 같은 값                        | `constants/`                               |

- 폴더는 필요해질 때 만들어요. 빈 폴더를 미리 만들지 않아요.
- 컴포넌트 파일은 PascalCase(`FieldLabel.jsx`), 훅은 `use`로 시작하는 camelCase(`useProblems.js`)예요.

## 구현 규칙

### 화면을 만들기 전에
- `design/DESIGN.md`와 해당 `design/screens/` HTML을 먼저 봐요.
- 백엔드 API의 요청·응답 형식을 모르면 추측하지 말고 사람에게 물어요.

### 공통 컴포넌트를 먼저 써요
- 새 UI를 만들기 전에 `components/ui/`와 `components/layout/`을 먼저 봐요. 있으면 그걸 써서 다른 화면과 비슷하게 만들어요.
- 디자인과 정확히 일치하지 않아도 최대한 공통 컴포넌트를 써요.`props`나 `className`으로 최대한 맞춰서 사용해요.
  - (버튼 `Button`, 입력칸 `Input`, 확인 창 `ConfirmDialog`, 안내 상자 `NoticeBox`, 로딩·오류·빈 목록 `Message` 등)
  - 버튼 모양은 `variant`(`primary`·`outline`·`text`·`danger`·`dangerOutline`)와 `size`(`sm`·`md`·`lg`)로 맞추고, `!`로 덮어쓰지 않아요. 없는 모양이 필요하면 `Button`에 추가해요.
- 없을 때만 새로 만들어요. 한 화면에서만 쓰면 그 화면 폴더에, 두 곳 이상에서 쓰게 되면 `components/`로 옮기고 사람에게 알려요.

### 조회·저장·확인 안내
- 조회(`useQuery`)
  - 불러오는 중: `Message`로 불러오는 중이라는 안내를 보여 줘요.
  - 오류: `Message`로 오류 안내와 다시 불러오는 버튼을 보여 줘요.
    - 다시 해도 같은 오류(예: 404)에는 버튼을 두지 않아요.
  - 비어 있음: `Message`로 데이터가 없다는 안내를 보여 줘요.
- 저장·제출(`useMutation`)
  - 실패: 화면이 `code`로 나눠 그 창 안에 안내해요.
    - `mutate`는 오류를 던지지 않고, `mutateAsync`는 던져요. `mutateAsync`는 `try/catch`로 받아요.
  - 성공: `invalidateQueries`로 관련 목록을 다시 불러와요.
- 진행하기 전에 다시 물어야 하는 동작(나가기, 저장, 제출 등)
  - `Message`가 아니라 `ConfirmDialog`로 진행할지 먼저 물어요.

### 서버 통신
- 화면 → 훅(`hooks/`) → API 함수(`api/`) → `axiosInstance` 순서로만 불러요.
- `QueryClient`는 `src/queryClient.js` 하나만 써요. 새로 만들지 않아요.

### 화면 주소는 PATH로 써요
- 화면 주소는 `src/constants/paths.js`의 `PATH`를 써요. 경로를 문자열로 직접 적지 않아요.
  - `Link`, `navigate`, `Navigate`에 넘기는 주소도 모두 `PATH`로 적어요.
  - 값이 들어가는 주소는 같은 파일의 함수를 써요. (`problemDetailPath(id)` 등)
  - 새 화면을 만들 경우 `PATH`에 화면 주소를 먼저 추가해요.

### 보호 화면 (로그인·역할)
- 로그인이 필요한 화면은 `RequireRole`로 감싸요. 역할이 다르면 자기 역할의 홈으로 보내요.
- `UserLayout`·`CorpLayout` 밖의 보호 화면은 `<ForbiddenBoundary fullScreen>`도 같이 써요.

### 401·403은 각 화면에서 다루지 않아요
- 방어 코드가 한곳에서 처리해요. 화면에서는 401·403을 잡아 이동하거나 안내 문구를 만들지 않아요.
  - 401: `axiosInstance`가 로그인 토큰을 재발급하고 같은 요청을 한 번 더 보내요.
    - 서버가 401·403으로 거절하면 로그인 정보를 비우고 `RequireRole`이 로그인 화면으로 보내요.
    - 네트워크 오류나 5xx로 토큰 재발급에 실패하면 로그인 정보는 그대로 둬요.
  - 403: 조회가 403 `ACCESS_DENIED`이면 `queryClient.js`의 `throwOnError`가 오류를 위로 던져요.
    - `ForbiddenBoundary`가 이 오류를 받아 공통 내 화면을 보여 줘요.
    - 다른 `code`의 403(예: `INACTIVE_MEMBER`)은 던지지 않아요.
    - `useQuery`에는 `throwOnError` 옵션을 따로 주지 않아요.
- 예외: 저장·제출(`useMutation`)의 오류는 화면이 직접 안내해요. (위 '조회·저장·확인 안내' 참고)

### 그 밖에 통일할 것
- 색은 `design/DESIGN.md`의 토큰만 써요. 색 값을 직접 추가하지 않아요.
  - 상태 색(`error`·`success`·`notice`·`point`·`rust`)은 새 화면에서 `-ink`(글씨)·`-line`(테두리)·`-bg`(배경) 이름을 써요. `bg-error/10`처럼 투명도로 배경을 흉내 내지 않아요.
- 아이콘은 `lucide-react`만 써요. SVG를 직접 붙여넣지 않아요.
- 코드 모양은 `.prettierrc`를 따라요.
- 한국어 문장은 단어 중간에서 줄이 바뀌지 않게 `break-keep`을 써요.
- 고치지 않는 곳: `src/landing/reactbits/`, `design/screens/`, `.claude/`, `.mcp.json`

## 지금 만드는 범위 (1·2차)

| 차수 | 기능                                                                   |
|----|----------------------------------------------------------------------|
| 1차 | 개인·기업 회원가입, 로그인·로그아웃, 탈퇴 / 실무 문제 출제 / 채점 기준 제출 / 문제 AI 검토 / 풀이 결과 확인 |
| 2차 | 실무 문제 풀기(제한시간 없음·있음) / 연습 문제 풀기·AI 채점 / 제출 풀이 검토 / 인재 연락처 요청         |

3차(분야 육각형, 헤드헌팅, 공간 꾸미기)는 지금 만들지 않아요.

## 협업

### 브랜치와 커밋
- 브랜치는 최신 `dev`에서 `feat/...`, `chore/...`, `docs/...`로 따고, PR의 대상은 `dev`예요. PR을 올리기 전에 `dev`를 받아서 합쳐요. (`git pull --no-rebase origin dev`)
- 커밋 메시지는 `feat`, `fix`, `docs`, `refactor`, `test`, `chore` 중 하나를 앞에 붙이고, 한글 제목을 50자 이내로 써요. (예: `feat: 기업 문제 작성 1단계 화면 추가`) 본문에 바꾼 이유를 한두 줄 적어요.
- `git add .` 대신 파일을 지정해서 add해요. `package.json`이 바뀌면 `package-lock.json`도 같이 커밋해요.
- `main`, `dev`에는 직접 push하지 않고 PR로만 들어가요. merge는 `Create a merge commit`만 써요. 리뷰 스레드는 모두 resolve해야 merge할 수 있어요.

### 내 작업 범위만 고쳐요
- 맡은 작업 이외의 코드는 건드리지 않아요. 다른 사람이 만든 파일은 수정·삭제·이동·이름 변경을 하지 않고, 자동 정렬로 모양만 바뀐 것도 커밋하지 않아요.
- 다른 사람의 코드에서 버그나 고칠 점을 찾으면 직접 고치지 말고 담당자에게 알려요.
- 함께 쓰는 파일(`App.jsx`, `main.jsx`, `index.css`, `package.json` 등)은 꼭 필요할 때만 필요한 줄만 고치고 PR 설명에 적어요.
- 폴더 구조를 바꾸거나 코드를 정리하는 일은 팀과 합의한 뒤 별도 PR로 올려요.
- 새 라이브러리는 설치하기 전에 먼저 물어요.

### PR을 올리기 전에
- `npm run lint`와 `npm run build`가 통과해요.
- `Files changed`에 내 작업이 아닌 파일이 없어요. `console.log`와 `.env.local`이 들어가지 않았어요.
- 불러오는 중·오류·비어 있음 상태가 있고, 색 값을 직접 적지 않았어요. 기업 화면이면 블라인드 규칙(참여자 익명 번호만 표시)을 지켰어요.
- 코드가 바뀐 만큼 `docs/frontend-common-guide.md`도 고쳤어요.
