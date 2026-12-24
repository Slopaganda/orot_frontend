import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'

// 임시 저장 버튼을 눌렀을 때의 결과 창
export default function SaveDialog({ failed, saving, exiting, onRetry, onExit, onClose }) {
  if (failed) {
    return (
      <ConfirmDialog
        id="save-dialog"
        title="저장하지 못했어요"
        description="쓴 내용은 화면에 그대로 있어요. 잠시 후 다시 저장해 주세요."
        onCancel={onClose}
      >
        <Button onClick={onRetry} disabled={saving}>
          {saving ? '저장하는 중…' : '다시 저장'}
        </Button>
        <Button variant="text" onClick={onClose}>
          계속 쓰기
        </Button>
      </ConfirmDialog>
    )
  }

  // 기업 출제의 나가기 확인 창과 같은 모양: 제목과 설명 아래에 버튼이 세로로 쌓인다
  return (
    <ConfirmDialog
      id="save-dialog"
      title="임시 저장했어요"
      description="저장한 풀이는 마이페이지 임시 저장에서 이어 쓸 수 있어요."
      onCancel={onClose}
    >
      {/* 계속 작성하기: 창만 닫는다 */}
      <Button onClick={onClose}>계속 작성하기</Button>

      {/* 나가기: 들어온 곳으로 돌아간다. 기업 나가기 창의 글자 버튼처럼 테두리가 없다 */}
      <Button variant="text" onClick={onExit} disabled={exiting}>
        {exiting ? '저장하는 중…' : '나가기'}
      </Button>
    </ConfirmDialog>
  )
}
