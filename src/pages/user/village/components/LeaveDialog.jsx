import { Link } from 'react-router-dom'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { PATH } from '../../../../constants/paths.js'
import { DARK_BUTTON, LIGHT_BUTTON } from '../utils/villageStyle.js'

// 꾸민 것을 저장하지 않고 나가려고 할 때 묻는 확인 창. onCancel은 창만 닫고 계속 꾸미게 한다
// 나가면 useBackGuard가 넣어 둔 방문 기록을 메인으로 바꿔서 마을 기록이 두 번 남지 않게 한다
export default function LeaveDialog({ onCancel }) {
  return (
    <ConfirmDialog
      id="leave-dialog"
      title="저장하지 않고 나갈까요?"
      description={"지금 나가면 이번에 꾸민 것이 사라져요.\n저장하려면 '다 꾸몄어요'를 눌러 주세요."}
      onCancel={onCancel}
    >
      <button type="button" onClick={onCancel} className={DARK_BUTTON}>
        계속 꾸미기
      </button>
      <Link to={PATH.HOME} replace className={LIGHT_BUTTON}>
        저장하지 않고 나가기
      </Link>
    </ConfirmDialog>
  )
}
