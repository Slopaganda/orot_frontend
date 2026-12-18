import { useState } from 'react'
import Badge from '../../../../components/ui/Badge.jsx'
import Button from '../../../../components/ui/Button.jsx'
import Message from '../../../../components/ui/Message.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { useAdminProblems } from '../../../../hooks/useAdmin.js'
import { PROBLEM_STATUS } from '../utils/problemStatus.js'
import ProblemStatusDialog from './ProblemStatusDialog.jsx'

// 문제 목록. 문제 ID·기업명 검색어와 상태로 걸러서 보여 준다 (빈 글자는 전체)
export default function ProblemTable({ keyword, state }) {
  // 확인 창에 띄운 문제. 닫혀 있으면 null
  const [target, setTarget] = useState(null)
  const { data, isPending, isLoadingError, isRefetchError, refetch } = useAdminProblems()

  // '#204'처럼 적어도 찾을 수 있게 #을 뺀다
  const word = keyword.trim().replace('#', '').toLowerCase()
  const problems =
    data?.filter(
      (problem) =>
        (String(problem.problemId).includes(word) || problem.companyName.toLowerCase().includes(word)) &&
        (!state || problem.status === state),
    ) ?? []

  return (
    <>
      {isPending && <Message>불러오는 중이에요.</Message>}

      {(isLoadingError || isRefetchError) && (
        <Message>
          문제 목록을 불러오지 못했어요.
          <Button variant="outline" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        </Message>
      )}

      {data && problems.length === 0 && (
        <Message>{data.length === 0 ? '게시된 문제가 없어요.' : '조건에 맞는 문제가 없어요.'}</Message>
      )}

      {problems.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-[13.5px]">
            <thead className="border-b border-line bg-canvas text-[12.5px] text-muted">
              <tr>
                <th className="px-3 py-2.5">문제 ID</th>
                <th className="px-3 py-2.5">제목</th>
                <th className="px-3 py-2.5">기업</th>
                <th className="px-3 py-2.5">상태</th>
                <th className="px-3 py-2.5">마감일</th>
                <th className="px-3 py-2.5">
                  <span className="sr-only">숨김 바꾸기</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {problems.map((problem) => {
                const { label, style } = PROBLEM_STATUS[problem.status]
                const isHidden = problem.status === 'HIDDEN'
                const action = isHidden ? '숨김 해제' : '숨김'

                return (
                  <tr key={problem.problemId} className="border-b border-line">
                    <td className="px-3 py-3 font-bold tabular-nums">#{problem.problemId}</td>
                    <td className="min-w-48 px-3 py-3 whitespace-normal">{problem.title}</td>
                    <td className="px-3 py-3">{problem.companyName}</td>
                    <td className="px-3 py-3">
                      <Badge className={style}>{label}</Badge>
                    </td>
                    <td className="px-3 py-3 tabular-nums">{problem.deadlineAt.slice(5, 10)}</td>
                    <td className="h-15 px-3 py-3 text-right">
                      {/* 취소된 문제는 관리자가 바꿀 수 없다 */}
                      {problem.status !== 'CANCELED' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className={isHidden ? '' : 'border-error/30! text-error!'}
                          aria-label={`문제 #${problem.problemId} ${action}`}
                          onClick={() => setTarget(problem)}
                        >
                          {action}
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <NoticeBox className="mt-3.5">
        숨김과 숨김 해제는 확인 창에서 사유를 입력하고 일시를 기록해요. 해제하면 숨기기 전 상태로 돌아가요.
      </NoticeBox>

      {target && <ProblemStatusDialog problem={target} onClose={() => setTarget(null)} />}
    </>
  )
}
