import { PATH } from './paths.js'

// 로그인 뒤 역할에 따라 이동할 주소
export const HOME_PATH = {
  USER: PATH.HOME,
  COMPANY: PATH.CORP_HOME,
  ADMIN: PATH.ADMIN_HOME,
}

// 로그인하지 않았을 때 역할에 따라 이동할 로그인 화면 주소
export const LOGIN_PATH = {
  USER: PATH.LOGIN,
  COMPANY: PATH.CORP_LOGIN,
  ADMIN: PATH.ADMIN_LOGIN,
}

// 로그인 화면과 재설정 링크 오류 화면에서 사용할 회원 유형별 메일 요청 주소
export const FORGOT_PASSWORD_PATH = {
  USER: PATH.FORGOT_PASSWORD,
  COMPANY: PATH.CORP_FORGOT_PASSWORD,
}
