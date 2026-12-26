// 계정 상태마다 보여 줄 글과 색. INACTIVE는 본인이 탈퇴한 계정, SUSPENDED는 관리자가 비활성화한 계정
export const MEMBER_STATE = {
  ACTIVE: { label: '활성', tone: 'success' },
  SUSPENDED: { label: '비활성', tone: 'error' },
  INACTIVE: { label: '탈퇴', tone: 'neutral' },
}

export const ROLE_LABEL = { USER: '개인', COMPANY: '기업' }
