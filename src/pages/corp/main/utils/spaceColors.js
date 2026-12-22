// 기업 홈 우주 배경에서 그림으로 그리는 색. 별과 성운 그림에만 써서 토큰 대신 여기에 모아 둔다

// 별 색 (0~1 RGB). 푸른빛, 흰빛, 노란빛, 붉은빛, 보랏빛이 섞인다
export const STAR_COLORS = [
  [0.72, 0.83, 1],
  [0.88, 0.92, 1],
  [1, 0.96, 0.87],
  [0.62, 0.74, 1],
  [1, 0.82, 0.68],
  [0.81, 0.77, 1],
]

// 별똥별 꼬리 색
export const SHOOTING_STAR_COLOR = 0xb8d4ff

// 밝은 별에 겹쳐 그리는 빛 번짐. [위치, 색]
export const GLOW_STOPS = [
  [0, 'rgba(255,255,255,1)'],
  [0.028, 'rgba(255,255,255,.98)'],
  [0.085, 'rgba(218,232,255,.75)'],
  [0.17, 'rgba(156,188,255,.30)'],
  [0.36, 'rgba(117,158,255,.075)'],
  [1, 'rgba(67,103,244,0)'],
]

// 빛 번짐에서 십자로 뻗는 빛줄기. [위치, 색]
export const RAY_STOPS = [
  [0, 'rgba(255,255,255,1)'],
  [0.08, 'rgba(236,247,255,.75)'],
  [0.27, 'rgba(177,208,255,.20)'],
  [1, 'rgba(117,158,255,0)'],
]

// 별 위에 덮는 그림자. 왼쪽(문구 쪽)과 위아래 끝을 살짝 어둡게 한다
export const SPACE_SHADE =
  'linear-gradient(90deg, rgba(4,6,19,.61), rgba(4,6,19,.13) 58%, transparent 82%), ' +
  'linear-gradient(180deg, rgba(4,8,22,.12), transparent 28%, transparent 85%, rgba(5,7,24,.14))'

// 큰 제목 뒤의 옅은 그림자
export const TITLE_SHADOW = '0 2px 30px rgba(9,10,39,.26)'
