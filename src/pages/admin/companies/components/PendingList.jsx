import { toShortDateText } from '../../../../utils/date.js'
import { toBusinessNumberText } from '../../../corp/info/utils/businessNumber.js'
import StatusBadge from './StatusBadge.jsx'
import { TABLE_HEAD, TABLE_SCROLL } from '../../utils/listLayout.js'

// 심사 중인 기업 표. 행을 누르면 오른쪽에 상세가 보인다
export default function PendingList({ companies, selectedId, onSelect }) {
  return (
    <div className={TABLE_SCROLL}>
      <table className="w-full whitespace-nowrap text-left text-[13.5px]">
        <thead className={TABLE_HEAD}>
          <tr>
            <th className="px-3 py-2.5">기업명</th>
            <th className="px-3 py-2.5">사업자등록번호</th>
            <th className="px-3 py-2.5">가입 이메일</th>
            <th className="px-3 py-2.5">신청 일시</th>
            <th className="px-3 py-2.5">상태</th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => {
            const isSelected = company.companyId === selectedId

            return (
              <tr
                key={company.companyId}
                onClick={() => onSelect(company.companyId)}
                className={`cursor-pointer border-b border-line ${isSelected ? 'bg-point-light' : ''}`}
              >
                <td className="px-3 py-3">
                  {/* 키보드로도 고를 수 있게 기업명은 버튼으로 둠 */}
                  <button type="button" aria-pressed={isSelected} className="cursor-pointer font-bold">
                    {company.companyName}
                  </button>
                </td>
                <td className="px-3 py-3 tabular-nums">{toBusinessNumberText(company.businessNumber)}</td>
                <td className="px-3 py-3">{company.email}</td>
                <td className="px-3 py-3 tabular-nums">{toShortDateText(new Date(company.requestedAt))}</td>
                <td className="px-3 py-3">
                  <StatusBadge status={company.verificationStatus} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
