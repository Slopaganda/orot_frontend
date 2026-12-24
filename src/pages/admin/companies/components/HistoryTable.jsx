import { toFullDateText } from '../../../../utils/date.js'
import { toBusinessNumberText } from '../../../corp/info/utils/businessNumber.js'
import StatusBadge from './StatusBadge.jsx'

// 승인·반려한 기업의 처리 이력 표
export default function HistoryTable({ companies }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[13.5px]">
        <thead className="border-b border-line bg-canvas text-[12.5px] whitespace-nowrap text-muted">
          <tr>
            <th className="px-3 py-2.5">기업명</th>
            <th className="px-3 py-2.5">사업자등록번호</th>
            <th className="px-3 py-2.5">결과</th>
            <th className="px-3 py-2.5">처리 관리자</th>
            <th className="px-3 py-2.5">처리 일시</th>
            <th className="px-3 py-2.5">사유</th>
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.companyId} className="border-b border-line">
              <td className="px-3 py-3 font-bold">{company.companyName}</td>
              <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                {toBusinessNumberText(company.businessNumber)}
              </td>
              <td className="px-3 py-3">
                <StatusBadge status={company.verificationStatus} />
              </td>
              <td className="px-3 py-3 whitespace-nowrap">{company.adminId ? `관리자 #${company.adminId}` : '-'}</td>
              <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                {toFullDateText(new Date(company.processedAt))}
              </td>
              <td className="min-w-40 px-3 py-3 whitespace-pre-wrap wrap-anywhere">{company.reason || '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
