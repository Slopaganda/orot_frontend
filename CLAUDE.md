# Orot 프론트엔드

블라인드 실무 채용 플랫폼 **Orot**의 프론트엔드예요. 구직자(유저)와 기업이 쓰는 화면을 만들어요.
기능의 기준은 Notion의 「기능 요구사항 정의서」이고, 화면의 기준은 `design/`이에요.

## 기술 스택

| 영역    | 도구                    | 쓰는 방식                                                                    |
|-------|-----------------------|--------------------------------------------------------------------------|
| 프레임워크 | React 19 + Vite       | 함수형 컴포넌트만 쓰고, 파일은 `.jsx`                                                 |
| 스타일   | Tailwind CSS v4       | 색은 `design/DESIGN.md`의 토큰만 써요. 색 값을 직접 적지 않아요                            |
| 라우팅   | react-router-dom 7    | 라우트는 `src/routes/`에 모아요                                                  |
| 서버 통신 | axios                 | 직접 부르지 않고 `src/axios/axiosInstance.js`만 거쳐요                                |
| 서버 상태 | @tanstack/react-query | 조회는 `useQuery`, 저장·게시는 `useMutation`. 훅은 `src/hooks/`에 도메인별로 둬요          |
| 전역 상태 | zustand               | 인증처럼 여러 화면이 같이 쓰는 값만 담아요. 서버에서 받은 데이터는 넣지 않아요                            |
| 애니메이션 | motion                | 랜딩에서만 써요                                                                 |
| 달력    | react-day-picker      | 마감일 선택에 써요. 모양은 클래스로 직접 입혀 디자인에 맞춰요                                      |
| 마크다운  | react-markdown + remark-gfm | 미리보기·본문 표시에 써요. 편집은 일반 textarea에 도구 버튼으로 문법을 넣어요 |
| 아이콘   | lucide-react          | 필요한 아이콘만 import해요. 색은 글씨 색을 따르게(`currentColor`) 두고, 아이콘 SVG를 직접 붙여넣지 않아요 |

**아직 정하지 않은 것** (정해지기 전에는 설치하거나 직접 고르지 않고 사람에게 물어요)

- 폼 검증 라이브러리

팀이 승인한 프론트 스킬은 Vercel의 `react-best-practices`, `composition-patterns`와 Anthropic의 `frontend-design`이에요. 갈릭 목록(
`list_settings`)을 기준으로 해요.

## 폴더

```
src/
├── api/          # 서버 호출. 백엔드 도메인 이름과 맞춰요 (authAPI.js, problemAPI.js ...)
├── axios/        # 공유 axios 인스턴스(axiosInstance.js). 서버 호출은 여기만 거쳐요
├── landing/      # 랜딩 (다른 담당). 외부 복사 컴포넌트 reactbits/도 이 안에 있어요
├── pages/
│   ├── user/     # 구직자 화면
│   └── corp/     # 기업 화면
├── components/   # 두 군데 이상에서 쓰는 것만
├── routes/       # 라우트 정의, 접근 제한
├── stores/       # zustand
├── hooks/        # react-query 훅
├── constants/    # 역할, 에러 코드 같은 고정값
└── utils/
```

- 페이지에서만 쓰는 컴포넌트는 그 페이지 폴더 안에 둬요.
- 폴더는 필요해질 때 만들어요. 빈 폴더를 미리 만들지 않아요.

## 구현 규칙

- 새 화면을 만들기 전에 `design/DESIGN.md`와 해당 `design/screens/` HTML을 먼저 봐요. HTML의 색과 크기는 목업 값이에요.
- 한국어 문장은 `word-break: keep-all`로 줄바꿈해요.
- 백엔드 API의 요청·응답 형식을 모르면 추측하지 말고 사람에게 물어요.
- 고치지 않는 곳: `src/landing/reactbits/`, `design/screens/`, `.claude/`, `.mcp.json`

## 지금 만드는 범위 (1·2차)

| 차수 | 기능                                                                   |
|----|----------------------------------------------------------------------|
| 1차 | 개인·기업 회원가입, 로그인·로그아웃, 탈퇴 / 실무 문제 출제 / 채점 기준 제출 / 문제 AI 검토 / 풀이 결과 확인 |
| 2차 | 실무 문제 풀기(제한시간 없음·있음) / 연습 문제 풀기·AI 채점 / 제출 풀이 검토 / 인재 연락처 요청         |

3차(분야 육각형, 헤드헌팅, 공간 꾸미기)는 지금 만들지 않아요.

## 협업

- 브랜치는 `dev`에서 `feat/...`, `chore/...`, `docs/...`로 따고, PR의 대상은 `dev`예요.
- 커밋 메시지는 `feat`, `fix`, `docs`, `refactor`, `test`, `chore` 중 하나를 앞에 붙이고, 한글 제목을 50자 이내로 써요. (예: `feat: 기업 문제 작성 1단계 화면 추가`) 본문에 바꾼 이유를 한두 줄 적어요.
- 갈릭 사용법은 `.claude/rules/garlic.md`를 따라요.
