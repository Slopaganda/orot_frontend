import { STATUS_MENUS } from '../utils/statusMenus.js'

// 왼쪽 상태 메뉴. 고른 상태는 value, 바뀌면 onChange(value)를 부른다
export default function StatusMenu({ value, onChange }) {
  return (
    <nav
      aria-label="출제한 문제 보기"
      className="flex flex-col gap-0.5 rounded-[20px] border border-gray-line bg-surface px-2.5 py-3 sm:px-3.5 sm:py-4.5 lg:sticky lg:top-4 lg:py-5"
    >
      <p className="mb-2 px-3 text-[13px] font-extrabold text-corp-text-4">출제한 문제</p>
      {STATUS_MENUS.map((menu) => {
        const selected = menu.value === value
        const isAll = menu.value === undefined
        const Icon = menu.icon
        return (
          <button
            key={menu.label}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(menu.value)}
            className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] text-left text-[14.5px] break-keep sm:text-[15px] lg:gap-2 ${
              isAll
                ? 'min-h-11 px-3.5 sm:min-h-12 lg:min-h-11.5 lg:px-3'
                : 'min-h-11 px-3.5 sm:min-h-12 lg:min-h-11 lg:pr-3 lg:pl-7'
            } ${selected ? 'bg-corp-navy-soft font-extrabold text-corp-navy' : 'font-semibold text-muted hover:bg-corp-canvas'}`}
          >
            <Icon aria-hidden="true" size={isAll ? 17 : 16} />
            {menu.label}
          </button>
        )
      })}
    </nav>
  )
}
