// 마을 화면에서 같이 쓰는 모양. 사이트와 별개인 게임 화면이라 색은 index.css가 아니라 3D 마을 시안을 따른다

// 마을 색. 화면 맨 바깥에 style로 넣으면 안쪽에서 bg-(--paper)처럼 쓴다
// - paper: 카드와 버튼 바탕, sand: 카드 안의 선과 막대 바탕, sand-light: 버튼에 마우스를 올렸을 때
// - text: 기본 글씨, text-soft: 보조 글씨, gold: 칭호, leaf: 레벨 막대, focus: 키보드로 골랐을 때 테두리
export const VILLAGE_COLORS = {
  '--paper': '#FFFDF8',
  '--sand': '#E6DFD0',
  '--sand-light': '#EFE9DC',
  '--text': '#121B23',
  '--text-soft': '#3D4A55',
  '--gold': '#FFC928',
  '--leaf': '#1F7A4A',
  '--focus': '#2F5597',
}

// 하늘과 풀밭. 3D 마을을 불러오는 동안이나 3D를 못 쓸 때 배경을 채운다
export const VILLAGE_BACKDROP = 'linear-gradient(#CFEAF0 0%, #E3F1E4 46%, #BDD38F 62%, #A3C077 100%)'

// 마을 위에 떠 있는 판. 상태 카드와 버튼 묶음이 같이 쓴다
export const PANEL = 'bg-(--paper) text-(--text) shadow-[0_10px_30px_-10px_rgba(70,50,20,0.28)]'

// 키보드로 골랐을 때 테두리
export const FOCUS = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--focus)'

// 둥근 버튼. 누르면 살짝 작아진다
const BUTTON =
  'flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full font-[650] whitespace-nowrap ' +
  `transition duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-97 ${FOCUS}`

// 그림만 있는 버튼과 글자가 있는 진한 버튼
export const ICON_BUTTON = `${BUTTON} w-11 hover:bg-(--sand-light)`
export const DARK_BUTTON = `${BUTTON} bg-(--text) px-4.5 text-(--paper)`
