import { DayPicker } from 'react-day-picker'
import { ko } from 'react-day-picker/locale'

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

// pad: 한 자리 숫자를 두 자리로 맞춘다. 9 → '09'
const pad = (n) => String(n).padStart(2, '0')

// toDateString: Date 객체를 '2026-12-20' 모양의 글자로 바꾼다
const toDateString = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// parseDate: '2026-12-20' 글자를 Date 객체로 바꾼다. 비어 있으면 null
const parseDate = (value) => (value ? new Date(`${value}T00:00:00`) : null)

// 마감은 지금보다 이후이기만 하면 된다. 달력에서는 오늘부터 고를 수 있다
// 고른 마감 날짜·시각이 지금과 같거나 이미 지났는지. 날짜를 아직 안 골랐으면 false
function isPastDeadline(deadlineDate, deadlineTime) {
  if (!deadlineDate) return false
  return new Date(`${deadlineDate}T${deadlineTime || '00:00'}:00`) <= new Date()
}

// 마감까지 남은 날 수. 시각은 빼고 날짜끼리만 비교한다. 86400000은 하루를 밀리초로 바꾼 값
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

// 오른쪽 "게시 설정" 패널. 값은 부모(ProblemWritePage)가 들고 있고 여기서는 바꾸기만 한다.
// - value: 지금 설정값 (공개 방식(공개, 비공개), 제한 시간(분), 마감일, 마감 시각)
// - onChange: 바꾸고 싶은 항목만 넘겨 부르는 함수. 예) onChange({ visibility: 'private' })
// - onSave: [임시저장] 버튼을 눌렀을 때 실행할 동작
// - onNext: [다음 →] 버튼을 눌렀을 때 실행할 동작
// - canSubmit: false면 두 버튼을 못 누르게 한다(필수인 제목이 비어 있을 때 등)
//   마감이 지난 시각인지는 이 컴포넌트가 따로 확인해서, canSubmit이 true여도 버튼을 막는다
export default function PublishSettings({ value, onChange, onSave, onNext, canSubmit }) {
  // value 안의 항목을 하나씩 꺼내 쓰기 편하게 풀어 둔다
  const { visibility, timeLimit, deadlineDate, deadlineTime } = value

  // 마감이 이미 지난 시각이면 안내를 보여 주고 두 버튼을 막는다
  const pastDeadline = isPastDeadline(deadlineDate, deadlineTime)

  // 제한 시간을 바꾼다. 최솟값보다 작거나 최댓값보다 크면 그 범위 안으로 맞춰서 넘긴다
  const changeLimit = (next) => onChange({ timeLimit: Math.min(LIMIT_MAX, Math.max(LIMIT_MIN, next)) })

  return (
    // 패널 전체. 본문 높이에 맞춰 늘어나고, 카드는 남는 높이를 채우며 버튼은 아래에 붙는다
    <aside className="flex min-h-0 flex-col gap-3">
      {/* 설정 카드: 항목이 많아 카드보다 길어지면 카드 안에서 스크롤된다 */}
      <div className="min-h-0 flex-1 overflow-auto rounded-[20px] border border-line bg-surface p-5">
        <h2 className="text-base font-extrabold">게시 설정</h2>

        {/* 공개 방식: 두 버튼 중 하나를 고른다. 고른 버튼은 테두리와 라디오 모양이 진해진다 */}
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

        {/* 제한 시간: 비공개일 때만 보인다. 공개는 제한 시간이 없다 */}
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
              {/* 가운데 숫자 칸: 직접 입력도 된다. 숫자 아닌 글자는 지우고, 칸을 벗어날 때 10~300 범위로 맞춘다 */}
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

        {/* 마감일: 펼쳐진 한 달 달력(react-day-picker). 모양은 기본 CSS 없이 아래 클래스로 입혔다 */}
        <p className="mb-2 mt-3.5 text-[13px] font-bold text-muted">마감일</p>
        {/* 다른 입력칸처럼 테두리가 있는 둥근 상자로 감싼다. 안쪽 위에 '2026년 12월'과 이동 화살표가 있다 */}
        <div className="rounded-2xl border border-line bg-surface p-3">
          <DayPicker
            mode="single"
            required
            locale={ko}
            selected={parseDate(deadlineDate) ?? undefined}
            onSelect={(date) => onChange({ deadlineDate: toDateString(date) })}
            // 오늘보다 앞선 날은 누를 수 없고, 지난 달로도 이동하지 못한다
            disabled={{ before: new Date() }}
            startMonth={new Date()}
            // 일요일은 주황색으로 보인다
            modifiers={{ sunday: { dayOfWeek: [0] } }}
            modifiersClassNames={{ sunday: 'text-rust' }}
            // 화살표 모양은 디자인대로 ‹ › 글자를 쓴다
            components={{ Chevron: ({ orientation }) => <span>{orientation === 'left' ? '‹' : '›'}</span> }}
            classNames={{
              root: 'relative',
              months: 'relative',
              month_caption: 'mb-1 flex h-[22px] items-center text-[13px] font-extrabold',
              nav: 'absolute right-0 top-0 flex h-[22px] items-center gap-2.5 text-base',
              button_previous: 'w-5 cursor-pointer text-center aria-disabled:cursor-default aria-disabled:text-muted/40',
              button_next: 'w-5 cursor-pointer text-center aria-disabled:cursor-default aria-disabled:text-muted/40',
              month_grid: '-mx-[3px] w-[calc(100%+6px)] table-fixed border-separate border-spacing-[3px]',
              weekday: 'py-1.5 text-[11.5px] font-bold text-muted first:text-rust',
              // 날짜 칸(td)에 group을 걸어 두고, 안쪽 버튼이 선택·오늘·지난 날 상태를 보고 모양을 바꾼다
              day: 'group p-0 text-center',
              day_button:
                'h-[35px] w-full cursor-pointer rounded-[10px] text-[13px] font-semibold text-inherit hover:bg-canvas ' +
                'group-data-[today]:bg-canvas group-data-[today]:font-extrabold ' +
                'group-data-[disabled]:cursor-default group-data-[disabled]:opacity-35 group-data-[disabled]:hover:bg-transparent ' +
                'group-data-[selected]:bg-ink group-data-[selected]:font-extrabold group-data-[selected]:text-surface group-data-[selected]:hover:bg-ink',
            }}
          />
        </div>

        {/* 마감 시각: 브라우저 기본 시간 입력. 마감일과 합쳐 "지금보다 이후"인지 확인하고, 지났으면 아래에 안내가 뜬다 */}
        <label htmlFor="deadline-time" className="mb-2 mt-3.5 block text-[13px] font-bold text-muted">
          마감 시각
        </label>
        <input
          id="deadline-time"
          type="time"
          value={deadlineTime}
          onChange={(e) => onChange({ deadlineTime: e.target.value })}
          className="h-[46px] w-full rounded-2xl border border-line bg-surface px-3.5 text-[14.5px] outline-none focus:ring-1 focus:ring-ink"
        />
        {pastDeadline && <p className="mt-2 text-xs font-semibold text-rust">지금보다 이후 시각으로 정해 주세요</p>}

        {/* 요약 줄: 지금 설정을 한 줄로 보여 주고, 마감일이 있으면 오른쪽에 D-n을 붙인다 */}
        <p className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-canvas px-3.5 py-3 text-[13px] font-semibold">
          <span>{summarize(value)}</span>
          {deadlineDate && (
            <span className="font-extrabold text-rust">
              {daysLeft(deadlineDate) === 0 ? 'D-Day' : `D-${daysLeft(deadlineDate)}`}
            </span>
          )}
        </p>
      </div>

      {/* 아래 버튼: 둘 다 제목이 있을 때만(canSubmit) 눌린다. 실제 동작은 부모가 넘긴 함수가 한다 */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={!canSubmit || pastDeadline}
          className="min-h-11 rounded-[10px] border border-line bg-surface text-[14.5px] font-bold disabled:text-muted disabled:opacity-60"
        >
          임시저장
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canSubmit || pastDeadline}
          className="min-h-11 rounded-[10px] border border-ink bg-ink text-[14.5px] font-bold text-surface disabled:opacity-40"
        >
          다음 →
        </button>
      </div>
    </aside>
  )
}
