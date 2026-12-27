import { MailCheck } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'

const CONTACT_TAGS = {
  NONE: { label: '이메일 요청 안 함', tone: 'neutral' },
  PROVIDED: {
    label: '이메일 받음',
    tone: 'plain',
    icon: MailCheck,
  },
  DENIED: { label: '비공개', tone: 'gray' },
}

// 답안의 이메일 상태 알약. 요청 전(NONE), 이메일 받음(PROVIDED), 비공개(DENIED)를 구분한다
export default function ContactTag({ status }) {
  const tag = CONTACT_TAGS[status]
  if (!tag) return null

  return (
    <Badge tone={tag.tone}>
      {tag.icon && <tag.icon aria-hidden="true" size={14} />}
      {tag.label}
    </Badge>
  )
}
