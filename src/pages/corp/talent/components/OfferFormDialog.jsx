import { Mail } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import Input from '../../../../components/ui/Input.jsx'
import { EMPLOYMENT_TYPES } from '../../../../constants/headhunt.js'
import { PRACTICE_FIELDS } from '../../../../constants/practice.js'
import { useMyCompany } from '../../../../hooks/useCompany.js'
import { useSendOffer } from '../../../../hooks/useTalents.js'
import { errorCode } from '../../../../utils/apiError.js'

// 글자 수 제한. 백엔드와 같은 값이다
const MAX_SHORT = 50
const MAX_MESSAGE = 500

// 보내지 못한 이유별 문구
const ERROR_MESSAGES = {
  INVALID_INPUT: '적은 내용을 다시 확인해 주세요.',
  FIELD_NOT_FOUND: '분야를 다시 골라 주세요.',
  HEADHUNT_COMPANY_NOT_APPROVED: '승인된 기업만 제안을 보낼 수 있어요. 기업 관리에서 인증 상태를 확인해 주세요.',
  TALENT_NOT_FOUND: '구직자가 제안 받기를 꺼서 보낼 수 없어요.',
}

// 고르는 칸의 색. Input의 읽기 전용 모양(회색)이 select에도 걸려서 입력칸과 같은 색으로 되돌린다
const SELECT_STYLE = 'read-only:bg-surface! read-only:text-ink!'

// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다
const openAsModal = (dialog) => {
  dialog.showModal()
  return () => dialog.close()
}

// 제안 보내기 창. 적던 내용을 잃지 않게 창 밖을 눌러도 닫히지 않는다
export default function OfferFormDialog({ talent, onClose }) {
  // 구직자에게 보일 우리 기업 이름
  const { data: company } = useMyCompany()

  // 제안 보내기 요청
  const send = useSendOffer()

  // 적은 내용. 분야는 이 인재가 통과한 첫 분야로 시작한다
  const [form, setForm] = useState({
    positionName: '',
    fieldId: PRACTICE_FIELDS.find(({ name }) => name === talent.fieldNames[0])?.id ?? PRACTICE_FIELDS[0].id,
    employmentType: EMPLOYMENT_TYPES[0].value,
    location: '',
    message: '',
  })

  // 칸 하나의 값을 바꾼다. 칸의 name이 form의 이름과 같다
  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  // 앞뒤 빈칸을 뺀 값. 빈칸만 적은 칸은 비어 있는 것으로 본다
  const positionName = form.positionName.trim()
  const location = form.location.trim()
  const message = form.message.trim()
  const isFilled = Boolean(positionName && location && message)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isFilled || send.isPending) return
    send.mutate(
      {
        userId: talent.userId,
        positionName,
        fieldId: Number(form.fieldId),
        employmentType: form.employmentType,
        location,
        message,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <dialog
      ref={openAsModal}
      aria-labelledby="offer-form-title"
      // 보내는 중에는 Esc로 닫지 않는다
      onCancel={(e) => send.isPending && e.preventDefault()}
      // 창이 닫힌 뒤에 실행된다
      onClose={(e) => {
        if (e.currentTarget.open) return
        if (send.isPending) e.currentTarget.showModal()
        else onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-145 rounded-[20px] border border-line bg-surface p-0 text-ink"
    >
      <form onSubmit={handleSubmit} className="p-5.5 sm:p-7">
        <h2 id="offer-form-title" className="text-[22px] leading-snug font-extrabold tracking-[-0.035em] break-keep">
          {talent.nickname}님에게 제안 보내기
        </h2>
        <p className="mt-1.5 text-sm leading-6 break-keep text-muted">
          기업 이름{company && <b className="text-ink">({company.companyName})</b>}과 아래 내용이 구직자에게 보여요.
        </p>

        {/* 짧은 칸 네 개. 좁은 화면에서는 한 줄에 하나씩 놓는다 */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="포지션 이름">
            <Input
              name="positionName"
              value={form.positionName}
              onChange={handleChange}
              maxLength={MAX_SHORT}
              placeholder="예) 백엔드 개발자"
            />
          </Field>
          <Field label="분야">
            <Input as="select" className={SELECT_STYLE} name="fieldId" value={form.fieldId} onChange={handleChange}>
              {PRACTICE_FIELDS.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Input>
          </Field>
          <Field label="고용 형태">
            <Input
              as="select"
              className={SELECT_STYLE}
              name="employmentType"
              value={form.employmentType}
              onChange={handleChange}
            >
              {EMPLOYMENT_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Input>
          </Field>
          <Field label="근무지">
            <Input
              name="location"
              value={form.location}
              onChange={handleChange}
              maxLength={MAX_SHORT}
              placeholder="예) 서울 성동구"
            />
          </Field>
        </div>

        {/* 메시지와 글자 수 */}
        <div className="mt-4">
          <Field label="메시지">
            <Input
              as="textarea"
              name="message"
              rows={6}
              value={form.message}
              onChange={handleChange}
              maxLength={MAX_MESSAGE}
              placeholder="어떤 풀이가 좋았는지, 어떤 일을 함께 할지 적어 주세요"
              className="block resize-y py-3 leading-6"
            />
          </Field>
          <p className="mt-1.5 text-right text-[13px] text-muted tabular-nums">
            {form.message.length} / {MAX_MESSAGE}자
          </p>
        </div>

        <p className="mt-2.5 flex items-center gap-2.5 rounded-xl bg-canvas px-4 py-3 text-[13.5px] leading-5.5 break-keep text-label">
          <Mail aria-hidden="true" size={17} className="flex-none" />
          구직자는 7일 안에 답할 수 있어요. 수락하면 이메일을 볼 수 있어요.
        </p>

        {send.isError && (
          <p role="alert" className="mt-3 text-[13px] font-semibold break-keep text-error-ink">
            {ERROR_MESSAGES[errorCode(send.error)] ?? '제안을 보내지 못했어요. 잠시 후 다시 시도해 주세요.'}
          </p>
        )}

        <div className="mt-5 grid grid-cols-[1fr_1.6fr] gap-2.5">
          <Button variant="outline" size="lg" onClick={onClose} disabled={send.isPending}>
            취소
          </Button>
          <Button type="submit" size="lg" disabled={!isFilled || send.isPending}>
            {send.isPending ? '보내는 중' : '제안 보내기'}
          </Button>
        </div>
      </form>
    </dialog>
  )
}

// 이름이 붙은 입력칸 한 개
function Field({ label, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-bold">{label}</span>
      {children}
    </label>
  )
}
