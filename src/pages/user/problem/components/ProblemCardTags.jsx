import { useLayoutEffect, useRef, useState } from 'react'
import Badge from '../../../../components/ui/Badge.jsx'

// 태그 사이 간격(gap-1.5, 6px)
const GAP = 6

// 문제 카드의 태그 한 줄. 카드 폭에 다 들어가는 태그만 보여 주고, 나머지는 +개수로 줄인다
export default function ProblemCardTags({ tags }) {
  // 실제로 보이는 줄
  const rowRef = useRef(null)
  // 보이지 않게 숨겨 두고 태그와 +개수의 크기를 재는 줄
  const measureRef = useRef(null)
  // 보여 줄 태그 개수. 처음에는 전부 보여 주고, 크기를 재면서 줄인다
  const [shown, setShown] = useState(tags.length)

  useLayoutEffect(() => {
    const row = rowRef.current
    const measure = measureRef.current
    if (!row || !measure) return

    // 줄 폭에 맞게 보여 줄 개수를 다시 정한다. 숨긴 줄의 마지막 칸은 +개수 표시의 폭이다
    const fit = () => {
      const widths = [...measure.children].map((el) => el.offsetWidth)
      const plusWidth = widths.pop() ?? 0
      let count = tags.length
      for (; count > 0; count -= 1) {
        const used = widths.slice(0, count).reduce((sum, w) => sum + w, 0) + GAP * (count - 1)
        const needed = count < tags.length ? used + GAP + plusWidth : used
        if (needed <= row.clientWidth) break
      }
      setShown(count)
    }

    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(row)
    return () => observer.disconnect()
  }, [tags])

  const hiddenCount = tags.length - shown

  return (
    <div className="relative mt-3 mb-3.5 overflow-hidden py-px">
      {/* 보이는 줄 */}
      <ul ref={rowRef} className="flex gap-1.5">
        {tags.slice(0, shown).map((tag) => (
          <li key={tag} className="shrink-0">
            <Badge tone="neutral">#{tag}</Badge>
          </li>
        ))}
        {hiddenCount > 0 && (
          <li className="shrink-0">
            <Badge tone="neutral" className="text-muted">
              +{hiddenCount}
            </Badge>
          </li>
        )}
      </ul>

      {/* 크기를 재기 위한 숨긴 줄. 모든 태그와 가장 큰 +개수를 한 줄로 늘어놓는다 */}
      <ul
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute top-0 left-0 flex gap-1.5"
      >
        {tags.map((tag) => (
          <li key={tag} className="shrink-0">
            <Badge tone="neutral">#{tag}</Badge>
          </li>
        ))}
        <li className="shrink-0">
          <Badge tone="neutral">+{tags.length}</Badge>
        </li>
      </ul>
    </div>
  )
}
