import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../../../components/ui/Button.jsx'
import { corpTalentPath } from '../../../../constants/paths.js'
import { PRACTICE_FIELDS } from '../../../../constants/practice.js'
import { useRecommendedTalents } from '../../../../hooks/useTalents.js'

// 인재 목록 위의 추천. 우리가 가장 많이 낸 분야로 추천하고, 낸 문제가 없으면 분야를 먼저 고르게 한다
// 낮은 PC 창(short)에서는 제목과 카드를 한 줄에 두고 설명을 숨겨, 아래 표가 보일 자리를 남긴다
export default function RecommendedTalents() {
  // 직접 고른 분야. 고르기 전에는 undefined라서 서버가 분야를 정한다
  const [fieldId, setFieldId] = useState()

  // '분야 다시 고르기'를 눌러 고르는 중인지
  const [isPicking, setIsPicking] = useState(false)

  // 추천 인재 불러오기
  const { data, isPending, refetch } = useRecommendedTalents(fieldId)

  // 분야가 정해지지 않았으면 고르는 버튼을 보여 준다
  const hasField = data?.fieldId != null
  const needsField = isPicking || (data && !hasField)

  const handlePick = (id) => {
    setFieldId(id)
    setIsPicking(false)
  }

  return (
    <section
      aria-labelledby="recommended-talents"
      className="mt-4 flex-none rounded-[20px] border border-violet-line bg-violet-bg px-4 pt-3 pb-4 short:flex short:items-center short:gap-6 short:py-2.5"
    >
      {/* 제목과 추천 기준(왼쪽), 분야 다시 고르기(오른쪽) */}
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1 short:flex-none short:flex-col short:items-start short:justify-center short:gap-y-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2 id="recommended-talents" className="text-[17px] font-extrabold tracking-[-0.03em]">
            {needsField ? '어떤 분야의 인재를 추천할까요?' : '우리 회사와 맞는 인재'}
          </h2>
          {(needsField || data) && (
            <p className="text-[13.5px] break-keep text-label short:hidden">
              {needsField
                ? '분야를 고르면 맞는 인재를 추천해 드려요.'
                : `${fieldId ? '' : '우리가 낸 문제와 같은 '}${data.fieldName} 문제를 많이 통과한 순서예요.`}
            </p>
          )}
        </div>
        {/* 다시 고르는 중이면 고르지 않고 되돌아갈 수 있게 취소로 바뀐다 */}
        {hasField && (
          <button
            type="button"
            onClick={() => setIsPicking(!isPicking)}
            className="min-h-9 cursor-pointer rounded-lg px-2.5 text-[13.5px] font-bold text-corp-navy-hover hover:underline short:min-h-7 short:px-0"
          >
            {isPicking ? '취소' : '분야 다시 고르기'}
          </button>
        )}
      </div>

      {needsField ? (
        <div role="group" aria-label="추천받을 분야" className="mt-2 flex flex-wrap gap-2 short:mt-0">
          {PRACTICE_FIELDS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={data?.fieldId === id}
              onClick={() => handlePick(id)}
              className="min-h-11 cursor-pointer rounded-xl border border-violet-line bg-surface px-5 text-[14.5px] font-bold text-corp-navy-hover hover:border-corp-navy-hover aria-pressed:border-corp-navy aria-pressed:bg-corp-navy aria-pressed:text-surface"
            >
              {name}
            </button>
          ))}
        </div>
      ) : (
        <div className="mt-2 short:mt-0 short:min-w-0 short:flex-1">
          {isPending && <p className="py-4 text-sm font-semibold text-muted">추천 인재를 불러오는 중이에요.</p>}

          {/* 추천만 실패하면 아래 목록은 그대로 쓸 수 있게 이 칸에서만 안내한다 */}
          {!isPending && !data && (
            <div role="alert" className="flex flex-wrap items-center gap-3 py-2 text-sm font-semibold text-muted">
              추천 인재를 불러오지 못했어요.
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                다시 불러오기
              </Button>
            </div>
          )}

          {data?.items.length === 0 && (
            <p className="py-4 text-sm font-semibold break-keep text-muted">
              {data.fieldName} 분야에는 아직 추천할 인재가 없어요. 다른 분야를 골라 보세요.
            </p>
          )}

          {data?.items.length > 0 && (
            <ul className="grid gap-3 md:grid-cols-3">
              {data.items.map((talent) => (
                <li key={talent.userId}>
                  <RecommendedCard talent={talent} fieldId={data.fieldId} fieldName={data.fieldName} />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

// 추천 인재 카드 한 장. 카드 전체가 링크다
function RecommendedCard({ talent, fieldId, fieldName }) {
  // 지금 목록 주소. 상세에서 돌아올 때 그대로 쓴다
  const { pathname, search } = useLocation()
  const { userId, nickname, practiceCount, averageScore, submissionCount } = talent

  // 통과한 문제의 종류별 개수. 없는 종류는 뺀다
  const counts = [
    practiceCount > 0 && `연습 ${practiceCount}문제`,
    submissionCount > 0 && `공개 실무 ${submissionCount}문제`,
  ]

  return (
    <Link
      // 상세에서도 추천한 분야의 풀이부터 보여 준다
      to={`${corpTalentPath(userId)}?field=${fieldId}`}
      state={{ from: `${pathname}${search}` }}
      className="flex h-full items-center justify-between gap-3 rounded-[14px] border border-violet-line bg-surface px-4.5 py-3.5 hover:border-corp-navy-hover short:py-2"
    >
      <span className="flex min-w-0 flex-col gap-0.75 tabular-nums">
        <b className="truncate text-base font-extrabold">{nickname}</b>
        <span className="text-sm font-bold break-keep text-corp-navy-hover">
          {fieldName} {practiceCount + submissionCount}문제 통과
          {practiceCount > 0 && `, 연습 평균 ${averageScore}점`}
        </span>
        <span className="text-[13px] text-muted short:hidden">{counts.filter(Boolean).join(' · ')}</span>
      </span>
      <ArrowRight aria-hidden="true" size={17} className="flex-none text-corp-navy-hover" />
    </Link>
  )
}
