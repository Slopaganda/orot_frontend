import { ArrowRight, Building2 } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import FieldChip from '../../../../../components/ui/FieldChip.jsx'

// 풀이 목록의 한 줄. 줄 전체가 링크다. extra를 넘기면 분야와 마감·결과 사이에 칸이 하나 더 생긴다(연습 기록의 난이도)
// actionText를 넘기지 않으면 이동 버튼 모양 없이 줄 전체만 링크다. 좁은 칸에 넣는 목록에서 쓴다(연습 시작 화면의 최근 기록)
export default function SolutionRow({ to, title, companyName, meta, fieldNames = [], extra, actionText, children }) {
  // 지금 목록 주소. 풀이 화면에서 나갈 때 이곳으로 돌아온다
  const { pathname, search } = useLocation()

  return (
    <li>
      <Link
        to={to}
        state={{ from: `${pathname}${search}` }}
        className={`group grid gap-3 px-5 py-4 hover:bg-canvas lg:items-center ${
          extra && !actionText
            ? 'lg:gap-3 lg:grid-cols-[minmax(0,55fr)_minmax(0,20fr)_minmax(0,10fr)_minmax(0,15fr)]'
            : extra
              ? 'lg:gap-6 lg:grid-cols-[minmax(0,40fr)_minmax(0,20fr)_minmax(0,10fr)_minmax(0,15fr)_minmax(0,15fr)]'
              : 'lg:gap-6 lg:grid-cols-[minmax(0,37fr)_minmax(0,22fr)_minmax(0,28fr)_minmax(0,15fr)]'
        }`}
      >
        {/* 문제 제목과 기업. 연습 문제는 기업이 없다 */}
        <div className="min-w-0">
          <p className="truncate text-[15.5px] font-extrabold">{title}</p>
          {(companyName || meta) && (
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 text-[13px] text-muted tabular-nums">
              {companyName && (
                <span className="flex items-center gap-1.5">
                  <Building2 aria-hidden="true" size={13} />
                  {companyName}
                </span>
              )}
              {meta && <span>{meta}</span>}
            </p>
          )}
        </div>

        {/* 분야 */}
        <div className="flex flex-wrap gap-1.5">
          {fieldNames.map((name) => (
            <FieldChip key={name} name={name} />
          ))}
        </div>

        {/* 추가 칸. 있을 때만 그린다 */}
        {extra && <div className="text-[14px] font-extrabold break-keep">{extra}</div>}

        {/* 마감일이나 결과. 이동 버튼이 없는 줄은 오른쪽 끝에 맞춘다 */}
        <div
          className={`text-[14px] font-extrabold break-keep tabular-nums ${actionText ? '' : 'lg:flex lg:justify-end'}`}
        >
          {children}
        </div>

        {/* 이동 버튼 모양. 줄이 링크라서 버튼을 쓰지 않는다. actionText가 없으면 그리지 않는다 */}
        {actionText && (
          <span className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-lg border border-line bg-surface px-4 text-[13px] font-extrabold whitespace-nowrap group-hover:text-blue-ink lg:justify-self-end">
            {actionText}
            <ArrowRight aria-hidden="true" size={15} />
          </span>
        )}
      </Link>
    </li>
  )
}
