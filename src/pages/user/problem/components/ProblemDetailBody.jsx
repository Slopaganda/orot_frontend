import { Lock } from 'lucide-react'
import Badge from '../../../../components/ui/Badge.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'

// 문제 상세의 본문 카드. 출제 기업은 참여 칸 아래의 [기업 정보 보기]로 연다
export default function ProblemDetailBody({ problem }) {
  const { fieldNames, title, tags, situation, requirement, timeLimitMinutes } = problem

  // 제한 시간이 있으면 비공개 문제다. 본문은 참여해야 열린다
  const isPrivate = timeLimitMinutes != null

  return (
    // PC: 카드는 내용만큼 커지되 사진이 있던 때의 카드 높이(약 700px)보다 작아지지 않고, 칸보다 길어지면 카드 안에서 스크롤한다
    <article className="overflow-hidden rounded-[20px] bg-surface shadow-sm ring-1 ring-ink/5 lg:flex lg:max-h-full lg:min-h-175 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:rounded-[22px]">
      <div className="px-4.5 pt-5 pb-6 md:px-7 md:pt-6.5 md:pb-8 lg:flex lg:flex-1 lg:flex-col lg:px-10 lg:pt-8 lg:pb-10">
        {/* 분야, 제목, 태그. 글자 크기와 간격은 기업 문제 상세의 제목 영역과 같다 */}
        <div className="flex flex-wrap gap-1.5">
          {fieldNames.map((name) => (
            <FieldChip key={name} name={name} />
          ))}
        </div>
        <h1 className="mt-2 text-[22px] leading-[1.3] font-extrabold tracking-[-0.035em]">{title}</h1>
        {/* 태그는 없을 수 있다 */}
        {tags.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tag}>
                <Badge tone="neutral">#{tag}</Badge>
              </li>
            ))}
          </ul>
        )}

        {/* 제목 영역과 본문 글을 가르는 선 */}
        <div className="mt-4.5 h-px bg-line" />

        {/* 비공개 문제는 본문 대신 안내를(PC에서는 카드가 늘어난 만큼 안내 상자도 같이 늘어난다), 공개 문제는 문제 상황과 요구사항을 줄바꿈만 살린 일반 글로 보여 준다(마크다운은 정해지면 적용) */}
        {isPrivate ? (
          <section
            aria-label="비공개 문제 안내"
            className="mt-6 flex flex-col items-center justify-center rounded-2xl bg-canvas px-6 py-12 text-center lg:flex-1"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line">
              <Lock size={26} aria-hidden="true" />
            </span>
            <p className="mt-4 text-base font-extrabold">비공개 문제예요</p>
            <p className="mt-1.5 text-sm text-muted">
              참여하면 바로 타이머가 시작되고, 문제 상황과 요구사항이 공개돼요.
            </p>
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
