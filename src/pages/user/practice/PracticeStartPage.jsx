import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { History, Sparkles } from 'lucide-react'
import duckPoster from '../../../assets/duck/duck-poster.webp'
import { PATH, practiceProblemPath } from '../../../constants/paths.js'
import { DIFFICULTIES, PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useDrawPracticeProblem } from '../../../hooks/usePractice.js'
import PracticeLayout from './components/PracticeLayout.jsx'
import { getErrorMessage } from './utils/practiceFormat.js'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from './utils/practiceStyle.js'

// 문제를 받지 못했을 때 이 화면에서만 쓰는 문구
const DRAW_ERROR_MESSAGES = {
  PRACTICE_PROBLEM_EXHAUSTED: '이 분야와 난이도의 문제를 모두 풀었어요. 다른 난이도를 고르거나, 푼 문제도 받기로 바꿔 보세요.',
  PRACTICE_PROBLEM_NOT_FOUND: '아직 이 분야와 난이도의 문제가 없어요. 다른 조합을 골라 주세요.',
  FIELD_NOT_FOUND: '고른 분야를 찾을 수 없어요. 다른 분야를 골라 주세요.',
}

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
    <PracticeLayout wide>
      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
        <div className="relative">
          <h1 className="text-[48px] leading-[1.05] font-extrabold tracking-[-0.04em] sm:text-[72px] xl:text-[88px]">
            AI
            <br />
            연습 문제
          </h1>
          <p className="mt-5 max-w-90 text-[15.5px] leading-[1.7] text-muted">
            분야와 난이도를 고르면 실무 상황 문제를 하나 드려요. 풀이를 내면 AI가 평가 기준에 맞춰 채점해요.
          </p>
          {/* 메인의 오리. 두 칸으로 나뉘는 넓은 화면에서만 왼쪽 아래를 채운다 */}
          <img src={duckPoster} alt="" className="pointer-events-none absolute -bottom-24 -left-14 hidden w-100 max-w-none lg:block" />
        </div>

        <div>
          <fieldset className="border-t-2 border-ink">
            <legend className="sr-only">분야와 난이도</legend>
            {PRACTICE_FIELDS.map(({ id, name }) => (
              <FieldRow
                key={id}
                name={name}
                selected={fieldId === id}
                onSelect={() => choose(setFieldId)(id)}
                difficulty={difficulty}
                onDifficultyChange={choose(setDifficulty)}
              />
            ))}
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex flex-wrap gap-2.5">
              <button type="submit" disabled={!canDraw} className={PRIMARY_BUTTON}>
                <Sparkles aria-hidden="true" size={16} />
                {draw.isPending ? '문제를 고르는 중...' : '문제 받기'}
              </button>
              <Link to={PATH.PRACTICE_HISTORY} className={SECONDARY_BUTTON}>
                <History aria-hidden="true" size={16} />내 연습 기록
              </Link>
            </div>
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[14.5px] font-semibold text-label">
              <input
                type="checkbox"
                checked={excludeSolved}
                onChange={(e) => choose(setExcludeSolved)(e.target.checked)}
                className="size-4 cursor-pointer accent-ink"
              />
              이미 푼 문제는 빼고 받기
            </label>
          </div>

          {(fieldId === null || difficulty === null) && (
            <p className="mt-3 text-[13px] text-muted">분야와 난이도를 하나씩 골라 주세요.</p>
          )}

          {draw.isError && (
            <div role="alert" className="mt-4 rounded-2xl border border-notice-line bg-notice px-4 py-3 text-[13.5px] leading-6 text-notice-ink">
              {getErrorMessage(draw.error, DRAW_ERROR_MESSAGES)}
            </div>
          )}
        </div>
      </form>
    </PracticeLayout>
  )
}

// 분야 한 줄. 고르면 노랗게 칠하고 같은 줄에서 난이도를 고르게 한다
// 고른 난이도는 다른 분야로 바꿔도 그대로 남는다
function FieldRow({ name, selected, onSelect, difficulty, onDifficultyChange }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between border-b border-ink/15 transition-colors ${
        selected ? 'bg-duck' : 'hover:bg-surface'
      }`}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className="min-h-16 flex-1 cursor-pointer px-4 text-left text-[28px] font-extrabold tracking-[-0.03em] whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink sm:min-h-20 sm:px-5 sm:text-[36px]"
      >
        {name}
      </button>

      {selected && (
        <div role="group" aria-label={`${name} 난이도`} className="flex w-full gap-1.5 px-4 pb-4 sm:w-auto sm:py-0 sm:pr-5 sm:pl-0">
          {DIFFICULTIES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={difficulty === value}
              onClick={() => onDifficultyChange(value)}
              className={`min-h-11 cursor-pointer rounded-full border px-5 text-[15px] font-bold transition active:scale-97 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                difficulty === value ? 'border-ink bg-ink text-surface' : 'border-ink/30 hover:border-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
