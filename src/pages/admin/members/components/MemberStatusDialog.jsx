import { useChangeMemberStatus } from '../../../../hooks/useAdmin.js'
import ReasonDialog from './ReasonDialog.jsx'

// 회원 활성화·비활성화 확인 창. 지금 상태의 반대로 바꾼다
export default function MemberStatusDialog({ member, onClose }) {
  const change = useChangeMemberStatus()
  const deactivate = member.status === 'ACTIVE'
  const verb = deactivate ? '비활성화' : '활성화'

  return (
    <ReasonDialog
      title={`회원 #${member.memberId} 계정을 ${verb}할까요?`}
      description={`${deactivate ? '로그인과 토큰 재발급이 차단돼요.' : '다시 로그인할 수 있게 돼요.'}\n사유와 일시가 기록돼요.`}
      confirmText={verb}
      isPending={change.isPending}
      error={change.error}
      onConfirm={(reason) =>
        change.mutate(
          { memberId: member.memberId, status: deactivate ? 'INACTIVE' : 'ACTIVE', reason },
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    />
  )
}
