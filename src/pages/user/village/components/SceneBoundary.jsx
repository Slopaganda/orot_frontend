import { Component } from 'react'
import { DARK_BUTTON, PANEL } from '../utils/villageStyle.js'

// 3D 마을 오류 경계. 3D 파일을 내려받지 못하면 화면 전체가 비지 않게 안내로 바꿔 그린다
// 상태 카드와 나가기 버튼은 이 경계 밖에 있어서 그대로 보인다
export default class SceneBoundary extends Component {
  // 오류가 났는지. 나면 안쪽 3D 대신 안내를 그린다
  state = { hasError: false }

  // 안쪽에서 오류가 던져지면 React가 부른다
  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (!this.state.hasError) return this.props.children

    // 한 번 실패한 파일은 다시 그려도 다시 받지 않아서 새로고침으로 받는다
    return (
      <div className="grid h-full place-items-center px-5">
        <div role="alert" className={`flex flex-col items-center gap-4 rounded-3xl px-8 py-7 text-center ${PANEL}`}>
          <p className="font-[650]">3D 마을을 불러오지 못했어요.</p>
          <button type="button" onClick={() => location.reload()} className={DARK_BUTTON}>
            새로고침
          </button>
        </div>
      </div>
    )
  }
}
