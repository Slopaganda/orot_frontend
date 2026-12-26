import { MailCheck } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'

const CONTACT_TAGS = {
  PROVIDED: {
    label: '이메일 받음',
    tone: 'plain',
    icon: MailCheck,
  },
  DENIED: { label: '비공개', tone: 'gray' },
}

// 답안의 이메일 상태 알약. 아직 요청하지 않았으면(NONE) 아무것도 그리지 않는다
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
