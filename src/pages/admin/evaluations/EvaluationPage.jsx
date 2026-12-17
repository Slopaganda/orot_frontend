import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { useFailedEvaluations, useRetryEvaluation } from '../../../hooks/useAdmin.js'
import { errorMessage } from '../../../utils/apiError.js'
import { toShortDateText } from '../../../utils/date.js'

// AI 평과 관리 (ADMIN-002). 실패한 평가만 모아 다시 시도한다
export default function EvaluationPage() {
  const { data, isPending, isLoadingError, isRefetchError, refetch } = useFailedEvaluations()
  const retry = useRetryEvaluation()

  return (
    <>
      <h1 className="text-[28px] font-extrabold tracking-tight">AI 평가 관리</h1>
      <p className="mt-1.5 mb-5 text-sm text-muted">실패한 평가 작업만 모아 다시 시도해요.</p>

      <section className="rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5">
        {retry.isError && (
          <p role="alert" className="mb-3 text-[13px] text-error">
            {errorMessage(retry.error, '다시 시도하지 못했어요. 잠시 후 다시 시도해 주세요.')}
          </p>
        )}

        {isPending && <Message>불러오는 중이에요.</Message>}

        {(isLoadingError || isRefetchError) && (
          <Message>
            평가 목록을 불러오지 못했어요.
            <Button variant="outline" onClick={() => refetch()}>
              다시 불러오기
            </Button>
          </Message>
        )}

        {data?.length === 0 && <Message>실패한 평가가 없어요.</Message>}

        {data?.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-[13.5px]">
              <thead className="border-b border-line bg-canvas text-[12.5px] text-muted">
                <tr>
                  <th className="px-3 py-2.5">작업</th>
                  <th className="px-3 py-2.5">문제</th>
                  <th className="px-3 py-2.5">익명 번호</th>
                  <th className="px-3 py-2.5">상태</th>
                  <th className="px-3 py-2.5">재시도 횟수</th>
                  <th className="px-3 py-2.5">등록 일시</th>
                  <th className="px-3 py-2.5">
                    <span className="sr-only">재시도</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((evaluation) => (
                  <tr key={evaluation.evaluationId} className="border-b border-line">
                    <td className="px-3 py-3 font-bold tabular-nums">#{evaluation.evaluationId}</td>
                    <td className="px-3 py-3 tabular-nums">문제 #{evaluation.problemId}</td>
                    <td className="px-3 py-3 tabular-nums">{evaluation.anonymousNo}</td>
                    <td className="px-3 py-3">
                      <span className="inline-flex rounded-full bg-error/10 px-2.5 py-1 text-xs font-extrabold text-error">
                        실패
                      </span>
                    </td>
                    <td className="px-3 py-3 tabular-nums">{evaluation.retryCount}회</td>
                    <td className="px-3 py-3 tabular-nums">{toShortDateText(new Date(evaluation.createdAt))}</td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label={`작업 #${evaluation.evaluationId} 재시도`}
                        // 한 번에 하나씩만 보내도록 처리 중에는 모두 잠근다
                        disabled={retry.isPending}
                        onClick={() => retry.mutate(evaluation.evaluationId)}
                      >
                        {retry.isPending && retry.variables === evaluation.evaluationId ? '처리 중...' : '재시도'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <p className="mt-3.5 rounded-xl bg-notice px-3.5 py-3 text-[12.5px] font-semibold text-notice-ink">
          이미 실행 중인 작업은 다시 시도할 수 없어요. (중복 평가 방지)
        </p>
      </section>
    </>
  )
}
