import { FileText } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { useDownloadAttachment, useSubmission } from '../../../../hooks/useSubmission.js'
import { errorCode } from '../../../../utils/apiError.js'
import { formatFileSize } from '../../../../utils/fileSize.js'

// 결과 화면의 내 첨부 파일 카드. 첨부 목록은 풀이 조회에서 가져온다
export default function MyAttachments({ submissionId }) {
  const { data, isPending, isError, refetch } = useSubmission(submissionId)
  const download = useDownloadAttachment()
  const failedId = download.isError ? download.variables.attachmentId : null
  const attachments = data?.submission.attachments ?? []

  return (
    <section className="rounded-[20px] bg-surface p-5 shadow-sm ring-1 ring-ink/5 md:p-7">
      <h2 className="text-[17px] font-extrabold tracking-tight">첨부 파일</h2>

      {isPending && <p className="mt-2.5 text-sm text-muted">첨부 파일을 불러오는 중이에요.</p>}

      {isError && (
        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-sm text-muted">
          첨부 파일을 불러오지 못했어요.
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            다시 불러오기
          </Button>
        </div>
      )}

      {data && attachments.length === 0 && <p className="mt-2.5 text-sm text-muted">첨부한 파일이 없어요.</p>}

      {attachments.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {attachments.map(({ attachmentId, fileName, size }) => (
            <li key={attachmentId} className="rounded-[14px] px-3 py-2.5 ring-1 ring-line ring-inset">
              <div className="flex items-center gap-2.5">
                <FileText aria-hidden="true" size={18} strokeWidth={1.8} className="flex-none text-label" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-bold">{fileName}</span>
                  <span className="block text-xs font-semibold text-muted tabular-nums">{formatFileSize(size)}</span>
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={download.isPending}
                  aria-label={`${fileName} 받기`}
                  onClick={() => download.mutate({ submissionId, attachmentId, fileName })}
                >
                  {download.isPending && download.variables.attachmentId === attachmentId ? '받는 중...' : '받기'}
                </Button>
              </div>
              {failedId === attachmentId && (
                <p role="alert" className="mt-2 text-[12.5px] font-semibold break-keep text-error">
                  {errorCode(download.error) === 'ATTACHMENT_NOT_FOUND'
                    ? '파일을 찾을 수 없어요.'
                    : '파일을 받지 못했어요. 잠시 후 다시 시도해 주세요.'}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
