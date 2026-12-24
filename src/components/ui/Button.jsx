// 버튼 모양
const VARIANTS = {
  primary: 'border-ink bg-ink text-surface',
  outline: 'border-line bg-surface text-ink',
  // 배경이 없는 테두리 버튼. 색이 있는 바탕(메인의 크림색) 위에서 쓴다
  ghost: 'border-ink/20 text-ink',
  text: 'border-transparent text-muted',
  selection: 'border-transparent bg-surface text-ink hover:bg-canvas aria-pressed:border-point-line aria-pressed:bg-point-bg',
  danger: 'border-error bg-error text-surface',
  dangerOutline: 'border-error/30 bg-surface text-error',
}

// 버튼 크기
const SIZES = {
  lg: 'min-h-12 rounded-[12px] px-5 text-[15px] font-extrabold',
  md: 'min-h-11 rounded-[10px] px-4 text-[14.5px] font-bold',
  sm: 'min-h-9 rounded-lg px-3 text-[13px] font-bold',
}

// 공통 버튼. variant는 모양, size는 크기, className은 덧붙일 클래스, 나머지 값은 <button>에 그대로 넘긴다
// 이동하는 버튼은 as={Link}로 링크를 버튼 모양으로 그린다. (예: <Button as={Link} to={PATH.LOGIN}>)
export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}) {
  const isButton = Tag === 'button'

  return (
    <Tag
      {...(isButton ? { type } : {})}
      className={`cursor-pointer border disabled:cursor-default disabled:opacity-40 ${isButton ? '' : 'inline-flex items-center justify-center'} ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
