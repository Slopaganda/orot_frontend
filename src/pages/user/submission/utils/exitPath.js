import { PATH } from '../../../../constants/paths.js'

// 풀이 화면에서 나갈 곳. 들어올 때 넘겨 준 주소(from)가 우리 사이트 안의 주소일 때만 쓰고, 아니면 문제 목록이다
export function toExitPath(from) {
  const isInternal = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
  // 풀이 화면 자신으로 돌아오면 나가지 못하므로 거른다
  const isSolve = typeof from === 'string' && from.includes('/solve')
  return isInternal && !isSolve ? from : PATH.PROBLEMS
}
