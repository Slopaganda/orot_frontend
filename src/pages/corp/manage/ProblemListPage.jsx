import ProblemBanner from './components/ProblemBanner.jsx'
import StatusColumn from './components/StatusColumn.jsx'
import { STATUS_COLUMNS } from './utils/statusColumns.js'

// 기업 문제 관리 화면. 위에 배너, 아래에 상태별 열이 나란히 있다
export default function ProblemListPage() {
  return (
    <>
      {/* 배너. 새 문제 작성 화면으로 가는 버튼이 있다 */}
      <ProblemBanner />

      {/* 상태별 열. 임시 저장·모집 중·모집 마감 순서로 놓고, 열마다 최근 문제를 불러온다 */}
      <div className="mt-6 grid items-start gap-4 sm:mt-7 lg:mt-9 lg:grid-cols-3 lg:gap-5">
        {STATUS_COLUMNS.map((column) => (
          <StatusColumn key={column.status} column={column} />
        ))}
      </div>
    </>
  )
}
