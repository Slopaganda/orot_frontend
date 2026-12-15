import { useEffect, useState } from 'react'
import analyzingImage from '../../../../assets/ai-analyzing.svg'
import Button from '../../../../components/ui/Button.jsx'
import ConfirmDialog from '../../../../components/ui/ConfirmDialog.jsx'
import AnalyzingCards from '../components/AnalyzingCards.jsx'
import FieldPicker from '../components/FieldPicker.jsx'
import NoticeBox from '../../../../components/ui/NoticeBox.jsx'
import PublishPreview from '../components/PublishPreview.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import TagEditor from '../components/TagEditor.jsx'
import { parseDate, toDday } from '../../../../utils/date.js'
import { isPastDeadline } from '../utils/problemForm.js'

// AI 분석 화면을 최소한 보여 주는 시간(ms). 답이 더 빨리 와도 이만큼은 기다린다
const MIN_ANALYZING_MS = 5000

// 문제 출제 3단계: AI 분석 중 → 분야 → 기술 태그 → 게시 확인, 네 화면을 차례로 보여 준다
// - form: 모든 단계의 입력값. 이 단계에서는 fieldNames, tags를 고치고,
//   title, situation, requirement, criteria, settings는 게시 확인에 읽기만 한다
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ tags: ['Java'] })
// - onSave: 바뀐 것이 있으면 저장한다. 실패하면 false
// - onMove: 저장하고 다른 단계로 이동한다. 예) onMove('write')
// - onPublish: 게시(성공하면 true), onDone: 게시를 마친 뒤 나가기
// - canAnalyze: 추천을 받을 수 있는 글(제목, 상황, 요구사항)이 모두 있는지
// - analyzing: AI 추천을 기다리는 중인지. analyzeError: 추천에 실패했을 때의 문구(없으면 빈 값)
// - saving, publishing: 요청을 보내는 중인지
// - errorMessage: 저장이나 게시에 실패했을 때 보여 줄 문구
export default function ReviewStep({ form, onChange, onSave, onMove, onPublish, onDone, canAnalyze, analyzing, analyzeError, saving, publishing, errorMessage }) {
  const { situation, requirement, criteria, settings, fieldNames, tags } = form
  const { deadlineDate, deadlineTime } = settings

  // 지금 화면: 'analyzing' | 'field' | 'tag' | 'confirm'. 주소에는 남기지 않는다
  // 추천을 기다리는 중에 들어왔을 때만 분석 화면부터 시작한다(새로고침했을 때는 바로 분야 화면)
  const [view, setView] = useState(analyzing ? 'analyzing' : 'field')

  // 분석 화면을 최소 시간만큼 보여 줬는지. 분석 화면 없이 시작했으면 기다릴 필요가 없다
  const [waited, setWaited] = useState(!analyzing)
  useEffect(() => {
    if (waited) return
    const timer = setTimeout(() => setWaited(true), MIN_ANALYZING_MS)
    return () => clearTimeout(timer)
  }, [waited])

  // 분석 화면의 상태: 로딩(기다리는 중이거나 최소 시간 전) → 성공 또는 실패
  const loading = analyzing || !waited
  const failed = !loading && Boolean(analyzeError)

  // 게시를 마쳤는지. true면 완료 창을 띄운다
  const [done, setDone] = useState(false)

  // 저장이나 게시 중에는 버튼과 입력을 막는다
  const busy = saving || publishing

  // 네 화면에 똑같이 넘기는 값
  const common = { busy, errorMessage }

  // 저장에 성공했을 때만 다음 화면으로 넘어간다
  const goView = async (name) => {
    if (await onSave()) setView(name)
  }

  const publish = async () => {
    if (await onPublish()) setDone(true)
  }

  // 게시하려면 모두 채워야 한다(서버 규칙). 빠진 것의 이름만 모은다
  const missingWrite = [
    !situation.trim() && '문제 상황',
    (!deadlineDate || isPastDeadline(deadlineDate, deadlineTime)) && '마감일',
  ].filter(Boolean)
  const missingRubric = [!requirement.trim() && '요구 사항', !criteria.trim() && '평가 기준'].filter(Boolean)
  const missing = [
    ...missingWrite,
    ...missingRubric,
    fieldNames.length === 0 && '분야',
    tags.length === 0 && '태그',
  ].filter(Boolean)

  return (
    <>
      {/* ⓪ AI 분석 화면. 기다리는 동안은 버튼이 막히고, 끝나면(성공이든 실패든) 눌러서 분야 화면으로 간다 */}
      {view === 'analyzing' && (
        <ReviewCard
          {...common}
          loading={loading}
          failed={failed}
          chip={loading ? 'AI 분석 중' : failed ? '분석 실패' : '분석 완료'}
          title={
            loading
              ? '잠시만 기다려 주세요\nAI가 문제를 분석하고 있어요'
              : failed
                ? '추천을 받지 못했어요\n분야를 직접 골라 주세요'
                : '분석이 끝났어요\n결과를 확인해 주세요'
          }
          visual={
            <div className="mt-auto flex flex-col items-center gap-1.5">
              <img src={analyzingImage} alt="" className="w-full max-w-[290px]" />
              <p className="flex items-center gap-2 whitespace-nowrap rounded-full border border-point-line bg-surface px-2.5 py-1 text-[11px] font-bold text-point">
                <span aria-hidden="true" className="relative flex h-2 w-2">
                  {loading && <span className="absolute inset-0 rounded-full bg-point motion-safe:animate-ping" />}
                  <span className="relative h-2 w-2 rounded-full bg-point" />
                </span>
                {loading ? '가장 적합한 문제 분야와 기술 태그를 추출하는 중이에요' : failed ? analyzeError : '다음 단계에서 분야를 확인해 주세요'}
              </p>
            </div>
          }
          onPrev={() => onMove('rubric')}
          nextLabel={loading ? '분석 중...' : '다음 · 분야'}
          onNext={() => setView('field')}
          nextDisabled={loading}
        >
          <AnalyzingCards done={!loading} failed={failed} />
        </ReviewCard>
      )}

      {/* ① 분야 */}
      {view === 'field' && (
        <ReviewCard
          {...common}
          hint={!canAnalyze ? '상황과 요구 사항을 채우면 AI 추천을 받을 수 있어요' : undefined}
          chip="AI 추천 분석"
          title={'AI가 고른 분야가\n문제와 맞는지 확인해 주세요'}
          bubble={fieldNames.join(' · ') || '없음'}
          onPrev={() => onMove('rubric')}
          nextLabel="다음 · 기술 태그"
          onNext={() => goView('tag')}
          nextDisabled={fieldNames.length === 0}
        >
          <FieldPicker value={fieldNames} onChange={(next) => onChange({ fieldNames: next })} disabled={busy} />
        </ReviewCard>
      )}

      {/* ② 기술 태그 */}
      {view === 'tag' && (
        <ReviewCard
          {...common}
          chip="AI 추천 태그"
          title={'지원자가 잘 찾을 수 있게\n기술 태그를 다듬어 주세요'}
          bubble={`태그 ${tags.length}개`}
          onPrev={() => goView('field')}
          nextLabel="다음 · 게시 확인"
          onNext={() => goView('confirm')}
          nextDisabled={tags.length === 0}
        >
          <TagEditor value={tags} onChange={(next) => onChange({ tags: next })} disabled={busy} />
        </ReviewCard>
      )}

      {/* ③ 게시 확인: 미리보기와 빠진 항목 안내 */}
      {view === 'confirm' && (
        <ReviewCard
          {...common}
          chip="게시 전 확인"
          title={'문제를 게시하기 전에\n마지막으로 확인해 주세요'}
          bubble={deadlineDate && `마감 ${toDday(parseDate(deadlineDate))}`}
          onPrev={() => goView('tag')}
          nextLabel={publishing ? '게시 중...' : '게시하기'}
          onNext={publish}
          nextDisabled={missing.length > 0}
        >
          <PublishPreview form={form} />

          {missing.length > 0 && <p className="mt-3 text-[13px] font-semibold text-rust">아직 필요해요: {missing.join(', ')}</p>}
          <div className="flex gap-2">
            {missingWrite.length > 0 && (
              <Button variant="text" size="sm" onClick={() => onMove('write')} disabled={busy}>
                1단계에서 채우기 ›
              </Button>
            )}
            {missingRubric.length > 0 && (
              <Button variant="text" size="sm" onClick={() => onMove('rubric')} disabled={busy}>
                2단계에서 채우기 ›
              </Button>
            )}
          </div>
          <NoticeBox className="mt-3">게시하면 문제 내용과 평가 기준을 수정할 수 없어요.</NoticeBox>
        </ReviewCard>
      )}

      {/* 게시 완료 창 */}
      {done && (
        <ConfirmDialog id="done-dialog" title="문제를 게시했어요" onCancel={onDone}>
          <Button onClick={onDone}>확인</Button>
        </ConfirmDialog>
      )}
    </>
  )
}
