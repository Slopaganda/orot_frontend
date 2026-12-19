import { Building2, RotateCcw, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { useDeleteMyCompanyImage, useUpdateMyCompanyImage } from '../../../../hooks/useCompany.js'
import { toBusinessNumberText } from '../utils/businessNumber.js'
import { errorMessage } from '../../../../utils/apiError.js'
import { toImageUrl } from '../../../../utils/imageUrl.js'

// 올릴 수 있는 사진. 서버와 같은 조건이라 보내기 전에 먼저 확인한다
const IMAGE_NAME = /\.(jpe?g|png|webp)$/i

// 올릴 수 있는 최대 크기 10MB
const MAX_IMAGE_SIZE = 10 * 1024 * 1024

// 되돌리기 버튼과 올리기 버튼이 같이 쓰는 모양
const ICON_BUTTON =
  'flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-label disabled:opacity-40'

// 왼쪽의 기업 카드. 대표 이미지, 기업명, 사업자등록번호를 보여 준다
// - company: 내 기업 정보 응답. 여기서는 companyName, businessNumber, imageUrl, verificationStatus를 쓴다
export default function CompanyProfileCard({ company }) {
  const { companyName, businessNumber, imageUrl, verificationStatus } = company

  // 이미지 업로드 요청
  const upload = useUpdateMyCompanyImage()

  // 화면에 숨겨진 이미지 파일 선택칸
  const inputRef = useRef(null)

  // 업로드 요청 전에 걸러진 이유
  const [fileError, setFileError] = useState('')

  // 기본 이미지로 되돌리는 요청
  const remove = useDeleteMyCompanyImage()

  // 되돌릴지 묻는 확인 창을 띄웠는지
  const [asking, setAsking] = useState(false)

  // 심사 중인지. 심사 중에는 서버가 수정을 막는다
  const underReview = verificationStatus === 'PENDING'

  // 둘 중 하나라도 요청 중이거나 심사 중이면 버튼을 잠근다
  const isBusy = upload.isPending || remove.isPending || underReview

  // 파일을 고르면 확인한 뒤 바로 올린다
  const handleFile = (e) => {
    const file = e.target.files[0]

    // 비워야 같은 파일을 다시 골라도 동작한다
    e.target.value = ''

    // 선택창에서 취소하면 아무것도 하지 않는다
    if (!file) return

    // 선택창을 열어 둔 사이 심사 중이 되었으면 보내지 않는다
    if (underReview) return

    // 지난 실패 안내를 지운다
    upload.reset()
    remove.reset()

    // 형식이나 크기가 맞지 않으면 보내지 않는다
    if (!IMAGE_NAME.test(file.name)) return setFileError('jpg, png, webp 파일만 올릴 수 있어요.')
    if (file.size > MAX_IMAGE_SIZE) return setFileError('10MB 이하 파일만 올릴 수 있어요.')

    setFileError('')
    upload.mutate(file)
  }

  // 확인 창에서 '변경'을 누르면 사진을 지운다
  const handleRemove = () => {
    setAsking(false)

    // 확인 창을 열어 둔 사이 심사 중이 되었으면 보내지 않는다
    if (underReview) return

    // 지난 실패 안내를 지운다
    setFileError('')
    upload.reset()

    remove.mutate()
  }

  // 올리기나 지우기가 실패했으면 그 에러
  const failed = upload.error ?? remove.error

  // 걸러진 이유가 있으면 그것, 요청이 실패했으면 서버 문구(code가 있을 때만)나 기본 문구
  const errorText =
    fileError || (failed && errorMessage(failed, '대표 이미지를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.'))

  return (
    <aside className="grid grid-cols-[92px_minmax(0,1fr)] gap-x-3.5 overflow-hidden rounded-[22px] bg-surface px-3.5 pt-3.5 shadow-sm ring-1 ring-ink/5 md:grid-cols-[132px_minmax(0,1fr)] md:gap-x-5 md:px-4.5 md:pt-4.5 lg:sticky lg:top-28 lg:block lg:px-0 lg:pt-0 lg:text-center">
      {/* 대표 이미지. 없으면 건물 아이콘을 보여 준다 */}
      <div className="row-span-2 flex aspect-16/10 items-center justify-center self-center overflow-hidden rounded-xl bg-canvas text-muted lg:mx-5 lg:mt-5 lg:rounded-2xl">
        {imageUrl ? (
          <img src={toImageUrl(imageUrl)} alt={`${companyName} 대표 이미지`} className="h-full w-full object-cover" />
        ) : (
          <Building2 aria-hidden="true" size={40} strokeWidth={1.5} />
        )}
      </div>

      {/* 기업명, 사업자등록번호 */}
      <p className="self-end text-lg font-extrabold tracking-[-0.03em] md:text-xl lg:mt-4 lg:px-5">{companyName}</p>
      <p className="mt-1 self-start text-[12.5px] text-muted tabular-nums">사업자 {toBusinessNumberText(businessNumber)}</p>

      {/* 아래 줄: 지금 상태 글, 되돌리기 버튼, 올리기 버튼 */}
      <div className="col-span-2 -mx-3.5 mt-3.5 flex items-center justify-between border-t border-line px-3.5 py-2.5 text-[13.5px] font-bold md:-mx-4.5 md:mt-4.5 md:px-4.5 md:py-3 md:text-[14.5px] lg:mx-0 lg:mt-5 lg:px-5">
        {/* 요청 중이면 무엇을 하는 중인지 알려 준다 */}
        <span>{upload.isPending ? '올리는 중이에요' : remove.isPending ? '바꾸는 중이에요' : '대표 이미지 변경'}</span>
        {/* 화면에 안 보이는 파일 선택칸 */}
        <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleFile} className="hidden" />
        <div className="flex gap-2">
          {/* 등록한 사진이 있을 때만 기본 이미지로 되돌릴 수 있다 */}
          {imageUrl && (
            <button
              type="button"
              onClick={() => setAsking(true)}
              disabled={isBusy}
              aria-label="기본 이미지로 변경"
              title="기본 이미지로 변경"
              className={ICON_BUTTON}
            >
              <RotateCcw aria-hidden="true" size={18} />
            </button>
          )}
          {/* 누르면 숨겨 둔 파일 선택칸을 대신 눌러 준다 */}
          <button
            type="button"
            onClick={() => inputRef.current.click()}
            disabled={isBusy}
            aria-label="대표 이미지 올리기"
            title="대표 이미지 올리기"
            className={ICON_BUTTON}
          >
            <Upload aria-hidden="true" size={18} />
          </button>
        </div>
      </div>
      {/* 거른 이유나 실패 안내 */}
      {errorText && (
        <p role="alert" className="col-span-2 pb-3 text-[13px] font-semibold break-keep text-error lg:px-5">
          {errorText}
        </p>
      )}

      {/* 되돌리기 확인 창. createPortal: 카드가 숨겨져도 창은 보이게 화면 맨 바깥에 그린다 */}
      {asking &&
        createPortal(
          <ConfirmDialog
            id="reset-image-dialog"
            title="기본 이미지로 변경할까요?"
            description="등록한 대표 이미지는 삭제되고 기본 이미지가 보여요."
            onCancel={() => setAsking(false)}
          >
            <Button onClick={handleRemove}>변경</Button>
            <Button onClick={() => setAsking(false)} variant="text">
              취소
            </Button>
          </ConfirmDialog>,
          document.body,
        )}
    </aside>
  )
}
