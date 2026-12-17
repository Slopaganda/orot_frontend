// 화면 배경: 네 모서리에서 번지는 푸른 회색 그라데이션. 문제 출제 화면과 구직자 화면이 같이 쓴다
export const BACKDROP =
  'radial-gradient(1300px 900px at 0% 0%, #C9D9EE 0%, rgba(201,217,238,0) 70%), ' +
  'radial-gradient(1200px 850px at 100% 0%, #D6D8F0 0%, rgba(214,216,240,0) 68%), ' +
  'radial-gradient(1300px 900px at 100% 100%, #CFDCE9 0%, rgba(207,220,233,0) 68%), ' +
  'radial-gradient(1200px 850px at 0% 100%, #C8E2E6 0%, rgba(200,226,230,0) 68%), ' +
  '#F3F5F8'

// 구직자 화면 배경: 크림색 바탕 아래쪽에 옅은 물빛이 번진다. 메인과 연습 문제 화면이 같이 쓴다
export const USER_BACKDROP =
  'radial-gradient(1000px 360px at 50% calc(100% - 100px), var(--color-pond), transparent), ' +
  'var(--color-cream)'
