import { Navigate } from 'react-router-dom'
import Button from '../../../components/ui/Button.jsx'
import Message from '../../../components/ui/Message.jsx'
import { useMyProfile } from '../../../hooks/useUser.js'
import ProfileForm from './components/ProfileForm.jsx'
import SolutionHistory from './components/SolutionHistory.jsx'

// 마이페이지 (/mypage). 위에 내 정보(이메일, 닉네임), 아래에 내 풀이 내역을 둔다
export default function MyPage() {
  const { data, isPending, isError, error, refetch } = useMyProfile()
  const status = error?.response?.status

  // 로그인하지 않았으면 로그인 화면으로 보낸다. 401은 토큰 재발급까지 실패한 뒤에 온다
  if (status === 401) return <Navigate to="/login" replace />

  // 다시 조회가 404면(참여자 정보가 없어짐) 받아 두었던 프로필도 쓰지 않는다. 그 밖의 다시 조회 실패는 받아 둔 프로필을 계속 보여 준다
  const profile = status === 404 ? null : data

  return (
    <div className="mx-auto max-w-180">
      <h1 className="text-2xl font-extrabold tracking-tight">마이페이지</h1>

      {isPending && <Message>불러오는 중이에요.</Message>}

      {isError && (
        <Message>
          {/* 참여자 계정이 아니면 404가 온다. 다시 해도 같아서 버튼을 두지 않는다 */}
          {status === 404 ? '내 정보를 찾을 수 없어요.' : '내 정보를 불러오지 못했어요.'}
          {status !== 404 && (
            <Button variant="outline" onClick={() => refetch()}>
              다시 시도
            </Button>
          )}
        </Message>
      )}

      {/* 이메일이 바뀌면(다른 계정으로 바뀜) 입력칸과 중복 확인 결과를 새로 만든다. 앞 계정에서 고친 값이 새 계정에 저장되지 않게 */}
      {profile && <ProfileForm key={profile.email} profile={profile} />}

      {/* 풀이 내역은 프로필과 따로 불러온다. 프로필 조회가 일시적으로 실패해도 내역은 보여 준다
          참여자 정보가 없는 계정(404)이면 내역도 없으니 감춘다. 프로필을 기다리는 동안은 아직 모르니 보여 주지 않는다 */}
      {!isPending && status !== 404 && <SolutionHistory />}
    </div>
  )
}
