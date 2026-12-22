import { useState } from 'react'
import { useBuyVillageItem } from '../../../../hooks/useVillage.js'
import { errorCode } from '../../../../utils/apiError.js'
import { formatPoint } from '../utils/format.js'
import { withJosa } from '../utils/korean.js'

// 사기에 실패했을 때 보여 줄 글. 서버의 에러 코드로 고른다
const BUY_ERRORS = {
  VILLAGE_NOT_ENOUGH_POINT: '포인트가 모자라요.',
  VILLAGE_POSITION_TAKEN: '이미 쓰고 있는 칸이에요. 다른 칸을 골라 주세요.',
  VILLAGE_OUT_OF_BOUNDS: '땅 밖이에요. 노란 칸을 골라 주세요.',
  VILLAGE_FULL: '빈칸이 없어요.',
  VILLAGE_VERSION_CONFLICT: '다른 곳에서 마을이 바뀌어서 새로 불러왔어요. 다시 골라 주세요.',
}

// 땅에서 아무것도 놓이지 않은 칸 [x, y] 목록
const getFreeCells = ({ landSize, items }) => {
  const taken = new Set(items.filter(({ x }) => x !== null).map(({ x, y }) => `${x},${y}`))
  const cells = []
  for (let y = 0; y < landSize; y++) {
    for (let x = 0; x < landSize; x++) if (!taken.has(`${x},${y}`)) cells.push([x, y])
  }
  return cells
}

// 상점에서 고른 아이템을 놓을 칸을 고르고 짓는다
// 순서: 칸 고르기(pick) → 고른 칸에 미리 보고 짓기(confirm) → 지은 뒤 안내(done)
// - village: 지금 내 마을, refetch: 마을을 다시 불러오는 함수
// - onShopOpen: 상점으로 돌아갈 때 부른다
export default function usePlacing(village, refetch, onShopOpen) {
  const buy = useBuyVillageItem()

  // 지금 단계. null이면 칸을 고르고 있지 않다
  // - item: 놓을 아이템, chosen: 고른 칸 [x, y], error: 실패했을 때 보여 줄 글
  const [placing, setPlacing] = useState(null)

  const cells = village ? getFreeCells(village) : []

  // 상점에서 짓기를 눌렀을 때. 상점을 닫고 노란 칸을 보여 준다
  const start = (item) => setPlacing({ step: 'pick', item, chosen: null, error: null })

  // 그만두고 상점으로 돌아간다
  const cancel = () => {
    setPlacing(null)
    onShopOpen()
  }

  // 노란 칸을 눌렀을 때. 짓는 중이거나 지은 뒤의 안내가 떠 있으면 고르지 않는다
  const pick = (x, y) => {
    if (buy.isPending) return
    setPlacing(
      (current) => current && current.step !== 'done' && { ...current, step: 'confirm', chosen: [x, y], error: null },
    )
  }

  // 고른 칸에 짓는다. 실패하면 이유를 보여 주고 다시 고르게 한다
  // 짓는 사이에 취소했거나 다른 아이템을 골랐으면 지금 화면은 그대로 둔다
  const build = () => {
    const { item, chosen } = placing
    const update = (next) =>
      setPlacing((current) => (current?.step === 'confirm' && current.item === item ? next : current))
    buy.mutate(
      { version: village.version, itemId: item.itemId, x: chosen[0], y: chosen[1] },
      {
        onSuccess: () => update({ step: 'done', item, chosen: null, error: null }),
        onError: (error) => {
          const code = errorCode(error)
          if (code === 'VILLAGE_VERSION_CONFLICT') void refetch()
          const message = BUY_ERRORS[code] ?? '짓지 못했어요. 잠시 후 다시 시도해 주세요.'
          update({ step: 'pick', item, chosen: null, error: message })
        },
      },
    )
  }

  // 아래 막대에 보여 줄 글과 버튼
  const getBar = () => {
    const { step, item, error } = placing
    const name = withJosa(item.name, '을', '를')
    const back = { label: '취소', onClick: cancel }
    if (step === 'pick') return { text: error ?? `${name} 지을 노란 칸을 골라 주세요.`, cancel: back }
    if (step === 'confirm') {
      return {
        text: `여기에 ${name} 지을까요? 되팔 수는 없지만 보관함에 넣어 둘 수 있어요.`,
        action: {
          label: buy.isPending ? '짓는 중' : `${item.price}포인트로 짓기`,
          onClick: build,
          disabled: buy.isPending,
        },
        cancel: back,
      }
    }

    // 다 지었을 때. 포인트와 빈칸이 남으면 하나 더 짓게 한다
    const canMore = village.balance >= item.price && cells.length > 0
    return {
      text: `${name} 지었어요. 포인트가 ${formatPoint(village.balance)} 남았어요.`,
      action: canMore ? { label: '하나 더 짓기', onClick: () => start(item) } : { label: '상점 보기', onClick: cancel },
      cancel: { label: '마을 보기', onClick: () => setPlacing(null) },
    }
  }

  return {
    placing,
    bar: placing && getBar(),

    // 3D 화면에 보여 줄 칸 고르기. 다 지은 뒤에는 노란 칸을 치운다
    picking: placing && placing.step !== 'done' ? { cells, item: placing.item, chosen: placing.chosen } : null,
    isFull: cells.length === 0,
    start,
    pick,
  }
}
