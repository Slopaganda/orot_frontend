import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import Button from '../../../../../components/ui/Button.jsx'
import Message from '../../../../../components/ui/Message.jsx'
import NoticeBox from '../../../../../components/ui/NoticeBox.jsx'
import { useMyHeadhunt, useUpdateMyHeadhunt } from '../../../../../hooks/useHeadhunt.js'
import ConsentDialog from './ConsentDialog.jsx'
import HeadhuntGuide from './HeadhuntGuide.jsx'
import HeadhuntPanel from './HeadhuntPanel.jsx'
import SolutionVisibilityList from './SolutionVisibilityList.jsx'

// 마이페이지 '제안 받기 설정' 탭. 켜면 동의 창을 먼저 띄우고, 끄면 바로 끈다
export default function HeadhuntTab() {
  // 내 포지션 제안 설정 불러오기
  const { data: headhunt, isPending, refetch } = useMyHeadhunt()

  // 켜기·끄기 요청
  const update = useUpdateMyHeadhunt()

  // 동의 창이 열려 있는지
  const [isConsentOpen, setIsConsentOpen] = useState(false)

  if (isPending) return <Message>포지션 제안 설정을 불러오는 중이에요.</Message>

  // 받아 둔 설정이 있으면 다시 불러오기가 실패해도 그대로 보여 준다
  if (!headhunt) {
    return (
      <Message>
        <p>포지션 제안 설정을 불러오지 못했어요.</p>
        <Button variant="outline" onClick={() => refetch()}>
          다시 불러오기
        </Button>
      </Message>
    )
  }

  const { isOpen } = headhunt

  // 스위치를 눌렀을 때. 켜져 있으면 바로 끄고, 꺼져 있으면 동의 창을 띄운다
  const handleToggle = () => {
    update.reset()
    if (isOpen) update.mutate({ isOpen: false })
    else setIsConsentOpen(true)
  }

  return (
    <HeadhuntPanel label="제안 받기 설정">
      {/* 켜기·끄기 칸 */}
      <div className="flex flex-none items-center justify-between gap-5 rounded-2xl bg-surface px-5 py-4.5">
        <div className="min-w-0">
          <h2 id="headhunt-switch" className="text-lg font-extrabold tracking-[-0.02em]">
            포지션 제안 받기
          </h2>
          <p className="mt-1 text-sm leading-6 break-keep text-muted">
            {isOpen
              ? '승인된 기업이 통과한 풀이를 보고 제안을 보낼 수 있어요. 끄면 바로 보이지 않아요.'
              : '설정을 켜 두면 승인된 기업이 통과한 풀이를 보고 먼저 제안을 보낼 수 있어요.'}
          </p>
        </div>
        <div className="flex flex-none items-center gap-2.5">
          <span aria-hidden="true" className={`text-sm font-extrabold ${isOpen ? 'text-success-ink' : 'text-muted'}`}>
            {isOpen ? '켜짐' : '꺼짐'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isOpen}
            aria-labelledby="headhunt-switch"
            onClick={handleToggle}
            disabled={update.isPending}
            className={`relative h-7 w-12 flex-none cursor-pointer rounded-full outline-ink transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default disabled:opacity-50 ${
              isOpen ? 'bg-success' : 'bg-muted/40'
            }`}
          >
            <span
              className={`absolute top-0.75 size-5.5 rounded-full bg-surface shadow-sm transition-[left] ${
                isOpen ? 'left-6.25' : 'left-0.75'
              }`}
            />
          </button>
        </div>
      </div>

      {/* 끄다가 실패했을 때. 켜기 실패는 동의 창 안에 보인다 */}
      {update.isError && !isConsentOpen && (
        <NoticeBox tone="error" icon={CircleAlert} role="alert" className="mt-3">
          설정을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.
        </NoticeBox>
      )}

      {/* 켜져 있으면 보여 줄 풀이를 고르고, 꺼져 있으면 무엇이 보이는지 안내한다 */}
      {isOpen ? <SolutionVisibilityList headhunt={headhunt} /> : <HeadhuntGuide nickname={headhunt.nickname} />}

      {isConsentOpen && (
        <ConsentDialog
          update={update}
          onAgree={() => update.mutate({ isOpen: true }, { onSuccess: () => setIsConsentOpen(false) })}
          onClose={() => setIsConsentOpen(false)}
        />
      )}
    </HeadhuntPanel>
  )
}
