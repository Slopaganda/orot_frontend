import { Outlet } from 'react-router-dom'
import UserHeaderV2 from './UserHeaderV2.jsx'

// 새 헤더를 쓰는 구직자 화면의 공통 틀. 헤더가 화면 위에 떠 있어서, 본문은 여백 없이 화면 전체를 쓴다
export default function UserLayoutV2() {
  return (
    // overflow-clip: 넘친 물결은 자르면서 헤더의 sticky는 살려 둔다 (hidden이면 헤더가 안 따라온다)
    <div className="relative overflow-clip bg-cream font-sans break-keep text-ink">
      <UserHeaderV2 />
      <main>
        <Outlet />
      </main>
    </div>
  )
}
