import { ArrowRight, FileText, RotateCcw } from 'lucide-react'
import { PATH, problemDetailPath } from '../../../constants/paths.js'
import { DIFFICULTIES, PRACTICE_FIELDS } from '../../../constants/practice.js'
import { saveChoice } from '../../../utils/practiceChoice.js'
import Markdown from '../../ui/Markdown.jsx'

const APPEAR = 'transition duration-300 starting:translate-y-2 starting:opacity-0'
const CARD = 'rounded-[18px] border border-line bg-surface p-4 shadow-sm'
const CHIP =
  'min-h-11 cursor-pointer rounded-[22px] border border-field bg-surface px-4 py-2 text-left text-sm leading-snug font-semibold hover:border-ink/40 focus-visible:outline-2 focus-visible:outline-point'

// 말 하나. 질문은 오른쪽 말풍선, 답은 글과 출처·문제 카드·상담 결과로 보여 준다
export default function ChatEntry({ entry, isLastQuestion, showOptions, onAction, onNavigate }) {
  const { role, text, sources = [], result, unsaved, options = [] } = entry

  if (role === 'user') {
    return (
      <p
        data-last-question={isLastQuestion || undefined}
        className={`max-w-[82%] self-end rounded-[20px] rounded-br-md bg-pond px-4 py-2.5 text-[15px] leading-normal @xl:text-base font-normal wrap-anywhere whitespace-pre-wrap ${APPEAR}`}
      >
        {text}
      </p>
    )
  }

  const guides = sources.filter(({ type }) => type === 'GUIDE').map(({ title }) => title)
  const problems = sources.filter(({ type, problemId }) => type === 'PROBLEM' && problemId)
  // 예시 질문은 첫 화면에서만 보여 준다. 이전 버전에서 보관한 대화의 예시 질문도 숨긴다.
  const actions = options.filter(({ action }) => action.type !== 'ask' && action.type !== 'restart')
  const restart = options.find(({ action }) => action.type === 'restart')
  // 상담 질문의 보기는 길이가 제각각이라 칸 크기를 맞추고, 긴 글은 칸 안에서 줄을 바꾼다
  const isPick = actions.some(({ action }) => action.type === 'pick')

  return (
    <div className={`flex flex-col gap-3 ${APPEAR}`}>
      <Markdown disableLinks className="text-[15px] leading-[1.65] font-normal wrap-anywhere @xl:text-base @xl:leading-[1.65] [&_strong]:font-normal">
        {text}
      </Markdown>

      {guides.length > 0 && (
        <p className="-mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
          <FileText aria-hidden="true" size={14} className="flex-none" />
          이용 안내 · {[...new Set(guides)].join(', ')}
        </p>
      )}

      {problems.length > 0 && (
        <div className="grid gap-3 @xl:grid-cols-2">
          {problems.map(({ problemId, title }) => (
            <article key={problemId} className={`flex flex-col items-start ${CARD}`}>
              <h3 className="mb-3 text-base font-extrabold tracking-tight">{title}</h3>
              <button
                type="button"
                onClick={() => onNavigate(problemDetailPath(problemId))}
                className={`mt-auto inline-flex items-center gap-2 ${CHIP}`}
              >
                문제 보러 가기
                <ArrowRight aria-hidden="true" size={18} />
              </button>
            </article>
          ))}
        </div>
      )}

      {result && <ConsultResult result={result} onAction={onAction} onNavigate={onNavigate} />}
      {unsaved && (
        <p role="status" className="text-[13px] text-muted">
          이 상담은 지난 대화에 저장하지 못했어요.
        </p>
      )}

      {showOptions && actions.length > 0 && (
        <div className={isPick ? 'grid grid-cols-2 gap-2 break-keep @xl:grid-cols-3' : 'flex flex-wrap gap-2'}>
          {actions.map(({ label, action }) => (
            <button key={label} type="button" onClick={() => onAction(action)} className={CHIP}>
              {label}
            </button>
          ))}
        </div>
      )}
      {showOptions && restart && (
        <button
          type="button"
          onClick={() => onAction(restart.action)}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 self-start px-1.5 text-sm font-bold text-label hover:text-ink focus-visible:outline-2 focus-visible:outline-point"
        >
          <RotateCcw aria-hidden="true" size={15} />
          {restart.label}
        </button>
      )}
    </div>
  )
}

// 분야 상담 결과. 연습 문제 화면은 추천 분야와 초급을 골라 둔 채로 연다
function ConsultResult({ result: { field, why, second, secondWhy }, onAction, onNavigate }) {
  const openPractice = () => {
    saveChoice(PRACTICE_FIELDS.find(({ name }) => name === field).id, DIFFICULTIES[0].value)
    onNavigate(PATH.PRACTICE)
  }

  return (
    <>
      <article className={CARD}>
        <h3 className="text-[26px] leading-tight font-extrabold tracking-[-0.04em]">{field}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-label">{why}</p>
        <p className="mt-3 border-t border-line pt-3 text-sm leading-relaxed text-label">
          <strong className="text-ink">{second}</strong>도 살펴볼 만해요. {secondWhy}
        </p>
      </article>

      <button
        type="button"
        onClick={openPractice}
        className="inline-flex min-h-11.5 cursor-pointer items-center gap-2.5 self-start rounded-full bg-ink px-5 text-[15px] font-bold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-point"
      >
        {field} 초급 뽑으러 가기
        <ArrowRight aria-hidden="true" size={18} />
      </button>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onNavigate(`${PATH.PROBLEMS}?field=${encodeURIComponent(field)}`)}
          className={CHIP}
        >
          {field} 실무 문제 보기
        </button>
        <button type="button" onClick={() => onAction({ type: 'consult', text: '다시 상담할래요' })} className={CHIP}>
          다시 상담하기
        </button>
      </div>
    </>
  )
}
