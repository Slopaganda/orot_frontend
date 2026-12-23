import { Link } from 'react-router-dom'
import { ArrowRight, Coins } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { PATH } from '../../../../constants/paths.js'
import { formatPoint } from '../../village/utils/format.js'
import { withJosa } from '../../village/utils/korean.js'

// 채점 결과로 받은 포인트와 레벨업 안내. 처음 통과한 문제에만 서버가 reward를 보낸다
// - reward: { point, levelUp: { level, title, landSize } | null }
export default function RewardNotice({ reward }) {
  const { point, levelUp } = reward

  // 레벨 1은 레벨 0과 땅 크기가 같아서 넓어졌다고 알리지 않는다
  const landText = levelUp?.level > 1 ? ` 마을 땅이 ${levelUp.landSize}×${levelUp.landSize}칸으로 넓어졌어요.` : ''

  return (
    <section
      aria-labelledby="reward-title"
      className="mt-4 flex flex-wrap items-center gap-4 rounded-[18px] border border-line bg-surface px-5.5 py-5"
    >
      <Coins aria-hidden="true" size={28} className="flex-none text-duck" />
      <div className="min-w-48 flex-1">
        <h2 id="reward-title" className="text-lg font-extrabold tracking-tight">
          {formatPoint(point)}포인트를 받았어요
        </h2>
        <p className="mt-1 text-[13.5px] text-muted break-keep">
          {levelUp
            ? `레벨 ${levelUp.level} ${withJosa(levelUp.title, '이', '가')} 됐어요.${landText}`
            : '마을 상점에서 포인트로 건물을 지을 수 있어요.'}
        </p>
      </div>
      <Button as={Link} to={PATH.VILLAGE} variant="outline" className="w-full gap-1.5 sm:w-auto">
        내 마을 가기
        <ArrowRight aria-hidden="true" size={16} />
      </Button>
    </section>
  )
}
