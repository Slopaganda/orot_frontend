// 마크다운이 아닌 글을 적힌 그대로 보여 준다. 줄바꿈과 들여쓰기를 살리고, '■'로 시작하는 머리글 줄만 굵게 한다
// AI 연습 문제의 상황과 요구사항에 쓴다. 코드의 '#'이나 '-'가 섞여 있어, Markdown으로 그리면 큰 제목이나 목록으로 바뀐다
export default function PlainText({ children, className = '' }) {
  return (
    <div className={`text-[15px] leading-[1.78] break-keep whitespace-pre-wrap wrap-anywhere text-label ${className}`}>
      {children.split('\n').map((line, index) =>
        line.startsWith('■') ? (
          <p key={index} className="mt-1 font-extrabold text-ink first:mt-0">
            {line}
          </p>
        ) : (
          // 빈 줄도 한 줄만큼 자리를 차지한다
          <p key={index} className="min-h-[1.78em]">
            {line}
          </p>
        ),
      )}
    </div>
  )
}
