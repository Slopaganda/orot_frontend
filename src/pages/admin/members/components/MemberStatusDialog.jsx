import { useChangeMemberStatus } from '../../../../hooks/useAdmin.js'
import ReasonDialog from './ReasonDialog.jsx'

// 회원 활성화·비활성화 확인 창. 지금 상태의 반대로 바꾼다
export default function MemberStatusDialog({ member, onClose }) {
  const change = useChangeMemberStatus()
  const deactivate = member.status === 'ACTIVE'
  const verb = deactivate ? '비활성화' : '활성화'

  return (
    <ReasonDialog
      // 긴 이메일이 창 밖으로 넘치지 않게 아무 데서나 줄을 바꾼다
      title={<span className="wrap-anywhere">{`${member.email} 계정을 ${verb}할까요?`}</span>}
      description={`${deactivate ? '로그인과 토큰 재발급이 차단돼요.' : '다시 로그인할 수 있게 돼요.'}`}
      confirmText={verb}
      isPending={change.isPending}
      error={change.error}
      onConfirm={(reason) =>
        change.mutate(
          { memberId: member.memberId, status: deactivate ? 'SUSPENDED' : 'ACTIVE', reason },
          { onSuccess: onClose },
        )
      }
      onClose={onClose}
    />
  )
}
