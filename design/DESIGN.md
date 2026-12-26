# Orot 디자인 명세 (초안)

> 블라인드 실무 채용 플랫폼 **Orot** 화면 디자인이에요. React + Tailwind CSS로 구현해요.
> 화면, 대표 색상, 레이아웃, 컴포넌트만 적어요. 랜딩(`/landing`)은 다른 담당이 따로 만들어서 이 문서의 대상이 아니에요.

## 1. 화면

```
design/
├─ DESIGN.md
├─ assets/hero-train-window.jpg    ← 로그인 · 회원가입 왼쪽 사진
└─ screens/
   ├─ common/landing.html          ← 공통 랜딩 (랜딩 담당이 따로 정해요)
   ├─ user/                        ← 유저(구직자)
   │  ├─ 01-main.html              ← 메인 (로그인 전)
   │  ├─ 02-login.html             ← 로그인
   │  ├─ 03-signup-1-email.html    ← 회원가입 1/2 · 이메일 인증
   │  ├─ 04-signup-2-info.html     ← 회원가입 2/2 · 비밀번호 · 닉네임 · 동의
   │  ├─ 05-main.html              ← 메인 (로그인 후 · 헤더만 있는 빈 틀)
   │  ├─ 06-problems.html          ← 실무 문제 목록 (검색 · 분야 · 공개 여부 필터, 정렬, 카드 목록)
   │  ├─ 06-problems-tablet.html   ← 실무 문제 목록 · 태블릿 (카드 2열, 필터는 왼쪽 서랍)
   │  ├─ 06-problems-mobile.html   ← 실무 문제 목록 · 모바일 (카드 1열, 필터는 왼쪽 서랍)
   │  ├─ 07-problem-detail.html                ← 실무 문제 상세 · 공개 문제 (문제 상황 · 요구사항, 마감 · 제한 시간, 출제 기업, 참여 확인 창)
   │  ├─ 07-problem-detail-tablet.html         ← 상세 · 공개 · 태블릿 (한 단, 참여 안내는 아래에 붙는 바)
   │  ├─ 07-problem-detail-mobile.html         ← 상세 · 공개 · 모바일 (한 단, 위 헤더는 뒤로 가기만)
   │  ├─ 07-problem-detail-private.html        ← 상세 · 비공개 문제 (본문 대신 비공개 안내, 제한 시간 "참여 후 N분")
   │  ├─ 07-problem-detail-private-tablet.html ← 상세 · 비공개 · 태블릿
   │  ├─ 07-problem-detail-private-mobile.html ← 상세 · 비공개 · 모바일
   │  ├─ 08-mypage-account.html                ← 마이페이지 · 계정 관리 (가입 정보, 닉네임 변경, 이메일 제공 동의)
   │  ├─ 08-mypage-draft.html                  ← 마이페이지 · 실무 풀이 내역 · 임시 저장 (분야 필터, 표: 문제 · 기업 · 마감까지 · 마지막 저장, 이어 쓰기, 페이지 이동)
   │  ├─ 08-mypage-submitted.html              ← 실무 풀이 내역 · 제출 완료 (표: 문제 · 기업 · 제출일 · 마감일, 상세 보기)
   │  ├─ 08-mypage-waiting.html                ← 실무 풀이 내역 · 평가 대기 (마감 뒤 기업이 평가하는 풀이, 평가 시작 시각)
   │  ├─ 08-mypage-evaluated.html              ← 실무 풀이 내역 · 평가 완료 (결과: 기업 전달 · 1차 탈락, 결과 보기)
   │  ├─ 08-mypage-draft-empty.html            ← 풀이 내역 · 임시 저장 (비어 있음, 실무 문제 보러 가기)
   │  ├─ 08-mypage-submitted-empty.html        ← 풀이 내역 · 제출 완료 (비어 있음)
   │  ├─ 08-mypage-waiting-empty.html          ← 풀이 내역 · 평가 대기 (비어 있음)
   │  └─ 08-mypage-evaluated-empty.html        ← 풀이 내역 · 평가 완료 (비어 있음)
   └─ corp/                        ← 기업
      ├─ 01-login.html             ← 로그인
      ├─ 02-signup-1-email.html    ← 회원가입 1/2 · 회사 이메일 인증
      ├─ 03-signup-2-info.html     ← 회원가입 2/2 · 비밀번호 · 기업명 · 사업자등록번호 · 동의
      ├─ 04-manage.html            ← 문제 관리 (배너 아래 상태별 3열 카드: 임시 저장 · 모집 중 · 모집 마감, 열마다 최근 문제와 전체 보기)
      ├─ 04-manage-tablet.html     ← 문제 관리 · 태블릿 (3열이 한 열로 쌓임, 배너 오른쪽 카드 숨김)
      ├─ 04-manage-mobile.html     ← 문제 관리 · 모바일 (한 열, 위 메뉴는 숨김)
      ├─ 04-manage-draft.html      ← 문제 관리 · 임시 저장 전체 (제목 옆 개수, 상태 탭, 제목 검색, 표: 문제 · 작성 현황 · 마지막 저장 · 삭제 · 이어 쓰기, 페이지 번호)
      ├─ 04-manage-open.html       ← 문제 관리 · 모집 중 전체 (상태 탭, 제목 검색, 표: 문제 · 분야 · 마감일 · 풀이 수 · 문제 상세, 페이지 번호)
      ├─ 04-manage-closed.html     ← 문제 관리 · 모집 마감 전체 (모집 중과 같은 표, 마감된 문제의 풀이 수와 답안 확인)
      ├─ 05-manage-empty.html      ← 문제 관리 (출제한 문제가 하나도 없을 때)
      ├─ 07-problem-view.html          ← 문제 상세 · 모집 중 (분야 · 제목 · 기술 태그, 상황 · 요구사항 · 평가 기준 탭, 오른쪽 모집 현황: D-day · 남은 시간 · 공개 방식 · 게시일 · 마감일 · 제출된 답안, 풀이는 마감 후에 볼 수 있다는 안내)
      ├─ 07-problem-view-tablet.html   ← 문제 상세 · 모집 중 · 태블릿 (한 단, 모집 현황이 본문 위로 올라감)
      ├─ 07-problem-view-mobile.html   ← 문제 상세 · 모집 중 · 모바일 (한 단, 위 메뉴는 숨김)
      ├─ 07-problem-view-closed.html          ← 문제 상세 · 모집 마감 (모집 현황에 "모집 마감" · 제출된 풀이 수, 아래에 AI 1차 평가 완료 카드: 전달된 풀이 수 · 검토하기)
      ├─ 07-problem-view-closed-tablet.html   ← 문제 상세 · 모집 마감 · 태블릿
      ├─ 07-problem-view-closed-mobile.html   ← 문제 상세 · 모집 마감 · 모바일
      ├─ 08-write.html             ← 문제 출제 1/3 · 문제 작성 (빈 상태)
      ├─ 09-write-filled.html      ← 문제 출제 1/3 · 문제 작성 (작성 후 미리보기)
      ├─ 10-rubric.html            ← 문제 출제 2/3 · 요구사항 · 평가 기준 (빈 상태)
      ├─ 11-rubric-guide.html      ← 문제 출제 2/3 · 요구사항 · 평가 기준 (가이드로 시작한 뒤)
      ├─ 12-review-analyzing.html  ← 문제 출제 3/3 · AI 분석 중
      ├─ 13-review-field.html      ← 문제 출제 3/3 · ① 직무 분야
      ├─ 14-review-tags.html       ← 문제 출제 3/3 · ② 기술 태그
      ├─ 15-review-publish.html    ← 문제 출제 3/3 · ③ 게시 전 확인
      ├─ 16-info.html              ← 기업 정보 (가입 정보 조회, 산업 분야 · 기업 소개 · 대표 이미지, 인증 신청)
      ├─ 16-info-tablet.html       ← 기업 정보 · 태블릿 (한 단, 프로필이 위로 올라감)
      ├─ 16-info-mobile.html       ← 기업 정보 · 모바일 (한 단, 위 메뉴는 숨김)
      └─ palette.html              ← 기업 화면 색상 팔레트 (색을 역할별로 묶은 설명 화면)
```

- 유저와 기업은 폴더와 페이지를 따로 두고, 공통 컴포넌트만 같이 써요.
- HTML 안의 `{{이름}}`은 상태에 따라 바뀌는 값이고, `support.js`는 없어도 돼요.

## 2. 대표 색상

목업 HTML에서 가장 많이 쓰는 색과 입력칸에 쓰는 색을 정했어요. 그 밖의 작은 색은 구현하면서 필요할 때 추가해요.

| 토큰                    | 값         | 쓰임                          |
|-----------------------|-----------|-----------------------------|
| `--color-ink`         | `#121B23` | 기본 글씨, 주 버튼                 |
| `--color-muted`       | `#5F6B78` | 보조 글씨, 안내 문구                |
| `--color-rust`        | `#D65A2B` | 포인트 (알림 숫자 등)               |
| `--color-canvas`      | `#F6F7F9` | 앱 배경                        |
| `--color-surface`     | `#FFFFFF` | 카드, 헤더, 입력칸 배경              |
| `--color-line`        | `#E6E8EC` | 카드와 구분선 테두리                 |
| `--color-success`     | `#1E7A45` | ✓ 확인 문구, 완료 표시              |
| `--color-notice`      | `#FFF6E5` | 안내창·강조 칸의 배경 (예: 달력의 오늘 날짜) |
| `--color-notice-line` | `#F5E1B8` | 안내창·강조 칸의 테두리               |
| `--color-notice-ink`  | `#5C3D0A` | 안내창·강조 칸의 글씨                |
| `--color-point`       | `#2F5597` | 포인트 파랑 글씨 (평가 기준 3단계)       |
| `--color-point-line`  | `#C9D7EC` | 포인트 파랑 테두리                  |
| `--color-point-light` | `#EEF3FA` | 포인트 파랑 배경                   |
| `--color-label`       | `#3A4450` | 입력칸 이름과 항목 이름 글씨             |
| `--color-field`       | `#D9DDE3` | 입력칸 테두리                     |
| `--color-error`       | `#B42318` | 오류 문구, 위험한 동작 (`Button`의 `danger`) |
| `--color-error-ink` / `-line` / `-bg` | `#B42318` / `#E8BDBA` / `#F8E9E8` | `error`의 새 이름 (글씨 / 테두리 / 배경) |
| `--color-success-ink` / `-line` / `-bg` | `#1E7A45` / `#BCD7C7` / `#E8F2EC` | `success`의 새 이름 |
| `--color-notice-bg` | `#FFF6E5` | `notice`의 새 이름 (`-line`, `-ink`는 그대로) |
| `--color-point-ink` / `-bg` | `#2F5597` / `#EEF3FA` | `point`, `point-light`의 새 이름 (`-line`은 그대로) |
| `--color-rust-ink` / `-line` / `-bg` | `#D65A2B` / `#F3CEBF` / `#FBEEEA` | `rust`의 새 이름 |

직무 분야 알약은 분야마다 색이 달라요. 분야마다 바탕(`bg`), 글씨(`ink`), 테두리(`line`) 세 가지를 `--color-job-분야-bg`, `-ink`, `-line` 이름으로 정했어요. 분야 이름은 `backend`, `frontend`, `data`, `devops`, `ai`, `security`예요.

| 분야     | 바탕        | 글씨        | 테두리       |
|--------|-----------|-----------|-----------|
| 백엔드    | `#EAEEF5` | `#223D6D` | `#C5CFE2` |
| 프론트엔드  | `#E8F2EC` | `#165832` | `#C0DACB` |
| 데이터    | `#F0EDF9` | `#4E358D` | `#D6CCEE` |
| DevOps | `#E7F2F2` | `#0B5956` | `#BCDAD9` |
| AI     | `#F9ECF2` | `#8C2F58` | `#EECADA` |
| 보안     | `#EDEEF0` | `#333D4C` | `#CBCFD5` |

구직자 화면과 문제 출제 화면의 배경은 네 모서리에서 번지는 푸른 회색 그라데이션이에요. 색이 여러 개라 토큰으로 나누지 않고 `src/constants/backdrop.js`의 `BACKDROP` 한 곳에서 같이 써요.

문제 관리 화면의 상태 일러스트(임시 저장·모집 중·모집 마감)는 그라데이션과 토큰에 없는 색이 있는 그림이에요. 코드에 붙이지 않고 `src/assets/problem-status/`의 `.svg` 파일로 두고 `<img>`로 불러와요. 이 그림만 색 토큰 규칙의 예외예요.

기업 홈의 우주 배경 위 글씨와 버튼은 `--color-space-*` 토큰을 써요. `space`(바탕), `space-ink`(제목), `space-eyebrow`·`space-desc`·`space-caption`(보조 글씨), `space-control`·`-bg`·`-line`·`-hover`(멈춤 버튼), `space-focus`(키보드 선택 테두리)예요. 별과 성운을 그리는 색은 그림 데이터라 `src/pages/corp/main/utils/spaceColors.js`에 모아 둬요.

반응형 기준은 `md`(768px)와 `lg`(1024px)예요. 1024px 이상은 PC, 768~1023px은 태블릿, 그 아래는 모바일이에요. 구직자 화면, 기업 정보 화면, 기업 문제 관리·상세 화면은 세 가지를 모두 지원하고, 기업 출제 화면은 PC만 지원해요.

## 3. 레이아웃

화면의 틀이에요. 두 화면 이상에서 쓰는 틀은 `src/components/layout/`에 둬요.

| 틀                 | 구성                             | 쓰는 화면                     |
|-------------------|--------------------------------|---------------------------|
| `AuthSplitLayout` | 왼쪽 사진·문구 + 오른쪽 폼. 좁으면 위아래로 쌓여요 | 구직자·기업 로그인과 회원가입          |
| `UserLayout`      | `UserHeader` + 본문              | 실무 문제 목록·상세, 연습 문제, 마이페이지 |
| `CorpLayout`      | `CorpHeader` + 본문              | 기업 문제 관리·상세, 기업 정보        |
| `AdminLayout`     | `AdminHeader` + 본문             | 관리자 화면 (로그인 제외)            |

- 기업 홈(`/corp`)은 우주 배경을 화면 가득 채우려고 `CorpLayout` 대신 `CorpHeader`를 화면이 직접 둬요.
- 헤더는 `UserHeader`(구직자), `CorpHeader`(기업) 두 가지예요. 화면을 내리면 함께 올라가요. 모바일에서 `UserHeader`는 메뉴를 로고 아랫줄에 두고, `CorpHeader`는 숨겨요.
  - 둘 다 로고, 메뉴, 로그인·로그아웃 버튼(`LoginButton`, `LogoutButton`)으로 이루어져요. 로그인 여부에 따라 둘 중 하나만 보여요.
- 관리자 헤더 `AdminHeader`는 위 두 헤더와 같은 모양이에요. 메뉴가 6개라 1024px 미만에서는 로고 아랫줄에 두고, 화면 제목은 `AdminHeading`을 써요.

## 4. UI 컴포넌트

`src/components/ui/`에 둬요. 이름과 쓰이는 곳만 정했고, 크기는 구현하면서 정해요.

- `Button`: 모든 화면의 버튼. `variant`는 `primary`(진한 바탕), `outline`(테두리), `text`(글자만), `danger`(채운 빨강, 되돌리기 어려운 동작을 확정), `dangerOutline`(연한 빨강, 승인 옆의 반려처럼 무게를 맞출 때). `size`는 `md`(기본), `sm`(표 안·입력칸 옆), `lg`(참여하기·제출하기 같은 화면의 주요 행동)
- `Input`: 한 줄 입력칸. `className`으로 덧붙이고, 나머지 값은 `<input>`에 그대로 넘겨요
- `Badge`: 상태를 보여 주는 알약. 글자색과 배경색은 쓰는 쪽이 `className`으로 넘겨요 (관리자 표, 기업 인증·연습 문제 상태)
- `JoinStatus`: 접수·모집 상태 알약. 진행 중이면 파랗고 점이 깜빡이고, 마감이면 회색이고 점이 멈춰요. 글자는 쓰는 쪽이 정해요 (구직자 문제 상세, 기업 문제 상세)
- `Pagination`: 목록 아래 페이지 번호. 번호를 3개씩 묶어 보여 주고, 화살표는 묶음 단위로 건너뛰어요 (구직자 실무 문제 목록, 기업 문제 관리 목록)
- `EditorFrame`: 글 입력칸의 틀 (위쪽 도구 줄 + 입력칸). 도구 줄에 둘 내용은 쓰는 쪽이 정해요. 마크다운 편집기는 아직 정하지 않아 일반 입력칸을 써요
- `FieldLabel`: 입력칸 위의 이름 줄. 이름 옆에 작은 알약 표시(문구 + 색 `success`/`muted`)를 달 수 있어요
- `FieldChip`: 직무 분야 알약 (분야별 색 + 작은 아이콘). 분야 이름·아이콘·색 연결은 `src/constants/fields.js`에 있어요
- `NoticeBox`: 아이콘이 붙은 안내 상자 (출제 화면, 문제 상세 참여 칸 등). `tone`은 `notice`(기본), `success`, `error`, `size`는 `md`, `lg`, `icon`은 기본이 전구예요. 여러 줄이면 `<p>`를 나란히 넣어요
- `ConfirmDialog`: 확인 창의 껍데기 (출제 나가기 확인, 게시 확인, 기업 정보 저장 확인·완료, 회원 탈퇴 확인). 문구와 버튼은 쓰는 쪽이 정해요
- `AdminHeading`: 관리자 화면의 제목 줄. `PageHeading`과 같은 글자 모양이고 좁은 화면에서도 보여요
- `AdminTabs`: 관리자 목록 위의 알약 탭 (기업 승인, 연습 문제, 회원·문제)
- `Message`: 로딩·에러·빈 목록을 알리는 안내 칸 (실무 문제 목록, 상세). 글자와 버튼은 쓰는 쪽이 정해요
- `ForbiddenView`: 접근할 수 없는 페이지 안내 (서버가 403을 줄 때). 직접 쓰지 않고 `ForbiddenBoundary`가 보여 줘요 (`ui/guard/`)
- `ForbiddenBoundary`: 403 오류를 받아 `ForbiddenView`를 보여 주는 틀. 화면 틀이나 보호 화면을 감싸요 (`ui/guard/`)
- `LoginButton`, `LogoutButton`: 헤더의 로그인·로그아웃 버튼. 로그인 여부에 따라 둘 중 하나만 보여요

한 화면에서만 쓰는 것은 `ui/`에 두지 않고 그 화면 폴더에 둬요. 기업 문제 출제의 단계 표시줄 `StepBar`(3단계), 타자 치듯 나타나는 제목 `TypingTitle`은 `pages/corp/problem/components/`에 있어요.

아이콘은 `lucide-react`에서 필요한 것만 import해요. 디자인 HTML에 인라인 SVG로 들어 있는 아이콘도 같은 뜻의 lucide 아이콘으로 바꿔 써요(모양은 조금 달라질 수 있어요).
