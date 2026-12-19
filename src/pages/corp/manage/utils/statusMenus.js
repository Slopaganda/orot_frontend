import { CircleCheck, CircleDot, FilePen, List } from 'lucide-react'

// 보기 메뉴. value가 undefined이면 전체다. icon은 이름 왼쪽에 그리는 아이콘, empty는 목록이 비었을 때의 안내다
export const STATUS_MENUS = [
  { value: undefined, label: '전체', icon: List, empty: '아직 출제한 문제가 없어요' },
  { value: 'OPEN', label: '모집 중', icon: CircleDot, empty: '모집 중인 문제가 없어요' },
  { value: 'CLOSED', label: '모집 마감', icon: CircleCheck, empty: '모집이 마감된 문제가 없어요' },
  { value: 'DRAFT', label: '임시 저장', icon: FilePen, empty: '임시 저장한 문제가 없어요' },
]
