import Button from '../../ui/Button.jsx'
import ConfirmDialog from '../../ui/ConfirmDialog.jsx'

export default function ChatNavigationConfirm({ chat }) {
  if (!chat.pendingNavigation) return null
  return (
    <ConfirmDialog
      id="chat-navigation-confirm"
      title="진행 중인 상담을 종료할까요?"
      description="아직 저장하지 못한 상담 내용은 사라져요. 계속하려면 현재 상담으로 돌아가 주세요."
      onCancel={chat.cancelNavigation}
    >
      <Button onClick={chat.cancelNavigation}>상담 유지하기</Button>
      <Button variant="outline" onClick={chat.confirmNavigation}>종료하고 이동하기</Button>
    </ConfirmDialog>
  )
}
