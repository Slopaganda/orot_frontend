// 화면에 보여 줄 계정 상태. 탈퇴는 서버 상태가 INACTIVE여도 따로 보여 준다
export const MEMBER_STATE = {
  ACTIVE: { label: '활성', tone: 'success' },
  INACTIVE: { label: '비활성', tone: 'error' },
  WITHDRAWN: { label: '탈퇴', tone: 'neutral' },
}

export const toMemberState = (member) => (member.inactiveType === 'WITHDRAWN' ? 'WITHDRAWN' : member.status)

export const ROLE_LABEL = { USER: '개인', COMPANY: '기업' }
