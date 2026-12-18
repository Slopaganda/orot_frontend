// 상태를 보여 주는 알약. 글자색과 배경색은 className으로 넘긴다
export default function Badge({ className = '', ...props }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-extrabole ${className}`}
      {...props}
    />
  )
}
