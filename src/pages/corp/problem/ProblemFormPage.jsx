import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ExitDialog from './components/ExitDialog.jsx'
import ProblemFlowLayout from './layout/ProblemFlowLayout.jsx'
import ReviewStep from './steps/ReviewStep.jsx'
import RubricStep from './steps/RubricStep.jsx'
import WriteStep from './steps/WriteStep.jsx'

// 출제 단계 순서. 주소의 ?step= 값으로 쓰인다
const STEPS = ['write', 'rubric', 'review']

// 입력값의 처음 모양. 모든 단계의 값을 한 객체에 담는다
const EMPTY_FORM = {
  title: '',
  situation: '',
  settings: {
    visibility: 'public',
    timeLimit: 60,
    deadlineDate: '',
    deadlineTime: '18:00',
  },
  requirement: '',
  criteria: '',
  fields: [],
  tags: [],
}

// 출제 화면을 나가면 이동하는 곳
const EXIT_PATH = '/'

// 임시: 저장 API가 없어 서버가 주는 문제 번호를 아직 못 받는다
const TEMP_PROBLEM_ID = 'temp'

// 문제 출제 화면 전체. 모든 단계의 입력값을 여기서 들고 있고, 주소에 맞는 단계를 보여 준다
export default function ProblemFormPage() {
  const navigate = useNavigate()

  // 주소 경로의 문제 번호. 아직 저장 전이면 undefined
  const { problemId } = useParams()

  // 주소의 ?step=rubric 같은 값. 읽기는 searchParams, 바꾸기는 setSearchParams
  const [searchParams, setSearchParams] = useSearchParams()

  // 번호가 없으면(아직 저장 전) 1단계만 볼 수 있다. 주소의 step이 모르는 값이어도 1단계로 본다
  const requestedStep = searchParams.get('step')
  const step = problemId && STEPS.includes(requestedStep) ? requestedStep : STEPS[0]

  // 모든 단계의 입력값. 단계를 오가도 사라지지 않게 부모가 한 곳에서 들고 있다
  const [form, setForm] = useState(EMPTY_FORM)

  // 마지막으로 저장한 값. 저장할 때마다 그 시점의 form으로 바꾼다(처음엔 빈 값)
  const [savedForm, setSavedForm] = useState(EMPTY_FORM)

  // 나가기 확인 창을 보여 줄지
  const [exitOpen, setExitOpen] = useState(false)

  // 저장하지 않은 내용이 있는지. form과 savedForm을 비교해 다르면 true
  const isDirty = JSON.stringify(form) !== JSON.stringify(savedForm)

  // 서버에서 제목은 저장할 때 필수라서 비어 있으면 저장하지 못한다
  const canSave = form.title.trim().length > 0

  // 바뀐 항목만 받아 기존 값에 합친다. 예) change({ title: '새 제목' })
  const change = (patch) => setForm((prev) => ({ ...prev, ...patch }))

  // 게시 설정 중 바뀐 항목만 받아 합친다. 예) changeSettings({ timeLimit: 70 })
  const changeSettings = (patch) => setForm((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))

  // 지금 값을 서버에 저장한다. 번호가 없으면 새로 만들고(POST), 있으면 고친다(PUT)
  // TODO: API가 정해지면 연결한다. 새로 만들었다면 응답의 문제 번호를 돌려준다
  const save = async () => {
    setSavedForm(form)
    return problemId ?? TEMP_PROBLEM_ID
  }

  // 같은 문제 안에서 단계를 바꾼다. 주소만 바꾸므로 브라우저 뒤로가기도 이전 단계로 간다
  const goStep = (name) => setSearchParams({ step: name })

  // 정해진 곳(EXIT_PATH)으로 이동한다
  const exit = () => navigate(EXIT_PATH)

  // 1단계 [다음 →]: 저장하고 2단계로 간다
  const handleWriteNext = async () => {
    const id = await save()
    if (problemId) {
      goStep('rubric')
    } else {
      // 처음 저장해 번호가 생긴 경우. 교체 이동이라 뒤로가기로 돌아가 같은 문제가 또 만들어지지 않는다
      navigate(`/corp/problem/${id}?step=rubric`, { replace: true })
    }
  }

  // 2단계 [다음 →]: 저장하고 3단계로 간다
  const handleRubricNext = async () => {
    await save()
    goStep('review')
  }

  // 3단계 [게시하기]: 저장하고 게시한다
  // TODO: 게시 API와 게시 확인 창이 정해지면 연결한다
  const handlePublish = async () => {
    await save()
  }

  // 헤더의 × 버튼. 저장하지 않은 내용이 있으면 확인 창을 먼저 띄우고, 없으면 바로 나간다
  const handleClose = () => (isDirty ? setExitOpen(true) : exit())

  // 확인 창의 [저장하고 나가기]. 저장이 끝난 뒤에 나간다(await로 기다려야 저장 전에 나가지 않는다)
  const saveAndExit = async () => {
    await save()
    exit()
  }

  return (
    <>
      {/* 헤더·단계 표시는 레이아웃이 그린다. 단계 번호는 STEPS 순서로 구한다(write → 1, rubric → 2, review → 3) */}
      <ProblemFlowLayout step={STEPS.indexOf(step) + 1} saveText="저장 전" onClose={handleClose}>
        {/* 주소의 step에 맞는 단계 하나만 그린다. 값과 바꾸는 함수는 부모가 넘긴다 */}
        {step === 'write' && (
          <WriteStep
            form={form}
            onChange={change}
            onSettingsChange={changeSettings}
            onNext={handleWriteNext}
            canSave={canSave}
          />
        )}
        {step === 'rubric' && (
          <RubricStep
            form={form}
            onChange={change}
            onPrev={() => goStep('write')}
            onNext={handleRubricNext}
          />
        )}
        {step === 'review' && (
          <ReviewStep
            form={form}
            onChange={change}
            onPrev={() => goStep('rubric')}
            onSave={() => save()}
            onPublish={handlePublish}
          />
        )}
      </ProblemFlowLayout>

      {/* 저장하지 않은 내용이 있을 때 × 를 누르면 뜨는 확인 창 */}
      {exitOpen && (
        <ExitDialog
          canSave={canSave}
          onSaveExit={saveAndExit}
          onDiscardExit={exit}
          onCancel={() => setExitOpen(false)}
        />
      )}
    </>
  )
}
