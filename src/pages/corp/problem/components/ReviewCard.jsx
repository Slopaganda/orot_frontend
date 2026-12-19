import { ArrowRight, Check, CircleAlert, LoaderCircle } from 'lucide-react'
import mascot from '../../../../assets/mascot.svg'
import Button from '../../../../components/ui/Button.jsx'
import TypingTitle from '../../../../components/ui/TypingTitle.jsx'

// 3단계의 네 화면이 같이 쓰는 카드: 왼쪽 안내 패널 + 오른쪽 내용 + 아래 버튼
// - chip, title, bubble: 안내 패널의 작은 표시, 큰 문구, 마스코트 말풍선
// - visual: 넣으면 말풍선과 마스코트 대신 이 그림을 보여 준다
// - loading: true면 작은 표시의 체크 대신 도는 아이콘을 보여 준다
// - failed: true면 작은 표시의 체크 대신 경고 아이콘을 보여 준다(색은 그대로)
// - hint: 넣으면 오른쪽 버튼 바로 왼쪽에 주황색 한 줄로 보여 준다
// - children: 오른쪽에 보여 줄 내용
// - onPrev, onNext: 아래 버튼. nextLabel은 오른쪽 버튼 글, nextDisabled면 막는다
// - busy: 저장·게시 중이면 버튼을 막는다
// - errorMessage: 저장이나 게시에 실패했을 때 보여 줄 문구
export default function ReviewCard({ chip, title, bubble, visual, loading, failed, hint, children, onPrev, nextLabel, onNext, nextDisabled, busy, errorMessage }) {
  return (
    // col-span-2: 본문의 두 칸을 모두 쓰고, 카드를 가운데에 둔다
    <div className="col-span-2 flex min-h-0 overflow-auto">
      <div className="m-auto w-full max-w-[880px] break-keep rounded-[26px] border border-line bg-surface">
        <div className="grid grid-cols-2 p-3">
          {/* 왼쪽 안내 패널: 작은 표시, 큰 문구, 마스코트 */}
          <div className="flex min-h-[400px] flex-col rounded-[18px] border border-corp-navy-hover bg-corp-navy p-7.5">
            <span className="flex items-center gap-1.5 self-start rounded-full border border-surface/30 bg-surface/10 px-3 py-1 text-xs font-bold text-surface/70">
              {loading ? (
                <LoaderCircle aria-hidden="true" size={13} strokeWidth={3} className="motion-safe:animate-spin" />
              ) : failed ? (
                <CircleAlert aria-hidden="true" size={13} strokeWidth={3} />
              ) : (
                <Check aria-hidden="true" size={13} strokeWidth={3} />
              )}
              {chip}
            </span>
            <TypingTitle key={title} text={title} className="mt-5 text-[28px] font-extrabold leading-9 tracking-tight text-surface" />

            {visual || (
              <div className="mt-auto flex items-center justify-end gap-1 pt-6">
                {bubble && (
                  <span className="mb-16 min-w-0 rounded-xl rounded-br-sm border border-line bg-surface px-3 py-1.5 text-[12.5px] font-extrabold leading-5 text-blue-ink">
                    {bubble}
                  </span>
                )}
                <img src={mascot} alt="" className="w-28 drop-shadow-[0_14px_18px_color-mix(in_srgb,var(--color-blue-ink)_25%,transparent)] motion-safe:animate-float" />
              </div>
            )}
          </div>

          {/* 오른쪽: 화면마다 다른 내용 */}
          <div className="flex min-w-0 flex-col px-6 py-5">{children}</div>
        </div>

        {errorMessage && (
          <p role="alert" className="px-6 pb-2 text-right text-[13px] font-semibold text-error">
            {errorMessage}
          </p>
        )}
        {/* 아래: 이전 / 다음 */}
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
          <Button onClick={onPrev} disabled={busy} variant="outline">
            이전
          </Button>
          <div className="flex min-w-0 items-center gap-3">
            {hint && <p className="break-keep text-right text-[13px] font-semibold text-orange-ink">{hint}</p>}
            <Button onClick={onNext} disabled={busy || nextDisabled} className="flex shrink-0 items-center gap-2">
              {nextLabel}
              <ArrowRight aria-hidden="true" size={16} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
