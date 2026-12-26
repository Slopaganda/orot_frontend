import { useEffect, useState } from 'react'
import Badge from '../../../../components/ui/Badge.jsx'
import Button from '../../../../components/ui/Button.jsx'
import Message from '../../../../components/ui/Message.jsx'
import Pagination from '../../../../components/ui/Pagination.jsx'
import { useAdminMembers } from '../../../../hooks/useAdmin.js'
import { MEMBER_STATE, ROLE_LABEL } from '../utils/memberState.js'
import MemberStatusDialog from './MemberStatusDialog.jsx'
import { TABLE_HEAD, TABLE_SCROLL } from '../../utils/listLayout.js'

// 회원 목록. 검색어와 유형·상태로 걸러서 보여 준다 (빈 글자는 전체)
export default function MemberTable({ keyword, role, state, page, onPageChange }) {
  // 확인 창에 띄운 회원. 닫혀 있으면 null
  const [target, setTarget] = useState(null)
  const params = {
    role: role || undefined,
    status: state || undefined,
    keyword: keyword.trim() || undefined,
    page: page + 1,
    size: 20,
  }
  const { data, isPending, isPlaceholderData, isLoadingError, isRefetchError, refetch } = useAdminMembers(params)
  const members = data?.items ?? []
  const isFiltered = Boolean(params.role || params.status || params.keyword)

  // 상태를 바꿔 마지막 쪽이 비면 앞 쪽으로 돌아간다
  const lastPage = data && !isPlaceholderData ? Math.max(0, data.totalPages - 1) : null
  useEffect(() => {
    if (lastPage !== null && page > lastPage) onPageChange(lastPage)
  }, [lastPage, page, onPageChange])

  return (
    <>
      {isPending && <Message>불러오는 중이에요.</Message>}

      {(isLoadingError || isRefetchError) && (
        <Message>
          회원 목록을 불러오지 못했어요.
          <Button variant="outline" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        </Message>
      )}

      {data && members.length === 0 && (
        <Message>{isFiltered ? '조건에 맞는 회원이 없어요.' : '회원이 없어요.'}</Message>
      )}

      {members.length > 0 && (
        // 다른 쪽을 받으면 맨 위부터 보여 준다
        <div key={data.page} className={TABLE_SCROLL}>
          <table className="w-full whitespace-nowrap text-left text-[13.5px]">
            <thead className={TABLE_HEAD}>
              <tr>
                <th className="px-3 py-2.5">회원 ID</th>
                <th className="px-3 py-2.5">유형</th>
                <th className="px-3 py-2.5">계정 상태</th>
                <th className="px-3 py-2.5">가입일</th>
                <th className="px-3 py-2.5">
                  <span className="sr-only">상태 바꾸기</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => {
                const { label, tone } = MEMBER_STATE[member.status]
                const action = member.status === 'ACTIVE' ? '비활성화' : '활성화'

                return (
                  <tr key={member.memberId} className="border-b border-line">
                    <td className="px-3 py-3 font-bold tabular-nums">#{member.memberId}</td>
                    <td className="px-3 py-3">{ROLE_LABEL[member.role]}</td>
                    <td className="px-3 py-3">
                      <Badge tone={tone}>{label}</Badge>
                    </td>
                    <td className="px-3 py-3 tabular-nums">{member.createdAt.slice(5, 10)}</td>
                    <td className="h-15 px-3 py-3 text-right">
                      {/* 탈퇴한 계정은 관리자가 바꿀 수 없다 */}
                      {member.status !== 'INACTIVE' && (
                        <Button
                          variant={member.status === 'ACTIVE' ? 'dangerOutline' : 'outline'}
                          size="sm"
                          aria-label={`회원 #${member.memberId} ${action}`}
                          onClick={() => setTarget(member)}
                        >
                          {action}
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {data && <Pagination page={page} totalPages={data.totalPages} onChange={onPageChange} />}

      {target && <MemberStatusDialog member={target} onClose={() => setTarget(null)} />}
    </>
  )
}
