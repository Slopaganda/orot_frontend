import { Link, useParams } from 'react-router-dom'
import { PATH } from '../../../constants/paths.js'
import { useSubmission } from '../../../hooks/useSubmission.js'
import SolveWorkspace from './components/SolveWorkspace.jsx'
import { errorMessage } from '../../../utils/apiError.js'

function StatusScreen({ title, message }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center font-sans text-ink">
      <h1 className="text-lg font-extrabold tracking-tight">{title}</h1>
      {message && <p className="mt-2 break-keep text-sm leading-6 text-muted">{message}</p>}
      {message && (
        <Link
          to={PATH.PROBLEMS}
          className="mt-5 rounded-[10px] border border-line bg-surface px-4 py-2.5 text-sm font-bold"
        >
          문제 목록으로
        </Link>
      )}
    </main>
  )
}

// 실무 풀이 작성 (/submissions/:submissionId/solve). 풀이를 불러온 뒤 작성 화면을 그린다
export default function SubmissionSolvePage() {
  const { submissionId } = useParams()
  const query = useSubmission(submissionId)

  if (query.data) {
    return (
      <SolveWorkspace key={submissionId} submission={query.data.submission} serverOffset={query.data.serverOffset} />
    )
  }
  if (query.isError) {
    return (
      <StatusScreen title="풀이를 열 수 없어요" message={errorMessage(query.error, '잠시 후 다시 시도해 주세요.')} />
    )
  }
  return <StatusScreen title="풀이를 불러오는 중이에요" />
}
