import { Mail } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import FilterSelect from '../../../../components/ui/FilterSelect.jsx'
import Input from '../../../../components/ui/Input.jsx'
import { EMPLOYMENT_TYPES } from '../../../../constants/headhunt.js'
import { PRACTICE_FIELDS } from '../../../../constants/practice.js'
import { useMyCompany } from '../../../../hooks/useCompany.js'
import { useSendOffer } from '../../../../hooks/useTalents.js'
import { errorCode } from '../../../../utils/apiError.js'
import { readOfferDraft, removeOfferDraft, saveOfferDraft } from '../../../../utils/offerDraft.js'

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

// 분야 서랍의 항목
const FIELD_OPTIONS = PRACTICE_FIELDS.map(({ id, name }) => ({ value: String(id), label: name }))

// 꼭 적어야 하는 칸들
const REQUIRED_FIELDS = [
  { name: 'positionName', label: '포지션 이름' },
  { name: 'location', label: '근무지' },
  { name: 'message', label: '메시지' },
]

// 아직 적지 않은 칸들. 빈칸만 적은 칸도 적지 않은 것으로 본다
const findMissing = (form) => REQUIRED_FIELDS.filter(({ name }) => !form[name].trim())

// 아무 칸도 적지 않았는지
const isBlank = (form) => findMissing(form).length === REQUIRED_FIELDS.length

// <dialog>를 모달창으로 띄우고, 사라질 때 닫는다. 바로 쓸 수 있게 첫 입력칸에 커서를 둔다
const openAsModal = (dialog) => {
  dialog.showModal()
  dialog.querySelector('input').focus()
  return () => dialog.close()
}

// 제안 보내기 창. 적던 내용을 잃지 않게 창 밖을 눌러도 닫히지 않고, 적는 대로 이 탭에 보관한다
export default function OfferFormDialog({ talent, onClose }) {
  // 구직자에게 보일 우리 기업 이름
  const { data: company } = useMyCompany()

  // 제안 보내기 요청
  const send = useSendOffer()

  // 빈 창의 값. 분야는 이 인재가 통과한 첫 분야로 시작한다
  const emptyForm = {
    positionName: '',
    fieldId: PRACTICE_FIELDS.find(({ name }) => name === talent.fieldNames[0])?.id ?? PRACTICE_FIELDS[0].id,
    employmentType: EMPLOYMENT_TYPES[0].value,
    location: '',
    message: '',
  }

  // 전에 쓰다 만 글. 없으면 null
  const [draft, setDraft] = useState(() => readOfferDraft(talent.userId))

  // 적은 내용. 쓰다 만 글이 있으면 이어서 쓴다
  const [form, setForm] = useState({ ...emptyForm, ...draft })

  // 쓰던 글이 있는데 닫으려 할 때 띄우는 확인 창이 열려 있는지
  const [isClosing, setIsClosing] = useState(false)

  // 칸 하나의 값을 바꾸고 보관한다. name은 form의 이름이다
  const changeValue = (name, value) => {
    const next = { ...form, [name]: value }
    setForm(next)
    if (isBlank(next)) removeOfferDraft(talent.userId)
    else saveOfferDraft(talent.userId, next)
  }

  // 입력칸에 적을 때. 칸의 name이 form의 이름과 같다
  const handleChange = (e) => changeValue(e.target.name, e.target.value)

  // 쓰다 만 글을 지우고 빈 창으로 되돌린다
  const handleReset = () => {
    removeOfferDraft(talent.userId)
    setDraft(null)
    setForm(emptyForm)
  }

  // 아직 적지 않은 칸들. 하나라도 있으면 보낼 수 없다
  const missing = findMissing(form)

  // 닫기. 쓰던 글이 있으면 먼저 묻는다
  const handleClose = () => (isBlank(form) ? onClose() : setIsClosing(true))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (missing.length > 0 || send.isPending) return
    send.mutate(
      {
        userId: talent.userId,
        positionName: form.positionName.trim(),
        fieldId: Number(form.fieldId),
        employmentType: form.employmentType,
        location: form.location.trim(),
        message: form.message.trim(),
      },
      { onSuccess: onClose },
    )
  }

  return (
    <>
      <dialog
        ref={openAsModal}
        aria-labelledby="offer-form-title"
        // Esc를 누르면 닫는다. 보내는 중이거나 쓰던 글이 있으면 바로 닫지 않는다
        onCancel={(e) => {
          if (!send.isPending && isBlank(form)) return
          e.preventDefault()
          if (!send.isPending) handleClose()
        }}
        // 창이 닫힌 뒤에 실행된다
        onClose={(e) => {
          if (e.currentTarget.open) return
          if (send.isPending) e.currentTarget.showModal()
          else onClose()
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-145 overflow-hidden rounded-[20px] border border-line bg-surface p-0 text-ink"
      >
        {/* 창이 낮으면 가운데 칸들만 스크롤해서, 제목과 보내기 버튼은 늘 보인다 */}
        <form onSubmit={handleSubmit} className="flex max-h-[calc(100dvh-3rem)] flex-col">
          <div className="flex-none px-5.5 pt-5.5 pb-4 sm:px-7 sm:pt-7">
            <h2
              id="offer-form-title"
              className="text-[22px] leading-snug font-extrabold tracking-[-0.035em] break-keep"
            >
              {talent.nickname}님에게 제안 보내기
            </h2>
            <p className="mt-1.5 text-sm leading-6 break-keep text-muted">
              기업 이름{company && <b className="text-ink">({company.companyName})</b>}과 아래 내용이 구직자에게 보여요.
            </p>
          </div>

          {/* 오른쪽은 스크롤 막대 자리(14px)만큼 덜 비워, 위아래 칸과 끝을 맞춘다 */}
          <div className="min-h-0 flex-1 overflow-y-scroll pt-1 pr-2 pb-4 pl-5.5 scrollbar-card sm:pr-3.5 sm:pl-7">
            {/* 쓰다 만 글을 불러왔을 때 */}
            {draft && (
              <p className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-canvas px-4 py-2 text-[13.5px] font-semibold break-keep text-label">
                전에 쓰던 글을 불러왔어요.
                <Button variant="text" size="sm" onClick={handleReset} className="flex-none">
                  새로 쓰기
                </Button>
              </p>
            )}

            {/* 짧은 칸 네 개. 좁은 화면에서는 한 줄에 하나씩 놓는다 */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="포지션 이름">
                <Input
                  name="positionName"
                  value={form.positionName}
                  onChange={handleChange}
                  maxLength={MAX_SHORT}
                  placeholder="예) 백엔드 개발자"
                />
              </Field>
              <Field as="div" label="분야">
                <FilterSelect
                  variant="field"
                  label="분야"
                  options={FIELD_OPTIONS}
                  value={String(form.fieldId)}
                  onChange={(value) => changeValue('fieldId', value)}
                />
              </Field>
              <Field as="div" label="고용 형태">
                <FilterSelect
                  variant="field"
                  label="고용 형태"
                  options={EMPLOYMENT_TYPES}
                  value={form.employmentType}
                  onChange={(value) => changeValue('employmentType', value)}
                />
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
          </div>

          {/* 보내지 못한 이유나 적지 않은 칸, 버튼. 늘 창 아래쪽에 보인다 */}
          <div className="flex-none border-t border-line px-5.5 pt-3.5 pb-5.5 sm:px-7 sm:pb-6">
            {send.isError && (
              <p role="alert" className="mb-3 text-[13px] font-semibold break-keep text-error-ink">
                {ERROR_MESSAGES[errorCode(send.error)] ?? '제안을 보내지 못했어요. 잠시 후 다시 시도해 주세요.'}
              </p>
            )}
            {missing.length > 0 && (
              <p className="mb-3 text-[13px] font-semibold break-keep text-muted">
                아직 적지 않은 칸: {missing.map(({ label }) => label).join(', ')}
              </p>
            )}
            <div className="grid grid-cols-[1fr_1.6fr] gap-2.5">
              <Button variant="outline" size="lg" onClick={handleClose} disabled={send.isPending}>
                취소
              </Button>
              <Button type="submit" size="lg" disabled={missing.length > 0 || send.isPending}>
                {send.isPending ? '보내는 중' : '제안 보내기'}
              </Button>
            </div>
          </div>
        </form>
      </dialog>

      {isClosing && (
        <ConfirmDialog
          id="offer-close-dialog"
          title="쓰던 제안이 있어요"
          description={'쓴 글은 이 탭에 임시 저장됐어요.\n탭을 닫기 전에 다시 열면 이어서 쓸 수 있어요.'}
          onCancel={() => setIsClosing(false)}
        >
          <Button onClick={onClose}>닫기</Button>
          <Button variant="text" onClick={() => setIsClosing(false)}>
            계속 쓰기
          </Button>
        </ConfirmDialog>
      )}
    </>
  )
}

// 이름이 붙은 입력칸 한 개. 서랍은 label로 감싸면 빈 곳을 눌러도 열리고 닫혀서 as="div"로 쓴다
function Field({ as: Tag = 'label', label, children }) {
  return (
    <Tag className="flex min-w-0 flex-col gap-1.5">
      <span className="text-sm font-bold">{label}</span>
      {children}
    </Tag>
  )
}
