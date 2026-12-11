# Orot 디자인 명세 (초안)

> 블라인드 실무 채용 플랫폼 **Orot** 화면 디자인이에요. React + Tailwind CSS로 구현해요.
> 화면, 대표 색상, 공통 컴포넌트만 적어요. 랜딩(`/`)은 다른 담당이 따로 만들어서 이 문서의 대상이 아니에요.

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
   │  └─ 04-signup-2-info.html     ← 회원가입 2/2 · 비밀번호 · 닉네임 · 동의
   └─ corp/                        ← 기업
      ├─ 01-login.html             ← 로그인
      ├─ 02-signup-1-email.html    ← 회원가입 1/2 · 회사 이메일 인증
      ├─ 03-signup-2-info.html     ← 회원가입 2/2 · 비밀번호 · 기업명 · 사업자등록번호 · 동의
      ├─ 04-write.html             ← 문제 출제 1/3 · 문제 작성 (빈 상태)
      ├─ 05-write-filled.html      ← 문제 출제 1/3 · 문제 작성 (작성 후 미리보기)
      ├─ 06-rubric.html            ← 문제 출제 2/3 · 요구사항 · 평가 기준 (빈 상태)
      ├─ 07-rubric-guide.html      ← 문제 출제 2/3 · 요구사항 · 평가 기준 (가이드로 시작한 뒤)
      ├─ 08-review-analyzing.html  ← 문제 출제 3/3 · AI 분석 중
      ├─ 09-review-field.html      ← 문제 출제 3/3 · ① 직무 분야
      ├─ 10-review-tags.html       ← 문제 출제 3/3 · ② 기술 태그
      └─ 11-review-confirm.html    ← 문제 출제 3/3 · ③ 게시 전 확인
```

- 유저와 기업은 폴더와 페이지를 따로 두고, 공통 컴포넌트만 같이 써요.
- HTML 안의 `{{이름}}`은 상태에 따라 바뀌는 값이고, `support.js`는 없어도 돼요.

## 2. 대표 색상

목업 HTML에서 가장 많이 쓰는 색만 정했어요. 입력칸 테두리, 라벨 글씨 같은 작은 색은 구현하면서 필요할 때 추가해요.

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
| `--color-point`       | `#2F5597` | 포인트 파랑 글씨 (평가 기준 3단계)         |
| `--color-point-line`  | `#C9D7EC` | 포인트 파랑 테두리                  |
| `--color-point-light` | `#EEF3FA` | 포인트 파랑 배경                   |
| `--color-panel`       | `#25335E` | 남색 안내 패널 (그라데이션 시작)        |
| `--color-panel-light` | `#34467D` | 남색 안내 패널 (그라데이션 끝)         |

## 3. 공통 컴포넌트

`src/components/`에 둬요. 이름과 쓰이는 곳만 정했고, 크기는 구현하면서 정해요.

- `Button`: 모든 화면의 버튼. `variant`는 `primary`(진한 바탕), `outline`(테두리), `text`(글자만). `size`는 `md`, `sm`
- `Input`, `Field`: 모든 폼 화면
- `StepBar`: 회원가입(2단계), 문제 출제(3단계)
- `AuthSplitLayout`: 로그인·회원가입 (왼쪽 사진 + 오른쪽 폼). 만들 때 `design/assets/`의 사진을 `src/assets/`로 복사해요.
- `AppHeader` / `Footer`
- `MarkdownEditor`: 문제 상황·요구사항·평가 기준 (편집/미리보기 전환). 정해지기 전에는 `EditorFrame`의 일반 입력칸을 써요
- `EditorFrame`: 글 입력칸의 틀 (위쪽 도구 줄 + 입력칸). 도구 줄에 둘 내용은 쓰는 쪽이 정해요
- `FieldLabel`: 입력칸 위의 이름 줄. 이름 옆에 작은 알약 표시(문구 + 색 `success`/`muted`)를 달 수 있어요
- `Chip` / `Tag`: 분야 선택, 기술 태그
- `ConfirmDialog`: 확인 창의 껍데기 (출제 나가기 확인, 게시 확인, 회원 탈퇴 확인). 문구와 버튼은 쓰는 쪽이 정해요

아이콘은 `lucide-react`에서 필요한 것만 import해요. 디자인 HTML에 인라인 SVG로 들어 있는 아이콘도 같은 뜻의 lucide 아이콘으로 바꿔 써요(모양은 조금 달라질 수 있어요).
