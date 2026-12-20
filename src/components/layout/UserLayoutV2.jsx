import { Outlet } from 'react-router-dom'
import { USER_BACKDROP } from '../../constants/backdrop.js'
import ForbiddenBoundary from '../ui/guard/ForbiddenBoundary.jsx'
import UserHeaderV2 from './UserHeaderV2.jsx'

// 새 헤더를 쓰는 구직자 화면의 공통 틀. 헤더가 본문 위에 겹쳐 있어서, 본문은 여백 없이 화면 전체를 쓴다
export default function UserLayoutV2() {
  return (
    // overflow-clip: 화면 밖으로 넘친 물결을 자른다
    <div className="relative min-h-svh overflow-clip font-sans break-keep text-ink" style={{ background: USER_BACKDROP }}>
      <UserHeaderV2 />
      <main>
        <ForbiddenBoundary>
          <Outlet />
        </ForbiddenBoundary>
      </main>
    </div>
  )
}
