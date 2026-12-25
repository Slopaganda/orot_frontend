import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChartNoAxesColumn, Check, ChevronRight, CircleAlert, LayoutGrid, Sparkles } from 'lucide-react'
import Button from '../../../components/ui/Button.jsx'
import NoticeBox from '../../../components/ui/NoticeBox.jsx'
import PageHeading from '../../../components/ui/PageHeading.jsx'
import { FIELDS } from '../../../constants/fields.js'
import { practiceProblemPath } from '../../../constants/paths.js'
import { DIFFICULTIES, PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useDrawPracticeProblem } from '../../../hooks/usePractice.js'
import { readChoice, saveChoice } from '../../../utils/practiceChoice.js'
import DraftList from './components/DraftList.jsx'
import PracticeLayout from './components/PracticeLayout.jsx'
import RecentPracticeCard from './components/RecentPracticeCard.jsx'
import { getErrorMessage } from './utils/practiceFormat.js'

// 문제를 받지 못했을 때 이 화면에서만 쓰는 문구
const DRAW_ERROR_MESSAGES = {
  PRACTICE_PROBLEM_EXHAUSTED:
    '이 분야와 난이도의 문제를 모두 풀었어요. 다른 난이도를 고르거나, 푼 문제도 받기로 바꿔 보세요.',
  PRACTICE_PROBLEM_NOT_FOUND: '아직 이 분야와 난이도의 문제가 없어요. 다른 조합을 골라 주세요.',
  FIELD_NOT_FOUND: '고른 분야를 찾을 수 없어요. 다른 분야를 골라 주세요.',
}

// 화면 제목 아래 설명. PC 제목 줄과 좁은 화면 제목이 같이 쓴다
const DESCRIPTION = '분야와 난이도를 고르면 연습 문제를 하나 드려요. 풀이를 내면 AI가 평가 기준에 맞춰 채점해요.'

// AI 연습 문제 시작 화면 (/practice)
// 분야와 난이도를 고르고 [문제 받기]를 누르면 문제 하나를 무작위로 받아 풀이 화면으로 간다
export default function PracticeStartPage() {
  const navigate = useNavigate()
  const draw = useDrawPracticeProblem()

  // 고른 분야와 난이도. 지난번에 받은 것이 있으면 골라 놓고 시작한다
  const [lastChoice] = useState(readChoice)
  const [fieldId, setFieldId] = useState(lastChoice.fieldId)
  const [difficulty, setDifficulty] = useState(lastChoice.difficulty)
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
    saveChoice(fieldId, difficulty)
    draw.mutate(
      { fieldId, difficulty, excludeSolved },
      { onSuccess: (problem) => navigate(practiceProblemPath(problem.practiceProblemId)) },
    )
  }

  return (
    <PracticeLayout wide>
      {/* PC는 공통 제목 줄, 좁은 화면은 이 제목 */}
      <PageHeading title="AI 연습 문제" description={DESCRIPTION} />
      <div className="lg:hidden">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px]">AI 연습 문제</h1>
        <p className="mt-1.5 text-sm break-keep text-muted">{DESCRIPTION}</p>
      </div>

      <div className="mt-5 grid items-start gap-5 lg:mt-0 lg:min-h-0 lg:flex-1 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)] lg:gap-6">
        {/* 왼쪽: 분야·난이도를 고르는 카드. PC에서 창이 낮으면 고르는 칸만 스크롤하고 [문제 받기]는 늘 보인다 */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[22px] bg-surface p-5 shadow-md ring-1 ring-ink/5 md:p-6 lg:flex lg:max-h-full lg:min-h-0 lg:flex-col short:px-5 short:py-4"
        >
          {/* 스크롤 막대는 카드의 오른쪽 여백에 둔다. 왼쪽 4px은 버튼 테두리가 잘리지 않게 하는 자리다 */}
          <div className="relative scrollbar-card lg:-mr-5 lg:-ml-1 lg:min-h-0 lg:overflow-y-auto lg:pt-px lg:pr-1.5 lg:pl-1 lg:[scrollbar-gutter:stable]">
            <fieldset>
              <legend className="mb-3 flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em] short:mb-2">
                <LayoutGrid aria-hidden="true" size={20} />
                분야 선택
              </legend>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {PRACTICE_FIELDS.map(({ id, name }) => {
                  const Icon = FIELDS.find((field) => field.name === name)?.icon
                  return (
                    <ChoiceButton
                      key={id}
                      selected={fieldId === id}
                      onClick={() => choose(setFieldId)(id)}
                      className="min-h-24 flex-col gap-2 short:min-h-11 short:flex-row"
                    >
                      {Icon && <Icon aria-hidden="true" size={24} />}
                      {name}
                    </ChoiceButton>
                  )
                })}
              </div>
            </fieldset>

            <fieldset className="mt-7 short:mt-4">
              <legend className="mb-3 flex items-center gap-2 text-lg font-extrabold tracking-[-0.02em] short:mb-2">
                <ChartNoAxesColumn aria-hidden="true" size={20} />
                난이도 선택
              </legend>
              {/* 세 칸이 한 덩어리로 묶인 분할 버튼. 고른 칸이 흰 판으로 올라온다 */}
              <div className="grid grid-cols-3 gap-1 rounded-[14px] bg-canvas p-1 ring-1 ring-line">
                {DIFFICULTIES.map(({ value, label, point }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={difficulty === value}
                    onClick={() => choose(setDifficulty)(value)}
                    className={`flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-[10px] text-[14.5px] font-extrabold ${
                      difficulty === value
                        ? 'bg-surface text-ink shadow-sm ring-1 ring-ink/5'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    {label}
                    <span className="block text-xs font-semibold opacity-70">{point}포인트</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[12.5px] text-muted">문제를 처음 통과하면 마을에서 쓰는 포인트를 받아요.</p>
            </fieldset>

            <label className="mt-5 flex cursor-pointer items-center gap-2.5 text-[14px] font-semibold text-label short:mt-3">
              <input
                type="checkbox"
                checked={excludeSolved}
                onChange={(e) => choose(setExcludeSolved)(e.target.checked)}
                className="size-4 cursor-pointer accent-ink"
              />
              이미 푼 문제는 빼고 받기
            </label>
          </div>

          {draw.isError && (
            <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-4 flex-none short:mt-3">
              {getErrorMessage(draw.error, DRAW_ERROR_MESSAGES)}
            </NoticeBox>
          )}

          <Button
            type="submit"
            size="lg"
            disabled={!canDraw}
            className="mt-5 flex w-full flex-none items-center justify-center gap-1.5 short:mt-3"
          >
            <Sparkles aria-hidden="true" size={16} />
            {draw.isPending ? '문제를 고르는 중...' : '문제 받기'}
            <ChevronRight aria-hidden="true" size={16} />
          </Button>
          {(fieldId === null || difficulty === null) && (
            <p className="mt-2 flex-none text-center text-[12.5px] text-muted">분야와 난이도를 하나씩 골라 주세요.</p>
          )}
        </form>

        {/* 오른쪽: 풀던 문제(있을 때만)와 최근 연습 기록. 좁은 화면에서는 풀던 문제가 맨 위에 온다 */}
        <div className="max-lg:contents lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-6">
          {/* 풀던 문제 목록의 위쪽 여백은 이 칸의 간격으로 대신한다. PC에서 많으면 오른쪽 칸의 절반까지만 쓴다 */}
          <div className="empty:hidden max-lg:order-first lg:flex lg:max-h-1/2 lg:flex-none lg:flex-col [&>section]:mt-0">
            <DraftList />
          </div>
          <RecentPracticeCard />
        </div>
      </div>
    </PracticeLayout>
  )
}

// 하나만 고르는 버튼. selected면 진하게 칠하고 오른쪽 위에 체크를 단다. className으로 모양(글자 위 아이콘 등)을 더한다
function ChoiceButton({ selected, onClick, className = '', children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`relative flex min-h-12.5 cursor-pointer items-center justify-center rounded-[14px] border px-3 text-[14.5px] font-extrabold ${
        selected ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-ink hover:border-ink/40'
      } ${className}`}
    >
      {selected && (
        <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-surface text-ink">
          <Check aria-hidden="true" size={13} strokeWidth={3} />
        </span>
      )}
      {children}
    </button>
  )
}
