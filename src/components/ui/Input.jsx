// 입력칸 모양
const BASE_STYLE =
  'min-h-[46px] w-full min-w-0 rounded-[10px] border border-field bg-surface px-3.5 text-[14.5px] outline-none focus:border-ink focus:ring-3 focus:ring-ink/8 read-only:bg-canvas read-only:text-muted'

// 공통 입력칸. className은 덧붙일 클래스, 나머지 값은 <input>에 그대로 넘긴다
// 여러 줄 입력칸은 as="textarea"로 같은 모양을 쓴다
export default function Input({ as: Tag = 'input', className = '', ...props }) {
  return <Tag className={`${BASE_STYLE} ${className}`.trim()} {...props} />
}
