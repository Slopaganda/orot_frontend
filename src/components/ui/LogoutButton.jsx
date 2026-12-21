import { useLogout } from '../../hooks/useAuth.js'
import useAuthStore from '../../stores/authStore.js'

export default function LogoutButton() {
  // 로그인한 사람의 역할. 로그인하지 않았으면 비어 있다
  const role = useAuthStore((state) => state.role)

  const logout = useLogout()

  if (!role) return null

  return (
    <div>
      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="min-h-11 cursor-pointer rounded-[10px] border border-line bg-surface px-4 text-[14.5px] font-bold disabled:cursor-default disabled:opacity-40"
      >
        {logout.isPending ? '로그아웃 중...' : '로그아웃'}
      </button>

      {/* 로그아웃에 실패했을 때 */}
      {logout.isError && (
        <p role="alert" className="mt-2 text-[13px] text-error">
          로그아웃 하지 못했어요. 잠시 후 다시 시도해 주세요.
        </p>
      )}
    </div>
  )
}
