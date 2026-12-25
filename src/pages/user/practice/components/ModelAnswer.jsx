import { Lock } from 'lucide-react'

// 정답과 해설. 이 문제를 통과한 적이 있을 때만 서버가 modelAnswer를 준다
// 없으면 통과한 뒤에 볼 수 있다고만 알린다
export default function ModelAnswer({ modelAnswer }) {
  // 해설은 한 줄에 하나씩 '- '로 시작한다. 코드가 섞여 있어 마크다운으로 바꾸지 않고 글자 그대로 보여 준다
  const explanations = (modelAnswer?.explanation ?? '')
    .split('\n')
    .map((line) => line.replace(/^- /, ''))
    .filter((line) => line.trim() !== '')

  if (!modelAnswer) {
    return (
      <p className="mt-4 flex items-start gap-2 rounded-[18px] border border-line bg-surface px-4 py-4 text-[13.5px] leading-6 break-keep text-label sm:px-5.5">
        <Lock aria-hidden="true" size={16} className="mt-1 flex-none text-muted" />
        정답과 해설은 이 문제를 통과하면 볼 수 있어요. 부족한 항목을 보고 다시 풀어 보세요.
      </p>
    )
  }

  return (
    <details className="group mt-4 rounded-[18px] border border-line bg-surface">
      <summary className="cursor-pointer list-none px-4 py-4 text-[15px] font-extrabold sm:px-5.5">
        정답과 해설 보기
        <span className="ml-2 text-[12.5px] font-semibold text-muted group-open:hidden">펼치기</span>
      </summary>

      <div className="flex flex-col gap-5 border-t border-line px-4 py-5 sm:px-5.5">
        <ol className="flex flex-col gap-4">
          {modelAnswer.items.map((item, index) => (
            <li key={item.practiceCriteriaId} className="flex items-start gap-3">
              <span className="mt-0.5 text-[13px] font-extrabold text-muted">{index + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-6 font-bold break-keep">{item.item}</p>
                {/* 정답 찾기 항목은 정답 값, 조건 판단 항목은 답안에 들어가야 하는 내용을 보여 준다 */}
                {item.expectedValue && (
                  <p className="mt-1.5 text-[13.5px] leading-6 break-words">
                    정답 <strong className="ml-1 font-extrabold">{item.expectedValue}</strong>
                  </p>
                )}
                {item.conditions?.length > 0 && (
                  <ul className="mt-1.5 list-disc pl-4.5 text-[13.5px] leading-6 break-keep text-label">
                    {item.conditions.map((condition) => (
                      <li key={condition}>{condition}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>

        {explanations.length > 0 && (
          <div className="rounded-xl bg-canvas px-4 py-3">
            <h3 className="text-[13.5px] font-extrabold">해설</h3>
            <ul className="mt-1.5 flex list-disc flex-col gap-1.5 pl-4.5 text-[13.5px] leading-6 break-words whitespace-pre-wrap text-label">
              {explanations.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  )
}
