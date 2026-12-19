# 기업 화면 (Page 3) · 단독으로 열리는 HTML

파일 하나만 브라우저로 열어도 화면이 그려지고 클릭도 동작해요. support.js는 필요 없어요.
01~03(로그인·가입)은 기존 파일을 그대로 쓰세요. 기업 홈은 아직 이 폴더에 없어요.

| 번호 | 화면 | 파일 |
|---|---|---|
| 04 | 문제 관리 | 04-manage.html |
| 04 | 문제 관리 · 태블릿 | 04-manage-tablet.html |
| 04 | 문제 관리 · 모바일 | 04-manage-mobile.html |
| 05 | 문제 관리 (문제 없음) | 05-manage-empty.html |
| 06 | 문제 작성 | 06-write.html |
| 07 | 문제 작성 (작성 후 · 미리보기) | 07-write-filled.html |
| 08 | 요구사항 · 평가 기준 | 08-rubric.html |
| 09 | 요구사항 · 평가 기준 (가이드로 시작한 뒤) | 09-rubric-guide.html |
| 10 | 분야 · 태그 · 게시 ⓪ AI 분석 중 | 10-review-analyzing.html |
| 11 | 분야 · 태그 · 게시 ① 분야 | 11-review-field.html |
| 12 | 분야 · 태그 · 게시 ② 기술 태그 | 12-review-tags.html |
| 13 | 분야 · 태그 · 게시 ③ 게시 확인 | 13-review-publish.html |
| 14 | 기업 정보 | 14-info.html |
| 14 | 기업 정보 · 태블릿 | 14-info-tablet.html |
| 14 | 기업 정보 · 모바일 | 14-info-mobile.html |
| – | 색상 팔레트 | palette.html |

- 화면끼리 이어지는 링크는 위 번호 이름으로 바꿔 두었어요.
- 구조는 기존 05-write.html과 같아요: `<template id="tpl">` 안의 화면 + 작은 렌더러 + `Component` 클래스.
