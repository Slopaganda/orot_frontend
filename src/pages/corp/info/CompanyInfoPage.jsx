import { Navigate } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { useMyCompany } from '../../../hooks/useCompany.js'
import CompanyProfileCard from './components/CompanyProfileCard.jsx'
import CompanyTabs from './components/CompanyTabs.jsx'
import VerificationBand from './components/VerificationBand.jsx'

// 기업 정보 화면. 내 기업 정보를 불러와 보여 준다
export default function CompanyInfoPage() {
  // isLoadingError: 처음 불러오기가 실패했을 때만. 다시 불러오다 실패하면 받아 둔 값을 계속 보여 준다
  const { data, isPending, isLoadingError, isRefetchError, error, refetch } = useMyCompany()
  const status = error?.response?.status

  // 로그인하지 않았으면 기업 로그인으로 보낸다. 401은 토큰 재발급까지 실패한 뒤에 온다
  if (status === 401) return <Navigate to={PATH.CORP_LOGIN} replace />

  // 기업 계정이 아니면 404가 온다. 다시 불러도 같아서 버튼을 두지 않는다
  const notFound = status === 404

  return (
    <div className="mx-auto max-w-295">
      {isPending && <Message>불러오는 중이에요.</Message>}

      {isLoadingError && (
        <Message>
          {notFound ? '기업 정보를 찾을 수 없어요.' : '기업 정보를 불러오지 못했어요.'}
          {!notFound && (
            <Button variant="outline" onClick={() => refetch()}>
              다시 시도
            </Button>
          )}
        </Message>
      )}

      {/* 저장 뒤처럼 다시 조회하다 실패하면, 처음 실패처럼 안내만 보여 주고 조회만 다시 한다 */}
      {isRefetchError && (
        <Message>
          저장 후 최신 정보를 불러오지 못했어요.
          <Button variant="outline" onClick={() => refetch()}>
            다시 시도
          </Button>
        </Message>
      )}

      {/* 불러온 뒤에 상태 띠와 두 칸을 보여 준다. PC는 왼쪽 기업 카드, 오른쪽 탭 */}
      {/* 다시 조회에 실패하면 지우지 않고 숨긴다. 지우면 적던 글이 날아간다 */}
      {data && (
        <div className={isRefetchError ? 'hidden' : undefined}>
          <VerificationBand status={data.verificationStatus} />
          <div className="mt-3.5 grid items-start gap-4 md:mt-4.5 lg:gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
            <CompanyProfileCard company={data} />
            <CompanyTabs company={data} />
          </div>
        </div>
      )}
    </div>
  )
}
