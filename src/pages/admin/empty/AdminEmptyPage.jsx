import AdminHeading from '../../../components/ui/AdminHeading.jsx'
import Message from '../../../components/ui/Message.jsx'

// 아직 만들지 않은 관리자 화면의 임시 화면. title은 화면 이름
export default function AdminEmptyPage({ title }) {
  return (
    <>
      <AdminHeading title={title} />
      <Message>준비 중 입니다.</Message>
    </>
  )
}
