import { useState } from 'react'
import { MailCheck } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import Button from '../../../../components/ui/Button.jsx'
import ContactRequestDialog from './ContactRequestDialog.jsx'

// 선택한 답안의 연락처 영역. 익명 번호와 같은 줄 오른쪽 끝에 놓인다
// 이메일은 요청해서 받은 뒤(PROVIDED)에만 보인다
export default function ContactBox({ problemId, answer, contact }) {
  const [open, setOpen] = useState(false)

  if (contact.status === 'PROVIDED') {
    return <ProvidedEmail email={contact.email} />
  }

  if (contact.status === 'DENIED') {
    return (
      <Badge title="이 참여자는 이메일 제공에 동의하지 않았어요" className="bg-gray-bg text-gray-ink">
        이메일 비공개
      </Badge>
    )
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        이메일 요청
      </Button>
      {open && (
        <ContactRequestDialog
          problemId={problemId}
          submissionId={answer.submissionId}
          anonymousNo={answer.anonymousNo}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}

function ProvidedEmail({ email }) {
  const [copyResult, setCopyResult] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopyResult('복사했어요')
    } catch {
      setCopyResult('복사하지 못했어요. 직접 선택해 주세요')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5 text-sm font-bold text-ink">
      <MailCheck aria-hidden="true" size={16} className="flex-none text-gray-ink" />
      <span className="break-all select-all">{email}</span>
      <Button variant="outline" size="sm" onClick={copy}>
        복사
      </Button>
      <span role="status" className="text-[12.5px] font-normal text-muted">
        {copyResult}
      </span>
    </div>
  )
}
