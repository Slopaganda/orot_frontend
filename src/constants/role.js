import { PATH } from './paths.js'

// 로그인 뒤 역할에 따라 이동할 주소
export const HOME_PATH = {
  USER: PATH.HOME,
  COMPANY: PATH.CORP_HOME,
}

// 로그인이 만료되거나 로그아웃했을 때 역할에 따라 이동할 주소
export const LOGIN_PATH = {
  USER: PATH.LOGIN,
  COMPANY: PATH.CORP_LOGIN,
}
