import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'

// AI 1차 평가가 끝났는데 통과한 답안이 없을 때 답안 목록 대신 보여 주는 안내
export default function NoPassedNotice() {
  return (
    <section className="mt-4 flex flex-col items-center rounded-3xl border border-gray-line bg-surface px-6 py-14 text-center">
      <h2 className="text-lg font-extrabold tracking-tight">AI 1차 평가를 통과한 답안이 없어요</h2>
      <p className="mt-1.5 text-sm text-muted">다른 문제의 답안을 검토해 보세요.</p>
      <Link
        to={PATH.CORP_ANSWER}
        className="mt-7 inline-flex min-h-11 items-center rounded-lg border border-line px-4 text-[14.5px] font-bold"
      >
        답안 검토 목록으로
      </Link>
    </section>
  )
}
