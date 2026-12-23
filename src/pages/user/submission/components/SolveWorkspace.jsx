import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Check, LogOut, Timer } from 'lucide-react'
import Button from '../../../../components/ui/Button.jsx'
import { queueSave } from '../../../../api/submissionAPI.js'
import {
  useCancelSubmission,
  usePrivacyCheck,
  useSaveSubmission,
  useSubmitSubmission,
} from '../../../../hooks/useSubmission.js'
import CancelDialog from '../dialogs/CancelDialog.jsx'
import CanceledDialog from '../dialogs/CanceledDialog.jsx'
import DoneDialog from '../dialogs/DoneDialog.jsx'
import ExitFailedDialog from '../dialogs/ExitFailedDialog.jsx'
import OneMinuteDialog from '../dialogs/OneMinuteDialog.jsx'
import SaveDialog from '../dialogs/SaveDialog.jsx'
import SubmitDialog from '../dialogs/SubmitDialog.jsx'
import TimeoutDialog from '../dialogs/TimeoutDialog.jsx'
import useAutosave from '../hooks/useAutosave.js'
import useCountdown from '../hooks/useCountdown.js'
import { errorCode, errorMessage } from '../../../../utils/apiError.js'
import { toExitPath } from '../utils/exitPath.js'
import { formatClock, formatDeadline, parseServerTime } from '../utils/time.js'
import AttachmentList from './AttachmentList.jsx'
import Notice from './Notice.jsx'
import ProblemCard from './ProblemCard.jsx'
import SolutionEditor from './SolutionEditor.jsx'
import SolveTimer from './SolveTimer.jsx'

const FIVE_MINUTES = 5 * 60_000
const ONE_MINUTE = 60_000

const SAVE_DIALOGS = ['saved', 'saveFailed']

const LOCKED_TEXT = {
  SUBMITTED: '제출한 풀이예요. 고칠 수 없고, 마감 전까지 취소만 할 수 있어요.',
  CANCELED: '취소한 풀이예요.',
}

// 풀이 작성 화면 본문: 입력·자동 저장·타이머·제출·취소를 맡는다
export default function SolveWorkspace({ submission, serverOffset: initialOffset }) {
  const navigate = useNavigate()
  // 어디서 들어왔는지. 나갈 때 그곳으로 돌아간다
  const { state: locationState } = useLocation()
  const queryClient = useQueryClient()
  const { submissionId, problem } = submission
  const isPrivate = problem.timeLimitMinutes != null

  const [content, setContent] = useState(submission.content ?? '')
  const [aiUsage, setAiUsage] = useState(submission.aiUsage ?? '')
  const [serverOffset, setServerOffset] = useState(initialOffset)
  const [savedAt, setSavedAt] = useState(() => parseServerTime(submission.updatedAt))
  const [folded, setFolded] = useState(!isPrivate)
  const [dialog, setDialog] = useState(null)
  const [oneMinuteClosed, setOneMinuteClosed] = useState(false)
  const [timeoutClosed, setTimeoutClosed] = useState(false)
  const [deadlinePassed, setDeadlinePassed] = useState(false)
  const [submitted, setSubmitted] = useState(null)

  const deadlineMs = parseServerTime(submission.deadlineAt)
  const { now, remaining } = useCountdown(deadlineMs, serverOffset ?? 0)
  const clockKnown = serverOffset != null

  const isDraft = submission.status === 'DRAFT' && !submitted
  const ended = submission.expired || deadlinePassed || (clockKnown && remaining <= 0)
  const editable = isDraft && !ended
  const hot = isDraft && remaining <= FIVE_MINUTES
  const canCancel = ['DRAFT', 'SUBMITTED'].includes(submission.status) && !ended

  const saveMutation = useSaveSubmission()
  const submissionKey = ['submission', String(submissionId)]
  const refresh = () => queryClient.invalidateQueries({ queryKey: submissionKey })

  const autosave = useAutosave({
    value: { content, aiUsage },
    enabled: editable,
    enqueue: (task) => queueSave(submissionId, task),
    save: async (body) => {
      try {
        const { saved, serverOffset: offset } = await saveMutation.mutateAsync({ submissionId, body })
        if (offset != null) setServerOffset(offset)
        setSavedAt(parseServerTime(saved.savedAt))
      } catch (error) {
        if (errorCode(error) === 'SUBMISSION_DEADLINE_PASSED') setDeadlinePassed(true)
        if (errorCode(error) === 'SUBMISSION_NOT_EDITABLE') refresh()
        throw error
      }
    },
  })

  useEffect(() => {
    if (!editable || !autosave.dirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [editable, autosave.dirty])

  // 저장하는 동안 다른 창이 열렸으면 그 창을 그대로 둔다
  const openSaveDialog = (next) => setDialog((current) => (!current || SAVE_DIALOGS.includes(current) ? next : current))
  // 저장 창을 닫으면 번호가 바뀌어, 늦게 온 결과로 창을 다시 열지 않는다
  const saveIdRef = useRef(0)
  const saveDraft = async () => {
    const saveId = ++saveIdRef.current
    try {
      if ((await autosave.saveNow()) !== 'skipped' && saveId === saveIdRef.current) openSaveDialog('saved')
    } catch {
      if (saveId === saveIdRef.current) openSaveDialog('saveFailed')
    }
  }

  const [exiting, setExiting] = useState(false)
  const exitIdRef = useRef(0)
  const exit = async () => {
    const exitId = ++exitIdRef.current
    if (editable && (autosave.dirty || autosave.saving)) {
      setExiting(true)
      try {
        if ((await autosave.saveNow()) === 'skipped') {
          if (exitId === exitIdRef.current) setTimeoutClosed(false)
          return
        }
      } catch {
        if (exitId === exitIdRef.current) setDialog('exitFailed')
        return
      } finally {
        if (exitId === exitIdRef.current) setExiting(false)
      }
    }
    if (exitId === exitIdRef.current) navigate(toExitPath(locationState?.from))
  }
  const stopExit = () => {
    exitIdRef.current += 1
    setExiting(false)
  }
  const stayHere = () => {
    saveIdRef.current += 1
    stopExit()
    setDialog(null)
  }
  useEffect(
    () => () => {
      exitIdRef.current += 1
    },
    [],
  )

  const submitMutation = useSubmitSubmission()
  const privacy = usePrivacyCheck()
  const body = { content, aiUsage: aiUsage.trim() ? aiUsage : null }
  const summary = {
    count: content.length,
    blank: !content.trim(),
    hasAiUsage: Boolean(aiUsage.trim()),
    fileCount: submission.attachments.length,
  }

  const openSubmit = () => {
    submitMutation.reset()
    privacy.mutate(body)
    setDialog('submit')
  }

  const recheckPrivacy = () => privacy.mutate(body)

  const submitIdRef = useRef(0)
  const submitChecked = async () => {
    if (!editable || exiting) return
    const submitId = ++submitIdRef.current
    submitMutation.reset()
    let result
    try {
      result = await privacy.mutateAsync(body)
    } catch {
      result = null
    }
    if (submitId !== submitIdRef.current) return
    if (result?.safe === true) return sendSubmit(result)
    setOneMinuteClosed(true)
    setDialog('submit')
  }

  const submit = () => sendSubmit(privacy.data)

  const sendSubmit = async (check) => {
    if (!editable || exiting || check?.safe !== true) return
    try {
      const result = await submitMutation.mutateAsync({ submissionId, body })
      setSubmitted(result)
      setDialog('done')
    } catch (error) {
      if (errorCode(error) === 'SUBMISSION_DEADLINE_PASSED') setDeadlinePassed(true)
      refresh()
    }
  }
  const submitError = submitMutation.error ? errorMessage(submitMutation.error, '제출하지 못했어요. 잠시 후 다시 시도해 주세요.') : ''

  const cancelMutation = useCancelSubmission()
  const showCanceled = () => {
    stopExit()
    setDialog('canceled')
  }
  const cancel = () =>
    canCancel &&
    cancelMutation.mutate(submissionId, {
      onSuccess: showCanceled,
      onError: async () => {
        await refresh()
        if (queryClient.getQueryData(submissionKey)?.submission.status === 'CANCELED') showCanceled()
      },
    })

  const isSaveDialog = SAVE_DIALOGS.includes(dialog)
  let activeDialog = dialog
  if (ended && (dialog === 'submit' || dialog === 'cancel' || isSaveDialog)) activeDialog = null
  if (!isDraft && (dialog === 'submit' || isSaveDialog)) activeDialog = null
  if (isDraft && ended && !timeoutClosed && dialog !== 'done') activeDialog = 'timeout'
  else if ((!dialog || isSaveDialog) && editable && remaining <= ONE_MINUTE && !oneMinuteClosed) activeDialog = 'oneMinute'

  let saveText = ''
  if (!isDraft) saveText = submission.status === 'CANCELED' ? '취소한 풀이' : '제출 완료'
  else if (autosave.saving) saveText = '저장 중…'
  else if (autosave.failed) saveText = '저장하지 못했어요'
  else if (savedAt) saveText = `${autosave.dirty ? '마지막 저장' : '자동 저장됨'} · ${formatClock(savedAt)}`

  const notes = isPrivate
    ? ['제한 시간이 지나면 제출할 수 없어요.', '풀이를 취소하면 이 문제에 다시 참여할 수 없어요.']
    : ['제출하면 풀이를 고칠 수 없어요.', '공개 문제라 취소한 뒤 다시 도전할 수 있어요.']

  const lockedText = !isDraft ? LOCKED_TEXT[submission.status] ?? '제출한 풀이예요. 고칠 수 없어요.' : ''

  return (
    <div className="flex min-h-screen flex-col bg-canvas font-sans text-[14px] text-ink lg:h-screen lg:min-h-[760px]">
      <header className="grid h-17 flex-none grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center px-8">
        <button type="button" onClick={exit} aria-label="나가기" className="cursor-pointer justify-self-start text-lg font-black tracking-tight">
          OROT
        </button>
        <span className="text-[17px] font-extrabold tracking-tight">실무 풀이 작성</span>
        <div className="flex items-center gap-3.5 justify-self-end">
          {saveText && (
            <span
              role="status"
              className={`inline-flex items-center gap-1.5 text-[13px] font-semibold tabular-nums ${autosave.failed && isDraft ? 'text-error' : 'text-muted'}`}
            >
              {isDraft && !autosave.saving && !autosave.failed && !autosave.dirty && (
                <Check aria-hidden="true" size={15} strokeWidth={2.6} className="text-success" />
              )}
              {saveText}
            </span>
          )}
          <button
            type="button"
            onClick={exit}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full pl-3 pr-3.5 text-sm font-bold text-label hover:bg-surface hover:text-ink"
          >
            <LogOut aria-hidden="true" size={16} strokeWidth={2.2} />
            나가기
          </button>
        </div>
      </header>

      <div className="flex h-14 flex-none items-center justify-center">
        <SolveTimer isPrivate={isPrivate} deadlineMs={deadlineMs} now={now} remaining={remaining} hot={hot || (isDraft && ended)} />
      </div>

      <div className="grid flex-1 grid-cols-1 gap-6 px-[clamp(1rem,3vw,2.5rem)] pt-2 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="풀이 작성" className="flex flex-col rounded-t-[26px] bg-surface px-3 pt-3 shadow-xl ring-1 ring-line lg:min-h-0">
          <div className="flex flex-1 flex-col gap-4 rounded-t-[20px] bg-canvas px-[22px] pb-7 pt-[22px] lg:min-h-0 lg:overflow-auto">
            {hot && editable && (
              <div role="status" className="flex items-center gap-3 rounded-[18px] bg-error/8 px-5 py-3.5 ring-1 ring-error/20">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-surface text-error">
                  <Timer aria-hidden="true" size={16} strokeWidth={2.2} />
                </span>
                <p className="break-keep text-[14.5px] font-bold text-error">
                  {Math.ceil(remaining / ONE_MINUTE)}분 남았어요.{' '}
                  <span className="font-medium">시간이 지나면 제출할 수 없으니 마무리하고 제출해 주세요.</span>
                </p>
              </div>
            )}

            {lockedText && <Notice lines={[lockedText]} />}
            {isDraft && !clockKnown && (
              <Notice lines={['서버 시각을 확인하지 못해 남은 시간은 이 기기 시각으로 보여요. 마감은 서버가 판단해요.']} />
            )}

            <ProblemCard problem={problem} isPrivate={isPrivate} folded={folded} onToggle={() => setFolded((v) => !v)} />

            <SolutionEditor
              value={content}
              onChange={setContent}
              readOnly={!editable || exiting}
              tall={folded}
              canCancel={canCancel}
              onCancel={() => {
                cancelMutation.reset()
                setDialog('cancel')
              }}
            />
          </div>
        </section>

        <aside className="flex flex-col gap-3 pb-6 lg:min-h-0">
          <div className="flex flex-1 flex-col gap-5 rounded-[26px] bg-surface p-[22px] shadow-xl ring-1 ring-line lg:min-h-0 lg:overflow-auto">
            <section>
              <label htmlFor="ai-usage" className="block text-[15px] font-extrabold tracking-tight">
                AI 활용 프롬프트 <span className="text-[12.5px] font-semibold text-muted">선택</span>
              </label>
              <p className="mt-1 break-keep text-[12.5px] leading-[1.55] text-muted">
                AI를 썼다면 프롬프트를 그대로 붙여 넣어 주세요. 기업이 풀이와 함께 봐요.
              </p>
              <textarea
                id="ai-usage"
                value={aiUsage}
                onChange={(e) => setAiUsage(e.target.value)}
                readOnly={!editable || exiting}
                maxLength={20_000}
                className={`mt-3 block min-h-[120px] w-full resize-y rounded-[14px] bg-canvas px-3.5 py-3 text-[13.5px] leading-[1.6] outline-none focus:ring-1 focus:ring-ink ${
                  editable ? 'text-ink' : 'text-muted'
                }`}
              />
            </section>

            <AttachmentList submissionId={submissionId} attachments={submission.attachments} disabled={!editable} />

            <Notice lines={notes} />
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="lg"
              onClick={saveDraft}
              disabled={!editable || autosave.saving || exiting}
              className="flex-1"
            >
              임시 저장
            </Button>
            <Button size="lg" onClick={openSubmit} disabled={!editable || exiting} className="flex-[1.4]">
              제출하기
            </Button>
          </div>
        </aside>
      </div>

      {(activeDialog === 'saved' || activeDialog === 'saveFailed') && (
        <SaveDialog
          failed={activeDialog === 'saveFailed'}
          saving={autosave.saving}
          exiting={exiting}
          onRetry={saveDraft}
          onExit={exit}
          onClose={stayHere}
        />
      )}
      {activeDialog === 'submit' && (
        <SubmitDialog
          summary={summary}
          isPrivate={isPrivate}
          privacy={privacy}
          submitting={submitMutation.isPending}
          error={submitError}
          onRecheck={recheckPrivacy}
          onSubmit={submit}
          onCancel={() => setDialog(null)}
        />
      )}
      {activeDialog === 'oneMinute' && (
        <OneMinuteDialog
          remaining={remaining}
          summary={summary}
          checking={privacy.isPending}
          submitting={submitMutation.isPending}
          error={submitError}
          onSubmit={submitChecked}
          onCancel={() => {
            submitIdRef.current += 1
            setOneMinuteClosed(true)
            setDialog(null)
          }}
        />
      )}
      {activeDialog === 'done' && (
        <DoneDialog
          submissionId={submissionId}
          anonymousNo={submitted?.anonymousNo}
          problemDeadline={formatDeadline(parseServerTime(problem.deadlineAt))}
          onClose={() => setDialog(null)}
        />
      )}
      {activeDialog === 'cancel' && (
        <CancelDialog
          isPrivate={isPrivate}
          canceling={cancelMutation.isPending}
          error={cancelMutation.error ? errorMessage(cancelMutation.error, '취소하지 못했어요. 잠시 후 다시 시도해 주세요.') : ''}
          onConfirm={cancel}
          onCancel={() => setDialog(null)}
        />
      )}
      {activeDialog === 'canceled' && (
        <CanceledDialog isPrivate={isPrivate} onClose={() => navigate(toExitPath(locationState?.from), { replace: true })} />
      )}
      {activeDialog === 'exitFailed' && (
        <ExitFailedDialog
          retrying={exiting}
          onRetry={exit}
          onDiscard={() => {
            autosave.discard()
            navigate(toExitPath(locationState?.from))
          }}
          onCancel={stayHere}
        />
      )}
      {activeDialog === 'timeout' && <TimeoutDialog timeLimitMinutes={problem.timeLimitMinutes} onClose={() => setTimeoutClosed(true)} />}
    </div>
  )
}
