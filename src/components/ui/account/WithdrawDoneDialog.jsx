import { PATH } from '../../../constants/paths.js'
import useAuthStore from '../../../stores/authStore.js'
import { getTokenSubject } from '../../../utils/jwt.js'
import Button from '../Button.jsx'
import ConfirmDialog from '../ConfirmDialog.jsx'

// 탈퇴 완료 창. 화면이 아니라 앱 전체에 하나 두어, 탈퇴 요청 중에 화면을 옮겨도 뜬다 (App.jsx)
export default function WithdrawDoneDialog() {
  const withdrawn = useAuthStore((state) => state.withdrawn)

  if (!withdrawn) return null

  // 탈퇴한 회원의 로그인만 정리한다. 그 사이 다른 계정으로 바뀌었으면 그 계정은 건드리지 않고 창만 닫는다
  const finish = () => {
    const { accessToken, clearAuth, clearWithdrawn } = useAuthStore.getState()
    const isWithdrawnLogin = !accessToken || getTokenSubject(accessToken) === withdrawn.subject

    if (!isWithdrawnLogin) {
      clearWithdrawn()
      return
    }

    // 화면을 새로 열어 이전 회원의 데이터까지 지운다
    clearAuth()
    window.location.replace(PATH.HOME)
  }

  return (
    <ConfirmDialog
      id="withdraw-done"
      title="탈퇴가 완료됐어요"
      description="그동안 이용해 주셔서 감사합니다."
      onCancel={finish}
      dismissible={false}
    >
      <Button onClick={finish}>확인</Button>
    </ConfirmDialog>
  )
}
