# 기업 화면 (Page 3) · 단독으로 열리는 HTML

파일 하나만 브라우저로 열어도 화면이 그려지고 클릭도 동작해요. support.js는 필요 없어요.
01~03(로그인·가입)은 기존 파일을 그대로 쓰세요. 기업 홈은 아직 이 폴더에 없어요.

| 번호 | 화면 | 파일 |
|---|---|---|
| 04 | 문제 관리 | 04-manage.html |
| 04 | 문제 관리 · 태블릿 | 04-manage-tablet.html |
| 04 | 문제 관리 · 모바일 | 04-manage-mobile.html |
| 05 | 문제 관리 (문제 없음) | 05-manage-empty.html |
| 07 | 문제 상세 · 모집 중 | 07-problem-view.html |
| 07 | 문제 상세 · 모집 중 · 태블릿 | 07-problem-view-tablet.html |
| 07 | 문제 상세 · 모집 중 · 모바일 | 07-problem-view-mobile.html |
| 07 | 문제 상세 · 모집 마감 | 07-problem-view-closed.html |
| 07 | 문제 상세 · 모집 마감 · 태블릿 | 07-problem-view-closed-tablet.html |
| 07 | 문제 상세 · 모집 마감 · 모바일 | 07-problem-view-closed-mobile.html |
| 08 | 문제 작성 | 08-write.html |
| 09 | 문제 작성 (작성 후 · 미리보기) | 09-write-filled.html |
| 10 | 요구사항 · 평가 기준 | 10-rubric.html |
| 11 | 요구사항 · 평가 기준 (가이드로 시작한 뒤) | 11-rubric-guide.html |
| 12 | 분야 · 태그 · 게시 ⓪ AI 분석 중 | 12-review-analyzing.html |
| 13 | 분야 · 태그 · 게시 ① 분야 | 13-review-field.html |
| 14 | 분야 · 태그 · 게시 ② 기술 태그 | 14-review-tags.html |
| 15 | 분야 · 태그 · 게시 ③ 게시 확인 | 15-review-publish.html |
| 16 | 기업 정보 | 16-info.html |
| 16 | 기업 정보 · 태블릿 | 16-info-tablet.html |
| 16 | 기업 정보 · 모바일 | 16-info-mobile.html |
| – | 색상 팔레트 | palette.html |

- 화면끼리 이어지는 링크는 위 번호 이름으로 바꿔 두었어요.
- 구조는 기존 05-write.html과 같아요: `<template id="tpl">` 안의 화면 + 작은 렌더러 + `Component` 클래스.
