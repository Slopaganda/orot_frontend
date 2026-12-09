import { pad, parseDate, toDateString } from '../../../../utils/date.js'
import DatePicker from './DatePicker.jsx'
import TimePicker from './TimePicker.jsx'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

// 제한 시간(분): 버튼이 한 번에 움직이는 크기, 최솟값, 최댓값
const LIMIT_STEP = 10
const LIMIT_MIN = 10
const LIMIT_MAX = 300

// 공개 방식 선택지. value가 서버로 보낼 구분 값이고, label·hint는 화면에 보이는 글이다
const VISIBILITY_OPTIONS = [
  { value: 'public', label: '공개', hint: '마감까지 언제든 풀어요' },
  { value: 'private', label: '비공개', hint: '참여 후 시간 안에 풀어요' },
]

// 고른 마감 날짜·시각이 지금과 같거나 이미 지났는지. 날짜를 아직 안 골랐으면 false
function isPastDeadline(deadlineDate, deadlineTime) {
  if (!deadlineDate) return false
  return new Date(`${deadlineDate}T${deadlineTime || '00:00'}:00`) <= new Date()
}

// 마감까지 남은 날 수. 날짜끼리만 비교한다(86400000은 하루의 밀리초)
function daysLeft(deadlineDate) {
  const deadline = parseDate(deadlineDate)
  const today = parseDate(toDateString(new Date()))
  return Math.round((deadline - today) / 86400000)
}

// 설정을 한 줄로 요약한 글. 예) '비공개 · 60분 · 12.20 (일) 18:00 마감'
function summarize({ visibility, timeLimit, deadlineDate, deadlineTime }) {
  const kind = visibility === 'private' ? `비공개 · ${timeLimit}분` : '공개'
  const deadline = parseDate(deadlineDate)
  if (!deadline) return `${kind} · 마감일을 골라 주세요`
  return `${kind} · ${pad(deadline.getMonth() + 1)}.${pad(deadline.getDate())} (${WEEKDAYS[deadline.getDay()]}) ${deadlineTime} 마감`
}

// 오른쪽 "게시 설정" 패널. 값은 부모가 들고 있고 여기서는 바꿔 달라고 요청만 한다
// - value: 입력값 중 게시 설정(form.settings). visibility, timeLimit, deadlineDate, deadlineTime을 쓴다
// - onChange: 바뀐 항목만 넘겨 부른다. 예) onChange({ visibility: 'private' })
// - onNext: [다음 →]을 눌렀을 때 실행할 동작
// - canSubmit: false면 [다음 →]을 막는다(제목이 비어 있을 때 등). 마감이 지났는지는 여기서 따로 확인한다
export default function PublishSettings({ value, onChange, onNext, canSubmit }) {
  const { visibility, timeLimit, deadlineDate, deadlineTime } = value

  // 마감이 이미 지난 시각이면 안내를 보여 주고 [다음 →]을 막는다
  const pastDeadline = isPastDeadline(deadlineDate, deadlineTime)

  // 제한 시간을 바꾼다. 범위(10~300분)를 벗어나면 범위 안으로 맞춘다
  const changeLimit = (next) => onChange({ timeLimit: Math.min(LIMIT_MAX, Math.max(LIMIT_MIN, next)) })

  return (
    <aside className="flex min-h-0 flex-col gap-3">
      {/* 설정 카드: 길어지면 카드 안에서 스크롤된다 */}
      <div className="min-h-0 flex-1 overflow-auto rounded-[20px] border border-line bg-surface p-5">
        <h2 className="text-base font-extrabold">게시 설정</h2>

        {/* 공개 방식: 두 버튼 중 하나를 고른다 */}
        <p className="mb-2 mt-3.5 text-[13px] font-bold text-muted">공개 방식</p>
        <div className="grid grid-cols-2 gap-2">
          {VISIBILITY_OPTIONS.map((option) => {
            const selected = visibility === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange({ visibility: option.value })}
                className={`rounded-2xl border-[1.5px] px-3.5 py-3 text-left ${selected ? 'border-ink' : 'border-line'}`}
              >
                <span className="flex items-center gap-2 text-[14.5px] font-extrabold">
                  <span
                    className={`h-4 w-4 rounded-full border-2 ${
                      selected ? 'border-ink bg-ink shadow-[inset_0_0_0_3px_#fff]' : 'border-line'
                    }`}
                  />
                  {option.label}
                </span>
                <span className="mt-1 block whitespace-nowrap text-xs text-muted">{option.hint}</span>
              </button>
            )
          })}
        </div>

        {/* 제한 시간: 비공개일 때만 보인다 */}
        {visibility === 'private' && (
          <div>
            <label htmlFor="time-limit" className="mb-2 mt-3.5 block text-[13px] font-bold text-muted">
              제한 시간
            </label>
            <div className="grid h-[46px] grid-cols-[48px_minmax(0,1fr)_48px] items-center overflow-hidden rounded-2xl border border-line">
              <button
                type="button"
                aria-label={`${LIMIT_STEP}분 줄이기`}
                onClick={() => changeLimit(timeLimit - LIMIT_STEP)}
                className="h-full border-r border-line bg-canvas text-xl font-bold"
              >
                −
              </button>
              {/* 직접 입력도 된다. 숫자만 받고, 칸을 벗어날 때 범위로 맞춘다 */}
              <div className="flex items-center justify-center gap-1.5">
                <input
                  id="time-limit"
                  type="text"
                  inputMode="numeric"
                  value={timeLimit}
                  onChange={(e) => onChange({ timeLimit: Number(e.target.value.replace(/\D/g, '')) })}
                  onBlur={() => changeLimit(timeLimit)}
                  aria-label="제한 시간(분)"
                  className="w-16 bg-transparent text-right text-xl font-extrabold outline-none"
                />
                <span className="text-[15px] font-bold text-muted">분</span>
              </div>
              <button
                type="button"
                aria-label={`${LIMIT_STEP}분 늘리기`}
                onClick={() => changeLimit(timeLimit + LIMIT_STEP)}
                className="h-full border-l border-line bg-canvas text-xl font-bold"
              >
                +
              </button>
            </div>
          </div>
        )}

        {/* 마감일 */}
        <p className="mb-2 mt-3.5 text-[13px] font-bold text-muted">마감일</p>
        <DatePicker value={deadlineDate} onChange={(date) => onChange({ deadlineDate: date })} />

        {/* 마감 시각: 마감일과 합쳐 "지금보다 이후"인지 확인하고, 지났으면 아래에 안내가 뜬다 */}
        <p className="mb-2 mt-3.5 text-[13px] font-bold text-muted">마감 시각</p>
        <TimePicker value={deadlineTime} onChange={(time) => onChange({ deadlineTime: time })} />
        {pastDeadline && <p className="mt-2 text-xs font-semibold text-rust">지금보다 이후 시각으로 정해 주세요</p>}

        {/* 요약 줄: 설정을 한 줄로 보여 주고, 마감일이 있으면 D-n을 붙인다 */}
        <p className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-notice-line bg-notice px-3.5 py-3 text-[13px] font-semibold text-notice-ink">
          <span>{summarize(value)}</span>
          {deadlineDate && (
            <span className="font-extrabold text-rust">
              {daysLeft(deadlineDate) === 0 ? 'D-Day' : `D-${daysLeft(deadlineDate)}`}
            </span>
          )}
        </p>
      </div>

      {/* 제목이 있고(canSubmit) 마감이 지나지 않았을 때만 눌린다 */}
      <button
        type="button"
        onClick={onNext}
        disabled={!canSubmit || pastDeadline}
        className="min-h-11 rounded-[10px] border border-ink bg-ink text-[14.5px] font-bold text-surface disabled:opacity-40"
      >
        다음 →
      </button>
    </aside>
  )
}
