import { ImageIcon, Lock } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import { toImageUrl } from '../../../../utils/imageUrl.js'

// 문제 상세의 본문 카드
export default function ProblemDetailBody({ problem }) {
  const { company, fieldNames, title, tags, situation, requirement, timeLimitMinutes } = problem

  // 제한 시간이 있으면 비공개 문제다. 본문은 참여해야 열린다
  const isPrivate = timeLimitMinutes != null

  return (
    <article className="overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-ink/5 lg:rounded-[22px]">
      {/* 위: 기업 사진. 없으면 사진 아이콘을 보여 준다 */}
      <div
        role="img"
        aria-label={`${company.companyName} 대표 이미지`}
        className="relative flex h-35 items-center justify-center overflow-hidden bg-line text-muted md:h-42.5 lg:h-45"
      >
        {company.imageUrl ? (
          <img src={toImageUrl(company.imageUrl)} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <ImageIcon size={28} strokeWidth={1.5} aria-hidden="true" />
        )}
        <span className="absolute top-3 left-3 rounded-lg border border-line bg-surface/90 px-2.25 py-0.75 text-[11.5px] font-bold text-label">
          출제 기업
        </span>
      </div>

      {/* 기업 줄: 이름, 업종, 한 줄 소개. 업종과 소개는 없을 수 있다 */}
      <div className="border-b border-line bg-linear-to-r from-point-light/60 to-surface px-4.5 py-3.5 md:px-6 lg:px-8 lg:py-4">
        <p className="flex flex-col gap-0.5 md:flex-row md:items-baseline md:gap-2.5">
          <b className="text-[17px] font-extrabold tracking-[-0.02em]">{company.companyName}</b>
          {company.industry && <span className="text-[13px] font-bold text-label">{company.industry}</span>}
        </p>
        {company.introduction && <p className="mt-1 text-[13.5px] text-muted">{company.introduction}</p>}
      </div>

      <div className="px-4.5 pt-5 pb-6 md:px-7 md:pt-6.5 md:pb-8 lg:px-10 lg:pt-8 lg:pb-10">
        {/* 분야, 제목, 태그 */}
        <div className="flex flex-wrap gap-1.5">
          {fieldNames.map((name) => (
            <FieldChip key={name} name={name} />
          ))}
        </div>
        <h1 className="mt-3.5 text-[22px] leading-[1.3] font-extrabold tracking-[-0.035em] md:text-[26px] lg:text-[30px]">
          {title}
        </h1>
        {/* 태그는 없을 수 있다 */}
        {tags.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag}>
                <Badge tone="neutral">#{tag}</Badge>
              </li>
            ))}
          </ul>
        )}

        {/* 제목 영역과 본문 글을 가르는 선 */}
        <div className="mt-5.5 h-px bg-line" />

        {/* 비공개 문제는 본문 대신 안내를, 공개 문제는 문제 상황과 요구사항을 줄바꿈만 살린 일반 글로 보여 준다(마크다운은 정해지면 적용) */}
        {isPrivate ? (
          <section aria-label="비공개 문제 안내" className="mt-6 flex flex-col items-center rounded-2xl bg-canvas px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line">
              <Lock size={26} aria-hidden="true" />
            </span>
            <p className="mt-4 text-base font-extrabold">비공개 문제예요</p>
            <p className="mt-1.5 text-sm text-muted">참여하면 바로 타이머가 시작되고, 문제 상황과 요구사항이 공개돼요.</p>
          </section>
        ) : (
          <>
            <h2 className="mt-7 text-[17px] font-extrabold tracking-[-0.02em] lg:text-lg">문제 상황</h2>
            <p className="mt-2.5 text-sm leading-[1.78] whitespace-pre-line text-label md:text-[15px]">{situation}</p>

            <h2 className="mt-7 text-[17px] font-extrabold tracking-[-0.02em] lg:text-lg">문제 요구사항</h2>
            <p className="mt-2.5 text-sm leading-[1.78] whitespace-pre-line text-label md:text-[15px]">{requirement}</p>
          </>
        )}
      </div>
    </article>
  )
}
