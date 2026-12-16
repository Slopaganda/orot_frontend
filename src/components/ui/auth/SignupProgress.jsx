// 회원가입 진행 표시(막대형). steps는 단계 이름 배열, current는 지금 단계(1부터 시작)
export default function SignupProgress({ steps, current }) {
  return (
    <ol aria-label="회원가입 진행 단계" className="mb-[26px] flex gap-2">
      {steps.map((text, index) => {
        const number = index + 1

        return (
          <li
            key={text}
            aria-current={number === current ? 'step' : undefined}
            className="flex flex-1 flex-col gap-1.5"
          >
            {/* 지금 단계와 지난 단계의 막대는 진하게 */}
            <span aria-hidden="true" className={`h-1 rounded-full ${number <= current ? 'bg-ink' : 'bg-line'}`} />
            <span className={`text-xs font-bold ${number === current ? 'text-ink' : 'text-muted'}`}>
              {number}. {text}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
