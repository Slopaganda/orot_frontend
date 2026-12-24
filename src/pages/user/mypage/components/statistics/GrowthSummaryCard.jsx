import { useState } from 'react'
import { RefreshCw, Sparkles } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import Button from '../../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../../components/ui/ConfirmDialog.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import { useGenerateMyGrowthSummary, useMyGrowthSummary } from '../../../../../hooks/useStatistics.js'
import MyPageCard from '../MyPageCard.jsx'

const ERRORS = {
  GROWTH_SUMMARY_NOT_READY: '정상 평가 횟수가 부족해요. 새로운 문제를 풀고 다시 확인해 주세요.',
  GROWTH_SUMMARY_DAILY_LIMIT: '오늘은 이미 분석했어요. 내일 다시 분석할 수 있어요.',
  GROWTH_SUMMARY_IN_PROGRESS: '분석 중인 요청이 있어요. 잠시 후 다시 불러와 주세요.',
  GROWTH_SUMMARY_FAILED: '분석하지 못했어요. 기존 요약은 유지돼요. 다시 시도해 주세요.',
}

export default function GrowthSummaryCard() {
  const query = useMyGrowthSummary()
  const generation = useGenerateMyGrowthSummary()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const data = query.data

  function generate() {
    setConfirmOpen(false)
    generation.mutate()
  }

  return (
    <MyPageCard>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Sparkles size={19} aria-hidden="true" className="text-point-ink" /> AI 성장 요약
        </h2>
        <Button
          variant="outline"
          size="sm"
          disabled={!data?.canGenerate || generation.isPending || query.isFetching}
          onClick={() => {
            generation.reset()
            setConfirmOpen(true)
          }}
        >
          <RefreshCw
            size={14}
            aria-hidden="true"
            className={generation.isPending ? 'mr-1 inline animate-spin' : 'mr-1 inline'}
          />
          {generation.isPending ? '분석 중…' : data?.summary ? '분석 갱신' : '성장 분석'}
        </Button>
      </div>
      {query.isPending && <Message>성장 요약을 불러오는 중이에요.</Message>}
      {query.isError && (
        <Message>
          성장 요약을 불러오지 못했어요.
          {query.error.response?.status !== 404 && (
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              다시 불러오기
            </Button>
          )}
        </Message>
      )}
      {data && (
        <>
          {data.createdAt && (
            <p className="mt-2 text-xs text-muted">최근 분석 · {data.createdAt.slice(0, 10).replaceAll('-', '.')}</p>
          )}
          {data.summary ? (
            <div className="mt-4 space-y-3 text-sm leading-7 break-keep text-label [&_h2]:font-extrabold [&_h3]:font-extrabold [&_li]:ml-5 [&_ul]:list-disc">
              <ReactMarkdown skipHtml disallowedElements={['img', 'a']} unwrapDisallowed>
                {data.summary}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-7 text-muted">
              평가 결과를 바탕으로 강점과 다음 학습 방향을 정리해 드려요.
            </p>
          )}
          <div
            className="mt-5 flex flex-wrap justify-between gap-2 border-t border-line pt-3 text-xs text-muted"
            aria-live="polite"
          >
            <span>
              {data.unavailableReason === 'DAILY_LIMIT'
                ? `다음 분석 · ${data.nextAvailableAt.slice(0, 10)} 00:00 (한국 시간)`
                : data.remainingEvaluations > 0
                  ? `정상 평가 ${data.remainingEvaluations}회 더 완료하면 분석할 수 있어요.`
                  : '새로운 성장 분석이 가능해요.'}
            </span>
            <span>
              {data.summary
                ? `지난 분석 이후 ${Math.min(5, Math.max(0, data.currentEvaluatedCount - data.evaluatedCount))}/5회`
                : `첫 분석까지 ${Math.min(3, data.currentEvaluatedCount)}/3회`}{' '}
              · 하루 최대 1회
            </span>
          </div>
        </>
      )}
      {generation.isPending && (
        <p role="status" className="mt-3 text-sm text-point-ink">
          최근 평가를 분석하고 있어요. 잠시만 기다려 주세요.
        </p>
      )}
      {generation.isError && (
        <p role="alert" className="mt-3 text-sm text-error-ink">
          {ERRORS[generation.error.response?.data?.code] ??
            '분석 요청을 완료하지 못했어요. 다시 불러와 결과를 확인해 주세요.'}
        </p>
      )}
      {confirmOpen && (
        <ConfirmDialog
          id="growth-summary-confirm"
          title="성장 분석을 시작할까요?"
          description="최근 평가를 바탕으로 요약해요. 분석에 성공하면 오늘은 다시 생성할 수 없어요."
          onCancel={() => setConfirmOpen(false)}
        >
          <Button onClick={generate}>분석 시작</Button>
          <Button variant="outline" onClick={() => setConfirmOpen(false)}>
            취소
          </Button>
        </ConfirmDialog>
      )}
    </MyPageCard>
  )
}
