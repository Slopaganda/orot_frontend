import { useState } from 'react'
import { getItemImage } from '../utils/itemImages.js'

// 그림을 다시 받아 보는 횟수
const MAX_RETRY = 3

// 상점과 보관함에서 보여 주는 아이템 그림. 받다가 끊기면 잠깐 뒤에 저절로 다시 받는다
// - className: 그림의 높이
export default function ItemImage({ modelName, className }) {
  const [retry, setRetry] = useState(0)
  const [isBroken, setIsBroken] = useState(false)

  // 1초, 2초, 3초를 기다렸다가 한 번씩 다시 받는다
  const handleError = () => {
    setIsBroken(true)
    if (retry === MAX_RETRY) return
    setTimeout(
      () => {
        setRetry(retry + 1)
        setIsBroken(false)
      },
      1000 * (retry + 1),
    )
  }

  // key가 바뀌면 그림을 새로 받는다. 끊긴 동안에는 깨진 그림 표시를 가린다
  return (
    <img
      key={retry}
      src={getItemImage(modelName)}
      alt=""
      width="180"
      height="150"
      onError={handleError}
      className={`w-full object-contain ${className} ${isBroken ? 'invisible' : ''}`}
    />
  )
}
