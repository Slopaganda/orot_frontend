import { Lock } from 'lucide-react'
import AccountCard from './AccountCard.jsx'

// 읽기만 하는 값 한 줄. 이름 아래에 값이 놓이고, 오른쪽의 자물쇠로 고칠 수 없다는 것을 알려 준다
// - label: 값의 이름
// - children: 값
function ReadOnlyField({ label, children }) {
  return (
    <div className="not-first:mt-3.5">
      <span className="mb-2 block text-sm font-bold text-muted">{label}</span>
      <div className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-field bg-surface px-4.5 text-[15px] font-semibold tabular-nums">
        <span className="break-all">{children}</span>
        {/* 자물쇠: 고칠 수 없다는 표시. 글로도 알려 준다 */}
        <Lock aria-hidden="true" size={16} className="flex-none text-muted" />
        <span className="sr-only">(수정할 수 없어요)</span>
      </div>
    </div>
  )
}

// '가입 정보' 칸. 가입할 때 정한 이메일과 가입 일시라서 보기만 하고 고칠 수 없다
// - email: 내 이메일
// - joinedText: 가입 일시를 보여 줄 글자('2026.09.14 (월) 10:22'). 읽을 수 없으면 빈 글자라 그 줄은 그리지 않는다
export default function AccountInfoCard({ email, joinedText }) {
  return (
    <AccountCard title="가입 정보">
      <ReadOnlyField label="이메일">{email}</ReadOnlyField>
      {joinedText && <ReadOnlyField label="가입 일시">{joinedText}</ReadOnlyField>}
    </AccountCard>
  )
}
