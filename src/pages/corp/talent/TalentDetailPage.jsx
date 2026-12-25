import { ChevronLeft, Send } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import FieldChip from '../../../components/ui/FieldChip.jsx'
import Message from '../../../components/ui/Message.jsx'
import { PATH } from '../../../constants/paths.js'
import { PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useTalent } from '../../../hooks/useTalents.js'
import OfferFormDialog from './components/OfferFormDialog.jsx'
import TalentError from './components/TalentError.jsx'
import TalentOffers from './components/TalentOffers.jsx'
import TalentSolutionList from './components/TalentSolutionList.jsx'
import TalentSolutionPanel from './components/TalentSolutionPanel.jsx'

// 풀이를 가리키는 주소 값. 연습과 실무의 번호가 겹칠 수 있어 종류를 앞에 붙인다. 예) 'PRACTICE-12'
const toSolutionKey = ({ solutionType, solutionId }) => `${solutionType}-${solutionId}`

// 기업이 보는 인재 상세. 고른 분야와 풀이는 주소의 field와 solution에 두고, 풀이가 없으면 첫 번째 풀이를 연다
export default function TalentDetailPage() {
  const { userId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()

  // 들어올 때 받은 목록 주소. 분야·정렬·페이지가 담겨 있다. 보낸 제안에서 왔으면 그 목록으로 돌아간다
  const { state } = useLocation()
  const listLabel = state?.from?.startsWith(PATH.CORP_TALENT_OFFERS) ? '보낸 제안' : '인재 목록'

  // 제안 보내기 창이 열려 있는지
  const [isFormOpen, setIsFormOpen] = useState(false)

  // 인재 불러오기. 다시 조회가 404면(제안 받기를 끔) 받아 둔 내용도 보여 주지 않는다
  const query = useTalent(userId)
  const talent = query.error?.response?.status === 404 ? undefined : query.data

  // 이 인재가 통과한 분야들과 그중 고른 분야. 고르지 않았거나 통과하지 않은 분야면 전체를 보여 준다
  const fields = PRACTICE_FIELDS.filter(({ name }) => talent?.fieldNames.includes(name))
  const field = fields.find(({ id }) => String(id) === searchParams.get('field'))
  const isInField = ({ fieldNames }) => !field || fieldNames.includes(field.name)

  // 고른 분야의 풀이들. 목록 응답에는 풀이 종류가 없어서 붙인다
  const practices = talent?.practices.filter(isInField).map((item) => ({ ...item, solutionType: 'PRACTICE' })) ?? []
  const submissions =
    talent?.submissions.filter(isInField).map((item) => ({ ...item, solutionType: 'SUBMISSION' })) ?? []
  const solutions = [...practices, ...submissions]
  const selected = solutions.find((item) => toSolutionKey(item) === searchParams.get('solution')) ?? solutions[0]

  // 주소의 분야와 풀이를 바꾼다. 돌아갈 목록 주소를 잃지 않게 받은 값을 그대로 넘긴다
  const changeParams = (next) => setSearchParams(next, { replace: true, state })

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 풀이 목록과 고른 풀이는 각 카드 안에서만 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-110">
      {/* 왔던 목록으로 돌아가기 */}
      <Link
        to={state?.from ?? PATH.CORP_TALENT}
        className="mt-3 inline-flex items-center gap-1 self-start text-base font-bold text-muted hover:text-ink"
      >
        <ChevronLeft aria-hidden="true" size={20} />
        {listLabel}
      </Link>

      {query.isPending && <Message>인재 정보를 불러오는 중이에요.</Message>}

      {!query.isPending && !talent && <TalentError query={query} label="인재 정보를" />}

      {talent && (
        <>
          {/* 닉네임, 분야, 통과 기록(왼쪽)과 제안 보내기(오른쪽). 낮은 창에서는 통과 기록도 닉네임과 한 줄에 둔다 */}
          <div className="mt-1 flex flex-none flex-wrap items-end justify-between gap-x-6 gap-y-3 short:items-center">
            <div className="short:flex short:flex-wrap short:items-center short:gap-x-4">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="text-[28px] font-extrabold tracking-[-0.035em]">{talent.nickname}</h1>
                <span className="flex flex-wrap gap-1.5">
                  {talent.fieldNames.map((name) => (
                    <FieldChip key={name} name={name} />
                  ))}
                </span>
              </div>
              <p className="mt-1.5 text-[14.5px] font-semibold break-keep text-label tabular-nums short:mt-0">
                연습 통과 {talent.practiceCount}문제
                {talent.averageScore !== null && ` · 연습 평균 ${talent.averageScore}점`} · 공개 실무 통과{' '}
                {talent.submissionCount}문제
              </p>
            </div>
            <Button
              size="lg"
              onClick={() => setIsFormOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 max-sm:w-full"
            >
              <Send aria-hidden="true" size={17} />
              제안 보내기
            </Button>
          </div>

          {talent.offers.length > 0 && <TalentOffers nickname={talent.nickname} offers={talent.offers} />}

          {/* 통과한 풀이 목록(왼쪽)과 고른 풀이(오른쪽) */}
          <div className="mt-4 grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[20rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
            <TalentSolutionList
              fields={fields}
              field={field}
              practices={practices}
              submissions={submissions}
              selected={selected}
              // 분야를 바꾸면 그 분야의 첫 번째 풀이를 연다
              onFieldChange={(value) => changeParams({ field: value })}
              onSelect={(item) => changeParams({ field: field?.id ?? '', solution: toSolutionKey(item) })}
            />
            {/* 풀이를 바꾸면 처음 탭과 맨 위부터 보이도록 key를 준다 */}
            {selected && <TalentSolutionPanel key={toSolutionKey(selected)} userId={userId} solution={selected} />}
          </div>

          {isFormOpen && <OfferFormDialog talent={talent} onClose={() => setIsFormOpen(false)} />}
        </>
      )}
    </div>
  )
}
