// 화면에 보여 줄 계정 상태. 탈퇴는 서버 상태가 INACTIVE여도 따로 보여 준다
export const MEMBER_STATE = {
  ACTIVE: { label: '활성', style: 'bg-success/10 text-success' },
  INACTIVE: { label: '비활성', style: 'bg-error/10 text-error' },
  WITHDRAWN: { label: '탈퇴', style: 'bg-canvas text-muted' },
}

export const toMemberState = (member) => (member.inactiveType === 'WITHDRAWN' ? 'WITHDRAWN' : member.status)

export const ROLE_LABEL = { USER: '개인', COMPANY: '기업' }
