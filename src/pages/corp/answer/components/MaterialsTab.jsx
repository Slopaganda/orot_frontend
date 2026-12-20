import { FileText } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { formatFileSize } from '../../../../utils/fileSize.js'

// 프롬프트 · 첨부 탭. 기업용 첨부 다운로드 API가 아직 없어 [받기]는 눌리지 않는다
export default function MaterialsTab({ aiUsage, attachments }) {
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
        <>
          <ul className="mt-2.5 flex flex-col gap-2">
            {attachments.map(({ attachmentId, fileName, fileSize }) => (
              <li key={attachmentId} className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
                <FileText aria-hidden="true" size={18} className="flex-none text-muted" />
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-sm font-bold">{fileName}</b>
                  <span className="text-xs text-muted tabular-nums">{formatFileSize(fileSize)}</span>
                </span>
                <Button variant="outline" size="sm" disabled aria-label={`${fileName} 받기`}>
                  받기
                </Button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12.5px] text-muted">파일 받기는 아직 준비 중이에요.</p>
        </>
      ) : (
        <p className="mt-2.5 text-sm text-muted">첨부한 파일이 없어요</p>
      )}
    </>
  )
}
