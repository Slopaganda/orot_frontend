// 버튼 모양
const VARIANTS = {
  primary: 'border-ink bg-ink text-surface',
  outline: 'border-line bg-surface text-ink',
  text: 'border-transparent text-muted',
}

// 버튼 크기
const SIZES = {
  md: 'min-h-11 px-4 text-[14.5px]',
  sm: 'min-h-9 px-3 text-[13px]',
}

// 공통 버튼. variant는 모양, size는 크기, className은 덧붙일 클래스, 나머지 값은 <button>에 그대로 넘긴다
export default function Button({ variant = 'primary', size = 'md', type = 'button', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-[10px] border font-bold disabled:cursor-default disabled:opacity-40 ${SIZES[size]} ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  )
}
