import { ImageIcon } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { toImageUrl } from '../../../../utils/imageUrl.js'

// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다
const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 문제 상세의 출제 기업 정보 창. 확인 창처럼 뒤를 어둡게 하고, 바깥을 누르거나 Esc를 누르면 닫힌다
export default function ProblemCompanyDialog({ company, onClose }) {
  const { companyName, industry, introduction, imageUrl } = company

  return (
    <dialog
      ref={openAsModal}
      aria-labelledby="company-dialog-title"
      // 창이 닫힌 뒤에 실행된다(Esc 포함)
      onClose={(e) => !e.currentTarget.open && onClose()}
      // 창 밖의 어두운 곳을 누르면 닫는다
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-[440px] overflow-hidden rounded-[20px] border border-line bg-surface p-0 text-ink"
    >
      {/* 위: 기업 사진. 없으면 사진 아이콘을 보여 준다 */}
      <div
        role="img"
        aria-label={`${companyName} 대표 이미지`}
        className="relative flex h-44 items-center justify-center bg-line text-muted"
      >
        {imageUrl ? (
          <img src={toImageUrl(imageUrl)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <ImageIcon size={32} strokeWidth={1.5} aria-hidden="true" />
        )}
      </div>

      {/* 아래: 이름, 업종, 소개. 업종과 소개는 없을 수 있다 */}
      <div className="p-6">
        <p className="text-[12.5px] font-bold text-muted">출제 기업</p>
        <h2 id="company-dialog-title" className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <b className="text-lg font-extrabold tracking-tight">{companyName}</b>
          {industry && <span className="text-[13px] font-bold text-label">{industry}</span>}
        </h2>
        {introduction && (
          <p className="mt-3 whitespace-pre-line break-keep text-sm leading-6 text-muted">{introduction}</p>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <Button size="md" onClick={onClose}>
            닫기
          </Button>
        </div>
      </div>
    </dialog>
  )
}
