import { useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { PATH, corpProblemRubricPath, corpProblemStatusPath } from '../../../constants/paths.js'
import ExitDialog from './components/ExitDialog.jsx'
import LoadStatus from './components/LoadStatus.jsx'
import ProblemFlowLayout from './layout/ProblemFlowLayout.jsx'
import ReviewStep from './steps/ReviewStep.jsx'
import RubricStep from './steps/RubricStep.jsx'
import WriteStep from './steps/WriteStep.jsx'
import useProblemForm from './hooks/useProblemForm.js'

// 출제 단계 순서. 주소의 ?step= 값으로 쓰인다
const STEPS = ['write', 'rubric', 'review']

// 문제 출제 화면 전체. 주소에 맞는 단계를 보여 주고 이동을 맡는다.
export default function ProblemFormPage() {
  const navigate = useNavigate()
  const { state } = useLocation()

  // 주소 경로의 문제 번호. 아직 저장 전이면 undefined
  const { problemId } = useParams()

  // 주소의 ?step=rubric 같은 값. 읽기는 searchParams, 바꾸기는 setSearchParams
  const [searchParams, setSearchParams] = useSearchParams()

  // 입력값, 불러오기, 저장은 useProblemForm에 있다
  const { form, change, changeSettings, clearError, save, publish, publishing, publishError, loadStatus, loadError, reload, saving, saveError, saveText, isDirty, canSave, recommend, canAnalyze, analyzing, analyzeError } =
    useProblemForm(problemId)

  // 2·3단계는 저장한 문제(번호)이고 제목이 있을 때만 본다. 아니면 1단계
  // 2·3단계에는 제목 칸이 없어, 제목이 비면 저장도 이전 이동도 할 수 없다
  const requestedStep = searchParams.get('step')
  const step = problemId && canSave && STEPS.includes(requestedStep) ? requestedStep : STEPS[0]

  // 나가기 확인 창을 보여 줄지
  const [exitOpen, setExitOpen] = useState(false)

  // [저장하고 나가기]를 누른 뒤 아직 나갈 마음이 그대로인지. 저장 중에 창을 닫으면 false가 된다
  const wantsExit = useRef(false)

  // 같은 문제 안에서 단계를 바꾼다. 주소만 바꾸므로 브라우저 뒤로가기도 이전 단계로 간다
  // state를 같이 넘겨서 단계를 옮겨도 어디서 왔는지가 남는다
  const goStep = (name) => setSearchParams({ step: name }, { state })

  // 바뀐 것이 있으면 저장하고 그 단계로 간다. 저장에 실패하면 지금 단계에 남는다
  // 화면을 옮길 때는 지난 실패 문구를 지운다
  const saveIfChanged = async () => {
    clearError()
    return !isDirty || Boolean(await save())
  }
  const saveAndGo = async (name) => {
    if (await saveIfChanged()) goStep(name)
  }

// 나가면 들어온 곳으로 돌아간다. 상태별 목록(임시 저장 줄)에서 들어왔으면 그 목록(같은 쪽)으로, 그 밖에는 문제 관리 메인으로 간다
  const backTo = state?.from?.startsWith(corpProblemStatusPath('')) ? state.from : PATH.CORP_PROBLEM
  const exit = () => navigate(backTo)

  // 1단계 [다음 →]: 저장하고 2단계로 간다
  const handleWriteNext = async () => {
    // 저장한 문제를 고치지 않았으면 이동만 한다
    if (problemId && !isDirty) return goStep('rubric')

    const id = await save()
    if (!id) return

    if (problemId) {
      goStep('rubric')
    } else {
      // 처음 저장: 번호 주소로 바꿔치기한다. 뒤로가기로 /new에 가서 또 만들지 않게
      navigate(corpProblemRubricPath(id), { replace: true, state })
    }
  }

  // 2단계 [다음 →]: 저장에 성공했을 때만 AI 추천을 시작하고 3단계로 간다
  const handleRubricNext = async () => {
    if (!(await saveIfChanged())) return

    recommend()
    goStep('review')
  }

  // 헤더의 × 버튼. 저장하지 않은 내용이 있으면 확인 창을 먼저 띄우고, 없으면 바로 나간다
  const handleClose = () => (isDirty ? setExitOpen(true) : exit())

  // 확인 창의 [저장하고 나가기]. 저장이 끝난 뒤에 나간다(await로 기다려야 저장 전에 나가지 않는다)
  const saveAndExit = async () => {
    wantsExit.current = true
    if ((await save()) && wantsExit.current) exit()
  }

  // 확인 창을 닫는다(계속 작성하기, Esc, 바깥 클릭). 저장이 끝나도 나가지 않는다
  const closeExitDialog = () => {
    wantsExit.current = false
    setExitOpen(false)
  }

  // [저장하지 않고 나가기]. 보내는 중인 저장이 끝난 뒤 또 이동하지 않게 한다
  const discardAndExit = () => {
    wantsExit.current = false
    exit()
  }

  return (
    <>
      {/* 헤더·단계 표시는 레이아웃이 그린다. 단계 번호는 STEPS 순서로 구한다 */}
      <ProblemFlowLayout step={STEPS.indexOf(step) + 1} saveText={saveText} onClose={handleClose}>
        {/* 주소의 step에 맞는 단계 하나만 그린다. 값과 바꾸는 함수는 부모가 넘긴다 */}
        {loadStatus && <LoadStatus status={loadStatus} message={loadError} onRetry={reload} onExit={exit} />}
        {!loadStatus && step === 'write' && (
          <WriteStep
            form={form}
            onChange={change}
            onSettingsChange={changeSettings}
            onNext={handleWriteNext}
            canSave={canSave}
            saving={saving}
            errorMessage={saveError}
          />
        )}
        {!loadStatus && step === 'rubric' && (
          <RubricStep
            form={form}
            onChange={change}
            onPrev={() => saveAndGo('write')}
            onNext={handleRubricNext}
            canNext={canAnalyze}
            saving={saving}
            errorMessage={saveError}
          />
        )}
        {!loadStatus && step === 'review' && (
          <ReviewStep
            form={form}
            onChange={change}
            onSave={saveIfChanged}
            onMove={saveAndGo}
            onPublish={publish}
            onDone={exit}
            canAnalyze={canAnalyze}
            analyzing={analyzing}
            analyzeError={analyzeError}
            saving={saving}
            publishing={publishing}
            errorMessage={publishError || saveError}
          />
        )}
      </ProblemFlowLayout>

      {/* 저장하지 않은 내용이 있을 때 × 를 누르면 뜨는 확인 창 */}
      {exitOpen && (
        <ExitDialog
          canSave={canSave && !saving}
          errorMessage={saveError}
          onSaveExit={saveAndExit}
          onDiscardExit={discardAndExit}
          onCancel={closeExitDialog}
        />
      )}
    </>
  )
}
