import { useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ExitDialog from './components/ExitDialog.jsx'
import ProblemFlowLayout from './layout/ProblemFlowLayout.jsx'
import RubricStep from './steps/RubricStep.jsx'
import WriteStep from './steps/WriteStep.jsx'
import useProblemForm from './hooks/useProblemForm.js'

// 출제 단계 순서. 주소의 ?step= 값으로 쓰인다
const STEPS = ['write', 'rubric']

// 출제 화면을 나가면 이동하는 곳
const EXIT_PATH = '/'

// 문제 출제 화면 전체. 주소에 맞는 단계를 보여 주고 이동을 맡는다.
export default function ProblemFormPage() {
  const navigate = useNavigate()

  // 주소 경로의 문제 번호. 아직 저장 전이면 undefined
  const { problemId } = useParams()

  // 주소의 ?step=rubric 같은 값. 읽기는 searchParams, 바꾸기는 setSearchParams
  const [searchParams, setSearchParams] = useSearchParams()

  // 입력값, 불러오기, 저장은 useProblemForm에 있다
  const { form, change, changeSettings, save, ready, saving, saveError, saveText, isDirty, canSave } =
    useProblemForm(problemId)

  // 주소의 step이 없거나 모르는 값이면 1단계로 본다
  const requestedStep = searchParams.get('step')
  const step = STEPS.includes(requestedStep) ? requestedStep : STEPS[0]

  // 나가기 확인 창을 보여 줄지
  const [exitOpen, setExitOpen] = useState(false)

  // [저장하고 나가기]를 누른 뒤 아직 나갈 마음이 그대로인지. 저장 중에 창을 닫으면 false가 된다
  const wantsExit = useRef(false)

  // 같은 문제 안에서 단계를 바꾼다. 주소만 바꾸므로 브라우저 뒤로가기도 이전 단계로 간다
  const goStep = (name) => setSearchParams({ step: name })

  // 정해진 곳(EXIT_PATH)으로 이동한다
  const exit = () => navigate(EXIT_PATH)

  // [임시저장]: 지금 단계에 남는다. 처음 저장하면 번호가 들어간 주소로 바꿔치기한다
  const handleSave = async () => {
    const id = await save()
    if (id && !problemId) navigate(`/corp/problem/${id}?step=${step}`, { replace: true })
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
        {ready && step === 'write' && (
          <WriteStep
            form={form}
            onChange={change}
            onSettingsChange={changeSettings}
            onNext={() => goStep('rubric')}
            onSave={handleSave}
            canSave={canSave}
            saving={saving}
            errorMessage={saveError}
          />
        )}
        {ready && step === 'rubric' && (
          <RubricStep
            form={form}
            onChange={change}
            onPrev={() => goStep('write')}
            onSave={handleSave}
            canSave={canSave}
            saving={saving}
            errorMessage={saveError}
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
