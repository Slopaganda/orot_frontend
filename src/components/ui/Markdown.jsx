import ReactMarkdown from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'

const withoutNode = (props) => {
  const rest = { ...props }
  delete rest.node
  return rest
}

const styled = (Tag, className) =>
  function Styled(props) {
    return <Tag className={className} {...withoutNode(props)} />
  }

const COMPONENTS = {
  h1: styled('h3', 'mb-2 mt-6 text-lg font-extrabold tracking-tight text-ink first:mt-0'),
  h2: styled('h3', 'mb-2 mt-6 text-[17px] font-extrabold tracking-tight text-ink first:mt-0'),
  h3: styled('h4', 'mb-2 mt-5 text-[15.5px] font-extrabold text-ink first:mt-0'),
  h4: styled('h5', 'mb-2 mt-4 font-extrabold text-ink first:mt-0'),
  p: styled('p', 'mb-3 last:mb-0'),
  ul: styled('ul', 'mb-3 list-disc pl-6 last:mb-0'),
  ol: styled('ol', 'mb-3 list-decimal pl-6 last:mb-0'),
  li: styled('li', 'mt-1'),
  strong: styled('strong', 'font-extrabold text-ink'),
  blockquote: styled('blockquote', 'mb-3 border-l-4 border-line pl-4 text-muted'),
  pre: styled('pre', 'mb-3 overflow-x-auto rounded-xl bg-point-light px-4 py-3 text-[13px] leading-[1.75] text-ink [&>code]:bg-transparent [&>code]:p-0'),
  code: styled('code', 'rounded bg-point-light px-1 py-0.5 font-mono text-[0.9em] text-ink'),
  th: styled('th', 'border border-line bg-canvas px-3 py-2 text-left font-bold text-ink'),
  td: styled('td', 'border border-line px-3 py-2'),
  a: function Link(props) {
    return <a className="text-point underline" target="_blank" rel="noreferrer noopener" {...withoutNode(props)} />
  },
  table: function Table(props) {
    return (
      <div className="mb-3 overflow-x-auto">
        <table className="w-full border-collapse text-sm" {...withoutNode(props)} />
      </div>
    )
  },
}

// 마크다운 글을 그린다 (remark-gfm 포함, 엔터 한 번도 줄바꿈으로 보인다). 외부로 요청이 나가지 않게 이미지는 그리지 않는다
// - plugins: 더 쓸 remark 플러그인. 예) 인용한 문장을 칠하는 플러그인
//   줄바꿈 플러그인이 글의 위치 정보를 지우므로, 위치가 필요한 플러그인은 그보다 앞에 둔다
export default function Markdown({ children, plugins = [], className = '', disableLinks = false }) {
  return (
    <div className={`break-keep ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, ...plugins, remarkBreaks]}
        components={COMPONENTS}
        disallowedElements={disableLinks ? ['img', 'a'] : ['img']}
        skipHtml={disableLinks}
        unwrapDisallowed={disableLinks}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
