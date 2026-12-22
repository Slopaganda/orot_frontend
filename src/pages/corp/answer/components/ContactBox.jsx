import { useState } from 'react'
import { Mail } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import Button from '../../../../components/ui/Button.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import ContactRequestDialog from './ContactRequestDialog.jsx'

// 선택한 답안의 연락처 영역. 이메일은 요청해서 받은 뒤(PROVIDED)에만 보인다
export default function ContactBox({ problemId, answer, contact }) {
  const [open, setOpen] = useState(false)

  if (contact.status === 'PROVIDED') {
    return (
      <div className="mt-4">
        <Badge className="bg-green-bg text-green-ink">이메일 받음</Badge>
        <NoticeBox tone="green" size="lg" icon={Mail} className="mt-2">
          <ProvidedEmail email={contact.email} />
        </NoticeBox>
      </div>
    )
  }

  if (contact.status === 'DENIED') {
    return (
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Badge className="bg-gray-bg text-gray-ink">이메일 비공개</Badge>
        <p className="text-[13.5px] text-muted">이 참여자는 이메일 제공에 동의하지 않았어요</p>
      </div>
    )
  }

  return (
    <div className="mt-4">
      <Button onClick={() => setOpen(true)}>이메일 요청</Button>
      {open && (
        <ContactRequestDialog
          problemId={problemId}
          submissionId={answer.submissionId}
          anonymousNo={answer.anonymousNo}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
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
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="break-all select-all">{email}</span>
      <Button variant="outline" size="sm" onClick={copy}>
        복사
      </Button>
      <span role="status" className="text-[12.5px]">
        {copyResult}
      </span>
    </div>
  )
}
