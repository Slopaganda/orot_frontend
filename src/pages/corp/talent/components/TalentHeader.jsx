import { NavLink } from 'react-router-dom'
import Badge from '../../../../components/ui/Badge.jsx'
import PageHeading from '../../../../components/ui/PageHeading.jsx'
import { PATH } from '../../../../constants/paths.js'
import { useSentOffers } from '../../../../hooks/useTalents.js'
import { readSeenOffers } from '../../../../utils/offerSeen.js'

const TITLE = '풀이로 찾는 인재'
const DESCRIPTION = '이름과 이력서 대신 풀이를 보고, 함께하고 싶은 인재에게 제안해 보세요.'

// 포지션 제안의 제목과 탭(인재 목록, 보낸 제안). 두 화면이 같이 쓴다. children은 탭 줄 오른쪽 끝에 둔다(정렬)
export default function TalentHeader({ children }) {
  // 탭 옆에 보일 보낸 제안 수와 새 답 표시. 보낸 제안 화면의 첫 쪽과 같은 캐시를 쓴다
  const { data } = useSentOffers()

  // 답을 받은 제안 수. 이 브라우저에서 본 것보다 많으면 아직 보지 않은 답이 있다
  const answeredCount = data?.counts ? data.counts.accepted + data.counts.rejected : 0

  const tabs = [
    { label: '인재 목록', to: PATH.CORP_TALENT },
    {
      label: '보낸 제안',
      to: PATH.CORP_TALENT_OFFERS,
      count: data?.totalElements,
      hasNew: answeredCount > readSeenOffers().length,
    },
  ]

  return (
    <div className="flex-none">
      <PageHeading title={TITLE} description={DESCRIPTION} />
      <h1 className="mt-3 text-[28px] font-extrabold tracking-[-0.03em] sm:text-[32px] lg:hidden">{TITLE}</h1>
      <p className="mt-1 text-sm break-keep text-muted lg:hidden">{DESCRIPTION}</p>

      {/* 탭 줄. 밑줄은 오른쪽의 정렬까지 이어진다 */}
      <div className="mt-3 flex flex-wrap items-end justify-between gap-x-4 border-b border-line lg:mt-0">
        <nav aria-label="포지션 제안 메뉴" className="flex gap-6.5">
          {tabs.map(({ label, to, count, hasNew }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `-mb-px flex min-h-11.5 items-center gap-1.5 border-b-2 text-base font-extrabold tracking-[-0.02em] ${
                  isActive ? 'border-corp-navy text-corp-navy' : 'border-transparent text-muted hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  {count > 0 && <span className="text-sm font-bold text-muted tabular-nums">{count}</span>}
                  {/* 보낸 제안 화면에서는 줄마다 표시하므로 탭에는 두지 않는다 */}
                  {hasNew && !isActive && <Badge tone="orange">새 답</Badge>}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        {children}
      </div>
    </div>
  )
}
