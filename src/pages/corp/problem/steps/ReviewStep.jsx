import { useState } from 'react'
import { X } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import { isPastDeadline } from '../utils/problemForm.js'

// 고를 수 있는 분야. 서버의 분야 이름과 같아야 한다
const FIELDS = ['백엔드', '프론트엔드', '데이터', 'AI', 'DevOps', '보안']

// 태그 제한(서버와 같다): 개수, 글자 수
const TAG_MAX = 10
const TAG_LENGTH = 30

// 문제 출제 3단계: 분야와 태그를 정하고 게시한다
// - form: 모든 단계의 입력값
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ tags: ['Java'] })
// - onMove: 그 단계로 이동한다. 예) onMove('write')
// - onPublish: 게시(성공하면 true), onDone: 게시를 마친 뒤 나가기
// - saving, publishing: 요청을 보내는 중인지
// - errorMessage: 저장이나 게시에 실패했을 때 보여 줄 문구
export default function ReviewStep({ form, onChange, onMove, onPublish, onDone, saving, publishing, errorMessage }) {
  const { situation, requirement, criteria, settings, fieldNames, tags } = form
  const { visibility, timeLimit, deadlineDate, deadlineTime } = settings

  const [tagText, setTagText] = useState('')
  // 게시 확인 창: 'ask'는 게시할지 묻기, 'done'은 게시 완료
  const [dialog, setDialog] = useState('')

  const busy = saving || publishing

  // 게시하려면 모두 채워야 한다(서버 규칙). 빠진 것의 이름만 모은다
  const missing = [
    !situation.trim() && '문제 상황',
    !requirement.trim() && '요구 사항',
    !criteria.trim() && '평가 기준',
    (!deadlineDate || isPastDeadline(deadlineDate, deadlineTime)) && '마감일',
    fieldNames.length === 0 && '분야',
    tags.length === 0 && '태그',
  ].filter(Boolean)

  // 고른 분야를 다시 누르면 뺀다
  const toggleField = (name) =>
    onChange({ fieldNames: fieldNames.includes(name) ? fieldNames.filter((f) => f !== name) : [...fieldNames, name] })

  const addTag = (e) => {
    // 한글을 조합하는 중의 Enter는 무시한다
    if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
    const tag = tagText.trim()
    if (tag && !tags.includes(tag) && tags.length < TAG_MAX) onChange({ tags: [...tags, tag] })
    setTagText('')
  }

  const publish = async () => {
    setDialog('')
    if (await onPublish()) setDialog('done')
  }

  return (
    <>
      {/* 왼쪽: 분야와 태그 */}
      <section className="flex min-h-0 flex-col rounded-[26px] border border-line bg-surface p-3">
        <div className="min-h-0 flex-1 overflow-auto rounded-[20px] bg-canvas p-5.5">
          <div className="min-h-full rounded-[18px] border border-line bg-surface px-7.5 py-5.5">
            <h2 className="text-lg font-extrabold">분야 <span className="text-[13px] font-semibold text-muted">1개 이상</span></h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {FIELDS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={fieldNames.includes(name)}
                  onClick={() => toggleField(name)}
                  disabled={busy}
                  className="min-h-10 rounded-full border border-line px-4 text-sm font-bold text-muted aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-surface"
                >
                  {name}
                </button>
              ))}
            </div>

            <label htmlFor="problem-tag" className="mt-7 block text-lg font-extrabold">
              기술 태그 <span className="text-[13px] font-semibold text-muted">{tags.length} / {TAG_MAX}</span>
            </label>
            <input
              id="problem-tag"
              value={tagText}
              onChange={(e) => setTagText(e.target.value)}
              onKeyDown={addTag}
              maxLength={TAG_LENGTH}
              disabled={busy || tags.length >= TAG_MAX}
              placeholder="태그를 쓰고 Enter를 눌러 주세요. 예) Java"
              className="mt-3 w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-ink"
            />
            <ul className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <li key={tag} className="flex items-center gap-1.5 rounded-full bg-canvas py-1.5 pl-3.5 pr-2.5 text-sm font-bold">
                  # {tag}
                  <button type="button" disabled={busy} aria-label={`${tag} 태그 삭제`} onClick={() => onChange({ tags: tags.filter((t) => t !== tag) })}>
                    <X aria-hidden="true" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 오른쪽: 게시 전 확인과 버튼 */}
      <aside className="flex min-h-0 flex-col gap-3">
        <div className="min-h-0 flex-1 overflow-auto break-keep rounded-[20px] border border-line bg-surface p-5">
          <h2 className="text-base font-extrabold">게시 전 확인</h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            {visibility === 'private' ? `비공개 · 제한 시간 ${timeLimit}분` : '공개'}
            <br />
            {deadlineDate ? `${deadlineDate.replaceAll('-', '.')} ${deadlineTime} 마감` : '마감일을 정해 주세요'}
          </p>
          <div className="mt-3 flex flex-col items-start gap-1">
            <Button variant="text" size="sm" onClick={() => onMove('write')} disabled={busy}>
              문제 내용 · 게시 설정 수정 ›
            </Button>
            <Button variant="text" size="sm" onClick={() => onMove('rubric')} disabled={busy}>
              요구 사항 · 평가 기준 수정 ›
            </Button>
          </div>
          {missing.length > 0 && (
            <p className="mt-3 text-[13px] font-semibold text-rust">아직 필요해요: {missing.join(', ')}</p>
          )}
          <p className="mt-3 rounded-xl border border-notice-line bg-notice px-3 py-2.5 text-[12.5px] font-semibold leading-[1.6] text-notice-ink">
            게시하면 문제 내용과 평가 기준을 수정할 수 없어요.
          </p>
        </div>

        {errorMessage && (
          <p role="alert" className="break-keep text-[13px] font-semibold text-error">
            {errorMessage}
          </p>
        )}
        <div className="flex gap-2">
          <Button onClick={() => onMove('rubric')} disabled={busy} variant="outline" className="flex-[0.8]">
            ← 이전
          </Button>
          <Button onClick={() => setDialog('ask')} disabled={missing.length > 0 || busy} className="flex-[1.2]">
            {publishing ? '게시 중...' : saving ? '저장 중...' : '게시하기'}
          </Button>
        </div>
      </aside>

      {dialog === 'ask' && (
        <ConfirmDialog
          id="publish-dialog"
          title="문제를 게시할까요?"
          description={'게시하면 참여자 문제 목록에 바로 보여요.\n문제 내용과 평가 기준은 더 이상 고칠 수 없어요.'}
          onCancel={() => setDialog('')}
        >
          <Button onClick={publish}>게시하기</Button>
          <Button variant="outline" onClick={() => setDialog('')}>
            취소
          </Button>
        </ConfirmDialog>
      )}
      {dialog === 'done' && (
        <ConfirmDialog id="done-dialog" title="문제를 게시했어요" onCancel={onDone}>
          <Button onClick={onDone}>확인</Button>
        </ConfirmDialog>
      )}
    </>
  )
}
