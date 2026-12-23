// 연습 문제 풀이·결과·기록 화면에서 같이 쓰는 모양. 구직자 메인의 둥근 버튼을 따른다
const BUTTON =
  'inline-flex min-h-11.5 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-5.5 text-[14.5px] font-bold transition ' +
  'active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40 disabled:active:scale-100'

export const PRIMARY_BUTTON = `${BUTTON} border-ink bg-ink text-surface hover:bg-ink/90`
export const SECONDARY_BUTTON = `${BUTTON} border-ink/20 text-ink hover:border-ink/45`

// 화면의 큰 제목
export const PAGE_TITLE = 'text-[34px] leading-[1.15] font-extrabold tracking-[-0.04em] text-balance sm:text-[44px]'
