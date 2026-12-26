import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FieldLabel from '../../../../components/ui/FieldLabel.jsx'
import AdminHeading from '../../../../components/ui/AdminHeading.jsx'
import Button from '../../../../components/ui/Button.jsx'
import Badge from '../../../../components/ui/Badge.jsx'
import FieldChip from '../../../../components/ui/FieldChip.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import Input from '../../../../components/ui/Input.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import { PATH } from '../../../../constants/paths.js'
import { DIFFICULTY_LABEL } from '../../../../constants/practice.js'
import { useSaveAdminPracticeProblem } from '../../../../hooks/useAdmin.js'
import { errorMessage } from '../../../../utils/apiError.js'
import { sumMaxScore } from '../../../user/practice/utils/practiceFormat.js'
import { DIFFICULTY_TONE } from '../utils/difficultyTone.js'
import CriteriaTable from './CriteriaTable.jsx'
import PracticeStatusBadge from './PracticeStatusBadge.jsx'

// PC에서는 카드 안에서만 스크롤한다
const CARD_STYLE =
  'min-w-0 rounded-[22px] bg-surface p-5 shadow-sm ring-1 ring-ink/5 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain scrollbar-card'
const TEXTAREA_STYLE = 'resize-y py-3 leading-6'
const READONLY_STYLE = 'whitespace-pre-wrap wrap-anywhere rounded-xl bg-canvas px-3.5 py-2.5 text-[13.5px] text-label'

// 연습 문제 검토·수정 양식. 제목·상황·요구사항만 고칠 수 있다
export default function ReviewForm({ problem }) {
  const [form, setForm] = useState({
    title: problem.title,
    situation: problem.situation,
    requirement: problem.requirement,
  })
  // 열려 있는 확인 창. 'save' | 'publish' | 'leave', 닫혀 있으면 null
  const [confirm, setConfirm] = useState(null)
  const save = useSaveAdminPracticeProblem()
  const navigate = useNavigate()

  // 공개한 문제는 서버가 수정을 받지 않는다
  const isPublished = problem.status === 'PUBLISHED'
  // 공개를 요청했는데 서버의 숫자 검사에 걸려 저장만 된 경우
  const isHeld = save.variables?.publish && save.data?.status === 'NEEDS_CHECK'
  const isBlank = Object.values(form).some((value) => !value.trim())
  const isDirty = Object.entries(form).some(([key, value]) => value.trim() !== problem[key].trim())

  // 저장하지 않고 새로고침하거나 창을 닫으면 브라우저가 한 번 더 묻는다
  useEffect(() => {
    if (!isDirty) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const handleChange = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value })
    // 다시 고치기 시작하면 '저장했어요'를 지운다
    if (save.isSuccess) save.reset()
  }

  const openConfirm = (type) => {
    save.reset()
    setConfirm(type)
  }

  const handleSave = () => {
    save.mutate(
      { practiceProblemId: problem.practiceProblemId, ...form, publish: confirm === 'publish' },
      { onSuccess: () => setConfirm(null) },
    )
  }

  const goList = () => navigate(PATH.ADMIN_PRACTICE)

  return (
    // PC: 화면 높이에 맞추고(헤더·여백 8rem 제외), 뒤로 가기와 제목은 두고 카드 안만 스크롤한다
    <div className="flex flex-col lg:h-[calc(100dvh-8rem)] lg:min-h-120">
      <Button
        variant="text"
        size="sm"
        className="mb-1 self-start px-0!"
        onClick={() => (isDirty ? openConfirm('leave') : goList())}
      >
        ← 목록으로
      </Button>
      <AdminHeading
        title="연습 문제 검토·수정"
        description={
          <span className="flex flex-wrap items-center gap-1.5">
            <FieldChip name={problem.fieldName} />
            <Badge tone={DIFFICULTY_TONE[problem.difficulty]}>{DIFFICULTY_LABEL[problem.difficulty]}</Badge>
            <PracticeStatusBadge status={isPublished ? 'PUBLISHED' : 'NEEDS_CHECK'} />
          </span>
        }
      />

      <div className="grid items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-rows-[minmax(0,1fr)] lg:items-stretch lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className={CARD_STYLE}>
          <div className="mt-4">
            <FieldLabel id="practice-title" title="제목" />
          </div>
          <Input
            id="practice-title"
            maxLength={200}
            value={form.title}
            onChange={handleChange('title')}
            readOnly={isPublished}
          />

          <div className="mt-4">
            <FieldLabel id="practice-situation" title="문제 상황" />
          </div>
          <Input
            as="textarea"
            id="practice-situation"
            rows={12}
            maxLength={4000}
            readOnly={isPublished}
            value={form.situation}
            onChange={handleChange('situation')}
            className={TEXTAREA_STYLE}
          />

          <div className="mt-4">
            <FieldLabel id="practice-requirement" title="요구사항" />
          </div>
          <Input
            as="textarea"
            id="practice-requirement"
            rows={5}
            maxLength={4000}
            readOnly={isPublished}
            value={form.requirement}
            onChange={handleChange('requirement')}
            className={TEXTAREA_STYLE}
          />

          <h2 className="mt-6 text-[15px] font-extrabold">참여자에게 보이지 않는 정보</h2>
          <div className="mt-4">
            <FieldLabel title="출제 의도" />
          </div>
          <p className={READONLY_STYLE}>{problem.intent}</p>
          <div className="mt-4">
            <FieldLabel title="계산식" />
          </div>
          <p className={READONLY_STYLE}>{problem.formula}</p>
        </section>

        <section className={CARD_STYLE}>
          <h2 className="text-base font-extrabold">평가 기준표</h2>
          <CriteriaTable criteria={problem.criteria} />
          <p className="mt-3 text-right text-sm font-extrabold">
            합계 {sumMaxScore(problem.criteria)} / 100점 · 통과 기준 {problem.passScore}점
          </p>

          {problem.checkReason && (
            <NoticeBox className="mt-4">
              <p className="whitespace-pre-line wrap-anywhere">확인 필요 이유: {problem.checkReason}</p>
            </NoticeBox>
          )}

          {isBlank && (
            <p role="alert" className="mt-3 text-[13px] text-error">
              제목, 문제 상황, 요구사항을 모두 입력해 주세요.
            </p>
          )}
          {save.isSuccess && (
            <p role="status" className="mt-3 text-[13px] font-semibold text-success">
              {isHeld ? '저장했지만 공개하지 못했어요. 확인 필요 이유를 확인해 주세요.' : '저장했어요.'}
            </p>
          )}

          {isPublished ? (
            <p className="mt-4.5 text-[13px] text-muted">공개한 문제는 수정할 수 없어요.</p>
          ) : (
            <div className="mt-4.5 flex gap-2">
              <Button variant="outline" className="flex-1" disabled={isBlank} onClick={() => openConfirm('save')}>
                저장
              </Button>
              <Button className="flex-1" disabled={isBlank} onClick={() => openConfirm('publish')}>
                저장 후 공개
              </Button>
            </div>
          )}
        </section>
      </div>

      {(confirm === 'save' || confirm === 'publish') && (
        <ConfirmDialog
          id="practice-save-dialog"
          title={confirm === 'publish' ? '저장하고 공개할까요?' : '수정한 내용을 저장할까요?'}
          description={
            confirm === 'publish'
              ? '숫자 검사를 통과하면 참여자에게 출제되기 시작해요. 공개한 뒤에는 수정할 수 없어요.'
              : '상태는 확인 필요로 남아요.'
          }
          onCancel={() => setConfirm(null)}
          dismissible={!save.isPending}
        >
          {save.isError && (
            <p role="alert" className="text-[13px] text-error">
              {errorMessage(save.error, '저장하지 못했어요. 잠시 후 다시 시도해 주세요.')}
            </p>
          )}
          <Button onClick={handleSave} disabled={save.isPending}>
            {save.isPending ? '저장 중...' : confirm === 'publish' ? '저장 후 공개' : '저장'}
          </Button>
          <Button variant="text" onClick={() => setConfirm(null)} disabled={save.isPending}>
            취소
          </Button>
        </ConfirmDialog>
      )}

      {confirm === 'leave' && (
        <ConfirmDialog
          id="practice-leave-dialog"
          title="저장하지 않고 나갈까요?"
          description="수정한 내용이 사라져요."
          onCancel={() => setConfirm(null)}
        >
          <Button onClick={goList}>나가기</Button>
          <Button variant="text" onClick={() => setConfirm(null)}>
            계속 수정
          </Button>
        </ConfirmDialog>
      )}
    </div>
  )
}
