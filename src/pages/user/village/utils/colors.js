// 마을 화면의 색. 사이트와 별개인 게임 화면이라 index.css가 아니라 3D 마을 시안을 따르고, 여기 한곳에 모은다

// ─────────── 카드와 버튼 (2D) ───────────

// 화면 맨 바깥에 style로 넣으면 안쪽에서 bg-(--paper)처럼 쓴다
// - paper: 카드와 버튼 바탕, sand: 카드 안의 선과 막대 바탕, sand-light: 버튼에 마우스를 올렸을 때
// - text: 기본 글씨, text-soft: 보조 글씨, gold: 칭호, leaf: 레벨 막대와 받은 포인트, focus: 키보드로 골랐을 때 테두리
// - card: 상점 아이템 칸 바탕, card-text: 아이템 설명, warn: 빈칸이 없다는 안내
// - disabled, disabled-text: 누를 수 없는 버튼, shadow: 떠 있는 판의 그림자
export const VILLAGE_COLORS = {
  '--paper': '#FFFDF8',
  '--sand': '#E6DFD0',
  '--sand-light': '#EFE9DC',
  '--text': '#121B23',
  '--text-soft': '#3D4A55',
  '--gold': '#FFC928',
  '--leaf': '#1F7A4A',
  '--focus': '#2F5597',
  '--card': '#F3EEE3',
  '--card-text': '#55606B',
  '--warn': '#9A3412',
  '--disabled': '#E2DCCF',
  '--disabled-text': '#5D5A52',
  '--shadow': 'rgba(70, 50, 20, 0.28)',
}

// 하늘과 풀밭. 3D 마을을 불러오는 동안이나 3D를 못 쓸 때 배경을 채운다
export const VILLAGE_BACKDROP = 'linear-gradient(#CFEAF0 0%, #E3F1E4 46%, #BDD38F 62%, #A3C077 100%)'

// 밤에 쓰는 배경과 그 위의 글씨색
export const VILLAGE_NIGHT_BACKDROP = 'linear-gradient(#22304F 0%, #2B3A59 46%, #33463F 62%, #2A3B33 100%)'
export const VILLAGE_NIGHT_TEXT = '#F4F1EA'

// ─────────── 3D 마을 ───────────

// 하늘과 빛. [낮, 밤, 노을]. 하늘색은 먼 땅을 가리는 안개에도 쓴다
// - sun: 햇빛, above: 하늘에서 내려오는 빛, below: 땅에서 반사되는 빛
export const SKY_COLORS = {
  sky: ['#CBE8F2', '#1E2C50', '#F6BC98'],
  sun: ['#FFF1DA', '#93ADF0', '#FF9C5C'],
  above: ['#E6F1FF', '#4D64A6'],
  below: ['#CBBF8E', '#2B3558'],
}

// 풀밭. 두 초록을 섞어 얼룩을 만들고, 토끼풀은 더 진하게 칠한다
export const GRASS_DARK = '#94BD68'
export const GRASS_LIGHT = '#ABCB78'
export const GRASS_DEEP = '#6FA653'

// 개울가 모래와 개울물. 물은 [깊은 곳, 얕은 곳]
export const SAND_COLOR = '#E3D0A2'
export const STREAM_COLORS = ['#5BB4C2', '#A2DCD0']

// 밤에 떠다니는 반딧불이
export const FIREFLY_COLOR = '#F4F58A'

// 풀포기 색
export const TUFT_COLORS = ['#93C161', '#A9D074', '#82B355', '#B8D882']

// 들꽃 네 가지. [꽃잎, 가운데]와 줄기
export const FLOWER_COLORS = [
  ['#FFFDF6', '#FFC93F'],
  ['#FFCF4D', '#B9762A'],
  ['#F49AB4', '#FFE08A'],
  ['#B79AEB', '#FFF0B8'],
]
export const STEM_COLOR = '#7FA650'

// 아이템을 놓을 수 있는 칸에 까는 노란 판
export const MARK_COLOR = '#FFD84D'

// 꾸미기에서 칸을 나누는 선과 고른 칸 테두리
export const GRID_COLOR = '#FFFFFF'
export const SELECT_COLOR = '#FFC928'

// 키보드로 보고 있는 칸 테두리
export const CURSOR_COLOR = '#F2542D'
