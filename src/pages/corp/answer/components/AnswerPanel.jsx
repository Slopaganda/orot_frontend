import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import Message from '../../../../components/ui/Message.jsx'
import { useReviewEvaluation, useReviewSubmission } from '../../../../hooks/useAnswerReviews.js'
import ContactBox from './ContactBox.jsx'
import ContentTab from './ContentTab.jsx'
import EvaluationTab from './EvaluationTab.jsx'
import FavoriteButton from './FavoriteButton.jsx'
import MaterialsTab from './MaterialsTab.jsx'

const TABS = [
  { id: 'evaluation', label: 'AI 평가' },
  { id: 'content', label: '전체 답안' },
  { id: 'materials', label: '프롬프트 · 첨부' },
]

const isNotFound = (query) => query.error?.response?.status === 404

// 오른쪽의 선택한 답안. answer는 통과 답안 목록의 한 건이고, 답안을 바꿔도 보던 탭은 유지한다
export default function AnswerPanel({ problemId, answer, onToggleFavorite, favoritePending }) {
  const [tab, setTab] = useState('evaluation')
  const submission = useReviewSubmission(problemId, answer.submissionId)
  const evaluation = useReviewEvaluation(problemId, answer.submissionId)
  const query = tab === 'evaluation' ? evaluation : submission

  // 다시 조회가 404면 받아 둔 이전 답안과 이메일도 쓰지 않는다
  const data = isNotFound(query) ? null : query.data

  return (
    // 답안을 바꾸면 맨 위부터 보이도록 key를 준다
    <section
      key={answer.submissionId}
      aria-label="선택한 답안"
      className="flex flex-col rounded-3xl border border-gray-line bg-surface p-5 sm:p-6 lg:h-full lg:overflow-y-auto"
    >
      {/* 위쪽 줄: 익명 번호와 관심 풀이 별은 왼쪽, 이메일 상태는 오른쪽 끝 */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-1">
          <h2 className="text-xl font-extrabold tabular-nums">{answer.anonymousNo}</h2>
          <FavoriteButton
            favorite={answer.favorite}
            anonymousNo={answer.anonymousNo}
            disabled={favoritePending}
            onClick={() => onToggleFavorite(answer)}
          />
        </div>
        {submission.data && !isNotFound(submission) && (
          <ContactBox
            key={answer.submissionId}
            problemId={problemId}
            answer={answer}
            contact={submission.data.contact}
          />
        )}
      </div>

      {submission.isError && tab === 'evaluation' && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 text-[13.5px] text-muted">
          {isNotFound(submission) ? '답안을 찾을 수 없어요.' : '이메일 상태를 불러오지 못했어요.'}
          {!isNotFound(submission) && (
            <Button variant="outline" size="sm" onClick={() => submission.refetch()}>
              다시 불러오기
            </Button>
          )}
        </div>
      )}

      <div role="group" aria-label="답안 보기" className="mt-5 flex flex-wrap gap-1 rounded-2xl bg-canvas p-1">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className="min-h-10 flex-1 cursor-pointer rounded-xl px-3 text-sm font-bold whitespace-nowrap text-muted hover:text-ink aria-pressed:bg-surface aria-pressed:font-extrabold aria-pressed:text-ink aria-pressed:shadow-sm"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-1 flex-col">
        {query.isPending && <Message>불러오는 중이에요.</Message>}
        {query.isError && <LoadError query={query} />}
        {data && tab === 'evaluation' && <EvaluationTab evaluation={data} />}
        {data && tab === 'content' && <ContentTab content={data.content} evaluation={evaluation.data} />}
        {data && tab === 'materials' && (
          <MaterialsTab
            problemId={problemId}
            submissionId={answer.submissionId}
            aiUsage={data.aiUsage}
            attachments={data.attachments}
          />
        )}
      </div>
    </section>
  )
}

function LoadError({ query }) {
  if (isNotFound(query)) return <Message>답안을 찾을 수 없어요.</Message>

  return (
    <Message>
      <p>답안을 불러오지 못했어요.</p>
      <Button variant="outline" onClick={() => query.refetch()}>
        다시 불러오기
      </Button>
    </Message>
  )
}
