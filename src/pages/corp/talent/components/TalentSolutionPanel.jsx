import { useState } from 'react'
import Badge from '../../../../components/ui/Badge.jsx'
import Markdown from '../../../../components/ui/Markdown.jsx'
import Message from '../../../../components/ui/Message.jsx'
import PlainText from '../../../../components/ui/PlainText.jsx'
import { DIFFICULTY_LABEL, VERDICT_LABEL } from '../../../../constants/practice.js'
import { useTalentSolution } from '../../../../hooks/useTalents.js'
import { toFullDayText } from '../../../../utils/date.js'
import TalentError from './TalentError.jsx'

// 탭 목록. 채점 결과는 연습 풀이에만 있다
const TABS = [
  { id: 'problem', label: '문제' },
  { id: 'content', label: '답안' },
  { id: 'evaluation', label: '채점 결과' },
]

// 판정별 알약 색
const VERDICT_TONE = { MET: 'success', PARTIAL: 'notice', NONE: 'gray' }

// 문제와 답안의 글 모양
const TEXT_STYLE = 'text-[15px] leading-[1.78] wrap-anywhere text-label'

// 오른쪽의 고른 풀이. solution은 왼쪽 목록의 한 건이고, 글과 채점 결과는 따로 불러온다
export default function TalentSolutionPanel({ userId, solution }) {
  const { solutionType, solutionId, title, fieldNames, difficulty, companyName, submittedAt } = solution
  const isPractice = solutionType === 'PRACTICE'

  // 풀이에 맞는 탭들. 연습은 채점 결과부터, 실무는 답안부터 보여 준다
  const tabs = isPractice ? TABS : TABS.filter(({ id }) => id !== 'evaluation')
  const [tab, setTab] = useState(isPractice ? 'evaluation' : 'content')

  // 풀이 불러오기. 다시 조회가 404면(풀이를 숨김) 받아 둔 내용도 보여 주지 않는다
  const query = useTalentSolution({ userId, solutionType, solutionId })
  const data = query.error?.response?.status === 404 ? undefined : query.data

  // 제목 아래 설명. 없는 값은 뺀다
  const meta = [
    isPractice ? '연습 문제' : '공개 실무 문제',
    companyName && `${companyName} 출제`,
    ...fieldNames,
    DIFFICULTY_LABEL[difficulty],
    `${toFullDayText(new Date(submittedAt))} 제출`,
  ]

  // 좌우 방향키로 옆 탭을 고르고 커서도 옮긴다. 끝에서는 반대쪽 끝으로 간다
  const moveTab = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (!step) return
    e.preventDefault()
    const index = tabs.findIndex(({ id }) => id === tab)
    const next = tabs[(index + step + tabs.length) % tabs.length].id
    setTab(next)
    document.getElementById(`talent-tab-${next}`).focus()
  }

  return (
    <section
      aria-label="고른 풀이"
      className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-gray-line bg-surface lg:min-h-0"
    >
      {/* 제목, 설명, 통과 표시 */}
      <div className="flex-none px-5 pt-5 pb-1 sm:px-8">
        <div className="flex items-start justify-between gap-5">
          <h2 className="text-xl leading-snug font-extrabold tracking-[-0.03em] break-keep">{title}</h2>
          <Badge tone="success" className="mt-0.5 flex-none">
            {isPractice ? '통과' : 'AI 1차 평가 통과'}
          </Badge>
        </div>
        <p className="mt-1 text-[13.5px] break-keep text-muted tabular-nums">{meta.filter(Boolean).join(' · ')}</p>
      </div>

      <div role="tablist" aria-label="풀이 내용" className="flex flex-none gap-6.5 border-b border-line px-5 sm:px-8">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            id={`talent-tab-${id}`}
            type="button"
            role="tab"
            aria-controls="talent-panel"
            // Tab 키로는 고른 탭에만 들어간다. 다른 탭은 방향키로 옮긴다
            tabIndex={tab === id ? 0 : -1}
            onKeyDown={moveTab}
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className="-mb-px min-h-12 cursor-pointer border-b-2 border-transparent text-[15px] font-extrabold tracking-[-0.02em] text-muted hover:text-ink aria-selected:border-corp-navy aria-selected:text-corp-navy"
          >
            {label}
          </button>
        ))}
      </div>

      {/* 고른 탭의 내용. 탭을 바꾸면 맨 위부터 보이도록 key를 준다 */}
      <div
        key={tab}
        id="talent-panel"
        role="tabpanel"
        aria-labelledby={`talent-tab-${tab}`}
        tabIndex={0}
        className="flex flex-col px-5 py-5.5 scrollbar-card sm:px-8 lg:min-h-0 lg:flex-1 lg:overflow-y-auto"
      >
        {query.isPending && <Message>풀이를 불러오는 중이에요.</Message>}
        {!query.isPending && !data && <TalentError query={query} label="풀이를" />}
        {data && tab === 'problem' && <ProblemText problem={data} isPractice={isPractice} />}
        {data && tab === 'content' && (
          <>
            <Markdown className={TEXT_STYLE}>{data.content}</Markdown>
            <p className="mt-5 text-[13px] break-keep text-muted">
              답안에 이메일이나 휴대폰 번호가 있으면 가려서 보여 줘요.
            </p>
          </>
        )}
        {data?.evaluation && tab === 'evaluation' && <Evaluation evaluation={data.evaluation} />}
      </div>
    </section>
  )
}

// 문제의 상황과 요구사항. 연습 문제는 마크다운이 아닌 일반 글이라 구직자 화면처럼 적힌 그대로 보여 준다
function ProblemText({ problem, isPractice }) {
  const renderText = (text) =>
    isPractice ? <PlainText>{text}</PlainText> : <Markdown className={TEXT_STYLE}>{text}</Markdown>

  return (
    <>
      <h3 className="mb-2 text-base font-extrabold">상황</h3>
      {renderText(problem.situation)}
      <h3 className="mt-6 mb-2 text-base font-extrabold">요구사항</h3>
      {renderText(problem.requirement)}
    </>
  )
}

// 연습 풀이의 채점 결과. 총점과 총평, 항목별 점수
function Evaluation({ evaluation }) {
  const { totalScore, passScore, summary, items } = evaluation

  return (
    <>
      <div className="flex flex-none flex-wrap items-center gap-x-7 gap-y-3 rounded-[14px] bg-canvas px-5.5 py-4.5 sm:flex-nowrap">
        <div className="flex-none tabular-nums">
          <p className="text-[15px] font-bold whitespace-nowrap text-label">
            <b className="text-[38px] leading-tight font-extrabold tracking-[-0.04em] text-ink">{totalScore}</b> / 100점
          </p>
          <p className="text-[13px] text-muted">통과 점수 {passScore}점</p>
        </div>
        <p className="text-[15px] leading-6.5 break-keep text-label">{summary}</p>
      </div>

      <h3 className="mt-6 mb-3 text-[17px] font-extrabold tracking-[-0.02em]">항목별 점수</h3>
      <ul>
        {items.map(({ item, score, maxScore, verdict, reason }) => (
          <li key={item} className="border-t border-corp-divider py-4">
            <div className="flex flex-wrap items-start gap-x-3.5 gap-y-2 sm:flex-nowrap">
              <b className="text-[15px] leading-6 font-bold break-keep max-sm:w-full sm:flex-1">{item}</b>
              <Badge tone={VERDICT_TONE[verdict]} className="flex-none">
                {VERDICT_LABEL[verdict]}
              </Badge>
              <span className="min-w-17 flex-none text-right text-sm leading-6.5 text-label tabular-nums">
                <b className="text-ink">{score}</b> / {maxScore}점
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-6 break-keep text-label sm:pr-42">{reason}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[13px] break-keep text-muted">
        AI가 채점한 결과예요. 제안을 보내기 전에 답안도 함께 확인해 주세요.
      </p>
    </>
  )
}
