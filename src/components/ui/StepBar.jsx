import { Fragment } from 'react'

// 단계 표시줄. steps는 단계 이름 배열, current는 지금 단계(1부터), label은 영역 이름(스크린 리더용)
export default function StepBar({ steps, current, label = '단계' }) {
  return (
    <nav aria-label={label} className="flex h-14 flex-none items-center justify-center gap-4">
      {steps.map((text, index) => {
        const number = index + 1
        const active = number === current

        return (
          // 연결선과 단계를 한 쌍으로 묶는다(Fragment는 화면에 태그를 만들지 않는다)
          <Fragment key={text}>
            {index > 0 && <span aria-hidden="true" className="h-0.5 w-[clamp(2rem,8vw,5.6rem)] rounded-full bg-line" />}
            <span
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-2.5 text-[15px] ${active ? 'font-extrabold text-ink' : 'font-bold text-muted'}`}
            >
              {/* 숫자 동그라미: 지금 단계는 진하게, 나머지는 옅게 */}
              <span
                className={`inline-flex h-[30px] w-[30px] items-center justify-center rounded-full border-[1.5px] text-[13px] font-extrabold ${
                  active ? 'border-ink bg-ink text-surface' : 'border-line bg-surface text-muted'
                }`}
              >
                {number}
              </span>
              {text}
            </span>
          </Fragment>
        )
      })}
    </nav>
  )
}
