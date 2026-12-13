import { AppWindow, ChartColumn, Cloud, Cpu, Server, Shield } from 'lucide-react'

// 직무 분야 목록. name은 서버의 분야 이름과 같아야 한다
// - icon: 분야 아이콘, color: 알약의 바탕·글씨·테두리 색 (토큰은 index.css의 job 색)
export const FIELDS = [
  { name: '백엔드', icon: Server, color: 'border-job-backend-line bg-job-backend-bg text-job-backend-ink' },
  { name: '프론트엔드', icon: AppWindow, color: 'border-job-frontend-line bg-job-frontend-bg text-job-frontend-ink' },
  { name: '데이터', icon: ChartColumn, color: 'border-job-data-line bg-job-data-bg text-job-data-ink' },
  { name: 'DevOps', icon: Cloud, color: 'border-job-devops-line bg-job-devops-bg text-job-devops-ink' },
  { name: 'AI', icon: Cpu, color: 'border-job-ai-line bg-job-ai-bg text-job-ai-ink' },
  { name: '보안', icon: Shield, color: 'border-job-security-line bg-job-security-bg text-job-security-ink' },
]
