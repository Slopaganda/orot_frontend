import { useState } from 'react'
import { Shuffle, X } from 'lucide-react'
import { useChangeVillagePrivacy } from '../../../../hooks/useVillage.js'
import { DARK_BUTTON, FOCUS, ICON_BUTTON, LIGHT_BUTTON, PANEL, SHORT_PANEL } from '../utils/villageStyle.js'

// 닉네임의 최대 글자 수
const NICKNAME_MAX = 20

// 놀러 가기. 닉네임을 적거나 무작위로 다른 사람의 마을에 간다. 내 마을을 비공개로 바꿀 수도 있다
// - goTo: 적은 닉네임으로 부른다, goRandom: 아무 마을이나 가기를 누르면 부른다
// - isPending: 찾아가는 중인지, error: 가지 못했을 때 보여 줄 글
// - isPrivate: 내 마을이 비공개인지, onClose: 닫기
export default function VisitPanel({ goTo, goRandom, isPending, error, isPrivate, onClose }) {
  const [nickname, setNickname] = useState('')
  const privacy = useChangeVillagePrivacy()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (nickname.trim()) goTo(nickname.trim())
  }

  return (
    <section
      role="dialog"
      aria-labelledby="visit-title"
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className={`fixed inset-x-2 bottom-2 flex max-h-[72dvh] flex-col overflow-y-auto rounded-[26px] pb-5 transition duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 md:top-[clamp(16px,3vh,32px)] md:right-[clamp(16px,3vw,40px)] md:bottom-auto md:left-auto md:max-h-[calc(100dvh-130px)] md:w-107.5 ${SHORT_PANEL} ${PANEL}`}
    >
      <header className="flex justify-between gap-2 pt-5 pr-3 pb-3 pl-5.5">
        <div>
          <h2 id="visit-title" className="text-2xl font-bold tracking-tight">
            놀러 가기
          </h2>
          <p className="mt-1 text-sm text-(--text-soft)">다른 사람이 꾸민 마을을 구경해요.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="놀러 가기 닫기"
          className={`-mt-1.5 flex-none ${ICON_BUTTON}`}
        >
          <X aria-hidden="true" size={22} />
        </button>
      </header>

      {/* 닉네임으로 가기 */}
      <form onSubmit={handleSubmit} className="px-5.5">
        <label htmlFor="visit-nickname" className="text-sm font-[650]">
          닉네임
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="visit-nickname"
            type="text"
            autoFocus
            autoComplete="off"
            maxLength={NICKNAME_MAX}
            value={nickname}
            onChange={(event) => setNickname(event.target.value)}
            aria-describedby="visit-error"
            className={`min-h-11 min-w-0 flex-1 rounded-full bg-(--card) px-4.5 text-base ${FOCUS}`}
          />
          <button
            type="submit"
            disabled={isPending || !nickname.trim()}
            className={`flex-none disabled:cursor-default disabled:bg-(--disabled) disabled:text-(--disabled-text) disabled:active:scale-100 ${DARK_BUTTON}`}
          >
            찾아가기
          </button>
        </div>
      </form>

      {/* 무작위로 가기 */}
      <div className="px-5.5 pt-2">
        <button
          type="button"
          onClick={goRandom}
          disabled={isPending}
          className={`w-full disabled:opacity-60 ${LIGHT_BUTTON}`}
        >
          <Shuffle aria-hidden="true" size={18} />
          아무 마을이나 가기
        </button>
        <p id="visit-error" role="status" className="mt-2 text-sm font-[650] text-(--warn) empty:hidden">
          {error}
        </p>
      </div>

      {/* 내 마을 비공개 */}
      <div className="mx-5.5 mt-4 border-t border-(--sand) pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p id="village-private" className="font-[650]">
              내 마을 비공개
            </p>
            <p id="village-private-guide" className="mt-0.5 text-sm text-(--text-soft)">
              {isPrivate ? '지금은 나만 볼 수 있어요.' : '지금은 다른 사람이 구경할 수 있어요.'}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isPrivate}
            aria-labelledby="village-private"
            aria-describedby="village-private-guide"
            disabled={privacy.isPending}
            onClick={() => privacy.mutate(!isPrivate)}
            className={`flex h-11 w-14 flex-none cursor-pointer items-center rounded-full disabled:opacity-60 ${FOCUS}`}
          >
            <span
              className={`flex h-8 w-full rounded-full p-1 transition-colors ${isPrivate ? 'bg-(--leaf)' : 'bg-(--card-text)'}`}
            >
              <span
                className={`size-6 rounded-full bg-(--paper) transition-transform duration-160 ease-out ${isPrivate ? 'translate-x-6' : ''}`}
              />
            </span>
          </button>
        </div>
        {privacy.isError && (
          <p role="alert" className="mt-2 text-sm font-[650] text-(--warn)">
            바꾸지 못했어요. 다시 눌러 주세요.
          </p>
        )}
      </div>
    </section>
  )
}
