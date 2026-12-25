import github from '../assets/social/github.svg'
import google from '../assets/social/google.svg'
import kakao from '../assets/social/kakao.svg'
import naver from '../assets/social/naver.svg'

// 간편 로그인 서비스. id는 백엔드 주소에 쓰는 이름이고, 대문자로 바꾸면 응답의 provider와 같다
export const SOCIAL_PROVIDERS = [
  { id: 'google', label: '구글', icon: google },
  { id: 'kakao', label: '카카오', icon: kakao },
  { id: 'naver', label: '네이버', icon: naver },
  { id: 'github', label: '깃허브', icon: github },
]

// 응답의 provider('GOOGLE' 등)를 화면에 쓰는 이름으로 바꾼다
export const getSocialLabel = (provider) =>
  SOCIAL_PROVIDERS.find(({ id }) => id.toUpperCase() === provider)?.label ?? '소셜'
