import { Building2, Upload } from 'lucide-react'
import { toBusinessNumberText } from '../utils/businessNumber.js'
import { toImageUrl } from '../../../../utils/imageUrl.js'

// 왼쪽의 기업 카드. 대표 이미지, 기업명, 사업자등록번호를 보여 준다
// PC는 위에서 아래로, 태블릿·모바일은 이미지를 작게 왼쪽에 두고 이름을 그 옆에 놓는다
// - company: 내 기업 정보 응답. 여기서는 companyName, businessNumber, imageUrl을 쓴다
export default function CompanyProfileCard({ company }) {
  const { companyName, businessNumber, imageUrl } = company

  return (
    <aside className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3.5 overflow-hidden rounded-[22px] bg-surface px-3.5 pt-3.5 shadow-sm ring-1 ring-ink/5 md:grid-cols-[132px_minmax(0,1fr)] md:gap-x-5 md:px-4.5 md:pt-4.5 lg:sticky lg:top-28 lg:block lg:px-0 lg:pt-0 lg:text-center">
      <div className="row-span-2 flex aspect-16/10 items-center justify-center self-center overflow-hidden rounded-xl bg-canvas text-muted lg:mx-5 lg:mt-5 lg:rounded-2xl">
        {imageUrl ? (
          <img src={toImageUrl(imageUrl)} alt={`${companyName} 대표 이미지`} className="h-full w-full object-cover" />
        ) : (
          <Building2 aria-hidden="true" size={40} strokeWidth={1.5} />
        )}
      </div>

      <p className="self-end text-lg font-extrabold tracking-[-0.03em] md:text-xl lg:mt-4 lg:px-5">{companyName}</p>
      <p className="mt-1 self-start text-[12.5px] text-muted tabular-nums">사업자 {toBusinessNumberText(businessNumber)}</p>

      <div className="col-span-2 -mx-3.5 mt-3.5 flex items-center justify-between border-t border-line px-3.5 py-2.5 text-[13.5px] font-bold md:-mx-4.5 md:mt-4.5 md:px-4.5 md:py-3 md:text-[14.5px] lg:mx-0 lg:mt-5 lg:px-5">
        <span>대표 이미지 변경</span>
        {/* 이미지 올리기 API가 생기기 전까지 누를 수 없다 */}
        <button
          type="button"
          disabled
          aria-label="대표 이미지 올리기"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-label disabled:opacity-40"
        >
          <Upload aria-hidden="true" size={18} />
        </button>
      </div>
    </aside>
  )
}
