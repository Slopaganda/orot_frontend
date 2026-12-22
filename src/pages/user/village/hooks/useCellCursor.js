import { useEffect, useState } from 'react'
import { withJosa } from '../utils/korean.js'

// 화살표 키마다 화면에서 움직일 방향 [오른쪽, 아래]
const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }

// 키보드로 칸 고르기. 화살표 키로 칸을 옮겨 다니고 Enter나 스페이스로 고른다
// - containerRef: 키보드를 받을 3D 화면 자리, sceneRef: 만들어 둔 3D 화면
// - picking, onPickCell, editing: VillageScene이 받은 것과 같다
export default function useCellCursor({ containerRef, sceneRef, landSize, items, picking, onPickCell, editing }) {
  // 키보드로 보고 있는 칸 [x, y]. 키보드를 쓰지 않으면 null이다
  const [cursor, setCursor] = useState(null)

  const isPicking = Boolean(picking)
  const isEditing = Boolean(editing)
  const isActive = isPicking || (isEditing && !editing.isLocked)
  const cell = isActive ? cursor : null

  // 칸 고르기나 꾸미기를 시작하면 누른 버튼이 사라지므로, 키보드를 3D 화면으로 옮긴다
  useEffect(() => {
    if (isPicking || isEditing) containerRef.current?.focus({ preventScroll: true })
  }, [containerRef, isPicking, isEditing])

  // 보고 있는 칸에 테두리를 두른다
  useEffect(() => {
    sceneRef.current?.setCursor(cell)
  }, [sceneRef, landSize, cell])

  const itemAt = ([x, y]) => items.find((item) => item.x === x && item.y === y)
  const isSame = (a, b) => a?.join() === b?.join()

  // 보고 있는 칸을 고른다. 꾸미기에서는 고른 아이템이 있으면 그 칸으로 옮긴다
  const choose = () => {
    if (picking) {
      if (!itemAt(cell)) onPickCell(...cell)
      return
    }
    const { selected, onSelect, onMove } = editing
    if (!selected) onSelect(...cell)
    else if (isSame(selected, cell)) onSelect(null)
    else onMove(selected, cell)
  }

  const handleKeyDown = (event) => {
    if (!isActive) return
    const arrow = ARROWS[event.key]
    if (arrow) {
      event.preventDefault()

      // 처음에는 고른 칸이나 땅 가운데에서 시작한다
      const middle = Math.floor(landSize / 2)
      if (!cell) return setCursor(picking?.chosen ?? editing?.selected ?? [middle, middle])
      const step = sceneRef.current?.getStep(...arrow) ?? [0, 0]
      setCursor(cell.map((at, i) => Math.min(landSize - 1, Math.max(0, at + step[i]))))
    } else if (cell && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      if (!event.repeat) choose()
    }
  }

  // 보고 있는 칸을 알려 주는 글
  const getGuide = () => {
    const name = itemAt(cell)?.name
    if (picking) return name ? `${withJosa(name, '이', '가')} 있어서 고를 수 없어요.` : '빈칸이에요. Enter로 골라요.'
    if (!editing.selected) return name ? `${withJosa(name, '이', '가')} 있어요. Enter로 골라요.` : '빈칸이에요.'
    if (isSame(editing.selected, cell)) return `지금 고른 ${name}. Enter로 고르기를 풀어요.`
    return name ? `Enter를 누르면 ${withJosa(name, '과', '와')} 자리를 바꿔요.` : '빈칸이에요. Enter로 여기에 옮겨요.'
  }

  return {
    isActive,
    guide: cell && `${cell[1] + 1}번째 줄 ${cell[0] + 1}번째 칸. ${getGuide()}`,

    // 3D 화면 자리에 넣을 속성. 마우스를 쓰거나 다른 곳으로 가면 테두리를 치운다
    props: {
      tabIndex: isActive ? 0 : -1,
      onKeyDown: handleKeyDown,
      onPointerDown: () => setCursor(null),
      onBlur: () => setCursor(null),
    },
  }
}
