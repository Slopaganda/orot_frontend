// 마을 화면에서 같이 쓰는 모양. 색은 colors.js에 모아 두었다

// 마을 위에 떠 있는 판. 상태 카드와 버튼 묶음이 같이 쓴다
export const PANEL = 'bg-(--paper) text-(--text) shadow-[0_10px_30px_-10px_var(--shadow)]'

// 상점, 포인트 내역, 보관함이 눕힌 휴대폰처럼 낮은 화면에서 놓이는 자리. 오른쪽에 위아래로 꽉 채워 목록을 넓힌다
export const SHORT_PANEL =
  '[@media(max-height:500px)]:inset-y-2 [@media(max-height:500px)]:right-2 [@media(max-height:500px)]:left-auto ' +
  '[@media(max-height:500px)]:max-h-none [@media(max-height:500px)]:w-107.5 [@media(max-height:500px)]:max-w-[calc(100vw-16px)]'

// 키보드로 골랐을 때 테두리
export const FOCUS = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--focus)'

// 둥근 버튼. 누르면 살짝 작아진다
const BUTTON =
  'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full font-[650] whitespace-nowrap ' +
  `transition duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-97 ${FOCUS}`

// 그림만 있는 버튼과 글자가 있는 진한 버튼
export const ICON_BUTTON = `${BUTTON} w-11 hover:bg-(--sand-light)`
export const DARK_BUTTON = `${BUTTON} bg-(--text) px-4.5 text-(--paper)`

// 밝은 바탕의 버튼. 진한 버튼 옆에 둔다
export const LIGHT_BUTTON = `${BUTTON} bg-(--sand-light) px-4.5 hover:bg-(--sand)`
