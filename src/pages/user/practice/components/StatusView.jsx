import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PATH } from '../../../../constants/paths.js'
import { getErrorMessage, isLoginError } from '../utils/practiceFormat.js'
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../utils/practiceStyle.js'

// 조회 화면의 '불러오는 중', '오류', '비어 있음' 상태를 같은 모양으로 보여 주는 상자들

// 상자 틀. 아이콘, 문구, 아래 버튼 자리를 가운데에 세로로 놓는다
function StatusBox({ icon: Icon, iconClassName = 'text-muted', title, description, children, role }) {
  return (
    <div role={role} className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-14 text-center">
      <Icon aria-hidden="true" size={36} strokeWidth={1.75} className={iconClassName} />
      <p className="mt-3 text-[15px] font-extrabold">{title}</p>
      {description && <p className="mt-1.5 max-w-[420px] text-[13.5px] leading-6 text-muted">{description}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

// 불러오는 중. text는 보여 줄 문구
export function LoadingView({ text = '불러오는 중이에요' }) {
  return (
    <StatusBox
      role="status"
      icon={LoaderCircle}
      iconClassName="animate-spin text-muted"
      title={text}
    />
  )
}

// 오류. error는 react-query가 준 오류, messages는 이 화면에서만 쓸 문구(code별), onRetry는 다시 시도 동작
// 로그인이 필요한 오류면 로그인 버튼을 함께 보여 준다
export function ErrorView({ error, messages, onRetry, children }) {
  return (
    <StatusBox role="alert" icon={AlertCircle} iconClassName="text-error" title={getErrorMessage(error, messages)}>
      {isLoginError(error) ? (
        <Link to={PATH.LOGIN} className={PRIMARY_BUTTON}>
          로그인하러 가기
        </Link>
      ) : (
        onRetry && (
          <button type="button" onClick={onRetry} className={SECONDARY_BUTTON}>
            다시 시도
          </button>
        )
      )}
      {children}
    </StatusBox>
  )
}

// 비어 있음. title·description은 문구, children은 아래에 둘 버튼
export function EmptyView({ title, description, children }) {
  return (
    <StatusBox icon={Inbox} title={title} description={description}>
      {children}
    </StatusBox>
  )
}
