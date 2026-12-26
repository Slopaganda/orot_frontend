import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import Input from '../../../../components/ui/Input.jsx'

// 평가 기준 한 항목. 선택 항목은 [+ 추가]로 펼치고 [삭제]로 접는다. 접힌 항목은 항상 비어 있어 평가에 쓰이지 않는다
export default function CriteriaField({ section, value, onChange, readOnly }) {
  const { key, title, description, placeholder, optional = false } = section
  const id = `problem-criteria-${key}`
  const inputRef = useRef(null)

  const [open, setOpen] = useState(!optional || value !== '')
  const [confirming, setConfirming] = useState(false)

  const add = () => {
    flushSync(() => setOpen(true))
    inputRef.current?.focus()
  }

  const remove = () => {
    onChange('')
    setConfirming(false)
    setOpen(false)
  }

  return (
    <div className="rounded-2xl border border-line px-5 py-4">
      <FieldLabel
        id={open ? id : undefined}
        title={title}
        text={optional ? '선택' : '필수'}
        tone={optional ? 'gray' : 'orange'}
        right={
          optional && (
            <Button
              variant={open ? 'text' : 'outline'}
              size="sm"
              aria-label={`${title} ${open ? '삭제' : '추가'}`}
              disabled={readOnly}
              onClick={() => {
                if (!open) add()
                else if (value.trim()) setConfirming(true)
                else remove()
              }}
            >
              {open ? '삭제' : '+ 추가'}
            </Button>
          )
        }
      />
      <p id={`${id}-description`} className="-mt-1 break-keep text-[13px] text-muted">
        {description}
      </p>

      {open && (
        <Input
          as="textarea"
          ref={inputRef}
          id={id}
          rows={3}
          aria-describedby={`${id}-description`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={readOnly}
          placeholder={placeholder}
          className="mt-3 block resize-y py-3 leading-6"
        />
      )}

      {confirming && (
        <ConfirmDialog
          id={`${id}-delete`}
          title="이 기준을 삭제할까요?"
          description={`'${title}'에 쓴 내용이 지워져요.`}
          onCancel={() => setConfirming(false)}
        >
          <Button variant="danger" onClick={remove}>
            삭제
          </Button>
          <Button variant="text" onClick={() => setConfirming(false)}>
            계속 작성하기
          </Button>
        </ConfirmDialog>
      )}
    </div>
  )
}
