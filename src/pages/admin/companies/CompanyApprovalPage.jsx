import { useState } from 'react'
import Button from '../../../components/ui/Button.jsx'
import Input from '../../../components/ui/Input.jsx'
import Message from '../../../components/ui/Message.jsx'
import { useAdminCompanies } from '../../../hooks/useAdmin.js'
import CompanyDetail from './components/CompanyDetail.jsx'
import HistoryTable from './components/HistoryTable.jsx'
import PendingList from './components/PendingList.jsx'
import ProcessDialog from './components/ProcessDialog.jsx'

// 인증 상태 탭
const TABS = [
  { status: 'PENDING', label: '심사 중' },
  { status: 'APPROVED', label: '승인' },
  { status: 'REJECTED', label: '반려' },
]

// 기업명이나 사업자등록번호(하이픈은 있어도 없어도 된다)에 검색어가 들어 있는지
function matches(company, keyword) {
  const word = keyword.trim().toLowerCase()
  const digits = word.replaceAll('-', '')

  return company.companyName.toLowerCase().includes(word) || (digits !== '' && company.businessNumber.includes(digits))
}

// 기업 승인 (ADMIN-001). 심사 중 탭은 목록과 상세, 나머지 탭은 처리 이력을 보여 준다
export default function CompanyApprovalPage() {
  const [status, setStatus] = useState('PENDING')
  const [keyword, setKeyword] = useState('')
  const [selectedId, setSelectedId] = useState(null)

  // 열려 있는 확인 창. { company, status } 모양이고, 닫혀 있으면 null
  const [dialog, setDialog] = useState(null)

  const { data, isPending, isLoadingError, isRefetchError, refetch } = useAdminCompanies(status)
  const companies = data?.filter((company) => matches(company, keyword)) ?? []

  // 고른 기업이 목록에서 사라졌으면 첫 번째 기업을 보여준다
  const selected = companies.find((company) => company.companyId === selectedId) ?? companies[0]
  const showDetail = status === 'PENDING' && selected

  // 상세가 있으면 넓은 화면에서 목록과 상세를 나란히 놓는다
  const columns = showDetail ? 'lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_420px]' : ''

  return (
    <>
      <h1 className="text-[28px] font-extrabold tracking-tight">기업 승인</h1>
      <p className="mt-1.5 mb-5 text-sm text-muted">인증을 신청한 기업을 확인하고 승인하거나 반려해요.</p>

      <div className={`grid items-start gap-5 ${columns}`}>
        <section className="min-w-0 rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5">
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-0.5 rounded-xl bg-canvas p-1">
              {TABS.map((tab) => (
                <button
                  key={tab.status}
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
            <Input
              type="search"
              aria-label="기업명 또는 사업자등록번호 검색"
              placeholder="기업명·사업자번호 검색"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="max-w-60"
            />
          </div>

          {isPending && <Message>불러오는 중이에요.</Message>}

          {(isLoadingError || isRefetchError) && (
            <Message>
              기업 목록을 불러오지 못했어요.
              <Button variant="outline" onClick={() => refetch()}>
                다시 시도
              </Button>
            </Message>
          )}

          {data && companies.length === 0 && (
            <Message>{data.length === 0 ? '해당하는 기업이 없어요.' : '검색 결과가 없어요.'}</Message>
          )}

          {companies.length > 0 &&
            (status === 'PENDING' ? (
              <PendingList companies={companies} selectedId={selected.companyId} onSelect={setSelectedId} />
            ) : (
              <HistoryTable companies={companies} />
            ))}
        </section>
        {showDetail && (
          <CompanyDetail company={selected} onProcess={(next) => setDialog({ company: selected, status: next })} />
        )}
      </div>
      {/* 목록이 바뀌어도 창이 사라지지 않게 목록 밖에 둔다 */}
      {dialog && <ProcessDialog company={dialog.company} status={dialog.status} onClose={() => setDialog(null)} />}
    </>
  )
}
