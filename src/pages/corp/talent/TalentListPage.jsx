import { useSearchParams } from 'react-router-dom'
import FilterSelect from '../../../components/ui/FilterSelect.jsx'
import Message from '../../../components/ui/Message.jsx'
import Pagination from '../../../components/ui/Pagination.jsx'
import { TALENT_SORT_OPTIONS } from '../../../constants/headhunt.js'
import { PRACTICE_FIELDS } from '../../../constants/practice.js'
import { useTalents } from '../../../hooks/useTalents.js'
import FilterChips from './components/FilterChips.jsx'
import NicknameSearch from './components/NicknameSearch.jsx'
import RecommendedTalents from './components/RecommendedTalents.jsx'
import TalentError from './components/TalentError.jsx'
import TalentHeader from './components/TalentHeader.jsx'
import TalentTable from './components/TalentTable.jsx'

const PAGE_SIZE = 10

// 분야 칩. value가 빈 글자면 거르지 않는다
const FIELD_OPTIONS = [
  { value: '', label: '전체' },
  ...PRACTICE_FIELDS.map(({ id, name }) => ({ value: String(id), label: name })),
]

// 주소의 값이 목록에 있으면 그대로, 없으면 첫 값을 쓴다
const pickValue = (options, value) => (options.some((option) => option.value === value) ? value : options[0].value)

// 목록이 비었을 때의 문구
function getEmptyText(field, nickname) {
  if (nickname) return `검색어와 맞는 닉네임이 없어요.${field ? ' 분야를 전체로 바꿔서 찾아보세요.' : ''}`
  return field ? '이 분야에는 아직 인재가 없어요.' : '아직 포지션 제안을 받겠다고 한 구직자가 없어요.'
}

// 기업 포지션 제안의 인재 목록. 분야, 닉네임, 정렬, 페이지는 주소에 두어 뒤로 가기를 해도 유지된다
export default function TalentListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const field = pickValue(FIELD_OPTIONS, searchParams.get('field'))
  const nickname = searchParams.get('nickname') ?? ''
  const sort = pickValue(TALENT_SORT_OPTIONS, searchParams.get('sort'))
  const pageParam = Number(searchParams.get('page'))
  const page = Number.isSafeInteger(pageParam) && pageParam > 0 ? pageParam : 0

  // 인재 목록 불러오기
  const talents = useTalents({
    fieldId: field ? Number(field) : undefined,
    nickname: nickname || undefined,
    sort,
    page,
    size: PAGE_SIZE,
  })
  const { data, isPending, isPlaceholderData } = talents

  // 분야나 닉네임, 정렬을 바꾸면 첫 페이지부터 본다
  const changeParams = (next) => setSearchParams({ field, nickname, sort, page: 0, ...next })

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 표가 길어지면 표 안에서만 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-110">
      <TalentHeader />

      {isPending && <Message>인재 목록을 불러오는 중이에요.</Message>}

      {!isPending && !data && <TalentError query={talents} label="인재 목록을" />}

      {data && (
        <>
          <RecommendedTalents />

          {/* 분야 칩(왼쪽), 닉네임 검색과 인원, 정렬(오른쪽) */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <FilterChips
              label="분야"
              options={FIELD_OPTIONS}
              value={field}
              onChange={(value) => changeParams({ field: value })}
            />
            <div className="flex flex-wrap items-center gap-3 max-sm:w-full max-sm:justify-between">
              <NicknameSearch nickname={nickname} onSearch={(value) => changeParams({ nickname: value })} />
              <b className="text-sm font-extrabold tabular-nums">{data.totalElements}명</b>
              <FilterSelect
                label="정렬"
                options={TALENT_SORT_OPTIONS}
                value={sort}
                onChange={(value) => changeParams({ sort: value })}
              />
            </div>
          </div>

          {data.items.length > 0 ? (
            // 분야, 닉네임, 정렬, 페이지가 바뀌면 스크롤이 맨 위로 간다
            <section
              key={`${field}-${nickname}-${sort}-${page}`}
              aria-label="인재 목록"
              className={`mt-3 overflow-hidden rounded-3xl border border-gray-line bg-surface lg:flex lg:min-h-0 lg:flex-col ${isPlaceholderData ? 'opacity-50' : ''}`}
            >
              <TalentTable items={data.items} field={field} />
            </section>
          ) : (
            <Message>{getEmptyText(field, nickname)}</Message>
          )}

          {/* 답안 검토 목록과 같은 번호 자리. 넓은 화면에서는 번호의 아래 절반(18px)이 바닥 여백으로 나간다. 한 페이지뿐이면 자리를 두지 않는다 */}
          <div className="empty:hidden lg:h-10.5 lg:shrink-0">
            <Pagination page={page} totalPages={data.totalPages} onChange={(next) => changeParams({ page: next })} />
          </div>
        </>
      )}
    </div>
  )
}
