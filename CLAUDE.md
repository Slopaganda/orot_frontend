# Orot 프론트엔드

이력서 대신 실무 문제 풀이로 구직자와 기업을 연결하는 블라인드 채용 플랫폼의 프론트엔드.
React 19, Vite, Tailwind CSS 4, react-router-dom 7, axios, TanStack Query 5, zustand 5. JavaScript(`.jsx`)를 쓴다.

화면의 기준은 `design/`이다. 색상 토큰, 화면 목록, 공통 컴포넌트는 `design/DESIGN.md`에 있고, 화면별 목업 HTML은 `design/screens/`에 있다.

## 명령어

- 패키지 설치: `npm install`
- 개발 서버: `npm run dev` (`http://localhost:5173`)
- 검사: `npm run lint`, `npm run build` (PR을 올리기 전에 둘 다 통과해야 한다)

## 꼭 지킬 규칙

- 새 화면을 만들기 전에 `design/DESIGN.md`와 해당 `design/screens/` HTML을 먼저 본다. HTML의 색과 크기는 목업 값이다.
- 색은 `design/DESIGN.md`의 토큰만 쓴다. 색 값을 직접 적지 않는다.
- 서버 호출은 화면 → `hooks/` → `api/` → `src/api/axiosInstance.js` 순서로만 한다.
- 서버에서 받은 데이터는 zustand에 넣지 않는다.
- 아이콘은 `lucide-react`에서 필요한 것만 import한다. SVG를 직접 붙여 넣지 않는다.
- 한국어 문장은 `break-keep`(`word-break: keep-all`)으로 줄바꿈한다.
- 페이지에서만 쓰는 컴포넌트는 그 페이지 폴더 안에 둔다. 빈 폴더를 미리 만들지 않는다.
- **블라인드 규칙:** 기업 화면에서 참여자는 익명 번호로만 표시한다. 이메일은 연락처 제공 응답을 받은 화면에서만 보여 준다.
- 커밋 메시지는 `feat`, `fix`, `docs`, `refactor`, `test`, `chore` 중 하나를 앞에 붙이고, 한글 제목을 50자 이내로 쓴다. 본문에 바꾼 이유를 한두 줄 적는다. (예: `feat: 기업 문제 작성 1단계 화면 추가`)

## 하면 안 되는 것

- 맡은 작업 이외의 코드는 수정·삭제·이동하지 않는다. 고칠 점을 찾으면 직접 고치지 말고 알린다.
- `src/components/reactbits/`, `design/screens/`, `.claude/`, `.mcp.json`을 고치지 않는다.
- `dev`, `main`에 직접 커밋·push하지 않는다. `dev`에서 `feat/...`, `chore/...`, `docs/...` 브랜치를 따고 `dev`로 PR을 올린다.
- `git add .`을 쓰지 않는다. 커밋할 파일을 지정해서 add한다.
- `.env.local` 같은 시크릿 파일을 커밋하지 않는다. `VITE_`로 시작하는 값은 브라우저에 공개되므로 키나 비밀번호를 넣지 않는다.
- Access Token을 `localStorage`에 저장하지 않는다.
- 백엔드 API의 요청·응답 형식을 추측해서 만들지 않는다. 모르면 묻는다.
- 묻지 않고 라이브러리를 설치하지 않는다. (마크다운 편집기, 폼 검증 라이브러리는 미정)
- 공통문서의 "(제안)" 항목을 확정된 규칙처럼 적용하지 않는다.

## 지금 만드는 범위

| 차수 | 기능                                                                   |
|----|----------------------------------------------------------------------|
| 1차 | 개인·기업 회원가입, 로그인·로그아웃, 탈퇴 / 실무 문제 출제 / 채점 기준 제출 / 문제 AI 검토 / 풀이 결과 확인 |
| 2차 | 실무 문제 풀기(제한시간 없음·있음) / 연습 문제 풀기·AI 채점 / 제출 풀이 검토 / 인재 연락처 요청         |

3차(분야 육각형, 헤드헌팅, 공간 꾸미기)는 지금 만들지 않는다.

## 상세 문서

@docs/frontend-common-guide.md
