import {
  ChartNoAxesColumn,
  CircleCheck,
  Handshake,
  Hexagon,
  Hourglass,
  Inbox,
  Mail,
  Pencil,
  Send,
  User,
} from 'lucide-react'

// 마이페이지 왼쪽 메뉴. 묶음마다 이름과 항목이 있고, 항목의 tab 값이 주소의 ?tab= 이 된다
export const MENU_GROUPS = [
  {
    label: '내 정보',
    items: [
      { tab: 'account', label: '계정 관리', icon: User },
      { tab: 'contact', label: '이메일 전달 내역', icon: Mail },
    ],
  },
  {
    label: '포지션 제안',
    items: [
      { tab: 'headhunt', label: '제안 받기 설정', icon: Handshake },
      { tab: 'offers', label: '받은 제안', icon: Inbox },
    ],
  },
  {
    label: '실무 풀이 내역',
    title: '실무 풀이 내역',
    items: [
      { tab: 'draft', label: '임시 저장', icon: Pencil },
      { tab: 'submitted', label: '제출 완료', icon: Send },
      { tab: 'waiting', label: '평가 대기', icon: Hourglass },
      { tab: 'evaluated', label: '평가 완료', icon: CircleCheck },
    ],
  },
  {
    label: '연습 풀이 내역',
    items: [{ tab: 'practice', label: '연습 기록', icon: ChartNoAxesColumn }],
  },
  {
    label: '분야 육각형',
    items: [
      { tab: 'hexagon', label: '내 육각형', icon: Hexagon },
      { tab: 'growth', label: '내 역량 변화', icon: ChartNoAxesColumn },
    ],
  },
]

// 주소에 tab이 없거나 모르는 값일 때 열 탭
export const DEFAULT_TAB = 'account'

// tab 값으로 { 묶음, 항목 } 찾기. 없으면 undefined
export function findMenu(tab) {
  for (const group of MENU_GROUPS) {
    const item = group.items.find((candidate) => candidate.tab === tab)
    if (item) return { group, item }
  }
  return undefined
}
