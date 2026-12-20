import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { Component } from 'react'
import { useLocation } from 'react-router-dom'
import { isForbidden } from '../../../utils/apiError.js'
import ForbiddenView from './ForbiddenView.jsx'

// 오류 경계. 안쪽 화면에서 던져진 403을 받아 ForbiddenView로 바꿔 그린다
class Boundary extends Component {
  // 받아 둔 오류. 없으면 평소처럼 안쪽 화면을 그린다
  state = { error: null }

  // 안쪽에서 오류가 던져지면 React가 부른다. 받아 둔 오류를 상태에 넣는다
  static getDerivedStateFromError(error) {
    return { error }
  }

  // 다른 주소로 이동하면 받아 둔 오류를 풀어서, 이동한 화면을 다시 그린다
  // react-query에도 풀었다고 알려야, 실패한 조회를 다시 불러온다
  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.props.onReset()
      this.setState({ error: null })
    }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    // 403이 아닌 오류는 우리가 다룰 대상이 아니므로 위로 다시 던진다
    if (!isForbidden(error)) throw error

    return <ForbiddenView fullScreen={this.props.fullScreen} />
  }
}

// 감싼 화면에서 던져진 403을 안내 화면으로 바꿔 그린다
// - fullScreen: 헤더가 없는 화면을 감쌀 때 true
export default function ForbiddenBoundary({ children, fullScreen = false }) {
  // 지금 주소의 경로와 검색 조건(?뒤). 바뀌면 받아 둔 오류를 푼다
  const { pathname, search } = useLocation()

  // react-query가 실패한 조회를 다시 불러오게 풀어 주는 함수
  const { reset } = useQueryErrorResetBoundary()

  return (
    <Boundary resetKey={pathname + search} onReset={reset} fullScreen={fullScreen}>
      {children}
    </Boundary>
  )
}
