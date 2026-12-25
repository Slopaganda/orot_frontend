import UnderlineTabs from '../../../../../components/ui/UnderlineTabs.jsx'
import { PASSED_TABS } from '../../../../../constants/practice.js'

// 연습 기록 목록 위의 통과 여부 탭
export default function PracticePassedTabs({ value, onChange, panelId }) {
  return (
    <UnderlineTabs
      label="통과 여부"
      idPrefix="practice-passed-tab"
      tabs={PASSED_TABS}
      value={value}
      onChange={onChange}
      panelId={panelId}
    />
  )
}
