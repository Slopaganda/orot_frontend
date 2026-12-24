import { useState } from 'react'
import { useVisitVillage } from '../../../../hooks/useVillage.js'
import { errorCode } from '../../../../utils/apiError.js'

// 닉네임으로 갈 때와 무작위로 갈 때 실패하면 보여 줄 글. 서버의 에러 코드로 고른다
const NICKNAME_ERRORS = {
  VILLAGE_OWNER_NOT_FOUND: '그 닉네임을 쓰는 사람이 없어요.',
  VILLAGE_NOT_FOUND: '아직 마을을 만들지 않은 사람이에요.',
  VILLAGE_PRIVATE: '비공개 마을이라 구경할 수 없어요.',
}
const RANDOM_ERRORS = {
  VILLAGE_NOT_FOUND: '아직 구경할 마을이 없어요.',
}

// 다른 사람의 마을을 구경한다
// - village: 구경 중인 마을. 내 마을을 보고 있으면 null
// - error: 가지 못했을 때 보여 줄 글, isPending: 찾아가는 중인지
// - goTo: 닉네임으로 가기, goRandom: 무작위로 가기, leave: 내 마을로 돌아오기
export default function useVisiting() {
  const visit = useVisitVillage()
  const [village, setVillage] = useState(null)
  const [error, setError] = useState(null)

  const start = (target, errors) => {
    if (visit.isPending) return
    setError(null)
    visit.mutate(target, {
      onSuccess: (next) => {
        // 갈 곳이 지금 보는 마을뿐이면 같은 마을이 온다
        if (next.nickname === village?.nickname) setError('지금은 구경할 다른 마을이 없어요.')
        else setVillage(next)
      },
      onError: (failure) => setError(errors[errorCode(failure)] ?? '마을에 가지 못했어요. 다시 눌러 주세요.'),
    })
  }

  return {
    village,
    error,
    isPending: visit.isPending,
    goTo: (nickname) => start({ nickname }, NICKNAME_ERRORS),
    goRandom: () => start({ current: village?.nickname }, RANDOM_ERRORS),
    leave: () => {
      // 찾아가는 중에 돌아오면 늦게 온 마을은 버린다
      visit.reset()
      setVillage(null)
      setError(null)
    },
  }
}
