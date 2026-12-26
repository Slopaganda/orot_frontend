// 관리자 목록 화면의 배치. PC에서는 화면은 움직이지 않고 카드 안의 목록만 스크롤한다
// PAGE_FRAME: 화면 높이에 맞춤(헤더·여백 8rem 제외), LIST_CARD: 남은 높이를 채우는 카드
export const PAGE_FRAME = 'flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-120'
export const LIST_CARD = 'flex min-h-0 flex-col rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5 lg:flex-1'
export const TABLE_SCROLL = 'min-h-0 overflow-auto scrollbar-card lg:flex-1'
// 스크롤해도 남는 표 머리글. 밑줄은 고정돼도 따라오게 안쪽 그림자로 그린다
export const TABLE_HEAD =
  'sticky top-0 bg-canvas text-[12.5px] whitespace-nowrap text-muted [&_th]:shadow-[inset_0_-1px_0_var(--color-line)]'
