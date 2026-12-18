import { BACKDROP } from '../../../../constants/backdrop.js'

// 연습 문제 화면들의 본문 틀. 머리 줄은 UserLayoutV2의 새 헤더를 쓰고, 헤더에 가리지 않게 위쪽을 비운다
// 배경은 공통 틀의 크림색 위를 이전 연습 문제 화면과 같은 푸른 회색(BACKDROP)으로 덮는다
// - children: 본문
// - fit: 넓은 화면에서 화면 높이에 맞춘다. 본문이 남은 높이를 채우고, 넘치는 내용은 본문 안에서 스크롤한다
// - wide: 본문을 가운데로 모으지 않고 헤더와 같은 폭으로 펼친다
export default function PracticeLayout({ children, fit = false, wide = false }) {
  return (
    <div
      style={{ background: BACKDROP }}
      className={`relative min-h-svh px-4.5 pt-24 pb-16 md:px-6 md:pt-32 lg:px-8 ${
        fit ? 'flex flex-col lg:h-svh lg:pt-26 lg:pb-6' : ''
      }`}
    >
      <div className={`relative ${fit ? 'flex min-h-0 flex-1 flex-col' : wide ? '' : 'mx-auto max-w-240'}`}>{children}</div>
    </div>
  )
}
