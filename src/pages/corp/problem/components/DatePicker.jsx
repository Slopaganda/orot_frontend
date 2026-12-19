import { DayPicker } from 'react-day-picker'
import { ko } from 'react-day-picker/locale'
import { parseDate, toDateString } from '../../../../utils/date.js'

// 마감일 달력 (react-day-picker). 오늘 이전은 고를 수 없다
// - value: 고른 날짜 '2026-12-20' (안 골랐으면 '')
// - onChange: 고른 날짜를 같은 모양으로 넘겨 부른다
export default function DatePicker({ value, onChange }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-3">
      <DayPicker
        mode="single"
        required
        locale={ko}
        selected={parseDate(value) ?? undefined}
        // 처음 보이는 달: 고른 날짜가 있으면 그 달 (돌아왔을 때 선택한 날짜가 보이게)
        defaultMonth={parseDate(value) ?? undefined}
        onSelect={(date) => onChange(toDateString(date))}
        // 지난 날짜·지난 달은 막는다
        disabled={{ before: new Date() }}
        startMonth={new Date()}
        // 일요일은 주황색
        modifiers={{ sunday: { dayOfWeek: [0] } }}
        modifiersClassNames={{ sunday: 'text-orange-ink' }}
        // 이동 화살표는 ‹ › 글자
        components={{ Chevron: ({ orientation }) => <span>{orientation === 'left' ? '‹' : '›'}</span> }}
        classNames={{
          root: 'relative',
          months: 'relative',
          month_caption: 'mb-1 flex h-5.5 items-center text-[13px] font-extrabold',
          nav: 'absolute right-0 top-0 flex h-5.5 items-center gap-2.5 text-base',
          button_previous: 'w-5 cursor-pointer text-center aria-disabled:cursor-default aria-disabled:text-muted/40',
          button_next: 'w-5 cursor-pointer text-center aria-disabled:cursor-default aria-disabled:text-muted/40',
          month_grid: '-mx-[3px] w-[calc(100%+6px)] table-fixed border-separate border-spacing-[3px]',
          weekday: 'py-1.5 text-[11.5px] font-bold text-muted first:text-orange-ink',
          // group: 칸의 상태(선택·오늘·지난 날)에 따라 안쪽 버튼 모양이 바뀐다
          day: 'group p-0 text-center',
          day_button:
            'h-8.75 w-full cursor-pointer rounded-[10px] text-[13px] font-semibold text-inherit hover:bg-canvas ' +
            'group-data-[today]:bg-canvas group-data-[today]:font-extrabold ' +
            'group-data-[disabled]:cursor-default group-data-[disabled]:opacity-35 group-data-[disabled]:hover:bg-transparent ' +
            'group-data-[selected]:bg-ink group-data-[selected]:font-extrabold group-data-[selected]:text-surface group-data-[selected]:hover:bg-ink',
        }}
      />
    </div>
  )
}
