import { useState } from 'react'
import { isCancel } from 'axios'
import { FileText, Paperclip, X } from 'lucide-react'
import { useDeleteAttachment, useUploadAttachment } from '../../../../hooks/useSubmission.js'
import { errorMessage } from '../../../../utils/apiError.js'
import { formatFileSize } from '../../../../utils/fileSize.js'
import DeleteAttachmentDialog from '../dialogs/DeleteAttachmentDialog.jsx'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const MAX_FILE_COUNT = 5
const EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'txt', 'md', 'java', 'py', 'js', 'ts', 'kt', 'sql', 'json', 'yml', 'yaml']
const ACCEPT = EXTENSIONS.map((ext) => `.${ext}`).join(',')

function rejectReason(file) {
  const ext = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : ''
  if (!EXTENSIONS.includes(ext)) return '올릴 수 없는 파일 형식이에요'
  if (file.size === 0) return '빈 파일은 올릴 수 없어요'
  if (file.size > MAX_FILE_SIZE) return `${formatFileSize(file.size)} · 10MB가 넘어 올릴 수 없어요`
  return ''
}

let nextKey = 0

// 첨부파일 목록과 올리기 칸. 올리는 중이거나 거절된 파일은 따로 들고 있다
export default function AttachmentList({ submissionId, attachments, disabled }) {
  const upload = useUploadAttachment()
  const remove = useDeleteAttachment()

  const [pending, setPending] = useState([])
  const [dragging, setDragging] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const uploadingCount = pending.filter((item) => !item.error).length
  const total = attachments.length + uploadingCount
  const canAdd = !disabled && total < MAX_FILE_COUNT

  const updateItem = (key, patch) => setPending((items) => items.map((item) => (item.key === key ? { ...item, ...patch } : item)))
  const dropItem = (key) => setPending((items) => items.filter((item) => item.key !== key))

  const addFiles = (files) => {
    let slots = MAX_FILE_COUNT - total

    for (const file of files) {
      const key = nextKey++
      const reason = slots > 0 ? rejectReason(file) : '첨부는 최대 5개까지 올릴 수 있어요'
      if (reason) {
        setPending((items) => [...items, { key, name: file.name, error: reason }])
        continue
      }

      slots -= 1
      const controller = new AbortController()
      setPending((items) => [...items, { key, name: file.name, size: file.size, progress: 0, controller }])

      upload
        .mutateAsync({
          submissionId,
          file,
          signal: controller.signal,
          onProgress: (progress) => updateItem(key, { progress }),
        })
        .then(
          () => dropItem(key),
          (error) => {
            if (isCancel(error)) return
            updateItem(key, { error: errorMessage(error, '올리지 못했어요. 다시 시도해 주세요'), controller: null })
          },
        )
    }
  }

  const dismiss = (item) => {
    item.controller?.abort()
    dropItem(item.key)
  }

  const askDelete = (file) => {
    remove.reset()
    setDeleteTarget(file)
  }
  const confirmDelete = () =>
    remove.mutate({ submissionId, attachmentId: deleteTarget.attachmentId }, { onSuccess: () => setDeleteTarget(null) })

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    if (canAdd) addFiles([...e.dataTransfer.files])
  }

  const row = 'flex items-center gap-2.5 rounded-[14px] py-2.5 pl-3 pr-1 ring-1 ring-inset'
  const iconBox = 'flex h-[34px] w-[34px] flex-none items-center justify-center rounded-[10px] bg-surface ring-1 ring-line ring-inset'
  const closeButton = 'flex h-9 w-9 flex-none cursor-pointer items-center justify-center rounded-lg text-muted hover:bg-canvas hover:text-ink disabled:cursor-default disabled:opacity-40'

  return (
    <section className="border-t border-line pt-5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[15px] font-extrabold tracking-tight">
          첨부파일 <span className="text-[12.5px] font-semibold text-muted">선택</span>
        </h2>
        <span className="text-[12.5px] font-bold text-muted tabular-nums">
          {total} / {MAX_FILE_COUNT}
        </span>
      </div>

      {canAdd && (
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`mt-2.5 flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border-[1.5px] border-dashed text-[13.5px] font-bold ${
            dragging ? 'border-point bg-point-light' : 'border-field bg-canvas'
          }`}
        >
          <Paperclip aria-hidden="true" size={20} className="mb-1 text-muted" />
          파일을 끌어다 놓거나 눌러서 고르기
          <span className="text-xs font-medium text-muted">PDF · 이미지 · 설계도 · 코드 · 한 파일 10MB</span>
          <input
            type="file"
            multiple
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => {
              addFiles([...e.target.files])
              e.target.value = ''
            }}
          />
        </label>
      )}

      <p className="mt-2.5 text-xs text-muted">출제 기업과 나만 열어 볼 수 있어요.</p>

      {/* 올린 파일은 안내 아래에 쌓는다 */}
      <ul className="mt-3 flex flex-col gap-2 empty:mt-0">
        {attachments.map((file) => (
          <li key={file.attachmentId} className={`${row} bg-surface ring-line`}>
            <span className={`${iconBox} text-label`}>
              <FileText aria-hidden="true" size={18} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-bold">{file.fileName}</span>
              <span className="block text-xs font-semibold text-muted tabular-nums">{formatFileSize(file.size)}</span>
            </span>
            <button
              type="button"
              aria-label={`${file.fileName} 지우기`}
              onClick={() => askDelete(file)}
              disabled={disabled || remove.isPending}
              className={closeButton}
            >
              <X aria-hidden="true" size={15} strokeWidth={2} />
            </button>
          </li>
        ))}

        {pending.map((item) => (
          <li key={item.key} className={`${row} ${item.error ? 'bg-error-bg ring-error-line' : 'bg-point-light ring-point-line'}`}>
            <span className={`${iconBox} ${item.error ? 'text-error' : 'text-point'}`}>
              <FileText aria-hidden="true" size={18} strokeWidth={1.8} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13.5px] font-bold">{item.name}</span>
              {item.error ? (
                <span role="alert" className="block break-keep text-xs font-semibold text-error">
                  {item.error}
                </span>
              ) : (
                <>
                  <span className="block text-xs font-semibold text-point tabular-nums">올리는 중 · {item.progress}%</span>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-sm bg-line">
                    <i className="block h-full rounded-sm bg-point" style={{ width: `${item.progress}%` }} />
                  </span>
                </>
              )}
            </span>
            <button
              type="button"
              aria-label={item.error ? `${item.name} 목록에서 빼기` : `${item.name} 올리기 취소`}
              onClick={() => dismiss(item)}
              className={closeButton}
            >
              <X aria-hidden="true" size={15} strokeWidth={2} />
            </button>
          </li>
        ))}
      </ul>

      {deleteTarget && !disabled && (
        <DeleteAttachmentDialog
          fileName={deleteTarget.fileName}
          deleting={remove.isPending}
          error={remove.isError ? errorMessage(remove.error, '파일을 지우지 못했어요. 다시 시도해 주세요.') : ''}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  )
}
