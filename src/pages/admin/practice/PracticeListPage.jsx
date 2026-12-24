import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import NoticeBox from '../../../components/ui/NoticeBox.jsx'
import { adminPracticeProblemPath } from '../../../constants/paths.js'
import { DIFFICULTIES, DIFFICULTY_LABEL, PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useAdminPracticeProblems } from '../../../hooks/useAdmin.js'
import PracticeGenerator from './components/PracticeGenerator.jsx'
import PracticeStatusBadge from './components/PracticeStatusBadge.jsx'
import FilterSelect from '../../../components/ui/FilterSelect.jsx'

// 상태 탭. 전체는 status가 null
const TABS = [
  { status: 'NEEDS_CHECK', label: '확인 필요' },
  { status: 'PUBLISHED', label: '공개' },
  { status: null, label: '전체' },
]

// 드롭다운 항목. 빈 글자는 전체
const FIELD_OPTIONS = [
  { value: '', label: '전체 분야' },
  ...PRACTICE_FIELDS.map(({ id, name }) => ({ value: String(id), label: name })),
]
const DIFFICULTY_OPTIONS = [{ value: '', label: '전체 난이도' }, ...DIFFICULTIES]

// 연습 문제 관리 (ADMIN-003). AI가 만든 문제를 상태·분야·난이도로 걸러 본다
export default function PracticeListPage() {
  const [status, setStatus] = useState(null)
  // 선택칸의 값. 빈 글자면 전체
  const [fieldId, setFieldId] = useState('')
  const [difficulty, setDifficulty] = useState('')

  const { data, isPending, isLoadingError, isRefetchError, refetch } = useAdminPracticeProblems()
  const problems =
    data?.filter(
      (problem) =>
        (!status || problem.status === status) &&
        (!fieldId || problem.fieldId === Number(fieldId)) &&
        (!difficulty || problem.difficulty === difficulty),
    ) ?? []

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight">연습 문제 관리</h1>
          <p className="mt-1.5 text-sm text-muted">AI가 만든 문제와 평가 기준을 검토해요.</p>
        </div>
        <PracticeGenerator />
      </div>

      <section className="rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-0.5 rounded-xl bg-canvas p-1">
            {TABS.map((tab) => (
              <button
                key={tab.label}
                type="button"
                aria-pressed={status === tab.status}
                onClick={() => setStatus(tab.status)}
                className={`cursor-pointer rounded-[9px] px-3.5 py-1.5 text-[13px] font-bold ${
                  status === tab.status ? 'bg-surface text-ink shadow-sm' : 'text-muted'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <FilterSelect label="분야" options={FIELD_OPTIONS} value={fieldId} onChange={setFieldId} />
            <FilterSelect label="난이도" options={DIFFICULTY_OPTIONS} value={difficulty} onChange={setDifficulty} />
          </div>
        </div>

        {isPending && <Message>불러오는 중이에요.</Message>}

        {(isLoadingError || isRefetchError) && (
          <Message>
            연습 문제 목록을 불러오지 못했어요.
            <Button variant="outline" onClick={() => refetch()}>
              다시 불러오기
            </Button>
          </Message>
        )}

        {data && problems.length === 0 && (
          <Message>{data.length === 0 ? '만든 연습 문제가 없어요.' : '조건에 맞는 문제가 없어요.'}</Message>
        )}

        {problems.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-[13.5px]">
              <thead className="border-b border-line bg-canvas text-[12.5px] text-muted">
                <tr>
                  <th className="px-3 py-2.5">제목</th>
                  <th className="px-3 py-2.5">분야</th>
                  <th className="px-3 py-2.5">난이도</th>
                  <th className="px-3 py-2.5">상태</th>
                  <th className="px-3 py-2.5">
                    <span className="sr-only">검토</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {problems.map((problem) => (
                  <tr key={problem.practiceProblemId} className="border-b border-line">
                    <td className="min-w-52 px-3 py-3 font-bold whitespace-normal">{problem.title}</td>
                    <td className="px-3 py-3">{problem.fieldName}</td>
                    <td className="px-3 py-3">{DIFFICULTY_LABEL[problem.difficulty]}</td>
                    <td className="px-3 py-3">
                      <PracticeStatusBadge status={problem.status} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Link
                        to={adminPracticeProblemPath(problem.practiceProblemId)}
                        aria-label={`${problem.title} 검토·수정`}
                        className="inline-flex min-h-9 items-center rounded-[10px] border border-line bg-surface px-3 text-[13px] font-bold"
                      >
                        검토·수정
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <NoticeBox className="mt-3.5">‘확인 필요’ 문제는 수정·승인 전까지 참여자에게 공개되지 않아요.</NoticeBox>
      </section>
    </>
  )
}
