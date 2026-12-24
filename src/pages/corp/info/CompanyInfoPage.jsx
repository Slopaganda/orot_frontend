import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import PageHeading from '../../../components/ui/PageHeading.jsx'
import { useMyCompany } from '../../../hooks/useCompany.js'
import CompanyProfileCard from './components/CompanyProfileCard.jsx'
import CompanyTabs from './components/CompanyTabs.jsx'
import VerificationBand from './components/VerificationBand.jsx'

// 기업 정보 화면. 내 기업 정보를 불러와 보여 준다
export default function CompanyInfoPage() {
  // isLoadingError: 처음 불러오기가 실패했을 때만. 다시 불러오다 실패하면 받아 둔 값을 계속 보여 준다
  const { data, isPending, isLoadingError, isRefetchError, error, refetch } = useMyCompany()
  const status = error?.response?.status

  // 기업 계정이 아니면 404가 온다. 다시 불러도 같아서 버튼을 두지 않는다
  const notFound = status === 404

  // 제목에 기업명을 넣는다. 불러오기 전에는 안녕하세요
  const title = data ? `${data.companyName}님, 안녕하세요` : '안녕하세요'

  return (
    <div>
      {/* PC: 마이페이지와 같은 제목 줄. 좁은 화면에서는 아래 제목만 보인다 */}
      <PageHeading title={title} description="구직자에게 보일 기업 소개를 다듬고, 승인 상태를 확인해 보세요" />
      <h1 className="mt-3 mb-3 text-[28px] font-extrabold tracking-[-0.03em] break-keep sm:text-[32px] lg:hidden">
        {title}
      </h1>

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
          {/* 승인된 기업은 띠를 보이지 않는다. 기업 카드의 알약이 알린다 */}
          {data.verificationStatus !== 'APPROVED' && (
            <VerificationBand status={data.verificationStatus} reason={data.processedReason} />
          )}
          <div className="mt-3.5 grid items-start gap-4 md:mt-4.5 lg:gap-6 lg:grid-cols-[minmax(0,2.5fr)_minmax(0,7.5fr)]">
            <CompanyProfileCard company={data} />
            <CompanyTabs company={data} />
          </div>
        </div>
      )}
    </div>
  )
}
