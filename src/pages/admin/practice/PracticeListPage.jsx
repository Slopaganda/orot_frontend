import { useState } from 'react'
import { Link } from 'react-router-dom'
import AdminTabs from '../../../components/ui/AdminTabs.jsx'
import Badge from '../../../components/ui/Badge.jsx'
import FieldChip from '../../../components/ui/FieldChip.jsx'
import AdminHeading from '../../../components/ui/AdminHeading.jsx'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import NoticeBox from '../../../components/ui/NoticeBox.jsx'
import { adminPracticeProblemPath } from '../../../constants/paths.js'
import { DIFFICULTIES, DIFFICULTY_LABEL, PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useAdminPracticeProblems } from '../../../hooks/useAdmin.js'
import PracticeGenerator from './components/PracticeGenerator.jsx'
import PracticeStatusBadge from './components/PracticeStatusBadge.jsx'
import { DIFFICULTY_TONE } from './utils/difficultyTone.js'
import FilterSelect from '../../../components/ui/FilterSelect.jsx'

// 상태 탭. 전체는 status가 null
const TABS = [
  { value: null, label: '전체' },
  { value: 'PUBLISHED', label: '공개' },
  { value: 'NEEDS_CHECK', label: '확인 필요' },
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
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 목록이 길면 카드 안에서 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-120">
      <AdminHeading title="연습 문제 관리" description="AI가 만든 문제와 평가 기준을 검토해요.">
        <PracticeGenerator />
      </AdminHeading>

      <section className="flex min-h-0 flex-col rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5 lg:flex-1">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <AdminTabs tabs={TABS} value={status} onChange={setStatus} />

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
          <div className="min-h-0 overflow-auto scrollbar-card lg:flex-1">
            <table className="w-full whitespace-nowrap text-left text-[13.5px]">
              <thead className="sticky top-0 bg-canvas text-[12.5px] text-muted [&_th]:shadow-[inset_0_-1px_0_var(--color-line)]">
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
                    <td className="px-3 py-3">
                      <FieldChip name={problem.fieldName} />
                    </td>
                    <td className="px-3 py-3">
                      <Badge tone={DIFFICULTY_TONE[problem.difficulty]}>{DIFFICULTY_LABEL[problem.difficulty]}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <PracticeStatusBadge status={problem.status} />
                    </td>
                    <td className="px-3 py-3 text-right">
                      <Button
                        as={Link}
                        variant="outline"
                        size="sm"
                        to={adminPracticeProblemPath(problem.practiceProblemId)}
                        aria-label={`${problem.title} 검토·수정`}
                      >
                        검토·수정
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <NoticeBox className="mt-3.5 shrink-0">
          ‘확인 필요’ 문제는 수정·승인 전까지 참여자에게 공개되지 않아요.
        </NoticeBox>
      </section>
    </div>
  )
}
