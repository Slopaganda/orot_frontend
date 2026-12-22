import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { History, Sparkles } from 'lucide-react'
import { PATH, practiceProblemPath } from '../../../constants/paths.js'
import { DIFFICULTIES, PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useDrawPracticeProblem } from '../../../hooks/usePractice.js'
import PracticeLayout from './components/PracticeLayout.jsx'
import { getErrorMessage } from './utils/practiceFormat.js'

// 문제를 받지 못했을 때 이 화면에서만 쓰는 문구
const DRAW_ERROR_MESSAGES = {
  PRACTICE_PROBLEM_EXHAUSTED: '이 분야와 난이도의 문제를 모두 풀었어요. 다른 난이도를 고르거나, 푼 문제도 받기로 바꿔 보세요.',
  PRACTICE_PROBLEM_NOT_FOUND: '아직 이 분야와 난이도의 문제가 없어요. 다른 조합을 골라 주세요.',
  FIELD_NOT_FOUND: '고른 분야를 찾을 수 없어요. 다른 분야를 골라 주세요.',
}

// 시작 화면의 버튼 모양. 다른 연습 문제 화면은 practiceStyle.js의 둥근 버튼을 쓴다
const BUTTON =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-[18px] text-[14.5px] font-bold disabled:cursor-default disabled:opacity-40'
const PRIMARY_BUTTON = `${BUTTON} bg-ink text-surface hover:bg-ink/90`
const SECONDARY_BUTTON = `${BUTTON} border border-line bg-surface text-ink hover:bg-canvas`

// AI 연습 문제 시작 화면 (/practice)
// 분야와 난이도를 고르고 [문제 받기]를 누르면 문제 하나를 무작위로 받아 풀이 화면으로 간다
export default function PracticeStartPage() {
  const navigate = useNavigate()
  const draw = useDrawPracticeProblem()

  const [fieldId, setFieldId] = useState(null)
  const [difficulty, setDifficulty] = useState(null)
  const [excludeSolved, setExcludeSolved] = useState(true)

  const canDraw = fieldId !== null && difficulty !== null && !draw.isPending

  // 고른 값을 바꾸면 이전 오류 문구를 지운다
  const choose = (setter) => (value) => {
    setter(value)
    if (draw.isError) draw.reset()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!canDraw) return
    draw.mutate(
      { fieldId, difficulty, excludeSolved },
      { onSuccess: (problem) => navigate(practiceProblemPath(problem.practiceProblemId)) },
    )
  }

  return (
    <PracticeLayout>
      <div className="mx-auto max-w-[720px]">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[26px] font-extrabold tracking-tight">AI 연습 문제</h1>
            <p className="mt-1.5 text-[14px] text-muted">
              분야와 난이도를 고르면 실무 상황 문제를 하나 드려요. 풀이를 내면 AI가 평가 기준에 맞춰 채점해요.
            </p>
          </div>
          <Link to={PATH.PRACTICE_HISTORY} className={SECONDARY_BUTTON}>
            <History aria-hidden="true" size={16} />내 연습 기록
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <fieldset>
            <legend className="mb-2.5 text-base font-bold">분야</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {PRACTICE_FIELDS.map(({ id, name }) => (
                <ChoiceButton key={id} selected={fieldId === id} onClick={() => choose(setFieldId)(id)}>
                  {name}
                </ChoiceButton>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="mb-2.5 text-base font-bold">난이도</legend>
            <div className="grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map(({ value, label }) => (
                <ChoiceButton key={value} selected={difficulty === value} onClick={() => choose(setDifficulty)(value)}>
                  {label}
                </ChoiceButton>
              ))}
            </div>
          </fieldset>

          <label className="mt-6 flex cursor-pointer items-center gap-2.5 text-[14px] font-semibold text-label">
            <input
              type="checkbox"
              checked={excludeSolved}
              onChange={(e) => choose(setExcludeSolved)(e.target.checked)}
              className="size-4 cursor-pointer accent-ink"
            />
            이미 푼 문제는 빼고 받기
          </label>

          {draw.isError && (
            <div role="alert" className="mt-5 rounded-xl border border-notice-line bg-notice-bg px-4 py-3 text-[13.5px] leading-6 text-notice-ink">
              {getErrorMessage(draw.error, DRAW_ERROR_MESSAGES)}
            </div>
          )}

          <button type="submit" disabled={!canDraw} className={`${PRIMARY_BUTTON} mt-6 w-full min-h-[50px]`}>
            <Sparkles aria-hidden="true" size={16} />
            {draw.isPending ? '문제를 고르는 중...' : '문제 받기'}
          </button>
          {(fieldId === null || difficulty === null) && (
            <p className="mt-2 text-center text-[12.5px] text-muted">분야와 난이도를 하나씩 골라 주세요.</p>
          )}
        </form>
      </div>
    </PracticeLayout>
  )
}

// 하나만 고르는 버튼. selected면 진하게 칠한다
function ChoiceButton({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-[50px] cursor-pointer rounded-[14px] border px-3 text-[14.5px] font-extrabold ${
        selected ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink hover:border-ink/40'
      }`}
    >
      {children}
    </button>
  )
}
