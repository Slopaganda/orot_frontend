import { useState } from 'react'
import AdminTabs from '../../../components/ui/AdminTabs.jsx'
import AdminHeading from '../../../components/ui/AdminHeading.jsx'
import FilterSelect from '../../../components/ui/FilterSelect.jsx'
import Input from '../../../components/ui/Input.jsx'
import MemberTable from './components/MemberTable.jsx'
import ProblemTable from './components/ProblemTable.jsx'
import useDebouncedValue from './hooks/useDebouncedValue.js'
import { MEMBER_STATE, ROLE_LABEL } from './utils/memberState.js'
import { PROBLEM_STATUS } from './utils/problemStatus.js'
import { LIST_CARD, PAGE_FRAME } from '../utils/listLayout.js'

const TABS = [
  { value: 'members', label: '회원' },
  { value: 'problems', label: '문제' },
]

// 드롭다운 항목. 빈 글자는 전체. 회원은 상태를 고르지 않으면 서버가 탈퇴 계정을 빼므로 '활성·비활성'이라고 적는다
const toOptions = (allLabel, labels) => [
  { value: '', label: allLabel },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
]
const ROLE_OPTIONS = toOptions('전체 유형', ROLE_LABEL)
const MEMBER_STATE_OPTIONS = toOptions(
  '활성·비활성',
  Object.fromEntries(Object.entries(MEMBER_STATE).map(([value, { label }]) => [value, label])),
)
const PROBLEM_STATE_OPTIONS = toOptions(
  '전체 상태',
  Object.fromEntries(Object.entries(PROBLEM_STATUS).map(([value, { label }]) => [value, label])),
)

// 탭마다 다른 검색어 최대 길이 (서버 제한)
const SEARCH_MAX_LENGTH = { members: 100, problems: 50 }

// 탭마다 다른 검색칸 글
const SEARCH_LABEL = { members: '이메일·회원 ID 검색', problems: '문제 ID·기업명 검색' }

// 회원·문제 관리 (ADMIN-004)
export default function MemberPage() {
  const [tab, setTab] = useState('members')
  const [keyword, setKeyword] = useState('')
  const [role, setRole] = useState('')
  const [state, setState] = useState('')
  // 화면의 페이지 번호는 0부터 센다
  const [page, setPage] = useState(0)

  // 입력이 잠깐 멈춘 뒤에 검색한다. 검색어를 비우면 바로 반영한다
  const debouncedKeyword = useDebouncedValue(keyword)
  const searchWord = keyword ? debouncedKeyword : ''

  // 검색 조건을 바꾸면 첫 쪽부터 다시 본다
  const changeFilter = (setter) => (value) => {
    setter(value)
    setPage(0)
  }

  // 탭마다 상태 항목이 달라서 바꿀 때 검색어와 선택값을 비운다
  const changeTab = (id) => {
    setTab(id)
    setKeyword('')
    setRole('')
    setState('')
    setPage(0)
  }

  return (
    <div className={PAGE_FRAME}>
      <AdminHeading title="회원·문제 관리" description="계정 상태와 문제 공개 여부를 관리해요." />

      <section className={LIST_CARD}>
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
          <AdminTabs tabs={TABS} value={tab} onChange={changeTab} />

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-56">
              <Input
                type="search"
                aria-label={SEARCH_LABEL[tab]}
                placeholder={SEARCH_LABEL[tab]}
                maxLength={SEARCH_MAX_LENGTH[tab]}
                value={keyword}
                onChange={(e) => changeFilter(setKeyword)(e.target.value)}
              />
            </div>
            {tab === 'members' && (
              <FilterSelect label="유형" options={ROLE_OPTIONS} value={role} onChange={changeFilter(setRole)} />
            )}
            <FilterSelect
              label="상태"
              options={tab === 'members' ? MEMBER_STATE_OPTIONS : PROBLEM_STATE_OPTIONS}
              value={state}
              onChange={changeFilter(setState)}
            />
          </div>
        </div>

        {tab === 'members' ? (
          <MemberTable keyword={searchWord} role={role} state={state} page={page} onPageChange={setPage} />
        ) : (
          <ProblemTable keyword={searchWord} state={state} page={page} onPageChange={setPage} />
        )}
      </section>
    </div>
  )
}
