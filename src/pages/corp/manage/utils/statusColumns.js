import { FilePen, FolderCheck, Volume2 } from 'lucide-react'
import closedImage from '../../../../assets/problem-status/closed.svg'
import draftImage from '../../../../assets/problem-status/draft.svg'
import openImage from '../../../../assets/problem-status/open.svg'

// 문제 관리 화면의 상태별 열. 왼쪽부터 이 순서로 놓는다
export const STATUS_COLUMNS = [
  {
    status: 'DRAFT',
    param: 'draft',
    label: '임시 저장',
    desc: '이어서 작성할 수 있는 문제',
    pageTitle: '임시 저장된 문제',
    pageDesc: '작성하다 저장한 문제를 이어서 쓰고 게시할 수 있어요.',
    image: draftImage,
    dotClass: 'bg-gray-ink',
    tabClass: 'border-gray-line bg-corp-canvas text-gray-ink',
    cardClass: 'bg-corp-canvas',
    empty: '저장해 둔 문제가 없어요',
    emptyDesc: '임시저장 문제를 여기서 이어 쓸 수 있어요.',
    emptyIcon: FilePen,
  },
  {
    status: 'OPEN',
    param: 'open',
    label: '모집 중',
    desc: '참여자를 모으고 있는 문제',
    pageTitle: '모집 중인 문제',
    pageDesc: '지금 참여자를 모으고 있는 문제예요.',
    image: openImage,
    dotClass: 'bg-blue-ink',
    tabClass: 'border-blue-line bg-blue-bg text-blue-ink',
    cardClass: 'bg-blue-bg/60',
    empty: '모집 중인 문제가 없어요',
    emptyDesc: '문제를 게시하면 참여자를 모을 수 있어요.',
    emptyIcon: Volume2,
  },
  {
    status: 'CLOSED',
    param: 'closed',
    label: '모집 마감',
    desc: '답안을 검토할 수 있는 문제',
    pageTitle: '모집이 마감된 문제',
    pageDesc: '모집이 끝나 답안을 검토할 수 있는 문제예요.',
    image: closedImage,
    dotClass: 'bg-violet-ink',
    tabClass: 'border-violet-line bg-violet-bg text-violet-ink',
    cardClass: 'bg-violet-bg/60',
    empty: '마감된 문제가 없어요',
    emptyDesc: '모집이 끝나면 여기서 답안을 검토할 수 있어요.',
    emptyIcon: FolderCheck,
  },
]
