import { Fragment } from 'react'

// 단계 표시. steps는 단계 이름 배열, current는 지금 단계(1부터 시작)
export default function StepBar({ steps, current, label = '단계' }) {
  return (
    // label은 이 영역 전체의 이름이다(예: "출제 단계", "회원가입 단계"). 스크린 리더가 사용한다.
    <nav aria-label={label} className="flex h-14 flex-none items-center justify-center gap-4">
      {steps.map((text, index) => {
        const number = index + 1
        const active = number === current

        return (
          // 연결선과 단계를 한 쌍으로 묶되 화면에는 불필요한 태그를 만들지 않으려고 Fragment를 쓴다
          <Fragment key={text}>
            {/* 첫 단계 앞에는 선이 없고, 그 뒤 단계부터 앞에 선을 그린다. 선 길이는 화면 너비에 따라 2rem~5.6rem */}
            {index > 0 && <span aria-hidden="true" className="h-0.5 w-[clamp(2rem,8vw,5.6rem)] rounded-full bg-line" />}
            <span
              // 스크린 리더용: 현재 단계에만 붙여 "현재 단계"로 읽히게 한다
              aria-current={active ? 'step' : undefined}
              className={`flex items-center gap-2.5 text-[15px] ${active ? 'font-extrabold text-ink' : 'font-bold text-muted'}`}
            >
              {/* 숫자 동그라미: 지금 단계는 진하게, 나머지는 흰 바탕에 옅은 테두리 */}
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
