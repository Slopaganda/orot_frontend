// 가입 과정의 서버 오류 코드별 안내 문구
const SIGNUP_ERROR_MESSAGES = {
  DUPLICATE_EMAIL: '이미 가입한 이메일이에요.',
  DUPLICATE_NICKNAME: '이미 사용 중인 닉네임이에요.',
  DUPLICATE_BUSINESS_NUMBER: '이미 등록된 사업자등록번호예요.',
  BUSINESS_NUMBER_INVALID: '사업자등록번호를 다시 확인해 주세요.',
  BUSINESS_INFORMATION_MISMATCH: '사업자 정보가 일치하지 않아요. 사업자등록증의 기업명·대표자명·개업연월일을 확인해 주세요.',
  BUSINESS_NOT_ACTIVE: '휴업 또는 폐업한 사업자는 가입할 수 없어요.',
  BUSINESS_VERIFICATION_UNAVAILABLE: '사업자 확인 서비스를 이용할 수 없어요. 잠시 후 다시 시도해 주세요.',
  EMAIL_SEND_LIMITED: '인증번호를 너무 자주 요청했어요. 잠시 후 다시 시도해 주세요.',
  EMAIL_SEND_FAILED: '인증 메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.',
  EMAIL_CODE_EXPIRED: '인증번호가 만료됐어요. 인증번호를 다시 받아 주세요.',
  EMAIL_CODE_MISMATCH: '인증번호가 맞지 않아요. 다시 확인해 주세요.',
  EMAIL_CODE_ATTEMPTS_EXCEEDED: '인증번호를 여러 번 잘못 입력했어요. 인증번호를 다시 받아 주세요.',
  EMAIL_NOT_VERIFIED: '이메일 인증이 만료됐어요. 다시 인증해 주세요.',
  SOCIAL_SIGNUP_EXPIRED: '가입할 수 있는 시간이 지났어요. 로그인 화면에서 다시 시작해 주세요.',
  SOCIAL_LINK_ROLE_MISMATCH: '기업 회원으로 가입한 이메일이에요. 다른 이메일을 입력해 주세요.',
  SOCIAL_ALREADY_LINKED: '이 계정에는 같은 서비스의 다른 계정이 이미 연결돼 있어요.',
  INACTIVE_MEMBER: '탈퇴했거나 비활성화된 계정이에요.',
}

export function getSignupErrorMessage(error) {
  const data = error.response?.data

  if (data?.code === 'INVALID_INPUT' && data.message) return data.message

  return SIGNUP_ERROR_MESSAGES[data?.code] ?? '잠시 후 다시 시도해 주세요.'
}
