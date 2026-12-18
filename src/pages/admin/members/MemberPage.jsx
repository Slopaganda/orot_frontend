import { useState } from 'react'
import FilterSelect from '../../../components/ui/FilterSelect.jsx'
import Input from '../../../components/ui/Input.jsx'
import MemberTable from './components/MemberTable.jsx'
import ProblemTable from './components/ProblemTable.jsx'
import { MEMBER_STATE, ROLE_LABEL } from './utils/memberState.js'
import { PROBLEM_STATUS } from './utils/problemStatus.js'

const TABS = [
  { id: 'members', label: '회원' },
  { id: 'problems', label: '문제' },
]

// 드롭다운 항목. 빈 글자는 전체
const toOptions = (allLabel, labels) => [
  { value: '', label: allLabel },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
]
const ROLE_OPTIONS = toOptions('전체 유형', ROLE_LABEL)
const MEMBER_STATE_OPTIONS = toOptions(
  '전체 상태',
  Object.fromEntries(Object.entries(MEMBER_STATE).map(([value, { label }]) => [value, label])),
)
const PROBLEM_STATE_OPTIONS = toOptions(
  '전체 상태',
  Object.fromEntries(Object.entries(PROBLEM_STATUS).map(([value, { label }]) => [value, label])),
)

// 탭마다 다른 검색칸 글
const SEARCH_LABEL = { members: '회원 ID 검색', problems: '문제 ID·기업명 검색' }

// 회원·문제 관리 (ADMIN-004)
export default function MemberPage() {
  const [tab, setTab] = useState('members')
  const [keyword, setKeyword] = useState('')
  const [role, setRole] = useState('')
  const [state, setState] = useState('')

  // 탭마다 상태 항목이 달라서 바꿀 때 검색어와 선택값을 비운다
  const changeTab = (id) => {
    setTab(id)
    setKeyword('')
    setRole('')
    setState('')
  }

  return (
    <>
      <h1 className="text-[28px] font-extrabold tracking-tight">회원·문제 관리</h1>
      <p className="mt-1.5 mb-5 text-sm text-muted">계정 상태와 문제 공개 여부를 관리해요.</p>

      <section className="rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-0.5 rounded-xl bg-canvas p-1">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => changeTab(id)}
                className={`cursor-pointer rounded-[9px] px-3.5 py-1.5 text-[13px] font-bold ${
                  tab === id ? 'bg-surface text-ink shadow-sm' : 'text-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <Input
                type="search"
                aria-label={SEARCH_LABEL[tab]}
                placeholder={SEARCH_LABEL[tab]}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            {tab === 'members' && <FilterSelect label="유형" options={ROLE_OPTIONS} value={role} onChange={setRole} />}
            <FilterSelect
              label="상태"
              options={tab === 'members' ? MEMBER_STATE_OPTIONS : PROBLEM_STATE_OPTIONS}
              value={state}
              onChange={setState}
            />
          </div>
        </div>

        {tab === 'members' ? (
          <MemberTable keyword={keyword} role={role} state={state} />
        ) : (
          <ProblemTable keyword={keyword} state={state} />
        )}
      </section>
    </>
  )
}
