import { FileText } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { useDownloadReviewAttachment } from '../../../../hooks/useAnswerReviews.js'
import { errorCode } from '../../../../utils/apiError.js'
import { formatFileSize } from '../../../../utils/fileSize.js'

const DOWNLOAD_ERRORS = {
  ATTACHMENT_NOT_FOUND: '파일을 찾을 수 없어요.',
  SUBMISSION_NOT_FOUND: '답안을 찾을 수 없어요.',
  PROBLEM_NOT_FOUND: '문제를 찾을 수 없어요.',
}

// 프롬프트 · 첨부 탭. 첨부는 익명 이름(첨부N)으로 받는다
export default function MaterialsTab({ problemId, submissionId, aiUsage, attachments }) {
  const download = useDownloadReviewAttachment()
  const failedId = download.isError ? download.variables.attachmentId : null

  return (
    <>
      <h3 className="text-[15px] font-extrabold">AI 사용 내역</h3>
      {aiUsage ? (
        <p className="mt-2.5 rounded-2xl bg-canvas px-4 py-3.5 text-sm leading-7 whitespace-pre-wrap wrap-anywhere">
          {aiUsage}
        </p>
      ) : (
        <p className="mt-2.5 text-sm text-muted">입력한 AI 사용 내역이 없어요</p>
      )}

      <h3 className="mt-7 text-[15px] font-extrabold">첨부 파일</h3>
      {attachments.length > 0 ? (
        <ul className="mt-2.5 flex flex-col gap-2">
          {attachments.map(({ attachmentId, fileName, fileSize }) => (
            <li key={attachmentId} className="rounded-2xl border border-line px-4 py-3">
              <div className="flex items-center gap-3">
                <FileText aria-hidden="true" size={18} className="flex-none text-muted" />
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-sm font-bold">{fileName}</b>
                  <span className="text-xs text-muted tabular-nums">{formatFileSize(fileSize)}</span>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={download.isPending}
                  aria-label={`${fileName} 받기`}
                  onClick={() => download.mutate({ problemId, submissionId, attachmentId, fileName })}
                >
                  {download.isPending && download.variables.attachmentId === attachmentId ? '받는 중...' : '받기'}
                </Button>
              </div>
              {failedId === attachmentId && (
                <p role="alert" className="mt-2 text-[12.5px] font-semibold break-keep text-error">
                  {DOWNLOAD_ERRORS[errorCode(download.error)] ?? '파일을 받지 못했어요. 잠시 후 다시 시도해 주세요.'}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2.5 text-sm text-muted">첨부한 파일이 없어요</p>
      )}
    </>
  )
}
