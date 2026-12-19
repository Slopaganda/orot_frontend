import { CircleCheck, CircleDot, FilePen, List } from 'lucide-react'

// 보기 메뉴. value가 undefined이면 전체다. icon은 이름 왼쪽에 그리는 아이콘
export const STATUS_MENUS = [
  { value: undefined, label: '전체', icon: List },
  { value: 'OPEN', label: '모집 중', icon: CircleDot },
  { value: 'CLOSED', label: '모집 마감', icon: CircleCheck },
  { value: 'DRAFT', label: '임시 저장', icon: FilePen },
]
