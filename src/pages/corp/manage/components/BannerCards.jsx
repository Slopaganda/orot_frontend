// 배너 오른쪽의 예시 문제 카드 두 장. 장식이라 스크린리더가 읽지 않고, 넓은 화면에서만 보인다
export default function BannerCards() {
  return (
    <div aria-hidden="true" className="relative hidden h-47.5 lg:block">
      {/* 디자인 크기(470 x 270)로 그린 뒤 줄여서 보여 준다 */}
      <div className="absolute -top-1.5 left-0 h-67.5 w-117.5 origin-top-left scale-[0.78]">
        {/* 뒤 카드: 임시 저장 */}
        <div className="absolute top-4.5 left-0 w-82.5 -rotate-5 rounded-[18px] bg-surface/90 px-5 py-4.5 text-ink shadow-2xl">
          <div className="flex gap-1.5">
            <span className="rounded-full bg-gray-bg px-2.5 py-1 text-xs font-extrabold text-gray-ink">임시 저장</span>
            <span className="rounded-full bg-corp-navy-soft px-2.5 py-1 text-xs font-extrabold text-corp-navy-hover">
              백엔드
            </span>
          </div>
          <b className="mt-2.5 block text-[15px] font-extrabold leading-snug tracking-[-0.02em]">
            정산 배치 이중 실행 방지와 원장 보정 설계
          </b>
          <p className="mt-1.5 text-xs text-muted">평가 기준 작성 중 · 2 / 3단계</p>
        </div>

        {/* 앞 카드: 모집 중 */}
        <div className="absolute top-23 left-24 w-85 rotate-2 rounded-[18px] bg-surface px-5 py-4.5 text-ink shadow-2xl">
          <div className="flex gap-1.5">
            <span className="rounded-full bg-corp-navy px-2.5 py-1 text-xs font-extrabold text-surface">모집 중</span>
            <span className="rounded-full bg-corp-navy-soft px-2.5 py-1 text-xs font-extrabold text-corp-navy-hover">
              백엔드
            </span>
          </div>
          <b className="mt-2.5 block text-[15.5px] font-extrabold tracking-[-0.02em]">CI/CD 배포 지연 병목 진단</b>
          <p className="mt-1.5 text-xs text-muted">D-2 · 비공개 60분 · 참여 34명</p>
          <div className="mt-2.5 flex gap-1.5">
            <span className="rounded-md bg-canvas px-2 py-0.75 text-xs font-bold text-label">#Docker</span>
            <span className="rounded-md bg-canvas px-2 py-0.75 text-xs font-bold text-label">#BuildKit</span>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-[11px] font-bold text-muted">
              <span>모집 기간</span>
              <span className="text-corp-navy">D-2</span>
            </div>
            <div className="mt-1.25 h-1.25 overflow-hidden rounded-full bg-line">
              <div className="h-full w-[78%] rounded-full bg-corp-navy" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
