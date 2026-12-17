import Message from '../../../components/ui/Message.jsx'

// 아직 만들지 않은 관리자 화면의 임시 화면. title은 화면 이름
export default function AdminEmptyPage({ title }) {
  return (
    <>
      <h1 className="text-[28px] font-extrabold tracking-tight">{title}</h1>
      <Message>준비 중 입니다.</Message>
    </>
  )
}
